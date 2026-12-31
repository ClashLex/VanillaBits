#!/usr/bin/env node
/**
 * VanillaBits static + live headless Chrome CDP verification harness.
 * Node 22 ESM, zero external dependencies.
 *
 * Usage: node scripts/verify.mjs
 */

import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn, execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const CHROME_BIN = '/usr/bin/google-chrome';
const SUBPATH_PREFIX = '/VanillaBits';
const EXPECTED_COMPONENT_COUNT = 46;
const EXPECTED_CATEGORY_COUNTS = {
  'buttons-controls': 12,
  'cards-tactile': 12,
  'displays-motion': 12,
  'text-animations': 5,
  'backgrounds': 5,
};
const NEW_13_COMPONENTS = [
  'pull-cord-switch',
  'slide-to-commit',
  'option-wheel',
  'mechanical-odometer',
  'phosphor-oscilloscope',
  'comparison-slider',
  'terminal-replay',
  'pin-screen',
  'tear-off-ticket',
  'ink-signature-pad',
  'magnet-lines',
  'radar-sweep',
  'dither-matrix',
];
const NEW_RAF_IDLE_COMPONENTS = [
  { id: 'phosphor-oscilloscope', requireActiveTicks: true },
  { id: 'pin-screen', requireActiveTicks: false, interact: true },
  { id: 'magnet-lines', requireActiveTicks: true },
  { id: 'radar-sweep', requireActiveTicks: true },
  { id: 'dither-matrix', requireActiveTicks: true },
];
const ELEMENT_JS_COMPONENTS = new Set(['elastic-slider', 'radial-launcher']);

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.txt': 'text/plain; charset=utf-8',
};

const EXTERNAL_FONT_HOSTS = new Set([
  'fonts.googleapis.com',
  'fonts.gstatic.com',
]);

const STUB_PATTERNS = [
  '// Synchronized overflow-hidden',
  '// DPR-scaled Float32Array',
  '// Spawn ',
];

const results = [];
const failures = [];
const warnings = [];

function recordPass(name, detail = '') {
  results.push({ ok: true, name, detail });
  console.log(`PASS  ${name}${detail ? ` — ${detail}` : ''}`);
}

function recordFail(name, detail = '') {
  results.push({ ok: false, name, detail });
  failures.push({ name, detail });
  console.error(`FAIL  ${name}${detail ? ` — ${detail}` : ''}`);
}

function recordWarn(msg) {
  warnings.push(msg);
  console.warn(`WARN  ${msg}`);
}

function assertCheck(condition, name, failDetail, passDetail = '') {
  if (condition) recordPass(name, passDetail);
  else recordFail(name, failDetail);
  return Boolean(condition);
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function walkFiles(dir, predicate) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.name === 'node_modules' || entry.name === '.git') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...walkFiles(full, predicate));
    } else if (!predicate || predicate(full)) {
      out.push(full);
    }
  }
  return out.sort();
}

function rel(p) {
  return path.relative(REPO_ROOT, p).split(path.sep).join('/');
}

function stripCssCommentsAndAnalyzeBraces(cssText) {
  let noComments = '';
  let depth = 0;
  let minDepth = 0;
  let unclosedComment = false;
  let unclosedString = false;
  let line = 1;
  let firstNegativeLine = null;

  for (let i = 0; i < cssText.length; i++) {
    const ch = cssText[i];
    const next = cssText[i + 1];

    if (ch === '\n') {
      line++;
      noComments += '\n';
      continue;
    }

    // Block comment
    if (ch === '/' && next === '*') {
      const end = cssText.indexOf('*/', i + 2);
      if (end === -1) {
        unclosedComment = true;
        break;
      }
      const slice = cssText.slice(i, end + 2);
      for (const c of slice) {
        if (c === '\n') {
          line++;
          noComments += '\n';
        }
      }
      i = end + 1;
      continue;
    }

    // Quoted string
    if (ch === '"' || ch === "'") {
      const quote = ch;
      noComments += ch;
      i++;
      let closed = false;
      while (i < cssText.length) {
        const sc = cssText[i];
        noComments += sc;
        if (sc === '\n') line++;
        if (sc === '\\') {
          if (i + 1 < cssText.length) {
            i++;
            noComments += cssText[i];
            if (cssText[i] === '\n') line++;
          }
        } else if (sc === quote) {
          closed = true;
          break;
        }
        i++;
      }
      if (!closed) unclosedString = true;
      continue;
    }

    noComments += ch;
    if (ch === '{') {
      depth++;
    } else if (ch === '}') {
      depth--;
      if (depth < minDepth) {
        minDepth = depth;
        if (firstNegativeLine === null) firstNegativeLine = line;
      }
    }
  }

  return { noComments, depth, minDepth, firstNegativeLine, unclosedComment, unclosedString };
}

function stripCommentsForAssetScan(content, ext) {
  if (ext === '.html') {
    return content.replace(/<!--[\s\S]*?-->/g, '');
  }
  if (ext === '.css') {
    return content.replace(/\/\*[\s\S]*?\*\//g, '');
  }
  // For .js/.mjs, remove block comments, HTML comments inside templates, and pure // comment lines
  // (avoiding naive // stripping inside strings/URLs/regexes).
  return content
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .split('\n')
    .filter((ln) => !/^\s*\/\//.test(ln))
    .join('\n');
}

function extractHtmlIds(htmlFragment) {
  const withoutComments = htmlFragment.replace(/<!--[\s\S]*?-->/g, '');
  const ids = [];
  // Match opening tags (excluding closing tags and declarations), scanning attributes for id="..."
  const tagRe = /<(?!\/|!|\?)[a-zA-Z][a-zA-Z0-9-]*\b([^>]*)>/g;
  let tagMatch;
  while ((tagMatch = tagRe.exec(withoutComments)) !== null) {
    const attrs = tagMatch[1];
    const idRe = /(?:^|\s)id\s*=\s*(?:"([^"]+)"|'([^']+)')/gi;
    let idMatch;
    while ((idMatch = idRe.exec(attrs)) !== null) {
      ids.push(idMatch[1] ?? idMatch[2]);
    }
  }
  return ids;
}

function isExternalFontUrl(urlStr) {
  try {
    const u = new URL(urlStr);
    return EXTERNAL_FONT_HOSTS.has(u.hostname);
  } catch {
    return false;
  }
}

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function validateSvgFile(filePath, { requireSquare64 = false, forbidText = false } = {}) {
  const issues = [];
  if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
    return ['file missing'];
  }
  const raw = fs.readFileSync(filePath, 'utf8');
  const trimmed = raw.trim();
  if (!trimmed) return ['file is empty'];

  if (!/^(?:<\?xml[\s\S]*?\?>\s*)?(?:<!--[\s\S]*?-->\s*)*<svg\b/i.test(trimmed)) {
    issues.push('must start with <svg (or XML declaration + <svg)');
  }
  if (!/<\/svg>(?:\s*<!--[\s\S]*?-->)*$/i.test(trimmed)) {
    issues.push('must close with </svg>');
  }

  // Strip XML comments and xmlns namespace declarations before checking external http(s):// refs
  const withoutComments = trimmed.replace(/<!--[\s\S]*?-->/g, '');
  const withoutXmlns = withoutComments.replace(/\bxmlns(?::[a-zA-Z0-9_-]+)?\s*=\s*(?:"[^"]*"|'[^']*')/gi, '');
  if (/https?:\/\//i.test(withoutXmlns)) {
    issues.push('contains external http(s):// URL');
  }

  if (requireSquare64) {
    const svgOpenMatch = withoutComments.match(/<svg\b[^>]*>/i);
    const vbMatch = svgOpenMatch?.[0].match(/\bviewBox\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
    const vbVal = (vbMatch?.[1] ?? vbMatch?.[2] ?? '').trim().replace(/\s+/g, ' ');
    if (vbVal !== '0 0 64 64') {
      issues.push(`viewBox="${vbVal || '(missing)'}", expected square "0 0 64 64"`);
    }
  }

  if (forbidText && /<text\b/i.test(withoutComments)) {
    issues.push('contains forbidden <text> element');
  }

  // Basic well-formed XML tag balance check (no external dependencies)
  const forTagCheck = withoutComments
    .replace(/<\?xml[\s\S]*?\?>/gi, '')
    .replace(/<!\[CDATA\[[\s\S]*?\]\]>/g, '')
    .replace(/(<style\b[^>]*>)[\s\S]*?(<\/style>)/gi, '$1$2');

  const tagRe = /<(\/?)([a-zA-Z_][\w:.-]*)(?:\s+(?:[^>"'/]|\/(?!>)|"[^"]*"|'[^']*')*)?\s*(\/?)>/g;
  const stack = [];
  let rootTag = null;
  let lastIndex = 0;
  let match;
  while ((match = tagRe.exec(forTagCheck)) !== null) {
    const between = forTagCheck.slice(lastIndex, match.index);
    if (between.includes('<')) {
      issues.push('malformed or unescaped < in SVG markup');
      break;
    }
    lastIndex = tagRe.lastIndex;
    const isClose = match[1] === '/';
    const tagName = match[2];
    const isSelfClosing = match[3] === '/';

    if (isClose) {
      if (stack.length === 0 || stack[stack.length - 1] !== tagName) {
        issues.push(`mismatched closing tag </${tagName}>`);
        break;
      }
      stack.pop();
    } else {
      if (!rootTag) rootTag = tagName.toLowerCase();
      if (!isSelfClosing) stack.push(tagName);
    }
  }
  if (issues.length === 0) {
    const trailing = forTagCheck.slice(lastIndex);
    if (trailing.includes('<')) issues.push('malformed trailing < in SVG markup');
    if (rootTag !== 'svg') issues.push(`root element is <${rootTag || 'none'}>, expected <svg>`);
    if (stack.length > 0) issues.push(`unclosed tag(s): ${stack.join(', ')}`);
  }

  return issues;
}

const MOBILE_VIEWPORTS = [
  { width: 320, height: 640 },
  { width: 375, height: 812 },
  { width: 412, height: 915 },
];

const MOBILE_OVERFLOW_COMPONENTS = [
  'dropdown',
  'elastic-slider',
  'magnification-dock',
  'meteors',
  'vu-meter',
  'rotary-knob',
  'toggle-bank',
  'mechanical-keys',
  'postage-stamps',
  'linen-postcard',
  'scratch-ticket',
  'thermal-receipt',
  'flip-dot-display',
  'spotlight-card',
  'tilted-card',
  'brutal-deck',
  ...NEW_13_COMPONENTS,
];

/* ============================================================================
 * A. Static Verification Checks
 * ============================================================================ */

async function runStaticChecks() {
  console.log('\n=== Static Checks ===');

  // 1. .nojekyll exists at repo root
  const nojekyllPath = path.join(REPO_ROOT, '.nojekyll');
  assertCheck(
    fs.existsSync(nojekyllPath) && fs.statSync(nojekyllPath).isFile(),
    'static:nojekyll',
    '.nojekyll missing at repository root',
    '.nojekyll exists'
  );

  // 2. Import src/core/registry.js and verify all 46 component folders & category counts
  const registryPath = path.join(REPO_ROOT, 'src', 'core', 'registry.js');
  let registryMod = null;
  let REGISTRY = [];
  let ORDER = [];
  try {
    registryMod = await import(pathToFileURL(registryPath).href);
    REGISTRY = Array.isArray(registryMod.REGISTRY) ? registryMod.REGISTRY : [];
    ORDER = Array.isArray(registryMod.ORDER) ? registryMod.ORDER : REGISTRY.map((r) => r.id);
    const hasDropdown = REGISTRY.some((r) => r.id === 'dropdown' && r.category === 'buttons-controls');
    const actualCats = {};
    for (const r of REGISTRY) {
      actualCats[r.category] = (actualCats[r.category] || 0) + 1;
    }
    const catMismatches = [];
    for (const [cat, expectedCount] of Object.entries(EXPECTED_CATEGORY_COUNTS)) {
      const got = actualCats[cat] || 0;
      if (got !== expectedCount) catMismatches.push(`${cat}: got ${got}, expected ${expectedCount}`);
    }
    for (const [cat, got] of Object.entries(actualCats)) {
      if (!(cat in EXPECTED_CATEGORY_COUNTS)) catMismatches.push(`unexpected category ${cat}: ${got}`);
    }
    assertCheck(
      REGISTRY.length === EXPECTED_COMPONENT_COUNT && hasDropdown,
      'static:registry-count',
      `Expected ${EXPECTED_COMPONENT_COUNT} REGISTRY entries including buttons-controls/dropdown, got ${REGISTRY.length} (hasDropdown=${hasDropdown})`,
      `${REGISTRY.length} components in REGISTRY (including buttons-controls/dropdown)`
    );
    assertCheck(
      catMismatches.length === 0,
      'static:registry-category-counts',
      catMismatches.join(', '),
      Object.entries(EXPECTED_CATEGORY_COUNTS).map(([k, v]) => `${k}=${v}`).join(', ')
    );
  } catch (err) {
    recordFail('static:registry-import', `Failed to import src/core/registry.js: ${err.message}`);
  }

  const registryIds = new Set();
  const duplicateRegIds = [];
  for (const entry of REGISTRY) {
    if (registryIds.has(entry.id)) duplicateRegIds.push(entry.id);
    registryIds.add(entry.id);
  }
  if (REGISTRY.length > 0) {
    assertCheck(
      duplicateRegIds.length === 0,
      'static:registry-unique-ids',
      `Duplicate IDs in REGISTRY: ${duplicateRegIds.join(', ')}`,
      'all REGISTRY IDs unique'
    );

    const missingFiles = [];
    const expectedFolders = new Set();
    for (const entry of REGISTRY) {
      const compDir = path.join(REPO_ROOT, 'src', 'components', entry.category, entry.id);
      expectedFolders.add(`${entry.category}/${entry.id}`);
      if (!fs.existsSync(compDir) || !fs.statSync(compDir).isDirectory()) {
        missingFiles.push(`missing folder src/components/${entry.category}/${entry.id}`);
        continue;
      }
      for (const reqFile of ['index.js', 'style.css']) {
        const fp = path.join(compDir, reqFile);
        if (!fs.existsSync(fp)) missingFiles.push(rel(fp));
      }
      if (ELEMENT_JS_COMPONENTS.has(entry.id)) {
        const elFp = path.join(compDir, 'element.js');
        if (!fs.existsSync(elFp)) missingFiles.push(rel(elFp));
      }
    }

    // Check for stray folders under src/components/<category>/<id>
    const extraFolders = [];
    const compRoot = path.join(REPO_ROOT, 'src', 'components');
    if (fs.existsSync(compRoot)) {
      for (const catEnt of fs.readdirSync(compRoot, { withFileTypes: true })) {
        if (!catEnt.isDirectory()) continue;
        const catDir = path.join(compRoot, catEnt.name);
        for (const idEnt of fs.readdirSync(catDir, { withFileTypes: true })) {
          if (!idEnt.isDirectory()) continue;
          const key = `${catEnt.name}/${idEnt.name}`;
          if (!expectedFolders.has(key)) extraFolders.push(key);
        }
      }
    }

    assertCheck(
      missingFiles.length === 0 && extraFolders.length === 0,
      'static:component-folders',
      [
        missingFiles.length ? `Missing: ${missingFiles.join(', ')}` : '',
        extraFolders.length ? `Unexpected: ${extraFolders.join(', ')}` : '',
      ].filter(Boolean).join(' | '),
      `all ${REGISTRY.length} folders + required files present`
    );
  }

  // 3. node --check on every .js and .mjs file under src/ and scripts/
  const jsFiles = [
    ...walkFiles(path.join(REPO_ROOT, 'src'), (f) => /\.(?:js|mjs)$/.test(f)),
    ...walkFiles(path.join(REPO_ROOT, 'scripts'), (f) => /\.(?:js|mjs)$/.test(f)),
  ];
  const syntaxFailures = [];
  for (const file of jsFiles) {
    try {
      execFileSync(process.execPath, ['--check', file], { stdio: 'pipe' });
    } catch (err) {
      const stderr = err.stderr?.toString().trim() || err.message;
      syntaxFailures.push(`${rel(file)}: ${stderr.split('\n')[0]}`);
    }
  }
  assertCheck(
    jsFiles.length > 0 && syntaxFailures.length === 0,
    'static:node-check',
    syntaxFailures.length ? syntaxFailures.join('; ') : 'No .js/.mjs files found',
    `${jsFiles.length} files passed node --check`
  );

  // 4. CSS checks under styles/ and src/
  const cssFiles = [
    ...walkFiles(path.join(REPO_ROOT, 'styles'), (f) => f.endsWith('.css')),
    ...walkFiles(path.join(REPO_ROOT, 'src'), (f) => f.endsWith('.css')),
  ];
  const cssBraceErrors = [];
  const cssNavStarErrors = [];
  const cssSpaceGroteskErrors = [];

  for (const file of cssFiles) {
    const content = fs.readFileSync(file, 'utf8');
    const analysis = stripCssCommentsAndAnalyzeBraces(content);
    if (analysis.depth !== 0 || analysis.minDepth < 0 || analysis.unclosedComment || analysis.unclosedString) {
      const reasons = [];
      if (analysis.depth !== 0) reasons.push(`final depth ${analysis.depth}`);
      if (analysis.minDepth < 0) reasons.push(`negative depth at line ${analysis.firstNegativeLine}`);
      if (analysis.unclosedComment) reasons.push('unclosed comment');
      if (analysis.unclosedString) reasons.push('unclosed string');
      cssBraceErrors.push(`${rel(file)} (${reasons.join(', ')})`);
    }
    if (/\.nav-item\.active\s+\.nav-star\b/.test(analysis.noComments)) {
      cssNavStarErrors.push(rel(file));
    }
    if (/Space\s+Grotesk/i.test(analysis.noComments)) {
      cssSpaceGroteskErrors.push(rel(file));
    }
  }

  assertCheck(
    cssFiles.length > 0 && cssBraceErrors.length === 0,
    'static:css-braces',
    cssBraceErrors.length ? cssBraceErrors.join('; ') : 'No .css files found',
    `${cssFiles.length} CSS files balanced`
  );
  assertCheck(
    cssNavStarErrors.length === 0,
    'static:css-nav-star-selector',
    `Broken .nav-item.active .nav-star descendant selector in: ${cssNavStarErrors.join(', ')}`,
    'no broken .nav-item.active .nav-star selector'
  );
  assertCheck(
    cssSpaceGroteskErrors.length === 0,
    'static:css-no-space-grotesk',
    `Stale Space Grotesk reference in: ${cssSpaceGroteskErrors.join(', ')}`,
    'zero stale Space Grotesk declarations'
  );

  // 5. Zero root-absolute local asset paths in index.html and src/
  const indexHtmlPath = path.join(REPO_ROOT, 'index.html');
  const indexHtml = fs.existsSync(indexHtmlPath) ? fs.readFileSync(indexHtmlPath, 'utf8') : '';
  const assetScanFiles = [
    ...(fs.existsSync(indexHtmlPath) ? [indexHtmlPath] : []),
    ...walkFiles(path.join(REPO_ROOT, 'src'), (f) => /\.(?:js|mjs|css|html)$/.test(f)),
  ];
  const rootAbsHits = [];
  const rootAbsRe = /(?:href|src)\s*=\s*["']\/(?!\/)/gi;
  for (const file of assetScanFiles) {
    const raw = fs.readFileSync(file, 'utf8');
    const cleaned = stripCommentsForAssetScan(raw, path.extname(file));
    let match;
    rootAbsRe.lastIndex = 0;
    while ((match = rootAbsRe.exec(cleaned)) !== null) {
      const snippet = cleaned.slice(match.index, Math.min(cleaned.length, match.index + 40)).replace(/\s+/g, ' ');
      rootAbsHits.push(`${rel(file)}: ${snippet}`);
    }
  }
  assertCheck(
    fs.existsSync(indexHtmlPath) && rootAbsHits.length === 0,
    'static:no-root-absolute-paths',
    !fs.existsSync(indexHtmlPath) ? 'index.html missing' : rootAbsHits.join(' | '),
    `checked ${assetScanFiles.length} files, 0 root-absolute local paths`
  );

  // 6. Unit-test highlightCode() directly (Bug 5)
  const codePanelPath = path.join(REPO_ROOT, 'src', 'core', 'code-panel.js');
  try {
    const codePanelMod = await import(pathToFileURL(codePanelPath).href);
    if (typeof codePanelMod.highlightCode !== 'function') {
      recordFail('static:highlight-code-unit', 'src/core/code-panel.js does not export highlightCode()');
    } else {
      const sample = 'const url = "https://example.com/a//b"; // comment';
      const out = codePanelMod.highlightCode(sample);
      const hasUrlInStr = /<span class="syn-str">[^<]*https:\/\/example\.com\/a\/\/b[^<]*<\/span>/.test(out);
      const hasCommentInCm = /<span class="syn-cm">[^<]*\/\/ comment[^<]*<\/span>/.test(out);
      const noNestedStrCm = !/<span class="syn-str">[^<]*<span class="syn-cm">/.test(out);
      assertCheck(
        hasUrlInStr && hasCommentInCm && noNestedStrCm,
        'static:highlight-code-unit',
        `Unexpected highlightCode output: ${out}`,
        'URL preserved in .syn-str and trailing // in .syn-cm'
      );
    }
  } catch (err) {
    recordFail('static:highlight-code-unit', `Import/run failed: ${err.message}`);
  }

  // 7. Import every component index.js and verify contract + unique IDs
  if (REGISTRY.length > 0) {
    const hadHTMLElement = 'HTMLElement' in globalThis;
    const prevHTMLElement = globalThis.HTMLElement;
    const hadCustomElements = 'customElements' in globalThis;
    const prevCustomElements = globalThis.customElements;
    const hadMatchMedia = 'matchMedia' in globalThis;
    const prevMatchMedia = globalThis.matchMedia;

    // Minimal browser API stubs so Custom Element element.js modules import cleanly in Node.
    if (!hadHTMLElement) globalThis.HTMLElement = class HTMLElement {};
    if (!hadCustomElements) {
      globalThis.customElements = {
        get: () => undefined,
        define: () => {},
      };
    }
    if (!hadMatchMedia) {
      globalThis.matchMedia = () => ({
        matches: false,
        addEventListener() {},
        removeEventListener() {},
      });
    }

    const contractErrors = [];
    const idOwners = new Map();
    const duplicateIds = [];

    const addIds = (owner, html) => {
      for (const id of extractHtmlIds(html)) {
        if (idOwners.has(id)) {
          duplicateIds.push(`${id} (${idOwners.get(id)} & ${owner})`);
        } else {
          idOwners.set(id, owner);
        }
      }
    };

    if (indexHtml) addIds('index.html', indexHtml);

    try {
      for (const entry of REGISTRY) {
        const modPath = path.join(REPO_ROOT, 'src', 'components', entry.category, entry.id, 'index.js');
        if (!fs.existsSync(modPath)) {
          contractErrors.push(`${entry.id}: missing index.js`);
          continue;
        }
        let mod;
        try {
          mod = await import(pathToFileURL(modPath).href);
        } catch (err) {
          contractErrors.push(`${entry.id}: import failed (${err.message})`);
          continue;
        }
        if (!mod.meta || typeof mod.meta !== 'object') {
          contractErrors.push(`${entry.id}: missing meta export`);
        } else {
          if (mod.meta.id !== entry.id) contractErrors.push(`${entry.id}: meta.id mismatch (${mod.meta.id})`);
          if (mod.meta.label !== entry.label) contractErrors.push(`${entry.id}: meta.label mismatch (${mod.meta.label})`);
          if (mod.meta.category !== entry.category) contractErrors.push(`${entry.id}: meta.category mismatch (${mod.meta.category})`);
        }
        if (typeof mod.template !== 'string' || !mod.template.trim()) {
          contractErrors.push(`${entry.id}: template must be non-empty string`);
        } else {
          // dynamic-island uses inline #isl-presets inside the stage (matching source monolith L5762-5823).
          const hasControls = entry.id === 'dynamic-island'
            ? /id\s*=\s*["']isl-presets["']/.test(mod.template) || /class\s*=\s*["'][^"']*\bcustomize-card\b/.test(mod.template)
            : /class\s*=\s*["'][^"']*\bcustomize-card\b/.test(mod.template);
          if (!hasControls) {
            contractErrors.push(
              entry.id === 'dynamic-island'
                ? `${entry.id}: template missing .customize-card or #isl-presets`
                : `${entry.id}: template missing .customize-card`
            );
          }
          if (!/class\s*=\s*["'][^"']*\bprops-table\b/.test(mod.template)) {
            contractErrors.push(`${entry.id}: template missing .props-table`);
          }
          addIds(entry.id, mod.template);
        }
        if (typeof mod.init !== 'function') {
          contractErrors.push(`${entry.id}: init must be a function`);
        }
      }
    } finally {
      if (!hadHTMLElement) delete globalThis.HTMLElement;
      else globalThis.HTMLElement = prevHTMLElement;
      if (!hadCustomElements) delete globalThis.customElements;
      else globalThis.customElements = prevCustomElements;
      if (!hadMatchMedia) delete globalThis.matchMedia;
      else globalThis.matchMedia = prevMatchMedia;
    }

    assertCheck(
      contractErrors.length === 0,
      'static:component-contracts',
      contractErrors.join(' | '),
      `all ${REGISTRY.length} components export valid meta/template/init (.props-table on all ${REGISTRY.length}; .customize-card on ${REGISTRY.length - 1}, inline #isl-presets on dynamic-island)`
    );
    assertCheck(
      duplicateIds.length === 0,
      'static:unique-html-ids',
      `Duplicate IDs: ${duplicateIds.join(', ')}`,
      `${idOwners.size} unique IDs across index.html + ${REGISTRY.length} templates`
    );
  }

  // 8. Brand Logo SVGs static check (true square 64x64 icon marks, NOT banners)
  const svgTargets = [
    path.join(REPO_ROOT, 'assets', 'logo.svg'),
    path.join(REPO_ROOT, 'assets', 'logo-dark.svg'),
    path.join(REPO_ROOT, 'assets', 'logo-mark.svg'),
  ];
  const svgErrors = [];
  for (const svgPath of svgTargets) {
    const errs = validateSvgFile(svgPath, { requireSquare64: true, forbidText: true });
    if (errs.length > 0) {
      svgErrors.push(`${rel(svgPath)}: ${errs.join('; ')}`);
    }
  }
  assertCheck(
    svgErrors.length === 0,
    'static:brand-svgs',
    svgErrors.join(' | '),
    'assets/logo.svg, assets/logo-dark.svg, and assets/logo-mark.svg are valid square 64x64 SVGs with 0 <text> tags and 0 external http(s):// refs'
  );

  // 9. LICENSE exists at repo root and contains MIT License
  const licensePath = path.join(REPO_ROOT, 'LICENSE');
  const licenseText = fs.existsSync(licensePath) && fs.statSync(licensePath).isFile()
    ? fs.readFileSync(licensePath, 'utf8')
    : '';
  assertCheck(
    Boolean(licenseText) && /\bMIT License\b/.test(licenseText),
    'static:license',
    !licenseText ? 'LICENSE missing at repository root' : 'LICENSE does not contain "MIT License"',
    'LICENSE exists and contains MIT License'
  );

  // 10. assets/preview.svg exists, is valid SVG, and has zero external http(s):// refs
  const previewSvgPath = path.join(REPO_ROOT, 'assets', 'preview.svg');
  const previewSvgErrors = validateSvgFile(previewSvgPath, { requireSquare64: false, forbidText: false });
  assertCheck(
    previewSvgErrors.length === 0,
    'static:preview-svg',
    previewSvgErrors.length ? `assets/preview.svg: ${previewSvgErrors.join('; ')}` : '',
    'assets/preview.svg is valid SVG with 0 external http(s):// refs'
  );

  // 11. README.md <picture> light/dark logo, preview.svg, LICENSE, live demo URL, and all 46 component deep-links
  const readmePath = path.join(REPO_ROOT, 'README.md');
  const readmeErrors = [];
  if (!fs.existsSync(readmePath) || !fs.statSync(readmePath).isFile()) {
    readmeErrors.push('README.md missing');
  } else {
    const readme = fs.readFileSync(readmePath, 'utf8');
    const pictureBlocks = readme.match(/<picture\b[\s\S]*?<\/picture>/gi) || [];
    const hasLogoPicture = pictureBlocks.some(
      (blk) => /(?:\.\/)?assets\/logo-dark\.svg\b/.test(blk) && /(?:\.\/)?assets\/logo\.svg\b/.test(blk)
    );
    if (!hasLogoPicture) {
      readmeErrors.push('missing <picture> block referencing both assets/logo-dark.svg and assets/logo.svg');
    }
    if (!/(?:\.\/)?assets\/preview\.svg\b/.test(readme)) {
      readmeErrors.push('missing reference to assets/preview.svg');
    }
    if (!/\bLICENSE\b/.test(readme)) {
      readmeErrors.push('missing reference to LICENSE');
    }
    if (!readme.includes('https://clashlex.github.io/VanillaBits/')) {
      readmeErrors.push('missing reference to https://clashlex.github.io/VanillaBits/');
    }
    const missingDeepLinks = [];
    const requiredIds = new Set([...REGISTRY.map((e) => e.id), 'dropdown', ...NEW_13_COMPONENTS]);
    for (const id of requiredIds) {
      const re = new RegExp(`https://clashlex\\.github\\.io/VanillaBits/#${escapeRegex(id)}(?![a-z0-9_-])`, 'i');
      if (!re.test(readme)) missingDeepLinks.push(id);
    }
    if (missingDeepLinks.length > 0) {
      readmeErrors.push(`missing deep-links for ${missingDeepLinks.length} component(s): ${missingDeepLinks.join(', ')}`);
    }
  }
  assertCheck(
    readmeErrors.length === 0,
    'static:readme',
    readmeErrors.join(' | '),
    `README.md has <picture> (logo-dark.svg + logo.svg), assets/preview.svg, LICENSE, live URL, and all ${REGISTRY.length} component deep-links`
  );

  // 12. index.html references relative ./assets/logo-mark.svg
  const hasRelativeLogoMark = /(?:href|src)\s*=\s*["']\.\/assets\/logo-mark\.svg["']/i.test(indexHtml);
  assertCheck(
    fs.existsSync(indexHtmlPath) && hasRelativeLogoMark,
    'static:index-logo-mark',
    'index.html missing relative ./assets/logo-mark.svg reference (favicon/brand)',
    'index.html references ./assets/logo-mark.svg'
  );

  return { REGISTRY, ORDER };
}

/* ============================================================================
 * B. Static HTTP Server (supports / and /VanillaBits/)
 * ============================================================================ */

function startStaticServer() {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      const reqUrl = new URL(req.url || '/', 'http://127.0.0.1');
      let pathname;
      try {
        pathname = decodeURIComponent(reqUrl.pathname);
      } catch {
        res.writeHead(400, { 'Content-Type': 'text/plain' });
        res.end('Bad Request');
        return;
      }

      if (pathname === SUBPATH_PREFIX) {
        res.writeHead(302, { Location: `${SUBPATH_PREFIX}/` });
        res.end();
        return;
      }

      if (pathname.startsWith(`${SUBPATH_PREFIX}/`)) {
        pathname = pathname.slice(SUBPATH_PREFIX.length);
      }

      if (pathname === '/') pathname = '/index.html';

      const targetPath = path.resolve(REPO_ROOT, `.${pathname}`);
      if (targetPath !== REPO_ROOT && !targetPath.startsWith(REPO_ROOT + path.sep)) {
        res.writeHead(403, { 'Content-Type': 'text/plain' });
        res.end('Forbidden');
        return;
      }

      fs.stat(targetPath, (err, stat) => {
        if (err || !stat.isFile()) {
          res.writeHead(404, { 'Content-Type': 'text/plain' });
          res.end(`Not Found: ${reqUrl.pathname}`);
          return;
        }
        const ext = path.extname(targetPath).toLowerCase();
        const contentType = MIME_TYPES[ext] || 'application/octet-stream';
        res.writeHead(200, {
          'Content-Type': contentType,
          'Cache-Control': 'no-store',
        });
        fs.createReadStream(targetPath).pipe(res);
      });
    });

    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, port: addr.port });
    });
  });
}

/* ============================================================================
 * C. Headless Chrome + Minimal CDP Client (Node 22 built-in WebSocket)
 * ============================================================================ */

async function launchChrome(userDataDir) {
  const args = [
    '--headless=new',
    '--no-sandbox',
    '--disable-gpu',
    '--disable-dev-shm-usage',
    '--remote-debugging-port=0',
    `--user-data-dir=${userDataDir}`,
    '--window-size=1440,900',
    'about:blank',
  ];

  const proc = spawn(CHROME_BIN, args, {
    stdio: ['ignore', 'ignore', 'pipe'],
  });

  const wsUrl = await new Promise((resolve, reject) => {
    let settled = false;
    let stderrBuf = '';

    const timer = setTimeout(() => {
      if (settled) return;
      // Fallback: check DevToolsActivePort file
      const portFile = path.join(userDataDir, 'DevToolsActivePort');
      if (fs.existsSync(portFile)) {
        const lines = fs.readFileSync(portFile, 'utf8').trim().split(/\r?\n/);
        if (lines.length >= 2) {
          settled = true;
          resolve(`ws://127.0.0.1:${lines[0]}${lines[1]}`);
          return;
        }
      }
      settled = true;
      reject(new Error(`Timed out waiting for Chrome DevTools URL. stderr:\n${stderrBuf}`));
    }, 15000);

    proc.stderr.on('data', (chunk) => {
      stderrBuf += chunk.toString();
      const match = stderrBuf.match(/DevTools listening on (ws:\/\/[^\s]+)/);
      if (match && !settled) {
        settled = true;
        clearTimeout(timer);
        resolve(match[1]);
      }
    });

    proc.on('error', (err) => {
      if (!settled) {
        settled = true;
        clearTimeout(timer);
        reject(err);
      }
    });

    proc.on('exit', (code, signal) => {
      if (!settled) {
        settled = true;
        clearTimeout(timer);
        reject(new Error(`Chrome exited early (code=${code}, signal=${signal}). stderr:\n${stderrBuf}`));
      }
    });
  });

  const debugPort = new URL(wsUrl).port;
  const targetsRes = await fetch(`http://127.0.0.1:${debugPort}/json/list`);
  if (!targetsRes.ok) throw new Error(`Failed to fetch /json/list: HTTP ${targetsRes.status}`);
  const targets = await targetsRes.json();
  let pageTarget = targets.find((t) => t.type === 'page' && t.webSocketDebuggerUrl);
  if (!pageTarget) {
    const newRes = await fetch(`http://127.0.0.1:${debugPort}/json/new?about:blank`, { method: 'PUT' });
    if (!newRes.ok) throw new Error(`Failed to create CDP page target: HTTP ${newRes.status}`);
    pageTarget = await newRes.json();
  }

  return { proc, pageWsUrl: pageTarget.webSocketDebuggerUrl };
}

class CdpClient {
  constructor(wsUrl) {
    this.wsUrl = wsUrl;
    this.ws = null;
    this.nextId = 1;
    this.pending = new Map();
    this.handlers = new Map();
  }

  async connect() {
    this.ws = new WebSocket(this.wsUrl);
    await new Promise((resolve, reject) => {
      const onOpen = () => {
        cleanup();
        resolve();
      };
      const onErr = (err) => {
        cleanup();
        reject(new Error(`CDP WebSocket error: ${err?.message || 'connection failed'}`));
      };
      const cleanup = () => {
        this.ws.removeEventListener('open', onOpen);
        this.ws.removeEventListener('error', onErr);
      };
      this.ws.addEventListener('open', onOpen);
      this.ws.addEventListener('error', onErr);
    });

    this.ws.addEventListener('message', (event) => {
      let msg;
      try {
        msg = JSON.parse(String(event.data));
      } catch {
        return;
      }
      if (typeof msg.id === 'number') {
        const entry = this.pending.get(msg.id);
        if (entry) {
          this.pending.delete(msg.id);
          if (msg.error) entry.reject(new Error(`${entry.method}: ${msg.error.message}`));
          else entry.resolve(msg.result);
        }
        return;
      }
      if (msg.method) {
        const list = this.handlers.get(msg.method);
        if (list) {
          for (const cb of list) cb(msg.params);
        }
      }
    });

    this.ws.addEventListener('close', () => {
      for (const [, entry] of this.pending) {
        entry.reject(new Error(`CDP socket closed while awaiting ${entry.method}`));
      }
      this.pending.clear();
    });
  }

  on(method, cb) {
    if (!this.handlers.has(method)) this.handlers.set(method, []);
    this.handlers.get(method).push(cb);
  }

  send(method, params = {}) {
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject, method });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  async evalJson(expression) {
    const res = await this.send('Runtime.evaluate', {
      expression,
      returnByValue: true,
      awaitPromise: true,
    });
    if (res.exceptionDetails) {
      const desc =
        res.exceptionDetails.exception?.description ||
        res.exceptionDetails.text ||
        'Runtime evaluation exception';
      throw new Error(desc);
    }
    return res.result?.value;
  }

  async waitFor(expression, timeoutMs = 10000, intervalMs = 50) {
    const deadline = Date.now() + timeoutMs;
    while (Date.now() < deadline) {
      const val = await this.evalJson(expression);
      if (val) return val;
      await sleep(intervalMs);
    }
    throw new Error(`Timed out after ${timeoutMs}ms waiting for: ${expression}`);
  }

  close() {
    if (this.ws && this.ws.readyState < WebSocket.CLOSING) {
      this.ws.close();
    }
  }
}

/* ============================================================================
 * D. Live Browser Verification Suite
 * ============================================================================ */

async function setViewport(cdp, width, height, { mobile = false, deviceScaleFactor = 1, waitMs = 150 } = {}) {
  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width,
    height,
    deviceScaleFactor,
    mobile,
  });
  await cdp.send('Emulation.setTouchEmulationEnabled', {
    enabled: Boolean(mobile),
    maxTouchPoints: mobile ? 5 : 1,
  });
  await cdp.evalJson(
    `new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(resolve, ${waitMs}))))`
  );
}

async function dispatchKey(cdp, { key, code, keyCode, text }) {
  const down = {
    type: 'keyDown',
    key,
    code,
    windowsVirtualKeyCode: keyCode,
    nativeVirtualKeyCode: keyCode,
  };
  if (text) down.text = text;
  await cdp.send('Input.dispatchKeyEvent', down);
  await cdp.send('Input.dispatchKeyEvent', {
    type: 'keyUp',
    key,
    code,
    windowsVirtualKeyCode: keyCode,
    nativeVirtualKeyCode: keyCode,
  });
}

async function dispatchMouseClick(cdp, x, y) {
  await cdp.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y, button: 'none' });
  await cdp.send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
  await cdp.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
}

async function runBrowserChecks(REGISTRY, ORDER) {
  console.log('\n=== Live Headless Chrome CDP Checks ===');

  let server = null;
  let chromeProc = null;
  let cdp = null;
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'vanillabits-verify-'));

  const errorEvents = [];
  const requestUrls = new Map();
  let logoMark200Count = 0;
  let currentPhase = 'boot';
  const pushError = (kind, message) => {
    errorEvents.push({ phase: currentPhase, kind, message });
  };

  try {
    const srv = await startStaticServer();
    server = srv.server;
    const baseSubpath = `http://127.0.0.1:${srv.port}${SUBPATH_PREFIX}/index.html`;
    const baseRoot = `http://127.0.0.1:${srv.port}/index.html`;

    const chrome = await launchChrome(userDataDir);
    chromeProc = chrome.proc;

    cdp = new CdpClient(chrome.pageWsUrl);
    await cdp.connect();

    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Network.enable');

    cdp.on('Runtime.consoleAPICalled', (params) => {
      if (params.type !== 'error') return;
      const text = (params.args || [])
        .map((a) => a.value ?? a.description ?? a.type)
        .join(' ');
      pushError('console.error', text);
    });

    cdp.on('Runtime.exceptionThrown', (params) => {
      const details = params.exceptionDetails || {};
      const msg = details.exception?.description || details.text || 'Uncaught exception';
      pushError('exception', msg);
    });

    cdp.on('Network.requestWillBeSent', (params) => {
      requestUrls.set(params.requestId, params.request?.url || '');
    });

    cdp.on('Network.responseReceived', (params) => {
      const status = params.response?.status ?? 0;
      const url = params.response?.url || requestUrls.get(params.requestId) || '';
      if (/\/assets\/logo-mark\.svg(?:$|\?)/.test(url) && status === 200) {
        logoMark200Count++;
      }
      if (status >= 400) {
        if (isExternalFontUrl(url)) {
          recordWarn(`External font HTTP ${status} ignored (${currentPhase}): ${url}`);
        } else {
          pushError('http', `HTTP ${status} for ${url}`);
        }
      }
    });

    cdp.on('Network.loadingFailed', (params) => {
      if (params.canceled) return;
      const url = requestUrls.get(params.requestId) || '';
      const errText = params.errorText || 'loading failed';
      if (isExternalFontUrl(url)) {
        recordWarn(`External font blocked/offline ignored (${currentPhase}): ${url} (${errText})`);
      } else {
        pushError('network', `${errText} for ${url || '(unknown url)'}`);
      }
    });

    // Establish clean desktop viewport (1280x800) before subpath boot
    await setViewport(cdp, 1280, 800, { mobile: false, waitMs: 50 });

    // Navigate to GitHub Pages subpath simulation
    currentPhase = 'subpath-boot';
    await cdp.send('Page.navigate', { url: baseSubpath });
    await cdp.waitFor(
      `(() => {
        const v = document.querySelector('#view-vu-meter.active');
        const c = v?.querySelector('pre code');
        return Boolean(v && c && c.dataset.raw && c.dataset.raw.length > 0);
      })()`,
      12000
    );
    await sleep(100);

    assertCheck(
      errorEvents.length === 0,
      'live:subpath-boot',
      errorEvents.map((e) => `[${e.kind}] ${e.message}`).join(' | '),
      `${SUBPATH_PREFIX}/index.html booted #view-vu-meter with 0 errors`
    );

    // 0b. Verify assets/logo-mark.svg loaded with HTTP 200 (and brand <img> rendered if present)
    currentPhase = 'logo-mark';
    const logoProbe = await cdp.evalJson(`(async () => {
      const el = document.querySelector('.topbar .brand-logo, .topbar .brand-mark');
      const isImg = el && el.tagName === 'IMG';
      const imgOk = !isImg || (el.complete && el.naturalWidth > 0);
      const r = await fetch('./assets/logo-mark.svg');
      return {
        foundEl: Boolean(el),
        tag: el?.tagName || null,
        imgOk,
        naturalWidth: isImg ? el.naturalWidth : null,
        fetchStatus: r.status,
        contentType: r.headers.get('content-type') || '',
      };
    })()`);
    assertCheck(
      (logoMark200Count > 0 || logoProbe.fetchStatus === 200) &&
        logoProbe.fetchStatus === 200 &&
        logoProbe.foundEl &&
        logoProbe.imgOk,
      'live:logo-mark-http200',
      `logoMark200Count=${logoMark200Count}, probe=${JSON.stringify(logoProbe)}`,
      `assets/logo-mark.svg HTTP 200 (network=${logoMark200Count}, fetch=${logoProbe.fetchStatus}, el=${logoProbe.tag})`
    );

    // 1. A11y fix: aria-label on #search-input and #cmd-input
    currentPhase = 'a11y';
    const a11y = await cdp.evalJson(`(() => ({
      search: document.getElementById('search-input')?.getAttribute('aria-label')?.trim() || '',
      cmd: document.getElementById('cmd-input')?.getAttribute('aria-label')?.trim() || '',
    }))()`);
    assertCheck(
      Boolean(a11y.search) && Boolean(a11y.cmd),
      'live:a11y-aria-labels',
      `search aria-label="${a11y.search}", cmd aria-label="${a11y.cmd}"`,
      `#search-input="${a11y.search}", #cmd-input="${a11y.cmd}"`
    );

    // 2. Bug 1: .nav-star visible on inactive saved item
    currentPhase = 'bug1-nav-star';
    const favBefore = await cdp.evalJson(`(() => {
      const btn = document.querySelector('#view-vu-meter .fav-btn');
      if (!btn) return { ok: false, reason: 'missing #view-vu-meter .fav-btn' };
      const wasPressed = btn.getAttribute('aria-pressed') === 'true';
      if (!wasPressed) btn.click();
      return { ok: true, pressed: btn.getAttribute('aria-pressed') };
    })()`);

    if (!favBefore.ok) {
      recordFail('live:bug1-nav-star', favBefore.reason);
    } else {
      await cdp.evalJson(`document.querySelector('.nav-item[data-view="cat-ear-buttons"]')?.click()`);
      await cdp.waitFor(`Boolean(document.querySelector('#view-cat-ear-buttons.active'))`, 10000);
      await sleep(60);

      const starStyle = await cdp.evalJson(`(() => {
        const item = document.querySelector('.nav-item[data-view="vu-meter"]');
        const star = item?.querySelector('.nav-star');
        if (!item || !star) return null;
        const cs = getComputedStyle(star);
        return {
          hasSavedAttr: item.hasAttribute('data-saved'),
          isActive: item.classList.contains('active'),
          width: cs.width,
          height: cs.height,
          display: cs.display,
        };
      })()`);

      assertCheck(
        Boolean(starStyle) &&
          starStyle.hasSavedAttr &&
          !starStyle.isActive &&
          starStyle.width === '6px' &&
          starStyle.height === '6px' &&
          starStyle.display !== 'none',
        'live:bug1-nav-star',
        `Unexpected inactive saved .nav-star state: ${JSON.stringify(starStyle)}`,
        `inactive vu-meter .nav-star rendered (${starStyle?.width}x${starStyle?.height}, display=${starStyle?.display})`
      );
    }

    // 3. Bug 3: HUD keyboard sync on ']' without mouse click
    currentPhase = 'bug3-hud-kbd';
    const beforeHud = await cdp.evalJson(`(() => {
      if (document.activeElement && typeof document.activeElement.blur === 'function') {
        document.activeElement.blur();
      }
      const active = document.querySelector('.view.active');
      return {
        id: active ? active.id.replace(/^view-/, '') : null,
        hud: document.getElementById('vb-top-hud')?.textContent || '',
      };
    })()`);

    await cdp.send('Input.dispatchKeyEvent', {
      type: 'keyDown',
      key: ']',
      text: ']',
      code: 'BracketRight',
      windowsVirtualKeyCode: 221,
      nativeVirtualKeyCode: 221,
    });
    await cdp.send('Input.dispatchKeyEvent', {
      type: 'keyUp',
      key: ']',
      code: 'BracketRight',
      windowsVirtualKeyCode: 221,
      nativeVirtualKeyCode: 221,
    });

    await cdp.waitFor(
      `(() => {
        const active = document.querySelector('.view.active');
        const id = active ? active.id.replace(/^view-/, '') : null;
        return Boolean(id && id !== ${JSON.stringify(beforeHud.id)});
      })()`,
      8000
    );
    await sleep(60);

    const afterHud = await cdp.evalJson(`(() => {
      const active = document.querySelector('.view.active');
      const id = active ? active.id.replace(/^view-/, '') : null;
      return {
        id,
        hud: document.getElementById('vb-top-hud')?.textContent || '',
        railName: active?.querySelector('.stage-hud-top .stage-hud-name')?.textContent || '',
      };
    })()`);

    const newIdx = ORDER.indexOf(afterHud.id) + 1;
    const expectedIdxToken = `IDX ${String(newIdx).padStart(2, '0')}/${ORDER.length}`;
    assertCheck(
      newIdx > 0 && afterHud.hud.includes(expectedIdxToken),
      'live:bug3-hud-kbd-sync',
      `After ']' (${beforeHud.id} -> ${afterHud.id}), #vb-top-hud="${afterHud.hud}", expected "${expectedIdxToken}"`,
      `${beforeHud.id} -> ${afterHud.id}; #vb-top-hud updated to "${afterHud.hud.trim()}"`
    );

    // 4. Visit ALL 46 components
    const allViewFailures = [];
    for (const entry of REGISTRY) {
      currentPhase = `component:${entry.id}`;
      const startErrCount = errorEvents.length;

      const clicked = await cdp.evalJson(`(() => {
        const btn = document.querySelector('.nav-item[data-view=${JSON.stringify(entry.id)}]');
        if (!btn) return false;
        btn.scrollIntoView({ block: 'center' });
        btn.click();
        return true;
      })()`);

      if (!clicked) {
        allViewFailures.push(`${entry.id}: sidebar .nav-item not found`);
        continue;
      }

      try {
        await cdp.waitFor(
          `(() => {
            const v = document.querySelector('#view-' + ${JSON.stringify(entry.id)} + '.active');
            const c = v?.querySelector('[data-panel="code"] pre code') || v?.querySelector('pre code');
            return Boolean(v && c && c.dataset.raw && c.dataset.raw.length > 0);
          })()`,
          10000
        );
      } catch (err) {
        allViewFailures.push(`${entry.id}: mount/code timeout (${err.message})`);
        continue;
      }

      await sleep(60);

      const raw = await cdp.evalJson(`(() => {
        const v = document.querySelector('#view-' + ${JSON.stringify(entry.id)});
        const c = v?.querySelector('[data-panel="code"] pre code') || v?.querySelector('pre code');
        return c?.dataset.raw || '';
      })()`);

      const viewErrs = errorEvents.slice(startErrCount);
      const issues = [];
      if (raw.length <= 250) issues.push(`raw.length=${raw.length} (expected >250)`);
      if (!raw.includes('<style>')) issues.push('missing <style>');
      for (const stub of STUB_PATTERNS) {
        if (raw.includes(stub)) issues.push(`contains stub "${stub}"`);
      }
      if (raw.includes('<!-- Analog VU Meter (') && !raw.includes('<style>')) {
        issues.push('contains VU Meter stub without <style>');
      }
      if (viewErrs.length > 0) {
        issues.push(viewErrs.map((e) => `[${e.kind}] ${e.message}`).join('; '));
      }

      if (issues.length > 0) {
        allViewFailures.push(`${entry.id}: ${issues.join(' | ')}`);
      }
    }

    assertCheck(
      allViewFailures.length === 0,
      'live:all-46-components',
      allViewFailures.join(' || '),
      `visited all ${REGISTRY.length} components: complete code snippets, 0 stubs, 0 errors`
    );

    // 5. Bug 2: Code tab freshness & highlighting
    const bug2Targets = [
      { id: 'cat-ear-buttons', actionExpr: `(() => { const el = document.querySelector('#ce-show-label'); if (!el) return 'missing #ce-show-label'; el.click(); return 'toggled #ce-show-label'; })()` },
      { id: 'magnetic-button', actionExpr: `(() => { const el = document.querySelector('#mag-style .pill-opt:not(.active)'); if (!el) return 'missing inactive #mag-style .pill-opt'; el.click(); return 'clicked #mag-style pill'; })()` },
      { id: 'spotlight-card', actionExpr: `(() => { const el = document.querySelector('#spot-shape .pill-opt:not(.active)'); if (!el) return 'missing inactive #spot-shape .pill-opt'; el.click(); return 'clicked #spot-shape pill'; })()` },
    ];

    for (const target of bug2Targets) {
      currentPhase = `bug2:${target.id}`;
      await cdp.evalJson(`document.querySelector('.nav-item[data-view=${JSON.stringify(target.id)}]')?.click()`);
      await cdp.waitFor(`Boolean(document.querySelector('#view-${target.id}.active'))`, 10000);
      await cdp.evalJson(`document.querySelector('#view-${target.id} [data-tab="code"]')?.click()`);
      await cdp.waitFor(`(() => {
        const panel = document.querySelector('#view-${target.id} [data-panel="code"]');
        const code = panel?.querySelector('pre code');
        return Boolean(panel && !panel.hidden && code && code.dataset.raw);
      })()`, 8000);
      await sleep(60);

      const before = await cdp.evalJson(`(() => {
        const code = document.querySelector('#view-${target.id} [data-panel="code"] pre code');
        return {
          raw: code?.dataset.raw || '',
          tagOrKwSpans: code ? code.querySelectorAll('.syn-tag, .syn-kw').length : 0,
        };
      })()`);

      if (before.tagOrKwSpans === 0) {
        recordFail(`live:bug2-${target.id}`, 'Initial Code tab missing .syn-tag/.syn-kw highlight spans');
        continue;
      }

      const actionResult = await cdp.evalJson(target.actionExpr);
      if (actionResult.startsWith('missing ')) {
        recordFail(`live:bug2-${target.id}`, actionResult);
        continue;
      }

      let changed = false;
      try {
        await cdp.waitFor(`(() => {
          const code = document.querySelector('#view-${target.id} [data-panel="code"] pre code');
          return Boolean(code && code.dataset.raw !== ${JSON.stringify(before.raw)});
        })()`, 2500);
        changed = true;
      } catch {
        changed = false;
      }

      const after = await cdp.evalJson(`(() => {
        const code = document.querySelector('#view-${target.id} [data-panel="code"] pre code');
        return {
          rawLen: code?.dataset.raw?.length || 0,
          spans: code ? code.querySelectorAll('.syn-tag, .syn-kw, .syn-str').length : 0,
        };
      })()`);

      assertCheck(
        changed && after.spans > 0,
        `live:bug2-${target.id}`,
        `action="${actionResult}", changed=${changed}, afterSpans=${after.spans}`,
        `${actionResult}; dataset.raw updated (len ${before.raw.length} -> ${after.rawLen}) with ${after.spans} highlight spans`
      );

      // Return to Preview tab so view state stays clean
      await cdp.evalJson(`document.querySelector('#view-${target.id} [data-tab="preview"]')?.click()`);
    }

    // 6. Bug 4: rAF idling when navigating away
    currentPhase = 'bug4-raf';
    await cdp.evalJson(`(() => {
      if (!window.__vbOrigRaf) {
        window.__vbOrigRaf = window.requestAnimationFrame.bind(window);
        window.__vbRafCount = 0;
        window.requestAnimationFrame = function(cb) {
          window.__vbRafCount++;
          return window.__vbOrigRaf(cb);
        };
      }
    })()`);

    // 6a. flickering-grid
    await cdp.evalJson(`document.querySelector('.nav-item[data-view="flickering-grid"]')?.click()`);
    await cdp.waitFor(`Boolean(document.querySelector('#view-flickering-grid.active'))`, 10000);
    await sleep(100);
    await cdp.evalJson(`window.__vbRafCount = 0`);
    await sleep(250);
    const fgActiveTicks = await cdp.evalJson(`window.__vbRafCount`);

    await cdp.evalJson(`document.querySelector('.nav-item[data-view="shiny-text"]')?.click()`);
    await cdp.waitFor(`Boolean(document.querySelector('#view-shiny-text.active'))`, 10000);
    await sleep(120);
    await cdp.evalJson(`window.__vbRafCount = 0`);
    await sleep(250);
    const fgIdleTicks = await cdp.evalJson(`window.__vbRafCount`);

    assertCheck(
      fgActiveTicks > 0 && fgIdleTicks === 0,
      'live:bug4-raf-flickering-grid',
      `activeTicks=${fgActiveTicks} (expected >0), idleTicksAfterLeave=${fgIdleTicks} (expected 0)`,
      `active=${fgActiveTicks} ticks, after leaving to shiny-text=0 ticks`
    );

    // 6b. spotlight-card with #spot-ambient enabled
    await cdp.evalJson(`document.querySelector('.nav-item[data-view="spotlight-card"]')?.click()`);
    await cdp.waitFor(`Boolean(document.querySelector('#view-spotlight-card.active'))`, 10000);
    const ambientState = await cdp.evalJson(`(() => {
      const cb = document.getElementById('spot-ambient');
      if (!cb) return { ok: false, reason: 'missing #spot-ambient' };
      if (!cb.checked) cb.click();
      return { ok: cb.checked };
    })()`);

    if (!ambientState.ok) {
      recordFail('live:bug4-raf-spotlight-card', ambientState.reason || 'could not enable #spot-ambient');
    } else {
      await sleep(100);
      await cdp.evalJson(`window.__vbRafCount = 0`);
      await sleep(250);
      const spotActiveTicks = await cdp.evalJson(`window.__vbRafCount`);

      await cdp.evalJson(`document.querySelector('.nav-item[data-view="shiny-text"]')?.click()`);
      await cdp.waitFor(`Boolean(document.querySelector('#view-shiny-text.active'))`, 10000);
      await sleep(120);
      await cdp.evalJson(`window.__vbRafCount = 0`);
      await sleep(250);
      const spotIdleTicks = await cdp.evalJson(`window.__vbRafCount`);

      assertCheck(
        spotActiveTicks > 0 && spotIdleTicks === 0,
        'live:bug4-raf-spotlight-card',
        `activeTicks=${spotActiveTicks} (expected >0), idleTicksAfterLeave=${spotIdleTicks} (expected 0)`,
        `ambient active=${spotActiveTicks} ticks, after leaving to shiny-text=0 ticks`
      );
    }

    // 6b-2. New canvas/animated components rAF idling check (Bug 4)
    for (const target of NEW_RAF_IDLE_COMPONENTS) {
      currentPhase = `bug4-raf:${target.id}`;
      const navOk = await cdp.evalJson(`(() => {
        const btn = document.querySelector('.nav-item[data-view=${JSON.stringify(target.id)}]');
        if (!btn) return false;
        btn.scrollIntoView({ block: 'center' });
        btn.click();
        return true;
      })()`);
      if (!navOk) {
        recordFail(`live:bug4-raf-${target.id}`, `missing sidebar .nav-item[data-view="${target.id}"]`);
        continue;
      }
      await cdp.waitFor(`Boolean(document.querySelector('#view-${target.id}.active'))`, 10000);
      await sleep(100);

      if (target.interact) {
        await cdp.evalJson(`(() => {
          const view = document.querySelector('#view-${target.id}');
          const canvas = view?.querySelector('.stage canvas');
          if (canvas) {
            const r = canvas.getBoundingClientRect();
            const ev = new PointerEvent('pointermove', {
              clientX: r.left + r.width * 0.5,
              clientY: r.top + r.height * 0.5,
              bubbles: true,
            });
            canvas.dispatchEvent(ev);
          }
          const stampBtn = [...(view?.querySelectorAll('.stage button') || [])].find((b) =>
            /vb|wave|ring/i.test((b.textContent || '').trim())
          );
          if (stampBtn) stampBtn.click();
        })()`);
        await sleep(50);
      }

      await cdp.evalJson(`window.__vbRafCount = 0`);
      await sleep(250);
      const activeTicks = await cdp.evalJson(`window.__vbRafCount`);

      await cdp.evalJson(`document.querySelector('.nav-item[data-view="shiny-text"]')?.click()`);
      await cdp.waitFor(`Boolean(document.querySelector('#view-shiny-text.active'))`, 10000);
      await sleep(150);
      await cdp.evalJson(`window.__vbRafCount = 0`);
      await sleep(250);
      const idleTicks = await cdp.evalJson(`window.__vbRafCount`);

      const ok = target.requireActiveTicks
        ? activeTicks > 0 && idleTicks === 0
        : idleTicks === 0;
      assertCheck(
        ok,
        `live:bug4-raf-${target.id}`,
        `activeTicks=${activeTicks}${target.requireActiveTicks ? ' (expected >0)' : ''}, idleTicksAfterLeave=${idleTicks} (expected 0)`,
        `active=${activeTicks} ticks, after leaving to shiny-text=0 ticks`
      );
    }

    // 6c. Revamped <elastic-slider> CDP checks
    currentPhase = 'elastic-slider-revamp';
    {
      const esErrStart = errorEvents.length;
      const esIssues = [];
      await cdp.evalJson(`document.querySelector('.nav-item[data-view="elastic-slider"]')?.click()`);
      await cdp.waitFor(
        `(() => {
          const v = document.querySelector('#view-elastic-slider.active');
          const c = v?.querySelector('[data-panel="code"] pre code') || v?.querySelector('pre code');
          return Boolean(v && c && c.dataset.raw && c.dataset.raw.length > 0);
        })()`,
        10000
      );
      await sleep(80);

      // Observed attributes check
      const obsAttrs = await cdp.evalJson(`(() => {
        const Cls = customElements.get('elastic-slider');
        return Cls && Array.isArray(Cls.observedAttributes) ? Cls.observedAttributes : [];
      })()`);
      if (!obsAttrs.includes('value-position')) {
        esIssues.push(`observedAttributes missing "value-position" (got [${obsAttrs.join(', ')}])`);
      }
      if (!obsAttrs.includes('jump-to-click')) {
        esIssues.push(`observedAttributes missing "jump-to-click" (got [${obsAttrs.join(', ')}])`);
      }

      // value-position="tooltip" and value-position="bottom"
      const vpCheck = await cdp.evalJson(`(async () => {
        const view = document.querySelector('#view-elastic-slider');
        const slider = view?.querySelector('.stage elastic-slider');
        if (!slider) return { ok: false, reason: 'missing stage elastic-slider' };
        const orig = slider.getAttribute('value-position');
        const setMode = (mode) => {
          const pill = [...view.querySelectorAll('.customize-card .pill-opt')]
            .find((p) => (p.dataset.val || p.textContent || '').trim().toLowerCase() === mode);
          if (pill) pill.click();
          else slider.setAttribute('value-position', mode);
        };
        setMode('tooltip');
        await new Promise((r) => requestAnimationFrame(r));
        const tooltipAttr = slider.getAttribute('value-position');
        const tooltipRect = slider.getBoundingClientRect();

        setMode('bottom');
        await new Promise((r) => requestAnimationFrame(r));
        const bottomAttr = slider.getAttribute('value-position');
        const bottomRect = slider.getBoundingClientRect();

        setMode(orig || 'top');
        await new Promise((r) => requestAnimationFrame(r));
        return {
          ok: true,
          tooltipAttr,
          tooltipH: tooltipRect.height,
          bottomAttr,
          bottomH: bottomRect.height,
        };
      })()`);
      if (!vpCheck.ok) {
        esIssues.push(vpCheck.reason || 'value-position check failed');
      } else {
        if (vpCheck.tooltipAttr !== 'tooltip' || !(vpCheck.tooltipH > 0)) {
          esIssues.push(`value-position="tooltip" failed (attr=${vpCheck.tooltipAttr}, h=${vpCheck.tooltipH})`);
        }
        if (vpCheck.bottomAttr !== 'bottom' || !(vpCheck.bottomH > 0)) {
          esIssues.push(`value-position="bottom" failed (attr=${vpCheck.bottomAttr}, h=${vpCheck.bottomH})`);
        }
      }

      // stepped="false" (smooth fractional) vs stepped + step="10" (snaps to multiples of 10)
      const testSliderRect = await cdp.evalJson(`(async () => {
        const stage = document.querySelector('#view-elastic-slider .stage');
        if (!stage) return null;
        document.getElementById('vb-test-es')?.remove();
        const el = document.createElement('elastic-slider');
        el.id = 'vb-test-es';
        el.setAttribute('min', '0');
        el.setAttribute('max', '100');
        el.setAttribute('value', '50');
        el.setAttribute('step', '10');
        el.setAttribute('stepped', 'false');
        el.style.cssText = 'width: 300px; max-width: 100%; display: block; margin-top: 12px;';
        stage.appendChild(el);
        el.scrollIntoView({ block: 'center' });
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        const hit = el.shadowRoot?.querySelector('.hit') || el;
        const r = hit.getBoundingClientRect();
        return { left: r.left, top: r.top, width: r.width, height: r.height };
      })()`);

      if (!testSliderRect || !(testSliderRect.width > 50)) {
        esIssues.push('failed to mount temporary elastic-slider for stepped/smooth verification');
      } else {
        const clickX = testSliderRect.left + testSliderRect.width * 0.337;
        const clickY = testSliderRect.top + testSliderRect.height / 2;
        await dispatchMouseClick(cdp, clickX, clickY);
        await sleep(60);
        const smoothVal = await cdp.evalJson(`Number(document.getElementById('vb-test-es')?.value)`);

        await cdp.evalJson(`(() => {
          const el = document.getElementById('vb-test-es');
          if (!el) return;
          el.setAttribute('stepped', '');
          el.setAttribute('step', '10');
          el.value = 50;
        })()`);
        await sleep(40);
        await dispatchMouseClick(cdp, clickX, clickY);
        await sleep(60);
        const steppedVal = await cdp.evalJson(`(() => {
          const el = document.getElementById('vb-test-es');
          const v = Number(el?.value);
          el?.remove();
          return v;
        })()`);

        const smoothOk =
          Number.isFinite(smoothVal) &&
          smoothVal > 20 &&
          smoothVal < 48 &&
          Math.abs(smoothVal % 10) > 0.2;
        const steppedOk =
          Number.isFinite(steppedVal) &&
          steppedVal >= 20 &&
          steppedVal <= 40 &&
          Math.abs(steppedVal % 10) < 0.001;
        if (!smoothOk) {
          esIssues.push(`stepped="false" did not produce smooth non-stepped value (got ${smoothVal} at 33.7%)`);
        }
        if (!steppedOk) {
          esIssues.push(`stepped + step="10" did not snap to multiple of 10 (got ${steppedVal} at 33.7%)`);
        }
      }

      // .es-player computed overflow must NOT be 'hidden', and customize sliders must NOT be dimmed at rest
      const esStyleProbe = await cdp.evalJson(`(() => {
        const view = document.querySelector('#view-elastic-slider');
        const player = view?.querySelector('.es-player');
        const pcs = player ? getComputedStyle(player) : null;
        const sliders = [...(view?.querySelectorAll('.customize-card elastic-slider') || [])];
        const dimmed = [];
        for (const s of sliders) {
          const row = s.shadowRoot?.querySelector('.row') || s;
          const op = getComputedStyle(row).opacity;
          if (op !== '1') dimmed.push({ id: s.id || '(no-id)', opacity: op });
        }
        return {
          hasPlayer: Boolean(player),
          overflow: pcs?.overflow || null,
          overflowX: pcs?.overflowX || null,
          overflowY: pcs?.overflowY || null,
          sliderCount: sliders.length,
          dimmed,
        };
      })()`);

      if (!esStyleProbe.hasPlayer) {
        esIssues.push('missing #view-elastic-slider .es-player');
      } else if (
        esStyleProbe.overflow === 'hidden' ||
        esStyleProbe.overflowX === 'hidden' ||
        esStyleProbe.overflowY === 'hidden'
      ) {
        esIssues.push(
          `.es-player has overflow hidden (overflow=${esStyleProbe.overflow}, x=${esStyleProbe.overflowX}, y=${esStyleProbe.overflowY})`
        );
      }
      if (esStyleProbe.sliderCount === 0) {
        esIssues.push('no .customize-card elastic-slider found on elastic-slider view');
      } else if (esStyleProbe.dimmed.length > 0) {
        esIssues.push(`customize sliders dimmed at rest: ${JSON.stringify(esStyleProbe.dimmed)}`);
      }

      const esErrs = errorEvents.slice(esErrStart);
      if (esErrs.length > 0) {
        esIssues.push(esErrs.map((e) => `[${e.kind}] ${e.message}`).join('; '));
      }

      assertCheck(
        esIssues.length === 0,
        'live:elastic-slider-revamp',
        esIssues.join(' | '),
        `observedAttributes OK, value-position tooltip/bottom OK, smooth vs stepped=10 OK, .es-player overflow=${esStyleProbe.overflow}, ${esStyleProbe.sliderCount} customize sliders opacity=1`
      );
    }

    // 6d. New dropdown component CDP checks
    currentPhase = 'dropdown-component';
    {
      const ddErrStart = errorEvents.length;
      const ddIssues = [];
      const ddNavOk = await cdp.evalJson(`(() => {
        const btn = document.querySelector('.nav-item[data-view="dropdown"]');
        if (!btn) return false;
        btn.scrollIntoView({ block: 'center' });
        btn.click();
        return true;
      })()`);

      if (!ddNavOk) {
        ddIssues.push('missing sidebar .nav-item[data-view="dropdown"]');
      } else {
        await cdp.waitFor(
          `(() => {
            const v = document.querySelector('#view-dropdown.active');
            const c = v?.querySelector('[data-panel="code"] pre code') || v?.querySelector('pre code');
            return Boolean(v && c && c.dataset.raw && c.dataset.raw.length > 0);
          })()`,
          10000
        );
        await sleep(80);

        // Open trigger
        const openProbe = await cdp.evalJson(`(async () => {
          const view = document.querySelector('#view-dropdown');
          const trigger = view?.querySelector('.bt-dd-trigger');
          const menu = view?.querySelector('.bt-dd-menu');
          if (!trigger || !menu) return { ok: false, reason: 'missing .bt-dd-trigger or .bt-dd-menu' };
          const beforeText = trigger.textContent.trim();
          const beforeSelected = menu.querySelector('[role="option"][aria-selected="true"]')?.textContent?.trim() || '';
          trigger.scrollIntoView({ block: 'center' });
          trigger.click();
          await new Promise((r) => setTimeout(r, 220));
          const cs = getComputedStyle(menu);
          const rect = menu.getBoundingClientRect();
          return {
            ok: true,
            expanded: trigger.getAttribute('aria-expanded'),
            display: cs.display,
            visibility: cs.visibility,
            opacity: parseFloat(cs.opacity),
            height: rect.height,
            beforeText,
            beforeSelected,
          };
        })()`);

        if (!openProbe.ok) {
          ddIssues.push(openProbe.reason);
        } else {
          if (openProbe.expanded !== 'true') {
            ddIssues.push(`trigger aria-expanded="${openProbe.expanded}" after click (expected "true")`);
          }
          if (
            openProbe.display === 'none' ||
            openProbe.visibility === 'hidden' ||
            !(openProbe.opacity > 0.5) ||
            !(openProbe.height > 80)
          ) {
            ddIssues.push(
              `.bt-dd-menu not visibly open (display=${openProbe.display}, vis=${openProbe.visibility}, op=${openProbe.opacity}, h=${openProbe.height?.toFixed(1)})`
            );
          }

          // Keyboard navigation: ArrowDown + Enter
          await dispatchKey(cdp, { key: 'ArrowDown', code: 'ArrowDown', keyCode: 40 });
          await sleep(60);
          await dispatchKey(cdp, { key: 'Enter', code: 'Enter', keyCode: 13 });
          await sleep(180);

          const kbdProbe = await cdp.evalJson(`(() => {
            const view = document.querySelector('#view-dropdown');
            const trigger = view?.querySelector('.bt-dd-trigger');
            const menu = view?.querySelector('.bt-dd-menu');
            return {
              expanded: trigger?.getAttribute('aria-expanded') ?? null,
              afterText: trigger?.textContent?.trim() || '',
              afterSelected: menu?.querySelector('[role="option"][aria-selected="true"]')?.textContent?.trim() || '',
            };
          })()`);

          if (kbdProbe.expanded !== 'false') {
            ddIssues.push(`after ArrowDown+Enter aria-expanded="${kbdProbe.expanded}" (expected "false")`);
          }
          const selectionChanged =
            kbdProbe.afterText !== openProbe.beforeText ||
            (openProbe.beforeSelected && kbdProbe.afterSelected && kbdProbe.afterSelected !== openProbe.beforeSelected);
          if (!selectionChanged) {
            ddIssues.push(
              `ArrowDown+Enter did not update selection (before="${openProbe.beforeText}", after="${kbdProbe.afterText}")`
            );
          }

          // Searchable filter input when enabled
          const searchProbe = await cdp.evalJson(`(async () => {
            const view = document.querySelector('#view-dropdown');
            const card = view?.querySelector('.customize-card');
            let searchCb = card?.querySelector('#dd-searchable, #dd-search');
            if (!searchCb && card) {
              for (const row of card.querySelectorAll('.ctrl-row, label')) {
                if (/searchable/i.test(row.textContent || '')) {
                  searchCb = row.querySelector('input[type="checkbox"]');
                  if (searchCb) break;
                }
              }
            }
            if (!searchCb) return { ok: false, reason: 'missing Searchable checkbox in customize-card' };
            if (!searchCb.checked) {
              searchCb.click();
              await new Promise((r) => setTimeout(r, 60));
            }
            const trigger = view.querySelector('.bt-dd-trigger');
            if (trigger.getAttribute('aria-expanded') !== 'true') {
              trigger.click();
              await new Promise((r) => setTimeout(r, 220));
            }
            const menu = view.querySelector('.bt-dd-menu');
            const input = menu?.querySelector('.bt-dd-search, input[type="search"], input[type="text"], input');
            if (!input) return { ok: false, reason: 'missing .bt-dd-search input when Searchable enabled' };

            const visibleOptions = () =>
              [...menu.querySelectorAll('[role="option"]')].filter(
                (el) => !el.hidden && getComputedStyle(el).display !== 'none'
              );
            const initialOpts = visibleOptions();
            if (initialOpts.length < 2) {
              return { ok: false, reason: 'fewer than 2 visible options before filtering' };
            }

            // Pick a clean token from option labels that narrows results
            const texts = initialOpts.map((el) => (el.textContent || '').trim());
            let query = '';
            for (const t of texts) {
              const tokens = t.split(/[^a-zA-Z0-9]+/).filter((w) => w.length >= 3);
              for (const tok of tokens) {
                const matches = texts.filter((x) => x.toLowerCase().includes(tok.toLowerCase())).length;
                if (matches >= 1 && matches < texts.length) {
                  query = tok;
                  break;
                }
              }
              if (query) break;
            }
            if (!query) query = texts[texts.length - 1].slice(0, 4);

            input.focus();
            input.value = query;
            input.dispatchEvent(new Event('input', { bubbles: true }));
            await new Promise((r) => setTimeout(r, 80));
            const filteredCount = visibleOptions().length;

            // Reset filter
            input.value = '';
            input.dispatchEvent(new Event('input', { bubbles: true }));
            await new Promise((r) => setTimeout(r, 60));
            return {
              ok: true,
              query,
              initialCount: initialOpts.length,
              filteredCount,
            };
          })()`);

          if (!searchProbe.ok) {
            ddIssues.push(searchProbe.reason);
          } else if (!(searchProbe.filteredCount >= 1 && searchProbe.filteredCount < searchProbe.initialCount)) {
            ddIssues.push(
              `Searchable filter failed for query="${searchProbe.query}": ${searchProbe.initialCount} -> ${searchProbe.filteredCount}`
            );
          }

          // Close via Escape cleanly
          await dispatchKey(cdp, { key: 'Escape', code: 'Escape', keyCode: 27 });
          await sleep(120);
          const closedAfterEsc = await cdp.evalJson(
            `document.querySelector('#view-dropdown .bt-dd-trigger')?.getAttribute('aria-expanded')`
          );
          if (closedAfterEsc !== 'false') {
            ddIssues.push(`Escape did not close dropdown (aria-expanded="${closedAfterEsc}")`);
          }
        }

        // Code tab verification (>500 chars, <style>, <script>, 0 stubs)
        const ddRaw = await cdp.evalJson(`(() => {
          const c = document.querySelector('#view-dropdown [data-panel="code"] pre code') || document.querySelector('#view-dropdown pre code');
          return c?.dataset.raw || '';
        })()`);
        if (ddRaw.length <= 500) ddIssues.push(`code raw.length=${ddRaw.length} (expected >500)`);
        if (!ddRaw.includes('<style>')) ddIssues.push('code missing <style>');
        if (!ddRaw.includes('<script>')) ddIssues.push('code missing <script>');
        for (const stub of STUB_PATTERNS) {
          if (ddRaw.includes(stub)) ddIssues.push(`code contains stub "${stub}"`);
        }
      }

      const ddErrs = errorEvents.slice(ddErrStart);
      if (ddErrs.length > 0) {
        ddIssues.push(ddErrs.map((e) => `[${e.kind}] ${e.message}`).join('; '));
      }

      assertCheck(
        ddIssues.length === 0,
        'live:dropdown-component',
        ddIssues.join(' | '),
        'trigger open, ArrowDown+Enter keyboard selection, Searchable live filtering, Escape close, standalone code >500 chars'
      );
    }

    // 6e. Revamped magnification-dock CDP checks
    currentPhase = 'magnification-dock-revamp';
    {
      const dockErrStart = errorEvents.length;
      const dockIssues = [];
      await cdp.evalJson(`document.querySelector('.nav-item[data-view="magnification-dock"]')?.click()`);
      await cdp.waitFor(
        `(() => {
          const v = document.querySelector('#view-magnification-dock.active');
          const c = v?.querySelector('[data-panel="code"] pre code') || v?.querySelector('pre code');
          return Boolean(v && c && c.dataset.raw && c.dataset.raw.length > 0);
        })()`,
        10000
      );
      await sleep(100);

      // Assert buttons render inside .vb-dock & Surface pill-set switches cleanly
      const dockSetup = await cdp.evalJson(`(async () => {
        const view = document.querySelector('#view-magnification-dock');
        const dock = view?.querySelector('.vb-dock');
        if (!dock) return { ok: false, reason: 'missing .vb-dock' };
        const btns = [...dock.querySelectorAll('button')];
        const validBtns = btns.filter((b) => {
          const r = b.getBoundingClientRect();
          return r.width > 16 && r.height > 16;
        });
        const pills = [...view.querySelectorAll('.customize-card .pill-set .pill-opt')];
        const surfaces = ['glass', 'obsidian', 'hardware'];
        const missingSurfaces = [];
        for (const s of surfaces) {
          const p = pills.find((el) => (el.dataset.val || el.textContent || '').trim().toLowerCase() === s);
          if (!p) {
            missingSurfaces.push(s);
            continue;
          }
          p.click();
          await new Promise((r) => requestAnimationFrame(r));
          if (!p.classList.contains('active')) {
            missingSurfaces.push(s + '(not-active)');
          }
        }
        dock.scrollIntoView({ block: 'center' });
        await new Promise((r) => requestAnimationFrame(r));
        const midBtn = btns[Math.floor(btns.length / 2)];
        const midRect = midBtn ? midBtn.getBoundingClientRect() : null;
        return {
          ok: true,
          btnCount: btns.length,
          validBtnCount: validBtns.length,
          missingSurfaces,
          midRect: midRect ? { x: midRect.left + midRect.width / 2, y: midRect.top + midRect.height / 2, w: midRect.width } : null,
        };
      })()`);

      if (!dockSetup.ok) {
        dockIssues.push(dockSetup.reason);
      } else {
        if (dockSetup.btnCount < 6 || dockSetup.validBtnCount !== dockSetup.btnCount) {
          dockIssues.push(`dock buttons invalid: total=${dockSetup.btnCount}, valid=${dockSetup.validBtnCount}`);
        }
        if (dockSetup.missingSurfaces.length > 0) {
          dockIssues.push(`Surface pills missing/inactive: ${dockSetup.missingSurfaces.join(', ')}`);
        }

        // Pointer move triggers magnification & 0 horizontal overflow at 1280x800
        if (dockSetup.midRect) {
          await cdp.evalJson(`window.__vbRafCount = 0`);
          await cdp.send('Input.dispatchMouseEvent', {
            type: 'mouseMoved',
            x: dockSetup.midRect.x,
            y: dockSetup.midRect.y,
            button: 'none',
          });
          await sleep(240);
          const mag1280 = await cdp.evalJson(`(() => {
            const btns = [...document.querySelectorAll('#view-magnification-dock .vb-dock button')];
            const mid = btns[Math.floor(btns.length / 2)];
            const r = mid?.getBoundingClientRect();
            return {
              magW: r ? r.width : 0,
              sw: document.documentElement.scrollWidth,
              iw: window.innerWidth,
              rafTicks: window.__vbRafCount || 0,
            };
          })()`);
          if (!(mag1280.magW > dockSetup.midRect.w + 3)) {
            dockIssues.push(
              `pointer move did not magnify tile at 1280x800 (restW=${dockSetup.midRect.w.toFixed(1)}, magW=${mag1280.magW.toFixed(1)})`
            );
          }
          if (mag1280.sw > mag1280.iw) {
            dockIssues.push(`horizontal overflow at 1280x800: scrollWidth=${mag1280.sw} > innerWidth=${mag1280.iw}`);
          }

          // Keyboard focus navigation
          await cdp.evalJson(`document.querySelector('#view-magnification-dock .vb-dock button')?.focus()`);
          await dispatchKey(cdp, { key: 'ArrowRight', code: 'ArrowRight', keyCode: 39 });
          await sleep(160);
          await cdp.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 5, y: 5, button: 'none' });
          await cdp.evalJson(`document.activeElement?.blur?.()`);
        }

        // Check magnification-dock at 375x812 (keyboard focus + 0 overflow)
        await setViewport(cdp, 375, 812, { mobile: true, waitMs: 180 });
        await cdp.evalJson(`(() => {
          const b = document.querySelector('#view-magnification-dock .vb-dock button');
          b?.scrollIntoView({ block: 'center' });
          b?.focus();
        })()`);
        await dispatchKey(cdp, { key: 'ArrowRight', code: 'ArrowRight', keyCode: 39 });
        await sleep(220);
        const dock375 = await cdp.evalJson(`(() => ({
          sw: document.documentElement.scrollWidth,
          iw: window.innerWidth,
        }))()`);
        if (dock375.sw > dock375.iw) {
          dockIssues.push(`horizontal overflow at 375x812: scrollWidth=${dock375.sw} > innerWidth=${dock375.iw}`);
        }
        await cdp.evalJson(`document.activeElement?.blur?.()`);
        await setViewport(cdp, 1280, 800, { mobile: false, waitMs: 150 });

        // Verify rAF idles to 0 after leaving magnification-dock
        const reHoverRect = await cdp.evalJson(`(() => {
          const b = document.querySelector('#view-magnification-dock .vb-dock button');
          const r = b?.getBoundingClientRect();
          return r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null;
        })()`);
        if (reHoverRect) {
          await cdp.send('Input.dispatchMouseEvent', {
            type: 'mouseMoved',
            x: reHoverRect.x,
            y: reHoverRect.y,
            button: 'none',
          });
          await sleep(60);
        }
        await cdp.evalJson(`document.querySelector('.nav-item[data-view="shiny-text"]')?.click()`);
        await cdp.waitFor(`Boolean(document.querySelector('#view-shiny-text.active'))`, 10000);
        await sleep(150);
        await cdp.evalJson(`window.__vbRafCount = 0`);
        await sleep(250);
        const dockIdleTicks = await cdp.evalJson(`window.__vbRafCount`);
        if (dockIdleTicks !== 0) {
          dockIssues.push(`rAF did not idle after leaving magnification-dock (idleTicks=${dockIdleTicks}, expected 0)`);
        }

        // Verify Code tab (>500 chars, <style>, <script>, 0 stubs)
        const dockRaw = await cdp.evalJson(`(() => {
          const c = document.querySelector('#view-magnification-dock [data-panel="code"] pre code') || document.querySelector('#code-dock');
          return c?.dataset.raw || '';
        })()`);
        if (dockRaw.length <= 500) dockIssues.push(`code raw.length=${dockRaw.length} (expected >500)`);
        if (!dockRaw.includes('<style>')) dockIssues.push('code missing <style>');
        if (!dockRaw.includes('<script>')) dockIssues.push('code missing <script>');
        for (const stub of STUB_PATTERNS) {
          if (dockRaw.includes(stub)) dockIssues.push(`code contains stub "${stub}"`);
        }
      }

      const dockErrs = errorEvents.slice(dockErrStart);
      if (dockErrs.length > 0) {
        dockIssues.push(dockErrs.map((e) => `[${e.kind}] ${e.message}`).join('; '));
      }

      assertCheck(
        dockIssues.length === 0,
        'live:magnification-dock-revamp',
        dockIssues.join(' | '),
        `${dockSetup.btnCount || 0} tiles, Hardware/Glass/Obsidian pills OK, magnification & keyboard OK at 1280 & 375, rAF idle=0, code >500 chars`
      );
    }

    // 7. Mobile Responsiveness & UI/UX Polish CDP checks (320x640, 375x812, 412x915)
    currentPhase = 'mobile-responsive';
    await cdp.evalJson(`document.querySelector('.nav-item[data-view="vu-meter"]')?.click()`);
    await cdp.waitFor(`Boolean(document.querySelector('#view-vu-meter.active'))`, 10000);
    await sleep(60);

    for (const vp of MOBILE_VIEWPORTS) {
      currentPhase = `mobile-layout:${vp.width}x${vp.height}`;
      await setViewport(cdp, vp.width, vp.height, { mobile: true, waitMs: 150 });
      const probe = await cdp.evalJson(`(() => {
        const iw = window.innerWidth;
        const sw = document.documentElement.scrollWidth;
        const topLeft = document.querySelector('.top-left')?.getBoundingClientRect();
        const topRight = document.querySelector('.top-right')?.getBoundingClientRect();
        const searchEl = document.getElementById('search-input') || document.querySelector('.search-input');
        const search = searchEl?.getBoundingClientRect();
        const searchPlaceholder = searchEl?.getAttribute('placeholder') || '';
        const brandEl = document.querySelector('.topbar .brand-logo, .topbar .brand-mark');
        const brandRect = brandEl?.getBoundingClientRect();
        const brandCs = brandEl ? getComputedStyle(brandEl) : null;
        const brandImgOk = !brandEl || brandEl.tagName !== 'IMG' || (brandEl.complete && brandEl.naturalWidth > 0);
        const soundBtn = document.getElementById('vb-sound');
        const soundIco = soundBtn?.querySelector('.btn-switch-ico, svg');
        const soundIcoRect = soundIco?.getBoundingClientRect();
        const soundIcoCs = soundIco ? getComputedStyle(soundIco) : null;
        const tabTrackRect = document.querySelector('.view.active .tab-track')?.getBoundingClientRect();
        const stageToolsRect = document.querySelector('.view.active .stage-tools')?.getBoundingClientRect();
        const aiBtn = document.querySelector('.view.active .ai-copy-btn');
        const aiBtnRect = aiBtn?.getBoundingClientRect();
        const aiVisibleText = aiBtn ? aiBtn.innerText.trim() : '';
        return {
          innerWidth: iw,
          scrollWidth: sw,
          topLeft: topLeft ? { left: topLeft.left, right: topLeft.right, width: topLeft.width } : null,
          topRight: topRight ? { left: topRight.left, right: topRight.right, width: topRight.width } : null,
          search: search ? { left: search.left, right: search.right, width: search.width, placeholder: searchPlaceholder } : null,
          brand: brandRect && brandCs ? {
            left: brandRect.left,
            right: brandRect.right,
            width: brandRect.width,
            height: brandRect.height,
            display: brandCs.display,
            visibility: brandCs.visibility,
            opacity: parseFloat(brandCs.opacity),
            imgOk: brandImgOk,
          } : null,
          soundIco: soundIcoRect && soundIcoCs ? {
            width: soundIcoRect.width,
            height: soundIcoRect.height,
            display: soundIcoCs.display,
            visibility: soundIcoCs.visibility,
            opacity: parseFloat(soundIcoCs.opacity),
          } : null,
          tabTrackH: tabTrackRect ? tabTrackRect.height : null,
          stageToolsH: stageToolsRect && stageToolsRect.width > 0 ? stageToolsRect.height : null,
          aiBtnH: aiBtnRect ? aiBtnRect.height : null,
          aiVisibleText,
        };
      })()`);

      const issues = [];
      if (probe.scrollWidth > probe.innerWidth) {
        issues.push(`horizontal overflow: scrollWidth=${probe.scrollWidth} > innerWidth=${probe.innerWidth}`);
      }
      if (!probe.topLeft || !probe.topRight) {
        issues.push('missing .top-left or .top-right');
      } else if (probe.topLeft.right > probe.topRight.left + 1) {
        issues.push(`.top-left/.top-right overlap: topLeft.right=${probe.topLeft.right.toFixed(1)} > topRight.left=${probe.topRight.left.toFixed(1)}`);
      }
      if (!probe.search) {
        issues.push('missing .search-input');
      } else {
        if (probe.search.right > probe.innerWidth + 0.5) {
          issues.push(`.search-input overflows viewport: right=${probe.search.right.toFixed(1)} > innerWidth=${probe.innerWidth}`);
        }
        if (probe.search.width < 60) {
          issues.push(`.search-input too narrow: width=${probe.search.width.toFixed(1)} < 60`);
        }
        if (vp.width === 375 || vp.width === 412) {
          if (!probe.search.placeholder || probe.search.placeholder.length > 12) {
            issues.push(`#search-input placeholder "${probe.search.placeholder}" len=${probe.search.placeholder.length} (expected 1..12 chars)`);
          }
        }
      }
      if (!probe.brand) {
        issues.push('missing .topbar .brand-logo / .brand-mark');
      } else {
        const visible = probe.brand.display !== 'none' && probe.brand.visibility !== 'hidden' && probe.brand.opacity > 0;
        if (!visible) issues.push(`brand mark hidden (display=${probe.brand.display}, vis=${probe.brand.visibility}, op=${probe.brand.opacity})`);
        if (!probe.brand.imgOk) issues.push('brand logo <img> failed to load');
        if (probe.brand.width < 20) issues.push(`brand mark width=${probe.brand.width.toFixed(1)} < 20`);
        if (probe.brand.left < -1 || probe.brand.right > probe.innerWidth + 1) {
          issues.push(`brand mark outside viewport: left=${probe.brand.left.toFixed(1)}, right=${probe.brand.right.toFixed(1)}`);
        }
      }

      if (vp.width === 375 || vp.width === 412) {
        if (!probe.soundIco) {
          issues.push('#vb-sound missing visible SVG icon (.btn-switch-ico or svg)');
        } else {
          const icoVisible =
            probe.soundIco.display !== 'none' &&
            probe.soundIco.visibility !== 'hidden' &&
            probe.soundIco.opacity > 0 &&
            probe.soundIco.width > 0 &&
            probe.soundIco.height > 0;
          if (!icoVisible) {
            issues.push(`#vb-sound icon not visible: ${JSON.stringify(probe.soundIco)}`);
          }
        }
        if (probe.tabTrackH === null || probe.aiBtnH === null) {
          issues.push(`missing mobile toolbar elements (tabTrackH=${probe.tabTrackH}, aiBtnH=${probe.aiBtnH})`);
        } else {
          const diffTab = Math.abs(probe.tabTrackH - probe.aiBtnH);
          if (diffTab > 2) {
            issues.push(`.tab-track height (${probe.tabTrackH.toFixed(1)}px) vs .ai-copy-btn height (${probe.aiBtnH.toFixed(1)}px) mismatch > 2px`);
          }
          if (probe.stageToolsH !== null && Math.abs(probe.stageToolsH - probe.aiBtnH) > 2) {
            issues.push(`.stage-tools height (${probe.stageToolsH.toFixed(1)}px) vs .ai-copy-btn height (${probe.aiBtnH.toFixed(1)}px) mismatch > 2px`);
          }
        }
        if (!probe.aiVisibleText || !/AI/i.test(probe.aiVisibleText)) {
          issues.push(`.ai-copy-btn missing visible AI label text (got "${probe.aiVisibleText}")`);
        }
      }

      assertCheck(
        issues.length === 0,
        `live:mobile-layout-${vp.width}x${vp.height}`,
        issues.join(' | '),
        `sw=${probe.scrollWidth}/${probe.innerWidth}, topLeft.r=${probe.topLeft?.right.toFixed(0)}<=topRight.l=${probe.topRight?.left.toFixed(0)}, search.w=${probe.search?.width.toFixed(0)} ("${probe.search?.placeholder}"), toolbar=${probe.tabTrackH?.toFixed(0)}px/${probe.aiBtnH?.toFixed(0)}px ("${probe.aiVisibleText}")`
      );
    }

    // 7b. At 375x812, check all 29 representative tactile, wide & new roadmap components for 0 horizontal overflow
    currentPhase = 'mobile-375-components';
    await setViewport(cdp, 375, 812, { mobile: true, waitMs: 150 });
    const mobileCompOverflows = [];
    for (const compId of MOBILE_OVERFLOW_COMPONENTS) {
      currentPhase = `mobile-375:${compId}`;
      const clicked = await cdp.evalJson(`(() => {
        const el =
          document.querySelector('.strip-pill[data-view=${JSON.stringify(compId)}]') ||
          document.querySelector('.nav-item[data-view=${JSON.stringify(compId)}]');
        if (!el) return false;
        el.click();
        return true;
      })()`);
      if (!clicked) {
        mobileCompOverflows.push(`${compId}: nav trigger missing`);
        continue;
      }
      try {
        await cdp.waitFor(
          `(() => {
            const v = document.querySelector('#view-' + ${JSON.stringify(compId)} + '.active');
            const c = v?.querySelector('[data-panel="code"] pre code') || v?.querySelector('pre code');
            return Boolean(v && c && c.dataset.raw && c.dataset.raw.length > 0);
          })()`,
          10000
        );
      } catch (err) {
        mobileCompOverflows.push(`${compId}: activation timeout (${err.message})`);
        continue;
      }
      await cdp.evalJson(`new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 60))))`);

      const ov = await cdp.evalJson(`(() => {
        const iw = window.innerWidth;
        const sw = document.documentElement.scrollWidth;
        if (sw <= iw) return { ok: true, iw, sw };
        const view = document.querySelector('#view-' + ${JSON.stringify(compId)});
        const offenders = [];
        if (view) {
          for (const el of view.querySelectorAll('*')) {
            const r = el.getBoundingClientRect();
            if (r.width > 0 && r.right > iw + 1) {
              const cls = typeof el.className === 'string' && el.className.trim()
                ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.')
                : '';
              offenders.push({ tag: el.tagName.toLowerCase() + cls, right: Math.round(r.right), width: Math.round(r.width) });
            }
          }
          offenders.sort((a, b) => b.right - a.right);
        }
        return { ok: false, iw, sw, topOffenders: offenders.slice(0, 3) };
      })()`);
      if (!ov.ok) {
        const detail = ov.topOffenders?.map((o) => `${o.tag}(r=${o.right},w=${o.width})`).join(', ') || '';
        mobileCompOverflows.push(`${compId}: scrollWidth=${ov.sw} > innerWidth=${ov.iw}${detail ? ` [${detail}]` : ''}`);
      }
    }
    assertCheck(
      mobileCompOverflows.length === 0,
      'live:mobile-375-components',
      mobileCompOverflows.join(' | '),
      `all ${MOBILE_OVERFLOW_COMPONENTS.length} components (including all 13 new roadmap components) had 0 horizontal overflow at 375x812`
    );

    // 8. Desktop Mode Switching CDP checks
    // 8a. Mobile -> Desktop (390x844 -> 980x800, fresh boot on mobile so .width-track mounts hidden)
    currentPhase = 'mode-mobile-to-desktop';
    await setViewport(cdp, 390, 844, { mobile: true, waitMs: 80 });
    await cdp.send('Page.navigate', { url: baseSubpath });
    await cdp.waitFor(
      `(() => {
        const v = document.querySelector('#view-vu-meter.active');
        const c = v?.querySelector('pre code');
        return Boolean(v && c && c.dataset.raw && c.dataset.raw.length > 0);
      })()`,
      12000
    );
    await sleep(80);

    const drawerOpenState = await cdp.evalJson(`(() => {
      const btn = document.getElementById('menu-open');
      if (!btn) return { ok: false, reason: 'missing #menu-open' };
      btn.click();
      const sb = document.getElementById('sidebar');
      const bd = document.getElementById('backdrop');
      return {
        ok: Boolean(sb?.classList.contains('open') && bd?.classList.contains('open')),
        sidebarOpen: Boolean(sb?.classList.contains('open')),
        backdropOpen: Boolean(bd?.classList.contains('open')),
      };
    })()`);

    await setViewport(cdp, 980, 800, { mobile: false, waitMs: 220 });
    // Allow .docs-pill opacity transition (150ms) to finish if triggered asynchronously
    try {
      await cdp.waitFor(
        `(() => {
          const pill = document.querySelector('.view.active .width-track .docs-pill');
          if (!pill) return false;
          const cs = getComputedStyle(pill);
          return cs.opacity === '1' && parseFloat(cs.width) > 0;
        })()`,
        600,
        40
      );
    } catch { /* inspect exact values below */ }

    const desktopAfterSwitch = await cdp.evalJson(`(() => {
      const sb = document.getElementById('sidebar');
      const bd = document.getElementById('backdrop');
      const topLeft = document.querySelector('.top-left')?.getBoundingClientRect();
      const topRight = document.querySelector('.top-right')?.getBoundingClientRect();
      const wt = document.querySelector('.view.active .width-track');
      const wtCs = wt ? getComputedStyle(wt) : null;
      const wtRect = wt ? wt.getBoundingClientRect() : null;
      const pill = wt?.querySelector('.docs-pill');
      const pillCs = pill ? getComputedStyle(pill) : null;
      return {
        sidebarOpen: Boolean(sb?.classList.contains('open')),
        backdropDisplay: bd ? getComputedStyle(bd).display : null,
        bodyOverflow: getComputedStyle(document.body).overflow,
        innerWidth: window.innerWidth,
        scrollWidth: document.documentElement.scrollWidth,
        topLeftRight: topLeft?.right ?? null,
        topRightLeft: topRight?.left ?? null,
        wtVisible: Boolean(wtCs && wtCs.display !== 'none' && wtRect && wtRect.width > 0),
        pillOpacity: pillCs?.opacity ?? null,
        pillWidth: pillCs ? parseFloat(pillCs.width) : 0,
      };
    })()`);

    const m2dIssues = [];
    if (!drawerOpenState.ok) m2dIssues.push(`drawer failed to open at 390px (${JSON.stringify(drawerOpenState)})`);
    if (desktopAfterSwitch.sidebarOpen) m2dIssues.push('.sidebar still has .open after switching to 980px');
    if (desktopAfterSwitch.backdropDisplay !== 'none') {
      m2dIssues.push(`.backdrop display="${desktopAfterSwitch.backdropDisplay}" (expected "none")`);
    }
    if (desktopAfterSwitch.bodyOverflow === 'hidden') {
      m2dIssues.push('document.body overflow is still "hidden" (scroll-locked!)');
    }
    if (
      desktopAfterSwitch.topLeftRight === null ||
      desktopAfterSwitch.topRightLeft === null ||
      desktopAfterSwitch.topLeftRight > desktopAfterSwitch.topRightLeft + 1
    ) {
      m2dIssues.push(`.top-left/.top-right overlap at 980px (left.r=${desktopAfterSwitch.topLeftRight}, right.l=${desktopAfterSwitch.topRightLeft})`);
    }
    if (desktopAfterSwitch.scrollWidth > desktopAfterSwitch.innerWidth) {
      m2dIssues.push(`overflow at 980px: scrollWidth=${desktopAfterSwitch.scrollWidth} > innerWidth=${desktopAfterSwitch.innerWidth}`);
    }
    if (!desktopAfterSwitch.wtVisible) {
      m2dIssues.push('.view.active .width-track is not visible at 980px');
    }
    if (desktopAfterSwitch.pillOpacity !== '1' || !(desktopAfterSwitch.pillWidth > 0)) {
      m2dIssues.push(`.width-track .docs-pill invalid after 390->980 switch (opacity=${desktopAfterSwitch.pillOpacity}, width=${desktopAfterSwitch.pillWidth})`);
    }
    assertCheck(
      m2dIssues.length === 0,
      'live:mode-mobile-to-desktop',
      m2dIssues.join(' | '),
      `390x844 (drawer open) -> 980x800: drawer closed, backdrop=none, body unlocked, pill opacity=1 w=${desktopAfterSwitch.pillWidth.toFixed(0)}px`
    );

    // 8b. Desktop Preview Width Switcher (1280x800 on vu-meter and spotlight-card)
    currentPhase = 'mode-desktop-width-switcher';
    await setViewport(cdp, 1280, 800, { mobile: false, waitMs: 180 });
    const widthSwitchIssues = [];
    const widthSteps = [
      { widthAttr: '375px', mode: 'mobile', hud: '375PX' },
      { widthAttr: '768px', mode: 'tablet', hud: '768PX' },
      { widthAttr: '', mode: 'desktop', hud: 'FULL' },
    ];

    for (const viewId of ['vu-meter', 'spotlight-card']) {
      await cdp.evalJson(`document.querySelector('.nav-item[data-view=${JSON.stringify(viewId)}]')?.click()`);
      await cdp.waitFor(
        `(() => {
          const v = document.querySelector('#view-' + ${JSON.stringify(viewId)} + '.active');
          const c = v?.querySelector('[data-panel="code"] pre code') || v?.querySelector('pre code');
          return Boolean(v && c && c.dataset.raw && c.dataset.raw.length > 0);
        })()`,
        10000
      );
      await sleep(100);

      for (const step of widthSteps) {
        const btnSelector = `#view-${viewId} .width-track button[data-width="${step.widthAttr}"]`;
        const clicked = await cdp.evalJson(`(() => {
          const btn = document.querySelector(${JSON.stringify(btnSelector)});
          if (!btn) return false;
          btn.click();
          return true;
        })()`);
        if (!clicked) {
          widthSwitchIssues.push(`${viewId}/${step.mode}: missing button[data-width="${step.widthAttr}"]`);
          continue;
        }
        // Wait for .stage max-width (300ms) and .docs-pill (240ms) transitions to settle
        await sleep(380);

        const st = await cdp.evalJson(`(() => {
          const v = document.querySelector('#view-' + ${JSON.stringify(viewId)});
          const stage = v?.querySelector('.stage');
          const hudW = v?.querySelector('[data-hud-w]')?.textContent?.trim() || '';
          const pill = v?.querySelector('.width-track .docs-pill');
          const pillCs = pill ? getComputedStyle(pill) : null;
          const spotGrid = v?.querySelector('.spot-grid');
          const spotCols = spotGrid ? getComputedStyle(spotGrid).gridTemplateColumns : null;
          return {
            previewMode: stage?.dataset.previewMode ?? null,
            stageWidth: stage ? stage.getBoundingClientRect().width : 0,
            hudW,
            pillOpacity: pillCs?.opacity ?? null,
            pillWidth: pillCs ? parseFloat(pillCs.width) : 0,
            spotCols,
          };
        })()`);

        if (st.previewMode !== step.mode) {
          widthSwitchIssues.push(`${viewId}/${step.mode}: stage.dataset.previewMode="${st.previewMode}" (expected "${step.mode}")`);
        }
        if (st.hudW !== step.hud) {
          widthSwitchIssues.push(`${viewId}/${step.mode}: [data-hud-w]="${st.hudW}" (expected "${step.hud}")`);
        }
        if (st.pillOpacity !== '1' || !(st.pillWidth > 0)) {
          widthSwitchIssues.push(`${viewId}/${step.mode}: .docs-pill opacity=${st.pillOpacity} width=${st.pillWidth}`);
        }
        if (viewId === 'spotlight-card' && step.mode === 'mobile') {
          const tracks = st.spotCols ? st.spotCols.trim().split(/\s+/).filter(Boolean) : [];
          if (tracks.length !== 1) {
            widthSwitchIssues.push(`spotlight-card/mobile: .spot-grid gridTemplateColumns="${st.spotCols}" (${tracks.length} tracks, expected 1 via @container)`);
          }
        }
      }
    }

    assertCheck(
      widthSwitchIssues.length === 0,
      'live:mode-desktop-width-switcher',
      widthSwitchIssues.join(' | '),
      'vu-meter & spotlight-card switched mobile(375PX)/tablet(768PX)/desktop(FULL) cleanly; spotlight-card collapsed to 1 column at 375px'
    );

    // 8c. Desktop (with 375px selected) -> Tablet/Mobile (768x1024)
    currentPhase = 'mode-desktop-to-tablet';
    await cdp.evalJson(`document.querySelector('.nav-item[data-view="vu-meter"]')?.click()`);
    await cdp.waitFor(`Boolean(document.querySelector('#view-vu-meter.active'))`, 10000);
    await cdp.evalJson(`document.querySelector('#view-vu-meter .width-track button[data-width="375px"]')?.click()`);
    await sleep(380);

    const beforeResize = await cdp.evalJson(`(() => {
      const v = document.querySelector('#view-vu-meter');
      return {
        stageW: v?.querySelector('.stage')?.getBoundingClientRect().width || 0,
        hudW: v?.querySelector('[data-hud-w]')?.textContent?.trim() || '',
      };
    })()`);

    await setViewport(cdp, 768, 1024, { mobile: true, waitMs: 380 });
    const afterResize = await cdp.evalJson(`(() => {
      const v = document.querySelector('#view-vu-meter');
      return {
        stageW: v?.querySelector('.stage')?.getBoundingClientRect().width || 0,
        hudW: v?.querySelector('[data-hud-w]')?.textContent?.trim() || '',
      };
    })()`);

    const d2tIssues = [];
    if (beforeResize.hudW !== '375PX' || beforeResize.stageW > 395) {
      d2tIssues.push(`precondition failed at 1280px: stageW=${beforeResize.stageW.toFixed(0)}, hudW=${beforeResize.hudW}`);
    }
    if (afterResize.stageW <= 450) {
      d2tIssues.push(`stage trapped at ${afterResize.stageW.toFixed(0)}px on 768x1024 (expected >450px)`);
    }
    if (afterResize.hudW !== 'FULL') {
      d2tIssues.push(`[data-hud-w]="${afterResize.hudW}" at 768x1024 (expected "FULL")`);
    }
    assertCheck(
      d2tIssues.length === 0,
      'live:mode-desktop-to-tablet',
      d2tIssues.join(' | '),
      `1280x800 (375PX, stage=${beforeResize.stageW.toFixed(0)}px) -> 768x1024 (FULL, stage=${afterResize.stageW.toFixed(0)}px)`
    );

    // Restore desktop viewport cleanly to 1280x800 before root-path check
    await setViewport(cdp, 1280, 800, { mobile: false, waitMs: 120 });

    // 9. Root path /index.html check
    currentPhase = 'root-boot';
    const rootErrStart = errorEvents.length;
    await cdp.send('Page.navigate', { url: baseRoot });
    await cdp.waitFor(
      `(() => {
        const v = document.querySelector('#view-vu-meter.active');
        const c = v?.querySelector('pre code');
        return Boolean(v && c && c.dataset.raw && c.dataset.raw.length > 0);
      })()`,
      12000
    );
    await sleep(100);
    const rootErrs = errorEvents.slice(rootErrStart);
    assertCheck(
      rootErrs.length === 0,
      'live:root-path-boot',
      rootErrs.map((e) => `[${e.kind}] ${e.message}`).join(' | '),
      '/index.html booted with 0 errors and 0 404s'
    );

    // Final catch-all assertion for any untracked console/network errors across whole session
    assertCheck(
      errorEvents.length === 0,
      'live:zero-total-errors',
      errorEvents.map((e) => `(${e.phase}) [${e.kind}] ${e.message}`).join(' | '),
      '0 console errors, 0 uncaught exceptions, 0 local 404/network failures'
    );
  } finally {
    try { cdp?.close(); } catch { /* ignore */ }

    if (chromeProc && chromeProc.exitCode === null) {
      try {
        chromeProc.kill('SIGTERM');
        await new Promise((resolve) => {
          const t = setTimeout(() => {
            try { chromeProc.kill('SIGKILL'); } catch { /* ignore */ }
            resolve();
          }, 3000);
          chromeProc.once('exit', () => {
            clearTimeout(t);
            resolve();
          });
        });
      } catch { /* ignore */ }
    }

    try {
      fs.rmSync(userDataDir, { recursive: true, force: true });
    } catch { /* ignore */ }

    if (server) {
      await new Promise((resolve) => server.close(() => resolve()));
    }
  }
}

async function main() {
  console.log(`VanillaBits verification root: ${REPO_ROOT}`);
  const { REGISTRY, ORDER } = await runStaticChecks();

  if (REGISTRY.length > 0) {
    await runBrowserChecks(REGISTRY, ORDER);
  } else {
    recordFail('live:skipped', 'Skipped live Chrome checks because REGISTRY could not be loaded');
  }

  const passed = results.filter((r) => r.ok).length;
  console.log('\n=== Summary ===');
  console.log(`Passed: ${passed}/${results.length}`);
  if (warnings.length) console.log(`Warnings: ${warnings.length}`);
  if (failures.length) {
    console.error(`Failed: ${failures.length}`);
    for (const f of failures) {
      console.error(`  - ${f.name}: ${f.detail}`);
    }
    process.exitCode = 1;
  } else {
    console.log('ALL CHECKS PASSED.');
  }
}

main().catch((err) => {
  console.error('Fatal verifier error:', err);
  process.exitCode = 1;
});
