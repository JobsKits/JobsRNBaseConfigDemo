import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { setTimeout as pause } from 'node:timers/promises';
import { loadModule } from '../../runtime-module.mjs';
import { once } from 'node:events';
import assert from 'node:assert/strict';

const [platform, serial, system, filter = '.'] = process.argv.slice(2);
assert(['android', 'ios'].includes(platform) && ['light', 'dark'].includes(system) && serial);
const root = resolve(import.meta.dirname, '../../..');
const base = join(root, 'build/native-audit', platform, system, filter === '--shell' ? 'shell' : '');
const { catalog } = loadModule('JobsByRNPackages/JobsRNCatalog/src/catalog.ts');
const { languages, translateUI } = loadModule('JobsByRNPackages/JobsRNShell/src/locale.ts');
const { translateCatalogText } = loadModule('JobsByRNPackages/JobsRNCatalog/src/index.ts', { './catalog': { catalog } });
const { splitTitle } = loadModule('App/catalog.ts', { '@jobs-rn/catalog': { catalog } });
const titles = new Map(catalog.flatMap(group => group.children.flatMap(row =>
  [row, ...row.children ?? []].map(item => [item.id, item.title]))));
const databaseTitles = {
  JobsCoreDataDemoVC: 'Core Data 用户数据库', FMDBDemoVC: 'FMDB示例',
  JobsRealmDemoVC: 'Realm 示例', WCDBDemoVC: 'WCDB', ObjectBoxDemoVC: 'ObjectBox CRUD Demo',
};
const locales = languages.map(([code]) => code).filter(code => !['system', 'en', 'zh-Hans'].includes(code));
const re = new RegExp(filter);
const routes = catalog.flatMap(group => group.children.flatMap(row => [row, ...row.children ?? []]
  .map(item => ({ id: item.id, group: group.id, parent: item === row ? null : row.id }))));
const exec = promisify(execFile);
mkdirSync(base, { recursive: true });
const verify = serial === '--verify';
const ws = verify ? null : new WebSocket('ws://127.0.0.1:8765/inspect-' + platform);
if (ws) await once(ws, 'open');

async function request(command) {
  const pending = once(ws, 'message', { signal: AbortSignal.timeout(45000) });
  ws.send(JSON.stringify(command));
  const [response] = await pending;
  const data = JSON.parse(response.data);
  if (data.error) throw Error(data.error);
  return data;
}

async function screenshot(route, label) {
  const filename = route.id + '-' + label + (platform === 'ios' ? '.jpg' : '.png');
  const path = join(base, filename);
  if (platform === 'ios') {
    await exec('xcrun', ['simctl', 'io', serial, 'screenshot', '--type=jpeg', path], { timeout: 45000 });
  } else {
    const result = await exec('adb', ['-s', serial, 'exec-out', 'screencap', '-p'],
      { timeout: 45000, maxBuffer: 12 * 1024 * 1024, encoding: 'buffer' });
    assert.equal(result.stdout.readUInt32BE(0), 0x89504e47);
    writeFileSync(path, result.stdout);
  }
  return filename;
}

// WebView 的原生容器可能已经出现，网页却仍空白。等待练习内实际绘制出主题色按钮。
async function practiceReady(filename, dark) {
  const data = readFileSync(join(base, filename));
  const image = platform === 'ios'
    ? (await import('jpeg-js')).default.decode(data)
    : (await import('pngjs')).PNG.sync.read(data);
  const { width, height } = image;
  const target = dark ? [103, 173, 255] : [0, 95, 198];
  let pixels = 0;
  for (let y = Math.floor(height * 0.28); y < height * 0.97; y += 4) {
    for (let x = 0; x < width; x += 4) {
      const index = 4 * (y * width + x);
      if (target.every((byte, channel) => Math.abs(byte - image.data[index + channel]) < 18)) pixels++;
    }
  }
  return pixels * 16 > 0.009 * width * height;
}

function inspect(data, route, locale, mode) {
  const expected = mode === 'system' ? system : mode;
  const title = databaseTitles[route.id]
    ? translateUI(databaseTitles[route.id], locale)
    : splitTitle(translateCatalogText(titles.get(route.id), locale));
  assert(data.text.startsWith(title), locale + ' 标题不一致 ' + data.text.slice(0, 68));
  assert.equal(data.id, route.id);
  assert.equal(data.locale, locale);
  assert.equal(data.mode, mode);
  assert.equal(data.dark, expected === 'dark');
  assert.equal(data.native, expected);
  assert.equal(data.background, expected === 'dark' ? '#101114' : '#FFFFFF');
  assert(data.height > 100 && data.text.includes(translateUI('返回', locale)), data.text.slice(0, 150));
  assert(!/%@|%d\b|React Native WebView does not support/.test(data.text), data.text.slice(0, 140));
  if (!['zh-Hans', 'zh-Hant', 'ja'].includes(locale)) {
    let value = data.text;
    if (['JobsMediaGridMomentsDemoVC', 'GKPhotoBrowserByUIKitDemoVC', 'GKPhotoBrowserByTextureSwiftSupportDemoVC'].includes(data.id)) {
      value = value.replace(/林遥?|周远?|叶舒?/gu, '');
    }
    if (data.id === 'JobsSwiftGraphicCaptchaDemoVC') value = value.replace(/[云国学乐龙开画书齐远雲國學樂龍開畫書齊遠]/gu, '');
    const chinese = value.match(/.{0,12}\p{Script=Han}.{0,18}/u);
    assert(!chinese, locale + ' ' + chinese?.[0]);
  }
}

async function exercise(route) {
  const results = [];
  const issues = [];
  const remote = route.id === 'JobsRemoteKitsDemo';
  async function step(locale, mode, capture, open = false) {
    const screenshotNeeded = capture && (process.env.SHOTS !== 'sample' || remote);
    let wait = open ? 75 : 0;
    if (screenshotNeeded) wait = open && route.group === 'micro-apps' ? 3200 : 630;
    if (remote) {
      const delays = platform === 'android' ? [5200, 900] : [1400, 460];
      wait = delays[open ? 0 : 1];
    }
    const command = { ...route, action: open ? 'open' : 'update', mode, locale, wait };
    let view = await request(command);
    if (view.native !== (mode === 'system' ? system : mode) || !view.height) {
      view = await request({ wait: 350 });
    }
    results.push(view);
    try {
      inspect(view, route, locale, mode);
    } catch (error) {
      issues.push({ locale, mode, reason: error.message.slice(0, 250) });
    }
    if (screenshotNeeded) {
      const start = Date.now();
      for (;;) {
        view.image = await screenshot(route, mode + '-' + locale);
        if (!remote || await practiceReady(view.image, view.dark)) break;
        if (Date.now() - start > 30000) {
          issues.push({ locale, mode, reason: '未检测到练习页对应主题色的共享按钮' });
          break;
        }
        await pause(800);
      }
    }
  }
  await step('en', 'system', true, true);
  await step('en', system === 'light' ? 'dark' : 'light', true);
  if (system === 'light') {
    for (const lang of locales) await step(lang, 'dark', remote);
  }
  await step('zh-Hans', system, remote);
  await step('en', 'system', false);
  const home = await request({ ...route, action: 'back', wait: 45 });
  if (home.id !== 'Home' || home.native !== system || home.dark !== (system === 'dark') || !home.text.includes(translateUI('功能实验室', 'en'))) {
    issues.push({ reason: '返回首页后外观或语言不一致' });
  }
  for (const group of catalog) {
    if (!home.text.includes(translateCatalogText(group.title, 'en'))) {
      issues.push({ reason: '返回首页后分组标题不一致 ' + group.id });
    }
  }
  return { ...route, platform, system, results, home: { ...home, text: home.text.slice(0, 55) }, issues };
}

async function shell() {
  const results = [];
  async function record(command, id, mode, label = id) {
    const expected = mode === 'system' ? system : mode;
    const view = await request({ ...command, wait: 870 });
    assert.equal(view.id, id);
    assert.equal(view.mode, mode);
    assert.equal(view.dark, expected === 'dark');
    assert.equal(view.native, expected);
    assert(view.height > 100 && view.text.length > 0, id);
    if (id === 'Home') {
      for (const group of catalog) assert(view.text.includes(translateCatalogText(group.title, 'en')), group.id);
    }
    view.image = await screenshot({ id: label }, mode);
    results.push(view);
    writeFileSync(join(base, 'screens.json'), JSON.stringify({ platform, system, results }, null, 2) + '\n');
    console.log(label, mode, view.native, 'OK');
  }
  for (const mode of ['light', 'dark', 'system']) {
    await request({ action: 'shell', id: 'Settings', wait: 350 });
    await record({ action: 'cycle', mode }, 'Settings', mode);
    await record({ action: 'close' }, 'Home', mode);
    await record({ action: 'drawer' }, 'Home', mode, 'Drawer');
    await request({ action: 'dismiss-drawer', wait: 350 });
    for (const id of ['Device', 'WorldClock', 'Recent', 'CrashLogs', 'CrashLogDetail', 'Search']) {
      await record({ action: 'shell', id }, id, mode);
      await request({ action: 'close', wait: 240 });
    }
  }
  assert.equal((await request({})).id, 'Home');
  return results.length;
}

let failures = 0;
let completed = 0;
try {
  if (!verify) await request({ action: 'reset', wait: 320 });
  if (filter === '--shell' && !verify) completed = await shell();
  const selected = routes.filter(r => re.test(r.id));
  assert(selected.length || (!verify && filter === '--shell'), '未匹配到路由');
  for (const route of selected) {
    const path = join(base, route.id + '.json');
    if (verify || (process.env.RESUME && existsSync(path))) {
      try {
        const report = JSON.parse(readFileSync(path));
        assert.equal(report.platform, platform);
        assert.equal(report.system, system);
        assert.equal(report.id, route.id);
        assert.deepEqual(report.issues, []);
        const steps = [['en', 'system'], ['en', system === 'light' ? 'dark' : 'light'],
          ...(system === 'light' ? locales.map(code => [code, 'dark']) : []), ['zh-Hans', system], ['en', 'system']];
        assert.equal(report.results.length, steps.length);
        for (const [index, [locale, mode]] of steps.entries()) {
          const view = report.results[index];
          inspect(view, route, locale, mode);
          if (index === steps.length - 1) continue;
          if ((index < 2 && process.env.SHOTS !== 'sample') || route.id === 'JobsRemoteKitsDemo') {
            assert.equal(view.image, route.id + '-' + mode + '-' + locale + (platform === 'ios' ? '.jpg' : '.png'));
            assert(existsSync(join(base, view.image)), view.image);
            if (route.id === 'JobsRemoteKitsDemo') assert(await practiceReady(view.image, view.dark), view.image);
          }
        }
        assert.equal(report.home.id, 'Home');
        assert.equal(report.home.mode, 'system');
        assert.equal(report.home.native, system);
        assert(report.home.text.includes(translateUI('功能实验室', 'en')));
        completed++;
        continue;
      } catch (error) {
        if (verify) {
          console.error(route.id, error.message.slice(0, 160));
          failures++;
          continue;
        }
      }
    }
    const report = await exercise(route);
    if (report.issues.length) failures++;
    writeFileSync(path, JSON.stringify(report, null, 2) + '\n');
    console.log(++completed, route.id, report.issues.length ? JSON.stringify(report.issues).slice(0, 160) : 'OK');
  }
} finally {
  ws?.close();
}
console.log({ completed, failures });
if (failures > 0) process.exitCode = 1;
