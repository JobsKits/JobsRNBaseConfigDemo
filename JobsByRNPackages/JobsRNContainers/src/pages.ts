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

export function bundledPage(markup: string, script: string) {
  return `<!doctype html>
<html lang="zh-Hans">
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
form{display:flex;flex-wrap:wrap;gap:10px;margin:14px 0}
input,button{font:inherit;max-width:100%;min-height:44px;background:var(--input);color:var(--ink);border:1px solid var(--line);border-radius:8px;padding:8px 10px}
input{flex:1 1 10rem;min-width:0}
#result{white-space:pre-wrap}
</style>
</head>
<body>${markup}
<script>
window.applyLabAppearance = function(dark, locale, texts) {
  document.documentElement.lang = locale;
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  for (const element of document.querySelectorAll('[data-label]')) {
    const label = texts[element.dataset.label];
    if (label) element.textContent = label;
  }
  const input = document.getElementById('draft');
  if (input) {
    input.setAttribute('aria-label', texts.draft);
    if (!input.dataset.edited) input.value = texts.initialDraft;
  }
};
${script}
</script>
</body></html>`;
}

export const microAppHTML = bundledPage(
  `<h2 data-label="heading"></h2>
  <p data-label="help"></p>
  <form>
    <input id="draft" maxlength="140">
    <button type="submit" data-label="save"></button>
  </form>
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
  document.querySelector('form').addEventListener('submit', event => {
    event.preventDefault();
    window.callHost('saveDraft', {text: document.getElementById('draft').value});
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
