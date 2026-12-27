import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { setImmediate } from 'node:timers/promises';
import test from 'node:test';
import ts from 'typescript';
import { loadModule } from './runtime-module.mjs';

const src = 'JobsByRNPackages/JobsRNServices/src/';
const base = new URL('../' + src, import.meta.url);
const json = name => JSON.parse(readFileSync(new URL(name, base), 'utf8'));
const ui = json('../../JobsRNShell/src/translations.json');
const services = json('localizations.json');
const wcdb = json('wcdb-translations.json');
const mobile = json('Sections/database/mobile-db-translations.json');
const locales = Object.keys(ui);

function check(locale, key, value) {
  const hint = locale + ' ' + key;
  assert(value?.trim(), hint);
  assert.deepEqual(value.match(/%@|%d/g), key.match(/%@|%d/g), hint);
  if (!['zh-Hans', 'zh-Hant', 'ja'].includes(locale)) assert.doesNotMatch(value, /\p{Script=Han}/u, hint);
}

test('服务页动态选项、编解码异常和数据库各状态在全部语言中有对应文案', () => {
  const files = readdirSync(base, { recursive: true }).filter(name => name.endsWith('.tsx'));
  files.push('../../JobsRNCodecs/src/index.ts');
  for (const file of files) {
    // 选项、状态和错误码会通过变量间接翻译，不能只检查 t() 的字面参数。
    const keys = new Set();
    function visit(node) {
      if (ts.isStringLiteralLike(node) || ts.isJsxText(node)) {
        if (/\p{Script=Han}/u.test(node.text)) keys.add(node.text.trim());
      }
      ts.forEachChild(node, visit);
    }
    visit(ts.createSourceFile(file, readFileSync(new URL(file, base), 'utf8'), ts.ScriptTarget.Latest));
    for (const locale of locales) {
      if (locale === 'zh-Hans') continue;
      for (const key of keys) {
        const own = file.endsWith('WCDBDemo.tsx') ? wcdb[locale]?.[key] : undefined;
        check(locale, key, own ?? services[locale]?.[key] ?? ui[locale]?.[key]);
      }
    }
  }
  for (const locale of locales) {
    for (const table of [wcdb, mobile, services]) {
      if (locale === 'zh-Hans' && table === services) continue;
      for (const key of Object.keys(table.en)) check(locale, key, table[locale]?.[key]);
    }
  }
});

test('异常信息按当前语言展示，输入文本和 SQLite 诊断码保持原样', () => {
  let locale = 'en';
  const { useServiceText } = loadModule(src + 'localization.ts', {
    '@jobs-rn/shell': { useEnvironment: () => ({ locale, t: key => ui[locale][key] ?? key }) },
  });
  const { databaseIssue } = loadModule(src + 'database.tsx', { 'expo-sqlite': {} });
  const issue = databaseIssue(new Error('database is busy (SQLITE_BUSY)'));
  for (locale of locales) {
    const t = useServiceText();
    const raw = '未翻译 $& %@';
    assert(t('发送失败：%@', raw).includes(raw));
    assert.equal(t('归档缺少 data'), t('归档缺少 %@', 'data'));
    assert(t('归档缺少 data').includes('data'));
    assert.equal(t('constructor'), 'constructor');
    const key = '数据库暂不可用，请重试。';
    assert.equal(issue(t), (services[locale]?.[key] ?? key) + ' · SQLITE_BUSY');
  }
});

function* nodes(tree) {
  if (Array.isArray(tree)) {
    for (const item of tree) yield* nodes(item);
  } else if (tree?.props) {
    yield tree.props;
    yield* nodes(tree.props.children);
  }
}

function screenHooks() {
  let cursor = 0;
  const slots = [];
  const cleanups = [];
  function useState(initial) {
    const index = cursor++;
    if (!(index in slots)) slots[index] = initial;
    return [slots[index], value => { slots[index] = value; }];
  }
  return {
    begin() { cursor = 0; },
    unmount() { for (const cleanup of cleanups) cleanup(); },
    useState,
    useRef: value => useState({ current: value })[0],
    useEffect(setup) {
      const [ready, mounted] = useState(false);
      if (!ready) {
        mounted(true);
        const cleanup = setup();
        if (cleanup) cleanups.push(cleanup);
      }
    },
  };
}

function mediaScreen(page, id, overrides) {
  let locale = 'en';
  const hooks = screenHooks();
  const shell = { useEnvironment: () => ({ locale, t: key => ui[locale][key] ?? key }) };
  const labels = loadModule(src + 'localization.ts', { '@jobs-rn/shell': shell });
  const native = { StyleSheet: { create: value => value }, Platform: { select: options => options.ios } };
  const components = loadModule(src + 'ui.tsx', {
    '@jobs-rn/shell': shell, './localization': labels, 'react-native': native,
  });
  const file = page === 'AudioDemo' ? 'system-hardware/audio' : 'shared/photos';
  const screen = loadModule(src + 'Sections/' + file + '.tsx', {
    react: hooks, 'react-native': native, '../../localization': labels, '../../ui': components,
    '@jobs-rn/codecs': { imageCodecs: ['Base64'] }, 'expo-video': {}, 'expo-image-manipulator': {},
    'expo-file-system': {
      Paths: {}, Directory: class { exists = true; list() { return []; } }, File: class { exists = true; },
    },
    ...overrides,
  })[page];
  function render() {
    hooks.begin();
    return [...nodes(screen({ id, title: 'Demo', colors: {} }))];
  }
  return {
    unmount: hooks.unmount,
    press(key) {
      const button = render().find(props => props.title === labels.useServiceText()(key));
      assert(button && !button.disabled, key);
      button.onPress();
    },
    verify(message) {
      for (locale of locales) {
        const expected = message(labels.useServiceText());
        assert(render().some(props => props.children === expected), locale + ' ' + expected);
      }
    },
  };
}

test('相机拒绝、相册异常和取消可重试，已有反馈随 11 种语言切换，离页后不再打开相机', async () => {
  let resolvePermission;
  let opens = 0;
  let canceled = false;
  const picker = {
    requestCameraPermissionsAsync: () => new Promise(resolve => { resolvePermission = resolve; }),
    launchCameraAsync: async () => { opens++; return { canceled: true }; },
    launchImageLibraryAsync: async () => {
      if (canceled) return { canceled: true };
      throw new Error('permission denied');
    },
  };
  const photo = mediaScreen('PhotoAlbumDemo', 'PhotoAlbumDemoVC', { 'expo-image-picker': picker });
  photo.press('调用相机照相 + 滤镜');
  resolvePermission({ granted: false });
  await setImmediate();
  photo.verify(t => t('相机权限未授予。'));
  photo.press('从系统相册选图');
  await setImmediate();
  photo.verify(t => t('没有操作权限。'));
  const codec = mediaScreen('SaltedImageDemo', 'JobsSaltedImageStoreDemoVC', { 'expo-image-picker': picker });
  codec.press('选取相册图片');
  await setImmediate();
  codec.verify(t => t('编码失败：%@', t('没有操作权限。')));
  canceled = true;
  photo.press('从系统相册选图');
  await setImmediate();
  photo.press('调用相机录像');
  photo.unmount();
  resolvePermission({ granted: true });
  await setImmediate();
  assert.equal(opens, 0);
});

test('录音及语音被拒绝后不更改录音模式，切换语言保留提示且不重新申请', async () => {
  for (const id of ['JobsAudioRecorderDemoVC', 'JobsVoicePlaybackDemoVC']) {
    let requests = 0;
    let modeChanges = 0;
    const recorder = mediaScreen('AudioDemo', id, {
      'expo-audio': {
        RecordingPresets: {}, useAudioRecorder: () => ({}),
        useAudioRecorderState: () => ({ durationMillis: 0, isRecording: false }),
        requestRecordingPermissionsAsync: async () => { requests++; return { granted: false }; },
        setAudioModeAsync: async () => { modeChanges++; },
      },
    });
    if (id === 'JobsAudioRecorderDemoVC') {
      recorder.press('长时间录音');
      recorder.press('开始长时间录音');
    } else recorder.press('录制语音');
    await setImmediate();
    recorder.verify(t => t('无法录音：%@', t('麦克风权限未授予。')));
    assert.equal(requests, 1);
    assert.equal(modeChanges, 0);
  }
});

test('JobsMobileDB 模块缺失、重试、内置离线消息与确认弹窗跟随语言切换', async () => {
  let locale = 'en';
  let module;
  let alert;
  const hooks = screenHooks();
  const { JobsMobileDBDemo } = loadModule(src + 'Sections/database/JobsMobileDBDemo.tsx', {
    '@jobs-rn/shell': { useEnvironment: () => ({ locale, colors: {}, t: key => ui[locale][key] ?? key }) },
    expo: { requireOptionalNativeModule: () => module },
    '../../ui': { ServiceScreen: 'ServiceScreen' },
    'react-native': {
      StyleSheet: { create: value => value }, Alert: { alert: (...args) => { alert = args; } },
      Text: 'Text', View: 'View', Pressable: 'Pressable',
    },
    react: hooks,
  });
  const render = () => {
    hooks.begin();
    const all = [...nodes(JobsMobileDBDemo())];
    return {
      get: id => all.find(item => item.testID === 'jobs-mobile-db-' + id),
      lines: all.map(item => item.children).filter(value => typeof value === 'string'),
    };
  };
  render();
  await setImmediate();
  for (locale of locales) {
    const { get } = render();
    assert.equal(get('result').children, mobile[locale].unavailable);
    assert.equal(get('retry').accessibilityLabel, mobile[locale].retry);
  }
  const result = {
    ok: true, verified: true, version: '1.0', engine: '3', count: 2, pending: 1, sent: 1, page: 0, elapsedMs: 2,
    rows: [{ id: 1001, body: 'Offline #1001', state: 'pending' }, { id: 42, body: '用户原文', state: 'sent' }],
  };
  module = { run: async () => JSON.stringify(result) };
  render().get('retry').onPress();
  await setImmediate();
  for (locale of locales) {
    const { get, lines } = render();
    assert(lines.includes(mobile[locale].offline + ' #1001'));
    assert(lines.includes('用户原文'));
    assert(get('result').children.includes(mobile[locale].verified));
    get('reset').onPress();
    assert.equal(alert[1], mobile[locale].confirm);
    assert.equal(alert[2][0].text, ui[locale]['取消'] ?? '取消');
  }
});

function networkScreens(getLocale, fetch = () => assert.fail('模拟数据不应访问外网')) {
  const shell = { useEnvironment: () => ({ locale: getLocale(), t: key => ui[getLocale()][key] ?? key }) };
  const labels = loadModule(src + 'localization.ts', { '@jobs-rn/shell': shell });
  const networking = loadModule('JobsByRNPackages/JobsRNNetworking/src/index.ts');
  const native = { StyleSheet: { create: value => value }, Platform: { select: options => options.ios } };
  const components = loadModule(src + 'ui.tsx', {
    '@jobs-rn/shell': shell, './localization': labels, 'react-native': native,
  });
  function mount(page, id) {
    const hooks = screenHooks();
    const { [page]: screen } = loadModule(src + 'Sections/networking/network.tsx', {
      react: hooks, '@jobs-rn/shell': shell, '../../localization': labels,
      '@jobs-rn/networking': networking, 'expo-file-system': {}, 'react-native': native, '../../ui': components,
    }, { fetch });
    return () => {
      hooks.begin();
      return [...nodes(screen({ colors: {}, title: 'Demo', id }))];
    };
  }
  return { labels, mount };
}

test('网络子页按路由分发，模拟失败提示与输入框默认消息使用应用语言', async () => {
  let locale = 'en';
  const { labels, mount } = networkScreens(() => locale);
  const socket = mount('WebSocketDemo', 'JobsWebSocketDemoVC');
  const draft = () => socket().find(props => props.testID === 'websocket-message');
  const upload = mount('HTTPDemo', 'JobsNetworkingListDemoVC.uploadFile');
  const local = mount('HTTPDemo', 'JobsNetworkingDemoVC');
  local().find(props => props.title === labels.useServiceText()('触发错误')).onPress();
  await setImmediate();
  for (locale of locales) {
    const t = labels.useServiceText();
    assert.equal(draft().value, t('你好，WebSocket'));
    assert(upload().some(props => Array.isArray(props.children) && props.children.includes('/post')));
    const output = local().find(props => props.label === t('响应结果'));
    assert.equal(output.value, t('请求失败：%@', t('本地模拟返回 400 · 请求参数不完整')));
  }
  draft().onChangeText('用户输入 %@');
  locale = 'en';
  assert.equal(draft().value, '用户输入 %@');
});

test('CONNECT 和 TRACE 本地拒绝后切换语言即时更新，GET 保留响应和原始诊断', async () => {
  let locale = 'en';
  const raw = '取消';
  const calls = [];
  const { labels, mount } = networkScreens(() => locale, async (url, options) => {
    calls.push([url, options.method]);
    if (calls.length === 2) throw new Error(raw);
    if (calls.length === 3) throw new Error('Network request failed');
    if (calls.length === 4) {
      return new Promise((_, reject) => options.signal.addEventListener('abort', () => reject(new Error('abort'))));
    }
    return { status: 200, statusText: 'OK', text: async () => raw + ' %@ $&' };
  });
  const press = async (render, key = '发送请求') => {
    const button = render().find(props => props.title === labels.useServiceText()(key));
    assert(button && !button.disabled);
    button.onPress();
    await setImmediate();
  };
  function verify(render, message) {
    for (locale of locales) {
      const t = labels.useServiceText();
      const output = render().find(props => props.label === t('响应结果'));
      assert.equal(output.value, message(t), locale);
    }
  }
  for (const method of ['CONNECT', 'TRACE']) {
    const render = mount('HTTPDemo', 'YTKNetworkDemoVC.' + method);
    await press(render);
    verify(render, t => t('请求失败：%@', t('%@ 超出本页 Fetch 传输能力。', method)));
    await press(render, '清空日志');
    verify(render, () => '');
  }
  assert.deepEqual(calls, []);
  const get = mount('HTTPDemo', 'YTKNetworkDemoVC.GET');
  const path = 'https://httpbin.org/anything/jobs-ytk-demo/get';
  await press(get);
  verify(get, () => 'GET ' + path + '\nHTTP 200 OK\n' + raw + ' %@ $&');
  await press(get);
  verify(get, t => t('请求失败：%@', raw));
  await press(get);
  verify(get, t => t('请求失败：%@', t('网络连接失败')));
  await press(get);
  await press(get, '取消请求');
  verify(get, t => t('请求已取消或超时。'));
  assert.deepEqual(calls, Array(4).fill([path, 'GET']));
});
