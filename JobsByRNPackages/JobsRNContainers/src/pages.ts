import type { AppColors } from '@jobs-rn/shell';

export const bridgeOrigin = 'https://jobs-rn-microapp.invalid';
export const sessionOrigin = 'https://jobs-rn-session.invalid';
export const offlineOrigin = 'https://jobs-rn-offline.invalid';

export const localWebOptions = {
  originWhitelist: ['*'] as string[],
  allowFileAccess: false,
  allowFileAccessFromFileURLs: false,
  allowUniversalAccessFromFileURLs: false,
  mixedContentMode: 'never',
  setSupportMultipleWindows: false,
} as const;

export function localWebURL(address: string, origin: string) {
  return address === 'about:blank' || address === origin || address === `${origin}/`;
}

export function labPalette(colors: AppColors) {
  return {
    stage: colors.surface, ink: colors.text, input: colors.background,
    quiet: colors.muted, line: colors.border, focus: colors.accent,
  };
}

// 只生成首次载入的 HTML，后续更新留在原文档内，避免丢失输入和计数。
export function labSource(html: string, baseUrl: string, dark: boolean, colors: AppColors) {
  const style = Object.entries(labPalette(colors)).map(([name, value]) => '--' + name + ':' + value).join(';');
  const root = `<html data-theme="${dark ? 'dark' : 'light'}" style="${style}">`;
  return { html: html.replace('<html>', root), baseUrl };
}

export function bundledPage(markup: string, script: string) {
  return `<!doctype html>
<html>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; form-action 'none'; base-uri 'none'; frame-src 'none'">
<style>
:root{color-scheme:light;--stage:#f2f2f7;--ink:#15151a;--input:#ffffff;--quiet:#45454e;--line:#737383}
:root[data-theme=dark]{color-scheme:dark;--stage:#191b20;--ink:#f4f4f7;--input:#2c2c2e;--quiet:#c8c8d0;--line:#8e8e9a}
*{box-sizing:border-box}
body{margin:0;padding:16px;background:var(--stage);color:var(--ink);font:16px/1.5 -apple-system,system-ui,sans-serif;overflow-wrap:anywhere}
h2{font-size:1.25em;margin:0 0 8px} p{margin:8px 0;color:var(--quiet)}
#composer{display:flex;flex-wrap:wrap;gap:10px;margin:14px 0}
input,button{font:inherit;max-width:100%;min-height:44px;background:var(--input);color:var(--ink);border:1px solid var(--line);border-radius:8px;padding:8px 10px}
input{flex:1 1 10rem;min-width:0;caret-color:var(--focus,currentColor)}
input:focus-visible,button:focus-visible{outline:2px solid var(--focus,currentColor)}
#result{white-space:pre-wrap}
</style>
</head>
<body>${markup}
<script>
window.applyLabAppearance = function(dark, locale, texts, palette) {
  for (const [key, color] of Object.entries(palette)) {
    document.documentElement.style.setProperty('--' + key, color);
  }
  document.documentElement.lang = locale;
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  for (const element of document.querySelectorAll('[data-label]')) {
    const label = texts[element.dataset.label];
    if (label) element.textContent = label;
  }
  const input = document.getElementById('draft');
  if (input) {
    input.setAttribute('aria-label', texts.draft);
    if (!input.dataset.edited && input.value !== texts.initialDraft) input.value = texts.initialDraft;
  }
};
${script}
if (parent !== window) {
  window.ReactNativeWebView = { postMessage: value => parent.postMessage(value, '*') };
  window.inspectLocal = () => window.ReactNativeWebView.postMessage(JSON.stringify({
    kind: 'inspect', result: { origin: self.origin, scheme: location.protocol, secureContext: isSecureContext,
      serviceWorkerAPI: 'serviceWorker' in navigator, cacheAPI: 'caches' in window }
  }));
  const actions = { applyLabAppearance, callHost: window.callHost, receiveNative: window.receiveNative,
    showSession: window.showSession, inspectLocal: window.inspectLocal };
  addEventListener('message', event => {
    if (event.source !== parent || !Array.isArray(event.data?.args)) return;
    const { method, args } = event.data;
    if (Object.prototype.hasOwnProperty.call(actions, method)) actions[method]?.(...args);
  });
}
</script>
</body></html>`;
}

export const microAppHTML = bundledPage(
  `<h2 data-label="heading"></h2>
  <p data-label="help"></p>
  <div id="composer">
    <input id="draft" maxlength="140">
    <button type="button" data-label="save"></button>
  </div>
  <p id="result" role="status" data-label="waiting"></p>`,
  `window.callHost = (action, payload = {}) =>
    window.ReactNativeWebView?.postMessage(JSON.stringify({action, payload}));
  window.receiveNative = result => {
    const log = document.getElementById('result');
    delete log.dataset.label;
    log.textContent = result.message;
  };
  document.getElementById('draft').addEventListener('input', event => {
    event.target.dataset.edited = 'true';
  });
  const save = () => {
    window.callHost('saveDraft', {text: document.getElementById('draft').value});
  };
  document.querySelector('button').addEventListener('click', save);
  document.getElementById('draft').addEventListener('keydown', event => {
    if (event.key === 'Enter' && !event.isComposing && !event.repeat) save();
  });`,
);

export const sessionHTML = bundledPage(
  `<h2 data-label="heading"></h2><p data-label="help"></p>
  <p id="result" role="status"></p>`,
  `window.showSession = (value, count) => {
    try {
      if (count === null) sessionStorage.removeItem('draft');
      else sessionStorage.setItem('draft', String(count));
    } catch {}
    document.getElementById('result').textContent = value;
  };`,
);

export const offlineHTML = bundledPage(
  `<h2 data-label="heading"></h2><p data-label="help"></p>
  <button type="button"><span data-label="increment"></span> <span id="count">0</span></button>
  <p data-label="status"></p>`,
  `let count = 0;
  document.querySelector('button').addEventListener('click', () => {
    count += 1;
    document.getElementById('count').textContent = String(count);
  });`,
);
