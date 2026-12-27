import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { extname, join, resolve, sep } from 'node:path';
import { mkdirSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { loadModule } from '../runtime-module.mjs';

const [bundle, output, modulePath, language, pattern] = process.argv.slice(2);
if (!output || !bundle || !modulePath) {
  throw new Error('请提供 Web 导出目录、报告目录及 playwright-core 目录，可选语言和路由正则。');
}
const root = realpathSync(bundle);
const require = createRequire(import.meta.url);
const { chromium } = require(resolve(modulePath));
const { catalog } = loadModule('JobsByRNPackages/JobsRNCatalog/src/catalog.ts');
const { languages, translateUI } = loadModule('JobsByRNPackages/JobsRNShell/src/locale.ts');
const practice = require('../../JobsByRNPackages/JobsRNContainers/src/Sections/micro-apps/practice.json');
const filter = new RegExp(pattern ?? '.');
const routes = catalog.flatMap(group => group.children.flatMap(row =>
  [row, ...row.children ?? []].map(item => ({
    group: group.id, id: item.id, parent: item === row ? null : row.id, title: item.title,
  }))));
const locales = languages.map(([code]) => code).filter(code => code !== 'system' && (!language || language === code));
const queue = locales.flatMap(lang => routes.filter(item => filter.test(item.id)).map(item => ({ ...item, lang })));
if (!queue.length) throw new Error('未匹配到支持的语言或路由。');

const types = {
  '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.ttf': 'font/ttf', '.woff': 'font/woff', '.wasm': 'application/wasm', '.png': 'image/png',
  '.gif': 'image/gif', '.mp4': 'video/mp4', '.mp3': 'audio/mpeg',
};
const server = createServer((request, response) => {
  try {
    const name = decodeURIComponent(new URL(request.url, 'http://localhost').pathname.slice(1)) || 'index.html';
    const file = realpathSync(join(root, name));
    if (!file.startsWith(root + sep)) throw new Error();
    response.setHeader('Content-Type', types[extname(file)] ?? 'application/octet-stream');
    response.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
    response.setHeader('Cross-Origin-Embedder-Policy', 'credentialless');
    response.end(readFileSync(file));
  } catch {
    response.writeHead(404).end();
  }
});

// 仅豁免示例姓名、头像首字和随机验证码字符，所在页面的其它文案仍须通过检查。
function sample(id, line) {
  if (id === 'JobsSwiftGraphicCaptchaDemoVC') return /^[云国学乐龙开画书齐远雲國學樂龍開畫書齊遠]$/u.test(line);
  return ['JobsMediaGridMomentsDemoVC', 'GKPhotoBrowserByUIKitDemoVC', 'GKPhotoBrowserByTextureSwiftSupportDemoVC'].includes(id)
    && ['林', '林遥', '周', '周远', '叶', '叶舒'].includes(line);
}

function visibleText() {
  const visible = e => e.getClientRects().length && !e.closest('[aria-hidden="true"],[inert]')
    && getComputedStyle(e).visibility !== 'hidden';
  const labels = [...document.querySelectorAll('[aria-label],input,textarea,iframe')].filter(visible)
    .flatMap(e => [e.getAttribute('aria-label'), e.placeholder, e.title,
      e.matches('textarea,input:not([type=password],[type=checkbox],[type=radio])') ? e.value : null]);
  return [...document.body.innerText.split('\n'), ...labels].filter(Boolean);
}

const browser = await chromium.launch({ channel: 'chrome', headless: true,
  args: ['--disable-background-timer-throttling', '--disable-renderer-backgrounding'] });
await new Promise(done => server.listen(0, '127.0.0.1', done));
const origin = 'http://127.0.0.1:' + server.address().port + '/';
const total = queue.length;
let failures = 0;

async function inspectTheme(page, tap, file) {
  const history = [];
  async function verify(expected, source) {
    const background = expected === 'dark' ? 'rgb(16, 17, 20)' : 'rgb(255, 255, 255)';
    await page.waitForFunction(({ background, source }) => {
      const preferences = JSON.parse(localStorage.getItem('jobs.rn.preferences.v1') || '{}');
      if (preferences.theme !== source) return false;
      let node = [...document.querySelectorAll('[data-testid="jobs-rn-demo-back"]')].at(-1);
      while (node) {
        if (node.getBoundingClientRect().height > innerHeight / 2) {
          const fill = getComputedStyle(node).backgroundColor;
          if (fill !== 'rgba(0, 0, 0, 0)') return fill === background;
        }
        node = node.parentElement;
      }
      return false;
    }, { source, background });
    for (const frame of page.frames().slice(1)) {
      if (await frame.frameElement().then(element => element.isVisible())) {
        await frame.waitForFunction(mode => document.documentElement.dataset.theme === mode, expected);
      }
    }
    history.push({ source, expected, background });
  }
  async function choose(mode) {
    await tap('jobs-rn-demo-theme');
    await tap('jobs-rn-theme-' + mode);
  }
  await verify('light', 'system');
  await choose('dark');
  await verify('dark', 'dark');
  await page.screenshot({ path: file + '-dark.png' });
  await page.emulateMedia({ colorScheme: 'dark' });
  await choose('light');
  await verify('light', 'light');
  await choose('system');
  await verify('dark', 'system');
  await page.emulateMedia({ colorScheme: 'light' });
  await verify('light', 'system');
  return history;
}

async function inspect() {
  let context, page, current;
  const by = id => page.getByTestId(id).last();
  const tap = async id => {
    const node = by(id);
    await node.waitFor({ state: 'visible' });
    await node.evaluate(element => element.click());
  };
  while (queue.length) {
    const entry = queue.shift();
    const { id, lang, parent, group } = entry;
    if (current?.lang !== lang) {
      await context?.close();
      context = await browser.newContext({
        locale: lang === 'tl' ? 'fil-PH' : lang, viewport: { width: 393, height: 852 },
        reducedMotion: 'reduce', serviceWorkers: 'block',
      });
      page = await context.newPage();
      page.setDefaultTimeout(process.env.THEME ? 30000 : 10000);
      await page.addInitScript(language => {
        if (window.top === window) localStorage.setItem('jobs.rn.preferences.v1', JSON.stringify({
          language, showSplash: false, showClock: false, deinitTips: false, collapseOnReturn: false, returnToTop: false,
        }));
      }, lang);
      await page.route('**/*', route => route.request().url().startsWith(origin) ? route.continue() : route.abort());
      page.on('pageerror', err => current.errors.push(err.message));
      page.on('dialog', dialog => dialog.dismiss());
    }
    current = { ...entry, errors: [], opened: false };
    const dir = join(output, lang);
    mkdirSync(dir, { recursive: true });
    const file = join(dir, id);
    try {
      if (process.env.THEME) await page.emulateMedia({ colorScheme: 'light' });
      await page.goto(origin, { waitUntil: 'domcontentloaded' });
      await by('jobs-rn-home-catalog').waitFor();
      if (group !== catalog[0].id) await tap('group-' + group);
      if (parent) {
        await tap('demo-' + parent);
        await by('demo-' + id).waitFor();
        await page.waitForTimeout(350);
      }
      await tap('demo-' + id);
      await by('jobs-rn-demo-back').waitFor();
      await by('demo-' + id).waitFor({ state: 'hidden' });
      await page.waitForTimeout(350);
      await by('jobs-rn-demo-back').waitFor();
      if (id === 'JobsRemoteKitsDemo') {
        await page.frameLocator('iframe').getByText(practice[lang].start, { exact: true }).waitFor();
      }
      const lines = await page.evaluate(visibleText);
      for (const frame of page.frames().slice(1)) {
        if (await frame.frameElement().then(element => element.isVisible())) lines.push(...await frame.evaluate(visibleText));
      }
      current.lines = [...new Set(lines)];
      current.opened = lines.includes(translateUI('返回', lang)) && lines.includes(translateUI('主题切换', lang));
      if (!current.opened) current.errors.push('详情页的返回或主题切换语言不正确');
      current.han = current.lines.filter(line => /\p{Script=Han}/u.test(line));
      if (!['zh-Hans', 'zh-Hant', 'ja'].includes(lang)) {
        current.errors.push(...current.han.filter(line => !sample(id, line)));
      }
      current.errors.push(...current.lines.filter(line =>
        /React Native WebView does not support this platform|NO données|NO Daten|%@|%d\b/.test(line)));
      await page.screenshot({ path: file + '.png' });
      if (process.env.THEME) current.appearance = await inspectTheme(page, tap, file);
    } catch (error) {
      current.errors.push(error.message.slice(0, 500));
    }
    writeFileSync(file + '.json', JSON.stringify(current, null, 2) + '\n');
    if (current.errors.length) failures++;
    console.log(lang, id, current.errors.length ? current.errors : 'OK');
  }
  await context?.close();
}

try {
  await Promise.all(Array.from({ length: Number(process.env.WORKERS || 4) }, inspect));
  console.log('检查', total, '失败', failures);
  if (failures) process.exitCode = 1;
} finally {
  await browser.close();
  server.close();
}
