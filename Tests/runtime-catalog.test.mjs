import { readFileSync, readdirSync } from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
import ts from 'typescript';
import { loadModule } from './runtime-module.mjs';

const src = (name, file = 'index.tsx') => 'JobsByRNPackages/JobsRN' + name + '/src/' + file;

// A route test stops at the selected screen. Use string element types so no child
// screen can request permissions, open a database or connect to a real service.
function screens(byPath) {
  return Object.fromEntries(Object.entries(byPath).map(([path, names]) => [
    './Sections/' + path, Object.fromEntries(names.map(name => [name, name])),
  ]));
}

const { bridgeRequestId } = loadModule(src('Containers', 'Sections/micro-apps/bridge-protocol.ts'));

test('跨端消息只接受正确的请求号、目标和动作', () => {
  for (const engine of ['unity', 'flutter', 'web']) {
    assert.equal(bridgeRequestId('jobs:1:' + engine + ':click'), 1);
    assert.equal(bridgeRequestId('jobs:999999999:' + engine + ':reply'), 999999999);
  }
  for (const bad of [null, {}, [], 'jobs:0:web:click', 'jobs:01:web:click', 'jobs:1000000000:web:click',
    'jobs:1:any:click', 'jobs:1:web:open', 'jobs:1:web:click\n', 'jobs:1:web:click:extra']) {
    assert.equal(bridgeRequestId(bad), undefined);
  }
});

test('catalog translates regional and script tags and preserves unrecognized keys', () => {
  const { translateCatalogText } = loadModule(src('Catalog', 'index.ts'), {
    './catalog': loadModule(src('Catalog', 'catalog.ts')),
  });
  for (const tag of ['zh-HK', 'zh_Hant_TW', 'ZH-mo']) assert.equal(translateCatalogText('消息', tag), '訊息');
  assert.equal(translateCatalogText('消息', 'zh-CN'), '消息');
  assert.equal(translateCatalogText('消息', 'EN_us'), 'Messages');
  assert.equal(translateCatalogText('消息', 'und'), '消息');
  assert.equal(translateCatalogText('constructor', 'en'), 'constructor');
});

test('目录的各级标题、分段和副标题均有对应语言，英文不会回退中文', () => {
  const { catalog } = loadModule(src('Catalog', 'catalog.ts'));
  const { translateCatalogText } = loadModule(src('Catalog', 'index.ts'), { './catalog': { catalog } });
  const labels = JSON.parse(readFileSync(new URL('../JobsByRNPackages/JobsRNCatalog/src/catalog-localizations.json', import.meta.url)));
  const ui = JSON.parse(readFileSync(new URL('../JobsByRNPackages/JobsRNShell/src/translations.json', import.meta.url)));
  assert.deepEqual(Object.keys(labels).sort(), Object.keys(ui).sort());
  const texts = new Set();
  function visit(items) {
    for (const item of items) {
      for (const key of [item.title, item.subtitle, item.section]) {
        if (key && /\p{Script=Han}/u.test(key)) texts.add(key);
      }
      if (item.children) visit(item.children);
    }
  }
  visit(catalog);
  for (const locale of Object.keys(ui)) {
    if (locale === 'zh-Hans') continue;
    for (const text of texts) {
      assert(labels[locale][text]?.trim(), locale + ' 缺少目录译文 ' + text);
      const translated = translateCatalogText(text, locale);
      assert.equal(translated, labels[locale][text]);
      if (!['zh-Hant', 'ja'].includes(locale)) assert.doesNotMatch(translated, /\p{Script=Han}/u, locale + ' ' + text);
    }
  }
});

test('英文首页第三组、搜索和浮控使用英文，简繁中文和菲律宾语地区标签可解析', () => {
  const { catalog } = loadModule(src('Catalog', 'catalog.ts'));
  const { translateCatalogText: t } = loadModule(src('Catalog', 'index.ts'), { './catalog': { catalog } });
  const ui = JSON.parse(readFileSync(new URL('../JobsByRNPackages/JobsRNShell/src/translations.json', import.meta.url)));
  const group = catalog.find(item => item.id === 'basic-navigation');
  assert.equal(group.children.length, 2);
  assert.match(t(group.title, 'en-US'), /navigation/i);
  for (const child of group.children) assert.doesNotMatch(t(child.title, 'en_GB'), /\p{Script=Han}/u);
  assert.equal(t(group.title, 'zh-Hans-HK'), group.title);
  assert.match(t(group.title, 'zh_TW'), /導航/);
  assert.equal(t(group.title, 'fil-PH'), t(group.title, 'tl'));
  for (const key of ['功能实验室', '已展开', '点击展开', '当前时间', '按', '搜索 Demo', '搜索城市', '编辑模式', '个结果']) {
    assert(ui.en[key]?.trim(), key);
    assert.doesNotMatch(ui.en[key], /\p{Script=Han}/u);
  }
});

test('social routes distinguish ordinary and advanced messages, and pass media identifiers', () => {
  const { supportsSocialDemo, SocialDemo } = loadModule(src('Social'), {
    ...screens({
      'feature-pages/AvatarHistory': ['AvatarHistory'], 'feature-pages/Comments': ['Comments'],
      'feature-pages/MessageListDemo': ['MessageListDemo'], 'feature-pages/Messages': ['Messages'],
      'basic-navigation/Moments': ['Moments'], 'basic-navigation/MediaGridDemo': ['MediaGridDemo'],
    }),
    './feedback': {},
  });
  const id = 'MessageListDemoVC';
  assert.equal(supportsSocialDemo({ id }), true);
  assert.equal(SocialDemo({ id }).type, 'Messages');
  const open = () => {};
  const advanced = SocialDemo({ id, onOpenOrdinaryMessages: open });
  assert.equal(advanced.type, 'MessageListDemo');
  assert.equal(advanced.props.onOpenOrdinary, open);
  const grid = SocialDemo({ id: 'JobsMediaGridDemoVC', video: 51, animation: 42 });
  assert.equal(grid.type, 'MediaGridDemo');
  assert.equal(grid.props.video, 51);
  assert.equal(grid.props.animation, 42);
  assert.equal(supportsSocialDemo({ id: 'unknown' }), false);
  assert.equal(SocialDemo({ id: 'unknown' }), null);
});

test('container dispatch keeps the host navigation callback and rejects inherited names', () => {
  const pages = ['EngineBridge', 'JobsRemoteKits', 'MicroApp', 'OfflinePWA', 'PlatformLab', 'Sandbox', 'Sessions'];
  const { supportsContainerDemo, ContainerDemo } = loadModule(src('Containers'), screens(Object.fromEntries(
    pages.map(page => ['micro-apps/' + page, [page === 'JobsRemoteKits' ? 'JobsRemoteKitsDemo' : page]]),
  )));
  const route = { id: 'JobsMPaaSDemoVC', onOpenDemo: () => {} };
  assert(supportsContainerDemo(route));
  for (const name of ['Unity', 'Flutter']) {
    const id = name + 'DemoVC';
    assert(supportsContainerDemo({ id }));
    assert.equal(ContainerDemo({ id }).props.engine, name.toLowerCase());
  }
  assert.equal(ContainerDemo(route).type, 'PlatformLab');
  assert.equal(ContainerDemo(route).props.onOpenDemo, route.onOpenDemo);
  assert.equal(ContainerDemo({ id: 'JobsPWADemoVC' }).type, 'OfflinePWA');
  assert.equal(supportsContainerDemo({ id: 'constructor' }), false);
  assert.equal(ContainerDemo({ id: 'constructor' }), null);
});

test('service variants retain their full route key and only own identifiers select a screen', () => {
  const { supportsServiceDemo, ServiceDemo } = loadModule(src('Services', 'index.ts'), {
    ...screens({
      'system-hardware/audio': ['AudioDemo'], 'database/DatabaseUsersDemo': ['DatabaseUsersDemo'],
      'networking/network': ['HTTPDemo', 'WebSocketDemo'], 'database/JobsMobileDBDemo': ['JobsMobileDBDemo'],
      'database/ObjectBoxDemo': ['ObjectBoxDemo'], 'shared/photos': ['PhotoAlbumDemo', 'SaltedImageDemo'],
      'system-hardware/system': ['AppJumpDemo', 'MotionDemo', 'OpenURLDemo'],
      'utilities/stringTools': ['ClipboardDemo', 'CompressionDemo'],
      'utilities/utilities': ['DecodeDemo', 'IdentityDemo', 'RandomDemo', 'SnowflakeDemo'],
      'database/WCDBDemo': ['WCDBDemo'],
    }),
    '@jobs-rn/codecs': {},
  });
  for (const [id, screen] of [
    ['JobsNetworkingDemoVC.detail', 'HTTPDemo'], ['JobsWebSocketDemoVC', 'WebSocketDemo'],
    ['WCDBDemoVC', 'WCDBDemo'], ['JobsMobileDBDemo', 'JobsMobileDBDemo'],
  ]) {
    assert(supportsServiceDemo({ id }));
    const result = ServiceDemo({ id });
    assert.equal(result.type, screen);
    assert.equal(result.key, id);
    assert.equal(result.props.id, id);
  }
  for (const id of ['unknown', 'toString', '__proto__', 'constructor.child']) {
    assert.equal(supportsServiceDemo({ id }), false);
    assert.equal(ServiceDemo({ id }), null);
  }
});

test('component routing prefers ID, falls back to the Swift source name and preserves theme props', () => {
  const { supportsComponentDemo, ComponentDemo } = loadModule(src('Components', 'index.ts'), {
    ...screens({
      'shared/ContentLabs': ['BrowserDemo'], 'shared/ExtraUIKit': [], 'utilities/Excel': ['ExcelDemo', 'WorkbookDemo'],
      'system-ui/Gestures': [], 'system-ui/Inputs': [], 'system-ui/Lists': ['CalendarDemo'],
      'navigation/Overlays': [],
    }),
    './portableScreens': {}, '@jobs-rn/controls': {}, '@jobs-rn/auth-door': {},
  });
  const route = { id: 'legacy', source: 'Demo/JobsSwiftCalendarDemoVC.swift', colors: {} };
  assert(supportsComponentDemo(route));
  assert.equal(ComponentDemo(route).type, 'CalendarDemo');
  assert.equal(ComponentDemo(route).props.colors, route.colors);
  assert.equal(ComponentDemo({ ...route, id: 'JobsSwiftExcelDemoVC' }).type, 'ExcelDemo');
  assert.equal(supportsComponentDemo({ id: 'toString' }), false);
  assert.equal(ComponentDemo({ id: 'legacy', source: 'Demo/constructor.swift' }), null);
});

function translationKeys(files, includeErrors = false, fields = ['textKey']) {
  const keys = new Set();
  function collect(value) {
    if (ts.isConditionalExpression(value)) {
      collect(value.whenTrue);
      collect(value.whenFalse);
    } else if (ts.isStringLiteralLike(value) && /\p{Script=Han}/u.test(value.text)) {
      keys.add(value.text);
    }
  }
  function visit(node) {
    if (ts.isPropertyAssignment(node) && ts.isIdentifier(node.name) && fields.includes(node.name.text)) {
      collect(node.initializer);
    }
    if ((ts.isCallExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === 't')
      || (includeErrors && ts.isNewExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === 'Error')) {
      if (node.arguments?.length) collect(node.arguments[0]);
    }
    ts.forEachChild(node, visit);
  }
  for (const file of files) {
    visit(ts.createSourceFile(file.pathname, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest));
  }
  return keys;
}

function checkTranslations(keys, local = {}) {
  const ui = JSON.parse(readFileSync(new URL('../JobsByRNPackages/JobsRNShell/src/translations.json', import.meta.url)));
  for (const locale of Object.keys(ui)) {
    if (locale === 'zh-Hans') continue;
    for (const key of keys) {
      const text = local[locale]?.[key] ?? ui[locale][key];
      const label = locale + ' ' + key;
      assert(text?.trim(), label);
      assert.deepEqual(text.match(/%@|%d/g), key.match(/%@|%d/g), label);
      if (!['zh-Hant', 'ja'].includes(locale)) assert.doesNotMatch(text, /\p{Script=Han}/u, label);
    }
  }
}

test('宿主、返回提示、认证与倒计时文案在所有语言中均可用', () => {
  const base = new URL('../App/', import.meta.url);
  const files = readdirSync(base).filter(file => file.endsWith('.tsx')).map(file => new URL(file, base));
  for (const file of ['AuthDoor/src/index.tsx', 'Components/src/Sections/timers/Timers.tsx', 'FloatingTools/src/FloatingTools.tsx', 'Shell/src/ui.tsx']) {
    files.push(new URL('../JobsByRNPackages/JobsRN' + file, base));
  }
  files.push(new URL('../Platforms/shared/App.tsx', base));
  for (const pkg of ['MediaGrid', 'AdvancedMessageList', 'Shell']) {
    const dir = new URL('../JobsByRNPackages/JobsRN' + pkg + '/src/', base);
    for (const file of readdirSync(dir, { recursive: true })) {
      if (/\.tsx?$/.test(file)) files.push(new URL(file, dir));
    }
  }
  const keys = translationKeys(files);
  assert(keys.has('已退出') && keys.has('功能实验室'));
  // 菜单、日期等动态键由选项列表传入，校验整个词库以覆盖这些调用。
  const ui = JSON.parse(readFileSync(new URL('../JobsByRNPackages/JobsRNShell/src/translations.json', import.meta.url)));
  for (const dictionary of Object.values(ui)) {
    for (const key of Object.keys(dictionary)) keys.add(key);
  }
  checkTranslations(keys);
});

test('网格、动态、头像、三种评论模式与消息页面使用当前语言', () => {
  const base = new URL('../JobsByRNPackages/JobsRNSocial/src/', import.meta.url);
  const files = readdirSync(base, { recursive: true }).filter(file => /\.tsx?$/.test(file));
  const keys = translationKeys(files.map(file => new URL(file, base)), false,
    ['textKey', 'title', 'subtitle', 'text', 'location']);
  assert(keys.has('网易评论模式') && keys.has('深圳') && keys.has('%d 分钟前'));
  assert(keys.has('编辑模式') && keys.has('点赞') && keys.has('发送'));
  checkTranslations(keys, JSON.parse(readFileSync(new URL('localizations.json', base))));
});

test('微应用操作、状态与异常提示均有译文，保留占位符顺序', () => {
  const base = new URL('../JobsByRNPackages/JobsRNContainers/src/', import.meta.url);
  const files = readdirSync(base, { recursive: true }).filter(file => /\.tsx?$/.test(file));
  const keys = translationKeys(files.map(file => new URL(file, base)), true);
  assert(keys.has('当前目录') && keys.has('原生计数'));
  checkTranslations(keys, JSON.parse(readFileSync(new URL('localizations.json', base))));
});

test('Web 载入与草稿操作不访问原生目录，命名空间独立且拒绝越界', () => {
  const entries = new Map();
  const localStorage = {
    getItem: key => entries.get(key) ?? null,
    setItem: (key, value) => entries.set(key, value),
    removeItem: key => entries.delete(key),
  };
  const { DraftStore } = loadModule(src('Containers', 'storage.ts'), {
    'react-native': { Platform: { OS: 'web' } },
    'expo-file-system': { Paths: { get document() { assert.fail('访问了原生目录'); } } },
  }, { localStorage });
  const a = new DraftStore('module-a');
  const b = new DraftStore('module-b');
  a.write('甲');
  assert.equal(b.read(), undefined);
  b.write('乙');
  a.reset();
  assert.equal(a.read(), undefined);
  assert.equal(new DraftStore('module-b').read(), '乙');
  assert.throws(() => b.read('../module-a/draft.txt'), /越界/);
  assert.throws(() => new DraftStore('../module-b'), /越界/);
});

test('手机端延迟打开原文档目录，保持历史草稿路径', () => {
  let count = 0;
  const { DraftStore } = loadModule(src('Containers', 'storage.ts'), {
    'react-native': { Platform: { OS: 'ios' } },
    'expo-file-system': {
      Paths: { get document() { count++; return 'file:///Documents'; } },
      Directory: class { constructor(...parts) { this.uri = parts.join('/'); } },
    },
  });
  assert.equal(count, 0);
  assert.equal(new DraftStore('module-a').uri, 'file:///Documents/JobsMicroAppLab/module-a');
  assert.equal(count, 1);
});

test('跟随系统、平台语言声明、iOS 权限和设备字段与宿主语言一致', () => {
  const { languages, resolveLocale, formatLocale, translateUI } = loadModule(src('Shell', 'locale.ts'));
  const locales = languages.map(([code]) => code).filter(code => code !== 'system').sort();
  assert.equal(resolveLocale(['xx', 'zh-Hans-HK']), 'zh-Hans');
  assert.equal(resolveLocale(['zh_MO']), 'zh-Hant');
  assert.equal(resolveLocale(['fil-PH']), 'tl');
  assert.equal(formatLocale('tl'), 'fil-PH');
  assert.equal(formatLocale('zh-Hant'), 'zh-Hant');
  const fallback = loadModule(src('Shell', 'locale.ts'), {}, {
    Intl: { DateTimeFormat: { supportedLocalesOf: () => [] } },
  });
  assert.equal(fallback.formatLocale('tl'), 'en-US');
  assert.equal(resolveLocale(['xx']), 'en');
  assert.equal(translateUI('constructor', 'en'), 'constructor');
  const json = path => JSON.parse(readFileSync(new URL('../' + path, import.meta.url)));
  const { expo } = json('app.json');
  const [, settings] = expo.plugins.find(([name]) => name === 'expo-localization');
  const device = json('Assets/device-collection-translations.json');
  assert.deepEqual(Object.keys(device).sort(), locales);
  assert.deepEqual(Object.keys(expo.locales).sort(), locales);
  assert.deepEqual(settings.supportedLocales.sort(), locales);
  const permissions = ['NSCameraUsageDescription', 'NSLocalNetworkUsageDescription',
    'NSMicrophoneUsageDescription', 'NSMotionUsageDescription', 'NSPhotoLibraryUsageDescription'];
  for (const locale of locales) {
    assert.equal(resolveLocale([locale]), locale);
    const { ios } = json(expo.locales[locale]);
    assert.deepEqual(Object.keys(ios).sort(), permissions);
    assert.deepEqual(Object.keys(device[locale]).sort(), Object.keys(device.en).sort());
    for (const label of [...Object.values(ios), ...Object.values(device[locale])]) {
      assert(label.trim(), locale);
      if (!['ja', 'zh-Hans', 'zh-Hant'].includes(locale)) assert.doesNotMatch(label, /\p{Script=Han}/u);
    }
  }
});
