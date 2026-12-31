const assetCache = new Map();

const HIGHLIGHT_RE =
  /(\/\*[\s\S]*?\*\/|&lt;!--[\s\S]*?--&gt;)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`)|(\/\/[^\n]*)|(&lt;\/?[a-zA-Z][\w-]*)|\b(const|let|var|function|return|if|else|for|while|class|new|async|await|try|catch|export|import|from|default|true|false|null|undefined)\b|\b(\d+(?:\.\d+)?)\b/g;

export function highlightCode(raw) {
  const esc = String(raw ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  return esc.replace(HIGHLIGHT_RE, (m, cmBlock, str, cmLine, tag, kw, num) => {
    if (cmBlock || cmLine) return `<span class="syn-cm">${cmBlock || cmLine}</span>`;
    if (str) return `<span class="syn-str">${str}</span>`;
    if (tag) return `<span class="syn-tag">${tag}</span>`;
    if (kw) return `<span class="syn-kw">${kw}</span>`;
    if (num) return `<span class="syn-num">${num}</span>`;
    return m;
  });
}

export function setCodeSnippet(codeEl, raw) {
  if (!codeEl) return;
  const text = String(raw ?? '');
  codeEl.dataset.raw = text;
  const panel = codeEl.closest('.panel');
  const isVisible = !panel || !panel.hidden;
  if (isVisible) {
    codeEl.innerHTML = highlightCode(text);
    codeEl.dataset.highlighted = 'true';
  } else {
    codeEl.textContent = text;
    codeEl.dataset.highlighted = 'false';
  }
}

export function ensureHighlighted(codeEl) {
  if (!codeEl) return;
  const raw = codeEl.dataset.raw ?? codeEl.textContent ?? '';
  codeEl.dataset.raw = raw;
  if (codeEl.dataset.highlighted === 'true') return;
  codeEl.innerHTML = highlightCode(raw);
  codeEl.dataset.highlighted = 'true';
}

export function loadAssetText(relPath, metaUrl) {
  const url = new URL(relPath, metaUrl).href;
  if (assetCache.has(url)) return assetCache.get(url);

  const promise = fetch(url)
    .then((res) => {
      if (!res.ok) throw new Error(`Failed to fetch ${url} (${res.status})`);
      return res.text();
    })
    .catch((err) => {
      assetCache.delete(url);
      throw err;
    });

  assetCache.set(url, promise);
  return promise;
}

export async function loadStandaloneCss(metaUrl, relPath = './style.css') {
  const raw = await loadAssetText(relPath, metaUrl);
  const marker = '/* Stage light polarity */';
  const idx = raw.indexOf(marker);
  return (idx === -1 ? raw : raw.slice(0, idx)).trim();
}
