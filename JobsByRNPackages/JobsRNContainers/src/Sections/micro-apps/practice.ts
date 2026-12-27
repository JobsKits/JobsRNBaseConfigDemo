import type { AppColors } from '@jobs-rn/shell';
import source from './JobsRemoteKits.json';
import labels from './practice.json';

export function practiceAppearance(language: string, dark: boolean, colors?: AppColors) {
  const locale = Object.hasOwn(labels, language) ? language as keyof typeof labels : 'en';
  const palette = colors && {
    paper: colors.background, ink: colors.text, note: colors.muted, soft: colors.surface, line: colors.border,
    primary: colors.accent, stop: colors.danger, buttonText: colors.accentText,
    board: colors.surface, grid: colors.border, pointer: colors.success,
  };
  return { locale, dark, copy: labels[locale], palette };
}

// 只绑定上游单文件的展示文本。事件、授权计时和 WebAssembly 会话不随语言切换而重建。
const binding = `
let words, paint;
function applyPracticeAppearance({locale, dark, copy, palette}) {
  paint = palette || (dark
    ? {board:'#12223e', grid:'#355176', ink:'#d2e9ff', pointer:'#7cf1cc'}
    : {board:'#eaf0f8', grid:'#becde0', ink:'#17253b', pointer:'#126834'});
  if (palette) {
    for (const [key, color] of Object.entries(palette)) {
      document.documentElement.style.setProperty('--' + key, color);
    }
  }
  const result = document.getElementById('result');
  const previous = words && Object.keys(words).find(key =>
    result.textContent === words[key] ||
    (key === 'accepted' && result.textContent.startsWith(words[key] + ' · X ')));
  if (previous) result.textContent = copy[previous] + result.textContent.slice(words[previous].length);
  else if (!words) result.textContent = copy.privacy;
  const failed = words && document.getElementById('state').textContent === words.unavailable;
  words = copy;
  document.documentElement.lang = locale;
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  document.title = 'JobsRemoteKits · ' + words.title;
  document.querySelector('small').textContent = words.offline;
  document.querySelector('p').textContent = words.instructions;
  document.querySelector('canvas').setAttribute('aria-label', words.canvas);
  document.getElementById('deny').textContent = words.deny;
  document.getElementById('stop').textContent = words.stop;
  if (window.redrawPractice) window.redrawPractice();
  else {
    document.getElementById('state').textContent = failed ? words.unavailable : words.loading;
    document.getElementById('primary').textContent = words.start;
  }
}
if (parent !== window) {
  addEventListener('message', event => {
    if (event.source === parent && event.data?.type === 'jobs-practice-appearance') {
      applyPracticeAppearance(event.data.appearance);
    }
  });
}
`;

function bindPractice() {
  const [markup, script] = source.html.split('<script>');
  if (!markup || !script) throw new Error('Invalid JobsRemoteKits document');
  const keys = new Map<string, string>(Object.entries(labels['zh-Hans']).map(([key, value]) => [value, key]));
  const page = markup
    .replace(/>[\u3400-\u9fff][^<]*</gu, '><')
    .replace('JobsRemoteKits · 授权练习', 'JobsRemoteKits')
    .replace('aria-label="练习桌面。按回车测试中心点"', 'aria-label=""')
    .replace('@media(prefers-color-scheme:dark){:root{', ':root[data-theme=dark]{color-scheme:dark;')
    .replace('--line:#455778}}', '--line:#455778}')
    .replace('background:#172842', 'background:var(--board, var(--soft))')
    .replace('background:#2856cb;color:white', 'background:var(--primary,#2856cb);color:var(--buttonText,white)')
    .replace('background:#a72b41;color:white', 'background:var(--stop,#a72b41);color:var(--buttonText,white)')
    .replace('</style>', ':root[data-theme=light]{color-scheme:light}body,button{overflow-wrap:anywhere}button{min-width:0}</style>');
  const code = script
    .replace("'#12223e'", 'paint.board')
    .replace("'#355176'", 'paint.grid')
    .replace("'#d2e9ff'", 'paint.ink')
    .replaceAll("'#7cf1cc'", 'paint.pointer')
    .replace(/'可控制 · '\+(.+?)\+' 秒'/u, "words.control.replace('%d', $1)")
    .replace("'输入已接受 · X '", "words.accepted+' · X '")
    .replace(/'([^'\n]*[\u3400-\u9fff][^'\n]*)'/gu, (literal, value: string) => {
      const key = keys.get(value);
      return key ? 'words.' + key : literal;
    })
    .replace('    setInterval(', '    window.redrawPractice = () => { show(); draw(point, s.state !== 0) }\n    setInterval(');
  return { page, code };
}

const { page, code } = bindPractice();

export function practiceHTML(locale: string, dark: boolean, colors?: AppColors) {
  const appearance = practiceAppearance(locale, dark, colors);
  const data = JSON.stringify(appearance).replaceAll('<', '\\u003c');
  return page.replace('lang="zh-CN"', `lang="${appearance.locale}" data-theme="${dark ? 'dark' : 'light'}"`) +
    `<script>${binding}\napplyPracticeAppearance(${data});\n${code}`;
}
