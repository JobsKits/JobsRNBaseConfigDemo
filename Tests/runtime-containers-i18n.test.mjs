import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import { createElement } from 'react';
import { loadModule } from './runtime-module.mjs';

const path = 'JobsByRNPackages/JobsRNContainers/src/Sections/micro-apps/';
const data = file => JSON.parse(readFileSync(new URL('../' + path + file, import.meta.url), 'utf8'));
const labels = data('practice.json');
const { practiceAppearance, practiceHTML } = loadModule(path + 'practice.ts');
const source = data('JobsRemoteKits.json').html;

test('JobsRemoteKits 的离线脚本和画布按宿主语言加载，沿用同一个内嵌核心', () => {
  const supported = data('../../../../JobsRNShell/src/translations.json');
  assert.deepEqual(Object.keys(labels).sort(), Object.keys(supported).sort());
  for (const [locale, copy] of Object.entries(labels)) {
    assert.deepEqual(Object.keys(copy).sort(), Object.keys(labels['zh-Hans']).sort());
    assert(Object.values(copy).every(value => value.trim()));
    assert.match(copy.control, /%d/);
    const html = practiceHTML(locale, false);
    assert(html.includes('lang="' + locale + '"'));
    assert(!html.includes('<script src='));
    assert.equal(html.match(/atob\("([^"]+)"/)?.[1], source.match(/atob\("([^"]+)"/)?.[1]);
    if (!['zh-Hans', 'zh-Hant', 'ja'].includes(locale)) assert.doesNotMatch(html, /\p{Script=Han}/u);
  }
  assert.equal(practiceAppearance('unsupported', true).locale, 'en');
});

// 在隔离文档里运行打包的真实状态机，时钟由测试控制，避免等待 30 秒。
async function practice(locale) {
  let now = 1000;
  let tick;
  let canvasText;
  const drawing = {
    fillRect() {}, beginPath() {}, arc() {}, fill() {}, stroke() {},
    fillText(text) { canvasText = text; },
  };
  const elements = {};
  const get = name => elements[name] ??= {
    textContent: '', getContext: () => drawing,
    setAttribute(key, value) { this[key] = value; },
  };
  const document = {
    documentElement: { dataset: {} }, getElementById: get, querySelector: get, addEventListener() {},
  };
  const view = {
    document, atob, WebAssembly, performance: { now: () => now },
    setInterval(fn) { tick = fn; }, addEventListener() {},
  };
  view.window = view.parent = view;
  const script = practiceHTML(locale, false).split('<script>')[1].split('</script>')[0];
  await runInNewContext(script, view);
  return {
    page: elements, document, canvas: () => canvasText,
    switchTo: tag => view.applyPracticeAppearance(practiceAppearance(tag, true)),
    advance: ms => { now += ms; tick(); },
  };
}

test('JobsRemoteKits 各语种可申请、拒绝、授权、定位、切换语言、收回、超时与停止', async () => {
  for (const [locale, copy] of Object.entries(labels)) {
    const { page, document, canvas, switchTo, advance } = await practice(locale);
    const { primary, result, state, stop, deny } = page;
    const point = () => page.canvas.onkeydown({ key: 'Enter' });
    assert.equal(state.textContent, copy.idle);
    assert.equal(primary.textContent, copy.start);
    assert.equal(canvas(), copy.waiting);
    assert.equal(page.canvas['aria-label'], copy.canvas);
    primary.onclick();
    assert.equal(canvas(), copy.desktop);
    primary.onclick();
    assert.equal(state.textContent, copy.pending);
    deny.onclick();
    assert.equal(result.textContent, copy.denied);
    primary.onclick();
    primary.onclick();
    advance(1250);
    assert.equal(state.textContent, copy.control.replace('%d', '29'));
    point();
    assert(result.textContent.startsWith(copy.accepted + ' · X '));
    const other = locale === 'en' ? 'zh-Hans' : 'en';
    switchTo(other);
    assert.equal(document.documentElement.lang, other);
    assert.equal(canvas(), labels[other].desktop);
    assert.equal(state.textContent, labels[other].control.replace('%d', '29'));
    assert(result.textContent.startsWith(labels[other].accepted + ' · X '));
    switchTo(locale);
    primary.onclick();
    assert.equal(result.textContent, copy.revoked);
    point();
    assert.equal(result.textContent, copy.blocked);
    primary.onclick();
    primary.onclick();
    advance(30001);
    assert.equal(result.textContent, copy.expired);
    stop.onclick();
    assert.equal(result.textContent, copy.stopped);
    assert.equal(canvas(), copy.waiting);
  }
});

const containerLabels = data('../../localizations.json');
const shellLabels = data('../../../../JobsRNShell/src/translations.json');

// 同一实例切换语言，保留事件、回包和草稿。原生视图与网络由替身隔离。
function mountLab(name) {
  const state = [];
  let index, locale;
  const sent = [];
  const apply = (value, old) => typeof value === 'function' ? value(old) : value;
  function useState(initial) {
    const slot = index++;
    if (!(slot in state)) state[slot] = apply(initial);
    return [state[slot], next => { state[slot] = apply(next, state[slot]); }];
  }
  const stubs = {
    react: {
      createElement, useState, useRef: value => useState({ current: value })[0], useCallback: fn => fn,
      useEffect: fn => { fn(); },
    },
    'react-native': { Platform: { OS: 'ios', Version: '26' }, StyleSheet: { create: styles => styles }, View: 'View', TextInput: 'TextInput' },
    'react-native-webview': 'WebView',
    '@jobs-rn/shell': { useEnvironment: () => ({ locale, colors: {}, dark: false, t: key => shellLabels[locale][key] ?? key }) },
    '../../pages': loadModule(path + '../../pages.ts'),
    '../../LabFrame': { LabFrame: 'LabFrame', useLabFrame: () => ({ send: (...args) => sent.push(args) }) },
    '../../storage': { DraftStore: class { read() { return undefined; } write() {} } },
  };
  stubs['../../lab'] = loadModule(path + '../../lab.tsx', stubs);
  if (name === 'PlatformLab') stubs['./MicroApp'] = loadModule(path + 'MicroApp.tsx', stubs);
  const page = loadModule(path + name + '.tsx', stubs)[name];
  return (language, reset = false) => {
    if (reset) state.length = 0;
    index = 0;
    locale = language;
    sent.length = 0;
    const { entries, stage, actions } = page({}).props;
    const press = id => actions.props.children.find(child => child.props.testID === id).props.onPress();
    return { entries, stage, press, reply: sent.find(([method]) => method === 'receiveNative')?.[1] };
  };
}

test('PWA 在日语下异步加载后，历史记录及后续回调都使用当前语言', () => {
  const render = mountLab('OfflinePWA');
  const initial = 'Native 离线包：从 App Bundle 加载，不依赖网络，不注册 Service Worker。';
  const loaded = '内置离线包加载完成。';
  const oldFrame = render('en').stage.props.children[1];
  for (const locale of ['en', 'zh-Hant', 'bo', 'ja']) assert.deepEqual(render(locale).entries, [containerLabels[locale][initial]]);
  const japanese = render('ja').stage.props.children[1];
  japanese.props.onLoad();
  for (const locale of ['ja', 'fr', 'es', 'de', 'ru', 'ko', 'tl', 'zh-Hans', 'en']) {
    const { entries, stage } = render(locale);
    assert.equal(stage.props.children[1].props.source, oldFrame.props.source);
    const expected = locale === 'zh-Hans' ? [loaded, initial] : [containerLabels[locale][loaded], containerLabels[locale][initial]];
    assert.deepEqual(entries, expected);
  }
  japanese.props.onLoad();
  assert.equal(render('en').entries[0], containerLabels.en[loaded]);
});

test('微应用回包、平台详情、双账户和沙箱记录可重复翻译，保留事件参数', () => {
  const pages = {
    MicroApp: ({ stage }) => {
      stage.props.onLoad();
      stage.props.onMessage(JSON.stringify({ action: 'exportContacts' }), true);
    },
    PlatformLab: ({ press }) => press('lab.mpaasCatalog'),
    Sessions: ({ press }) => press('lab.sessionWrite'),
    Sandbox: ({ press }) => press('lab.sandboxRead'),
  };
  for (const [name, perform] of Object.entries(pages)) {
    const render = mountLab(name);
    const fresh = mountLab(name);
    perform(render('ja'));
    for (const locale of Object.keys(containerLabels)) {
      perform(fresh(locale, true));
      const expected = fresh(locale);
      const actual = render(locale);
      assert(actual.entries.length > 1);
      assert.deepEqual(actual.entries, expected.entries, name + ' ' + locale);
      if (name === 'MicroApp') {
        assert.equal(actual.reply.message, actual.entries[0]);
        assert.match(actual.reply.message, /exportContacts/);
      }
      if (name === 'PlatformLab') assert(actual.stage.props.children.at(-1).includes(actual.entries[0]));
      if (name === 'Sessions') assert.match(actual.entries[0], /1/);
    }
  }
});
