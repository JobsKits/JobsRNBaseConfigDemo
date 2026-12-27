import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';
import ts from 'typescript';
import { loadModule } from './runtime-module.mjs';

const root = 'JobsByRNPackages/JobsRNComponents/src/';
const source = new URL('../' + root, import.meta.url);
const sections = readdirSync(new URL('Sections/', source), { recursive: true }).filter(name => name.endsWith('.tsx'));
const host = JSON.parse(readFileSync(new URL('../../JobsRNShell/src/translations.json', source)));
const translations = JSON.parse(readFileSync(new URL('translations.json', source)));
const { componentText } = loadModule(root + 'componentText.ts');
const { formatLocale } = loadModule('JobsByRNPackages/JobsRNShell/src/locale.ts');
const glyphs = ['云国学乐龙开画书齐远', '雲國學樂龍開畫書齊遠'];
const hasHan = /\p{Script=Han}/u;
const hanLocales = new Set(['zh-Hans', 'zh-Hant', 'ja']);

test('组件页的文案、状态、地区名与弹窗在所有语言里都有译文，并保留格式符', () => {
  const keys = new Set();
  for (const file of sections) {
    const text = readFileSync(new URL('Sections/' + file, source), 'utf8');
    const tree = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true);
    function visit(node) {
      if (ts.isStringLiteralLike(node) || ts.isIdentifier(node) || ts.isTemplateLiteralToken(node) || ts.isJsxText(node)) {
        const key = node.text.trim();
        if (hasHan.test(key) && !glyphs.includes(key)) {
          assert(!ts.isJsxText(node) && !ts.isJsxAttribute(node.parent), file + ' 直接显示了 ' + key);
          keys.add(key);
        }
      }
      ts.forEachChild(node, visit);
    }
    visit(tree);
  }
  assert(keys.has('江苏省') && keys.has('打开 React Native 文档？'));
  for (const locale of Object.keys(host)) {
    if (locale === 'zh-Hans') continue;
    const tr = componentText(locale);
    for (const key of keys) {
      const label = locale + ' ' + key;
      const value = translations[locale]?.[key];
      assert(value?.trim(), label);
      assert.equal(tr(key), value, label);
      assert.deepEqual(value.match(/%@|%d/g), key.match(/%@|%d/g), label);
      if (!hanLocales.has(locale)) assert.doesNotMatch(value, hasHan, label);
    }
  }
});

// 使用实际页面与控件，仅替换原生模块及 Hook，首屏检查不触发系统权限、定时器和网络。
const noop = () => {};
class Value {
  x = this;
  y = this;
  interpolate() { return this; }
  getTranslateTransform() { return []; }
}
const native = new Proxy({
  Animated: { Value, ValueXY: Value, multiply: noop, subtract: noop, View: 'View', Text: 'Text', Image: 'Image' },
  PanResponder: { create: () => ({ panHandlers: {} }) },
  Platform: { OS: 'android' },
  StyleSheet: { create: styles => styles },
  useWindowDimensions: () => ({ width: 360, height: 780, fontScale: 1 }),
}, { get: (obj, key) => obj[key] ?? key });

function componentRuntime(resolveFormat = formatLocale) {
  let t;
  const react = {
    memo: component => component,
    useRef: current => ({ current }),
    useEffect: noop,
    useState: initial => [typeof initial === 'function' ? initial() : initial, noop],
    createElement: (type, props) => ({ type, props }),
  };
  const stubs = {
    react,
    'react-native': native,
    '@jobs-rn/shell': { formatLocale: resolveFormat, useEnvironment: () => ({ t }), Icon: 'Icon', PhotoSourceSheet: 'Sheet' },
    '@jobs-rn/auth-door': {},
    '@jobs-rn/timers': {},
    '@react-native-async-storage/async-storage': {},
    '@react-native-picker/picker': { Picker: { Item: 'Picker.Item' } },
    '@react-navigation/native': { useNavigation: noop, usePreventRemove: noop },
    'expo-crypto': {},
    'expo-document-picker': {},
    'expo-file-system': {},
    'react-native-webview': { WebView: 'WebView' },
    xlsx: {},
    '../../componentText': { componentText },
  };
  stubs['@jobs-rn/controls'] = loadModule('JobsByRNPackages/JobsRNControls/src/index.tsx', stubs);
  for (const file of sections) {
    const path = 'Sections/' + file.replaceAll('\\', '/');
    stubs['./' + path.slice(0, -4)] = loadModule(root + path, stubs);
  }
  stubs['./portableScreens'] = loadModule(root + 'portableScreens.ts', stubs);
  const { ComponentDemo, supportsComponentDemo } = loadModule(root + 'index.ts', stubs);
  const { catalog } = loadModule('JobsByRNPackages/JobsRNCatalog/src/catalog.ts');
  const flatten = entries => entries.flatMap(entry => entry.children ? flatten(entry.children) : [entry]);
  const routes = flatten(catalog).filter(supportsComponentDemo);
  function render(route, locale) {
    t = word => host[locale]?.[word] ?? word;
    return ComponentDemo({ ...route, colors: { accentText: '#ffffff' }, locale, t });
  }
  return { routes, render, react, controls: stubs['@jobs-rn/controls'] };
}

function inspect(element, strings = []) {
  if (Array.isArray(element)) element.forEach(child => inspect(child, strings));
  else if (typeof element === 'string' && element.trim()) strings.push(element);
  else if (typeof element?.type === 'function') inspect(element.type(element.props), strings);
  else if (element?.props) {
    const p = element.props;
    for (const key of ['accessibilityLabel', 'accessibilityHint', 'placeholder', 'label', 'title']) {
      if (typeof p[key] === 'string') strings.push(p[key]);
    }
    if (element.type === 'TextInput' && p.value) strings.push(p.value);
    inspect(typeof p.children === 'function' ? p.children({ pressed: false }) : p.children, strings);
    if (p.renderItem && p.data) p.data.forEach((item, index) => inspect(p.renderItem({ item, index }), strings));
    if (p.data?.length === 0) inspect(p.ListEmptyComponent, strings);
    inspect(p.ListHeaderComponent, strings);
    inspect(p.ListFooterComponent, strings);
  }
  return strings;
}

const runtime = componentRuntime();
test('按实际目录逐个渲染 70 个组件页的首屏、无障碍文案和占位符', () => {
  assert.equal(runtime.routes.length, 70);
  for (const locale of Object.keys(host)) {
    for (const route of runtime.routes) {
      const label = locale + ' ' + route.id;
      const strings = inspect(runtime.render(route, locale));
      assert(strings.length > 0, label);
      if (!hanLocales.has(locale)) {
        for (const text of strings) {
          if (route.id === 'JobsSwiftGraphicCaptchaDemoVC' && text.length === 1 && glyphs.some(set => set.includes(text))) continue;
          assert.doesNotMatch(text, hasHan, label + ' ' + text);
        }
      }
    }
  }
});

test('切换语言只改变分段标题，不改变选中值或回调参数', () => {
  let choice;
  const control = runtime.controls.Segmented({
    colors: {}, t: componentText('en'), options: ['朝左', '朝右'], value: '朝左', onChange: next => { choice = next; },
  });
  assert.deepEqual(inspect(control), ['Face left', 'Face right']);
  const [left, right] = control.props.children;
  assert.equal(left.props.accessibilityState.selected, true);
  right.props.onPress();
  assert.equal(choice, '朝右');
});

// 仅替换当前页的状态初值，测试外部数据恰与词条同名时的行为。
function withState(id, locale, values, app = runtime) {
  const original = app.react.useState;
  const queue = [...values];
  app.react.useState = initial => queue.length ? [queue.shift(), noop] : original(initial);
  try {
    return inspect(app.render({ id }, locale));
  } finally {
    app.react.useState = original;
  }
}

test('他加禄语的时钟、计时、农历、日历、数字与示例表格沿用宿主格式，词典仍按 tl 取值', context => {
  const date = new Date(2026, 6, 8, 13, 14, 15);
  context.mock.method(Date, 'now', () => date.getTime());
  const tr = componentText('tl');
  for (const tag of ['fil-PH', 'en-US']) {
    const app = componentRuntime(locale => {
      assert.equal(locale, 'tl');
      return tag;
    });
    const clock = withState('ClockDemoVC', 'tl', [date], app);
    assert(clock.includes(date.toLocaleTimeString(tag)));
    assert(clock.includes(date.toLocaleDateString(tag, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })));
    const timer = withState('TimerDemoVC', 'tl', ['NSTimer', '1', '10', date], app);
    assert(timer.includes(tr('上次：')) && timer.includes(date.toLocaleTimeString(tag)));
    for (const id of ['LunarDemoVC', 'JobsSwiftCalendarDemoVC']) {
      const calendar = withState(id, 'tl', [date, { date, active: true }], app);
      assert(calendar.includes(date.toLocaleDateString(tag, { year: 'numeric', month: 'long' })));
      assert(calendar.includes(new Intl.DateTimeFormat(tag, { weekday: 'short' }).format(date)));
      assert(calendar.includes(tr('已选择：') + date.toLocaleDateString(tag)));
      if (id === 'LunarDemoVC') {
        assert(calendar.includes(new Intl.DateTimeFormat(tag, { calendar: 'chinese', day: 'numeric', month: 'short' }).format(date)));
      }
      assert.doesNotMatch(calendar.join(' '), hasHan);
    }
    const number = { toLocaleString: locale => 'formatted-' + locale };
    assert(withState('AnimationEffectLabelDemoVC', 'tl', ['', '', number], app).includes('formatted-' + tag));

    let sample;
    app.react.useState = initial => [initial, next => { if (next?.rows) sample = next; }];
    const page = app.render({ id: 'XLSXDemoVC' }, 'tl');
    const buttons = page.type(page.props).props.children[0].props.children;
    buttons.find(item => item.props.title === tr('加载本地')).props.onPress();
    assert.deepEqual(sample.rows.slice(1).map(row => row[3]),
      [0, 3_600_000, 86_400_000].map(delta => new Date(date.getTime() - delta).toLocaleString(tag)));
  }
});

test('工作簿名、单元格、聊天文本和手动编辑的输入值不会因命中词典而被翻译', () => {
  const sheet = { name: '开始', rows: [['姓名'], ['暂停']], truncated: false };
  const external = withState('XLSXDemoVC', 'en', [[sheet], null, sheet.name]);
  assert(external.includes('开始') && external.includes('姓名') && external.includes('暂停'));
  const local = withState('XLSXDemoVC', 'en', [[], { ...sheet, name: '本地示例' }, '本地示例 · 本机']);
  assert(local.includes('Name') && local.includes('Pause'));
  assert(withState('LiveCommentDemoVC', 'en', [[['我', '开始']]]).includes('开始'));
  assert(withState('CoreTextLearningDemoVC', 'en', ['段落', '暂停']).includes('暂停'));
});

test('地区选择、搜索、折叠行、失败状态与弹出窗口使用当前语言', () => {
  const region = withState('BRPickerDemoVC', 'en', ['选择地区', ['江苏省', '南京市', '鼓楼区']]);
  assert(region.includes('Jiangsu Province') && region.includes('Nanjing') && region.includes('Gulou District'));
  const search = withState('JobsSwiftSearcherDemoVC', 'en', ['virtual machine']);
  assert(search.includes('Java'));
  const states = [
    ['FoldTableDemoVC', [{ 0: true }]],
    ['FSPopoverDemoVC', [true, true, 'dialog', '复制']],
    ['UIAlertDemoVC', [undefined, '', 'rename']],
    ['JobsSwiftRefresherDemoVC', ['今日头条', true, 'refresh']],
    ['JobsSwiftSearcherDemoVC', ['xyzxyz']],
    ['JobsContextMenuDemoVC', [0]],
    ['UITextViewDemoVC', [undefined, '', '12345678901', '', undefined, true]],
    ['JobsButtonCoverCellDemoListVC.tableView', [5, 1]],
    ['JobsButtonCoverCellDemoListVC.collectionView', [5, 1]],
    ['PicLoadDemoVC', [false, 0, true, '', 'failed', 'failed']],
  ];
  for (const locale of Object.keys(host)) {
    if (hanLocales.has(locale)) continue;
    for (const [id, values] of states) {
      const text = withState(id, locale, values).join(' ');
      assert.doesNotMatch(text, hasHan, locale + ' ' + id + ' ' + text);
    }
  }
});
