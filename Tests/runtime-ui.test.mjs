import assert from 'node:assert/strict';
import test from 'node:test';
import { setImmediate } from 'node:timers/promises';
import { loadModule } from './runtime-module.mjs';

const src = (name, file = 'index.tsx') => 'JobsByRNPackages/JobsRN' + name + '/src/' + file;
const palette = loadModule(src('Shell', 'theme-colors.ts'));
const { lightColors: colors, darkColors } = palette;
const t = text => text;
const native = {
  StyleSheet: { create: styles => styles, hairlineWidth: 1 },
  Pressable: 'Pressable', Text: 'Text', View: 'View', FlatList: 'FlatList', Modal: 'Modal',
};
const controls = loadModule(src('Controls'), { 'react-native': native });

// Keep one component's state across explicit renders. Native children and effects stay
// unmounted. Invoke the actual JSX callbacks without depending on a simulator or timers.
function component(path, name, { react, ...modules } = {}, bindings = {}) {
  const state = [];
  let cursor = 0;
  const apply = (value, previous) => typeof value === 'function' ? value(previous) : value;
  function useState(initial) {
    const slot = cursor++;
    if (!(slot in state)) state[slot] = apply(initial);
    return [state[slot], value => { state[slot] = apply(value, state[slot]); }];
  }
  const module = loadModule(path, {
    react: { useState, useRef: value => useState({ current: value })[0], useMemo: fn => fn(), useEffect() {}, ...react },
    'react-native': native,
    '@jobs-rn/shell': { useEnvironment: () => ({ colors, t }) },
    ...modules,
  }, bindings);
  return props => {
    cursor = 0;
    return module[name](props);
  };
}

function* elements(node) {
  if (Array.isArray(node)) {
    for (const child of node) yield* elements(child);
  } else if (node?.props) {
    yield node;
    yield* elements(node.props.children);
  }
}

function findProps(tree, key, value) {
  const result = [...elements(tree)].find(({ props }) => props[key] === value);
  assert(result, 'Missing ' + key + '=' + value);
  return result.props;
}

test('shell provides matching color roles, three theme modes and a padded local date', () => {
  const { themeModes, displayDate } = loadModule(src('Shell', 'preferences.tsx'), {
    './theme-colors': palette, './locale': loadModule(src('Shell', 'locale.ts')), 'react-native': native,
    '@react-native-async-storage/async-storage': {}, 'expo-localization': {},
  });
  assert.deepEqual(themeModes.map(([mode]) => mode), ['light', 'dark', 'system']);
  assert.deepEqual(Object.keys(colors).sort(), Object.keys(darkColors).sort());
  for (const scheme of [colors, darkColors]) {
    assert.notEqual(scheme.background, scheme.text);
    assert.notEqual(scheme.accent, scheme.accentText);
  }
  assert.equal(displayDate(new Date(2024, 1, 29, 1, 2, 3)), '2024.02.29 01:02:03');
});

test('首页侧栏五项在全部语言中单行显示，保留完整读屏标题和原有操作', () => {
  const { languages, translateUI } = loadModule(src('Shell', 'locale.ts'));
  const rows = { Device: '用户信息', CrashLogs: '崩溃日志', Recent: '最近使用', Settings: '设置', about: '关于' };
  let language;
  const { HomeDrawer } = loadModule('App/HomeMenus.tsx', {
    'react-native': { ...native, Image: 'Image', ScrollView: 'ScrollView' },
    '@jobs-rn/shell': {
      Icon: 'Icon',
      useEnvironment: () => ({ colors, prefs: { installDate: 0 }, t: key => translateUI(key, language) }),
      displayDate: () => '2026.12.27 12:00:00',
    },
  });
  for (const [locale] of languages) {
    if (locale === 'system') continue;
    language = locale;
    const visits = [];
    const drawer = HomeDrawer({ image: 1, onRoute: id => visits.push(id), onAbout: () => visits.push('about') });
    for (const [id, title] of Object.entries(rows)) {
      const row = findProps(drawer, 'testID', 'jobs-rn-drawer-' + id);
      const label = translateUI(title, locale);
      const text = findProps(row.children, 'children', label);
      assert.equal(text.numberOfLines, 1, locale + ' ' + label);
      assert.equal(text.adjustsFontSizeToFit, true);
      assert.equal(text.ellipsizeMode, 'tail');
      assert.equal(row.accessibilityLabel, label);
      row.onPress();
    }
    assert.deepEqual(visits, Object.keys(rows));
  }
});

function homeFixture({ platform = { OS: 'ios', isPad: false }, viewport = { width: 390, height: 844 } } = {}) {
  const prefs = { showClock: true, pinned: [], drawerMode: 'following' };
  let focused = true;
  const groups = [{ id: 'first', title: '首组', children: [] }];
  const render = component('App/Home.tsx', 'Home', {
    react: { useCallback: fn => fn },
    'react-native': {
      ...native, Platform: platform, useWindowDimensions: () => viewport, ScrollView: 'ScrollView', RefreshControl: 'RefreshControl',
      PanResponder: { create: () => ({}) }, Animated: { View: 'AnimatedView', Value: class { interpolate() {} } },
    },
    'react-native-safe-area-context': { useSafeAreaInsets: () => ({ left: 0, top: 47, right: 0, bottom: 34 }) },
    '@react-navigation/native': { useIsFocused: () => focused, useFocusEffect() {} },
    '@jobs-rn/floating-tools': { FloatingTools: 'FloatingTools' },
    '@jobs-rn/social': {}, '@jobs-rn/catalog': { translateCatalogText: t },
    '@jobs-rn/shell': { useEnvironment: () => ({ colors, t, prefs }), Header: 'Header' },
    './catalog': { groups, homeCatalog: () => ({ shownGroups: groups, pinned: [] }), splitTitle: t },
    './CatalogSection': { CatalogSection: 'Section', useReduceCatalogMotion: () => false },
    './CatalogIcon': {}, './HomeMenus': { HomeMenuButton: 'MenuButton', HomeDrawer: 'Drawer', HomeMenu: 'Menu' },
    '../Assets/fuse-press.wav': 1, '../Assets/icon.png': 2,
  });
  function home(active, splashVisible = false) {
    const tree = render({ splashVisible });
    const tools = [...elements(tree)].find(node => node.type === 'FloatingTools').props;
    const catalog = findProps(tree, 'testID', 'jobs-rn-home-catalog');
    assert.equal(Object.assign({}, ...catalog.contentContainerStyle).paddingTop, 16);
    assert.equal(tools.onClockHeightChange, undefined);
    assert.equal(tools.active, active);
    assert.equal(tools.interactive, active);
    return tree;
  }
  return { home, render, prefs, setFocused: value => { focused = value; } };
}

test('iPad 旋转和缩小窗口时目录居中，菜单按剩余高度滚动', () => {
  const viewport = { width: 834, height: 1194 };
  const { home } = homeFixture({ platform: { OS: 'ios', isPad: true }, viewport });
  const inset = tree => Object.assign({}, ...findProps(tree, 'testID', 'jobs-rn-home-catalog').contentContainerStyle).paddingHorizontal;
  const portrait = home(true);
  assert.equal(inset(portrait), 176);
  const body = [...elements(portrait)].find(node => node.props.onLayout);
  body.props.onLayout({ nativeEvent: { layout: { y: 44 } } });
  findProps(portrait, 'title', '功能实验室').trailing.props.onPress();
  Object.assign(viewport, { width: 1194, height: 834 });
  assert.equal(inset(home(false)), 217);
  Object.assign(viewport, { width: 375, height: 260 });
  const split = home(false);
  assert.equal(inset(split), 26);
  const menu = findProps(split, 'maxWidth', 343);
  assert.equal(menu.maxHeight, 127);
  const { HomeMenu } = loadModule('App/HomeMenus.tsx', {
    'react-native': { ...native, ScrollView: 'ScrollView' },
    '@jobs-rn/shell': { Icon: 'Icon', useEnvironment: () => ({ colors, t }) },
  });
  const panel = HomeMenu(menu);
  assert.equal(panel.props.children.type, 'ScrollView');
  assert.equal(Object.assign({}, ...panel.props.style).maxHeight, 127);
  assert.equal(inset(homeFixture({ viewport: { width: 932, height: 430 } }).home(true)), 26);
});

test('首页浮钟不占用目录高度，开屏、菜单、排序和离开首页时停用浮控', () => {
  const { home, render, prefs, setFocused } = homeFixture();
  const splash = home(false, true);
  const content = [...elements(splash)].find(node => node.props.onLayout);
  content.props.onLayout({ nativeEvent: { layout: { y: 44 } } });
  const clock = findProps(home(true), 'showClock', true);
  assert.equal(clock.top, 52);
  assert.equal(clock.bottom, 54);
  assert.equal(clock.clockBottom, 34);
  prefs.showClock = false;
  findProps(home(true), 'showClock', false);
  prefs.showClock = true;
  const header = findProps(home(true), 'title', '功能实验室');
  header.trailing.props.onPress();
  findProps(home(false), 'accessibilityLabel', '关闭').onPress();
  header.leading.props.onPress();
  findProps(home(false), 'accessibilityLabel', '关闭侧滑菜单').onPress();
  setFocused(false);
  home(false);
  setFocused(true);
  prefs.tabEntry = true;
  const tabs = tree => [...elements(tree)].filter(node => node.props.accessibilityRole === 'tab');
  const demo = home(true);
  const bar = [...elements(demo)].find(node => node.props.onLayout && node.props.children?.[0]?.props?.accessibilityRole === 'tab');
  bar.props.onLayout({ nativeEvent: { layout: { height: 96 } } });
  const overBar = findProps(home(true), 'showClock', true);
  assert.equal(overBar.clockBottom, 96);
  assert.equal(overBar.bottom, 116);
  tabs(demo)[2].props.onPress();
  const profile = render({});
  const profileScroll = [...elements(profile)].find(node => node.type === 'ScrollView');
  assert.equal(profileScroll.props.style.flex, 1);
  assert.equal(findProps(profile, 'showClock', true).active, false);
  tabs(profile)[1].props.onPress();
  const messages = render({});
  assert.equal(findProps(messages, 'showClock', true).active, false);
  tabs(messages)[0].props.onPress();
  findProps(home(true), 'testID', 'group-first').onLongPress();
  home(false);
});

// 只在 Provider 测试中按依赖变化执行副作用。存储和系统外观跨挂载保留，组件状态重新初始化。
function mountPreferences(device) {
  const effects = [];
  const pending = [];
  let cursor;
  function useEffect(start, dependencies) {
    const slot = cursor++;
    const previous = effects[slot];
    if (previous && dependencies && dependencies.length === previous.dependencies?.length &&
        dependencies.every((value, index) => Object.is(value, previous.dependencies[index]))) return;
    pending.push(() => {
      previous?.cleanup?.();
      effects[slot] = { dependencies, cleanup: start() };
    });
  }
  const locales = () => [{ languageTag: 'en-US' }];
  const render = component(src('Shell', 'preferences.tsx'), 'PreferencesProvider', {
    './theme-colors': palette, './locale': loadModule(src('Shell', 'locale.ts')),
    react: { useEffect, createContext: () => ({ Provider: 'Provider' }) },
    'expo-localization': { getLocales: locales, useLocales: locales },
    'react-native': {
      Platform: { OS: device.os }, useColorScheme: () => device.scheme,
      Appearance: { setColorScheme: scheme => device.calls.push(scheme) },
      AppState: { addEventListener: () => ({ remove() {} }) },
    },
    '@react-native-async-storage/async-storage': {
      async getItem(key) { return device.storage.get(key) ?? null; },
      async setItem(key, value) { device.storage.set(key, value); },
    },
  });
  return {
    async render() {
      cursor = 0;
      const tree = render({});
      for (const run of pending.splice(0)) run();
      await setImmediate();
      return tree?.props.value;
    },
    unmount() { for (const effect of effects) effect.cleanup?.(); },
  };
}

for (const os of ['ios', 'android', 'web']) {
  test(`${os} 主题切换、持久化读回和恢复跟随系统，只有原生端绑定 Appearance`, async () => {
    const device = { os, scheme: 'dark', calls: [], storage: new Map() };
    const key = 'jobs.rn.preferences.v1';
    const calls = (...schemes) => assert.deepEqual(device.calls, os === 'web' ? [] : schemes);
    let provider = mountPreferences(device);
    async function check(theme, expected) {
      const env = await provider.render();
      assert.equal(env.prefs.theme, theme);
      assert.equal(env.dark, expected === darkColors);
      assert.equal(env.colors, expected);
      assert.equal(env.storageError, false);
      assert.equal(JSON.parse(device.storage.get(key)).theme, theme);
      return env;
    }

    assert.equal(await provider.render(), undefined);
    calls();
    await check('system', darkColors);
    device.scheme = 'light';
    const initial = await check('system', colors);
    calls('auto');
    initial.update({ theme: 'dark', language: 'fr', pinned: ['demo'] });
    await check('dark', darkColors);
    calls('auto', 'dark');
    provider.unmount();

    provider = mountPreferences(device);
    assert.equal(await provider.render(), undefined);
    calls('auto', 'dark');
    const restored = await check('dark', darkColors);
    calls('auto', 'dark', 'dark');
    assert.equal(restored.locale, 'fr');
    assert.deepEqual(restored.prefs.pinned, ['demo']);
    device.scheme = 'dark';
    restored.update({ theme: 'light' });
    const manual = await check('light', colors);
    calls('auto', 'dark', 'dark', 'light');
    manual.update({ theme: 'system' });
    await check('system', darkColors);
    device.scheme = 'light';
    await check('system', colors);
    calls('auto', 'dark', 'dark', 'light', 'auto');
    provider.unmount();
  });
}

test('controls propagate disabled and selection states, and the stepper guards both limits', () => {
  const disabled = controls.Action({ colors, title: 'Save', disabled: true, selected: true, secondary: true });
  assert.equal(disabled.props.disabled, true);
  assert.deepEqual(disabled.props.accessibilityState, { disabled: true, selected: true });
  assert.equal(disabled.props.children.props.style.color, colors.accentText);
  let next;
  const step = (value, locked = false) => controls.Step({
    colors, value, minimum: 1, maximum: 3, disabled: locked, change: number => { next = number; },
  });
  assert.equal(findProps(step(1), 'title', '−').disabled, true);
  assert.equal(findProps(step(3), 'title', '+').disabled, true);
  for (const title of ['−', '+']) assert.equal(findProps(step(2, true), 'title', title).disabled, true);
  findProps(step(2), 'title', '+').onPress();
  assert.equal(next, 3);
});

test('registration validates user name, length and matching NFC passwords before a single submission', async () => {
  const render = component(src('AuthDoor'), 'JobsAuthDoor', {
    'react-native': { ...native, Keyboard: { dismiss() {} } }, '@jobs-rn/controls': controls,
  });
  const received = [];
  const view = () => render({ colors, t, variant: '2', submit: request => { received.push(request); } });
  const button = title => findProps(view(), 'title', title);
  const fill = (name, text) => findProps(view(), 'name', name).onChange(text);
  button('新用户注册').onPress();
  fill('account', 'ab');
  fill('password', 'cafe\u0301');
  fill('confirmation', 'café');
  button('注册').onPress();
  assert.equal(received.length, 0);
  fill('account', ' Jobs_1 ');
  fill('password', 'abc');
  fill('confirmation', 'abc');
  assert.equal(button('注册').disabled, true);
  fill('password', 'cafe\u0301');
  assert.equal(findProps(view(), 'name', 'confirmation').error, '两次输入内容不一致');
  fill('confirmation', 'café');
  const submit = button('注册');
  assert.equal(submit.disabled, false);
  submit.onPress();
  submit.onPress();
  assert.equal(button('注册').disabled, true);
  await Promise.resolve();
  assert.deepEqual(received, [{ mode: 'register', account: 'Jobs_1', password: 'café', remember: false }]);
  assert.equal(findProps(view(), 'name', 'password').text, '');
  assert.equal(button('登录').disabled, true);
});

test('message chains preserve identity, pinned ordering and host-approved deletion', () => {
  const { JobsAdvancedMessageItem: Item, JobsAdvancedMessageListConfig: Config } =
    loadModule(src('AdvancedMessageList', 'models.ts'));
  const first = new Item('first');
  const pinned = new Item('pinned').byTitle('Keep').byPinned();
  const received = [];
  assert.equal(first.byTitle('One').bySubtitle('Note').byTime('10:30').byTap(item => received.push(item.id)), first);
  const config = new Config();
  assert.equal(config.byItems([first, pinned]).byLayout({ kind: 'grid', columns: 12 })
    .byShowsLayoutSwitcher().byOnDelete(items => items.filter(item => !item.isPinned).map(item => item.id)), config);
  const render = component(src('AdvancedMessageList', 'JobsAdvancedMessageList.tsx'), 'JobsAdvancedMessageList', {
    './SwipeRow': { SwipeRow: 'SwipeRow' },
  });
  const control = id => findProps(render({ config }), 'testID', 'jobs.advancedMessages.' + id);
  const row = item => findProps(control('list').renderItem({ item }), 'testID', 'jobs.advancedMessages.row.' + item.id);
  assert.equal(control('grid').numColumns, 6);
  control('layout').onPress();
  assert.deepEqual(control('list').data, [pinned, first]);
  row(first).onPress();
  control('edit').onPress();
  assert.equal(control('deleteSelected').disabled, true);
  row(first).onPress();
  row(pinned).onPress();
  assert.deepEqual(received, ['first']);
  control('deleteSelected').onPress();
  control('cancelDelete').onPress();
  assert.equal(control('list').data.length, 2);
  control('deleteSelected').onPress();
  control('confirmDelete').onPress();
  assert.deepEqual(control('list').data, [pinned]);
  assert.deepEqual(config.items, [first, pinned]);
});

test('九宫格限制预览和导入数量，切换主题时保留来源菜单和第九项视频的拖动删除状态', async () => {
  const items = Array.from({ length: 10 }, (_, id) => ({ id, uri: 'file://photo-' + id }));
  let selected;
  let options;
  let scheme = colors;
  let longPress;
  const style = node => Object.assign({}, ...[node.props.style].flat().filter(Boolean));
  const render = component(src('MediaGrid'), 'JobsMediaGrid', {
    '@jobs-rn/shell': { useEnvironment: () => ({ colors: scheme, t }), Icon: 'Icon' },
    'react-native': {
      ...native, Animated: { View: 'AnimatedView', Value: class { interpolate() {} } },
      useWindowDimensions: () => ({ height: 800 }), Vibration: { vibrate() {} },
      LayoutAnimation: { configureNext() {}, Presets: {} },
    },
    'react-native-safe-area-context': { useSafeAreaInsets: () => ({ bottom: 0 }) },
    './Gallery': { Gallery: 'Gallery', MediaImage: 'MediaImage' },
    'expo-image-picker': {
      async launchImageLibraryAsync(config) {
        options = config;
        return { canceled: false, assets: [{ type: 'video', uri: 'file://clip' }, { uri: 'file://extra' }] };
      },
    },
  }, { setTimeout: callback => { longPress = callback; }, clearTimeout() {} });
  const gridWidth = 359.62;
  render({ items }).props.onLayout({ nativeEvent: { layout: { width: gridWidth } } });
  const readOnly = [...elements(render({ items }))].filter(node => node.props.accessibilityRole === 'button');
  assert.equal(readOnly.length, 9);
  const edge = style(readOnly[0]).width;
  assert(3 * edge + 12 <= gridWidth - 0.5, '留出测量取整误差，防止第三格掉到第二行');
  assert(4 * edge > gridWidth);
  readOnly[8].props.onPress();
  const gallery = findProps(render({ items }), 'initial', 8);
  assert.equal(gallery.items.length, 9);
  gallery.onClose();
  const edit = () => render({ items: items.slice(0, 8), editing: true, onChange: value => { selected = value; } });
  findProps(edit(), 'accessibilityLabel', '添加资源').onPress();
  for (scheme of [colors, darkColors, colors]) {
    const backdrop = findProps(edit(), 'transparent', true).children;
    assert.equal(style(backdrop).backgroundColor, scheme.overlay);
    assert.equal(style(backdrop.props.children[1]).backgroundColor, scheme.raised);
    assert.equal(style([...elements(backdrop)].find(node => node.props.children === '相册')).color, scheme.text);
    assert.equal(style([...elements(backdrop)].find(node => node.props.children === '取消')).color, scheme.danger);
  }
  const album = [...elements(edit())].find(node => node.props.children?.props?.children === '相册');
  album.props.onPress();
  await Promise.resolve();
  assert.equal(options.selectionLimit, 1);
  assert.equal(selected.length, 9);
  assert.equal(selected[8].video, 'file://clip');
  assert.equal(items.length, 10);

  const imported = selected;
  const drag = () => render({ items: imported, editing: true, onChange: value => { selected = value; } });
  const video = () => findProps(drag(), 'accessibilityLabel', '播放视频 9');
  const pointer = pageY => ({ nativeEvent: { pageX: 120, pageY } });
  video().onResponderGrant(pointer(320));
  longPress();
  video().onResponderMove(pointer(760));
  for (scheme of [colors, darkColors, colors]) {
    const tree = [...elements(drag())];
    const bin = tree.find(node => node.props.children?.type === 'Text' && node.props.children.props.children.includes('拖动到此处进行删除'));
    const ghost = tree.find(node => node.props.children?.props?.item === imported[8]);
    assert.equal(style(bin).backgroundColor, scheme.danger);
    assert.equal(style(bin.props.children).color, scheme.accentText);
    assert.equal(style(ghost).backgroundColor, scheme.surface);
    assert.equal(tree.find(node => node.props.name === 'play').props.color, '#FFFFFF');
    assert.equal(selected, imported);
  }
  video().onResponderRelease(pointer(760));
  assert.deepEqual(selected, items.slice(0, 8));
  assert.equal(imported.length, 9);
});

function mountGridPicker(picker, locale = 'en') {
  const { translateUI } = loadModule(src('Shell', 'locale.ts'));
  const translate = text => translateUI(text, locale);
  const notifications = [];
  const changes = [];
  let cleanup;
  let editing = true;
  const render = component(src('MediaGrid'), 'JobsMediaGrid', {
    '@jobs-rn/shell': { useEnvironment: () => ({ colors, t: translate, notify: text => notifications.push(text) }) },
    react: {
      useEffect(start, deps) {
        if (!deps.length && !cleanup) cleanup = start();
        if (deps.length === 1 && deps[0] === editing) start();
      },
    },
    'react-native': {
      ...native, Animated: { Value: class {} }, useWindowDimensions: () => ({ height: 800 }),
      AccessibilityInfo: { isReduceMotionEnabled: async () => false, addEventListener: () => ({ remove() {} }) },
    },
    'react-native-safe-area-context': { useSafeAreaInsets: () => ({ bottom: 0 }) },
    './Gallery': {}, 'expo-image-picker': picker,
  });
  const view = () => render({ items: [], editing, onChange: value => changes.push(value) });
  view().props.onLayout({ nativeEvent: { layout: { width: 360 } } });
  function choose(source) {
    findProps(view(), 'accessibilityLabel', translate('添加资源')).onPress();
    const action = [...elements(view())].find(node => node.props.children?.props?.children === translate(source));
    action.props.onPress();
    assert(![...elements(view())].some(node => node.type === 'Modal'));
    return action.props.onPress;
  }
  return { choose, changes, notifications, setEditing(value) { editing = value; view(); }, unmount: () => cleanup() };
}

test('九宫格拒绝授权时按宿主语言提示，不启动相机或改动媒体', async () => {
  const { languages, translateUI } = loadModule(src('Shell', 'locale.ts'));
  for (const [locale] of languages.slice(1)) {
    let launches = 0;
    const grid = mountGridPicker({
      requestCameraPermissionsAsync: async () => ({ granted: false }),
      launchCameraAsync: async () => { launches++; },
    }, locale);
    grid.choose('相机');
    await setImmediate();
    const message = translateUI('请在系统设置中允许相机访问。', locale);
    if (locale !== 'zh-Hans') assert.notEqual(message, '请在系统设置中允许相机访问。', locale);
    assert.deepEqual(grid.notifications, [message], locale);
    assert.equal(launches, 0);
    assert.deepEqual(grid.changes, []);
    grid.unmount();
  }
});

test('九宫格取消选择后可重试，相机与相册异常只显示本地化提示', async () => {
  const { translateUI } = loadModule(src('Shell', 'locale.ts'));
  let result = { canceled: true };
  const pick = async () => {
    if (!result) throw new Error('private native error');
    return result;
  };
  const grid = mountGridPicker({
    requestCameraPermissionsAsync: async () => ({ granted: true }),
    launchCameraAsync: pick, launchImageLibraryAsync: pick,
  });
  for (const source of ['相机', '相册']) {
    grid.choose(source);
    await setImmediate();
  }
  assert.deepEqual(grid.notifications, []);
  result = undefined;
  for (const source of ['相机', '相册']) {
    grid.choose(source);
    await setImmediate();
  }
  result = { canceled: false, assets: [] };
  grid.choose('相册');
  await setImmediate();
  assert.deepEqual(grid.notifications, ['相机不可用', '无法选择媒体', '无法选择媒体'].map(key => translateUI(key, 'en')));
  assert.deepEqual(grid.changes, []);
  result = { canceled: false, assets: [{ type: 'image', uri: 'file://photo' }] };
  const tapAgain = grid.choose('相机');
  tapAgain();
  await setImmediate();
  assert.equal(grid.changes.length, 1);
  assert.equal(grid.changes[0][0].uri, 'file://photo');
  grid.unmount();
});

test('九宫格离页或退出编辑后忽略相机授权、相册选择与异常回调', async () => {
  let launches = 0;
  for (const granted of [true, false]) {
    const grid = mountGridPicker({
      requestCameraPermissionsAsync: async () => ({ granted }),
      launchCameraAsync: async () => { launches++; },
    });
    grid.choose('相机');
    grid.unmount();
    await setImmediate();
    assert.equal(launches, 0);
    assert.deepEqual(grid.notifications, []);
    assert.deepEqual(grid.changes, []);
  }
  for (const fail of [true, false]) {
    const grid = mountGridPicker({
      async launchImageLibraryAsync() {
        if (fail) throw new Error('private native error');
        return { canceled: false, assets: [{ uri: 'file://ignored' }] };
      },
    });
    grid.choose('相册');
    grid.unmount();
    await setImmediate();
    assert.deepEqual(grid.notifications, []);
    assert.deepEqual(grid.changes, []);
  }
  const grid = mountGridPicker({
    launchImageLibraryAsync: async () => ({ canceled: false, assets: [{ uri: 'file://ignored' }] }),
  });
  grid.choose('相册');
  grid.setEditing(false);
  grid.setEditing(true);
  await setImmediate();
  assert.deepEqual(grid.notifications, []);
  assert.deepEqual(grid.changes, []);
  grid.unmount();
});

test('桌面和鸿蒙的 31 个入口、详情与搜索跟随当前语言，保留选择和主题', () => {
  const locale = loadModule(src('Shell', 'locale.ts'));
  const catalog = loadModule(src('Catalog', 'index.ts'), {
    './catalog': loadModule(src('Catalog', 'catalog.ts')),
  });
  const section = new Proxy({}, { get: (_, name) => name });
  const map = loadModule(src('Components', 'portableScreens.ts'), {
    './Sections/timers/AdvancedTimers': section, './Sections/visual-effects/Effects': section,
    './Sections/shared/MediaEffects': section, './Sections/shared/Previews': section,
    './Sections/timers/Tasks': section, './Sections/labels/TextLabs': section, './Sections/timers/Timers': section,
  });
  const render = component('Platforms/shared/App.tsx', 'App', {
    'react-native': { ...native, useColorScheme: () => 'light', useWindowDimensions: () => ({ width: 920 }) },
    '../../JobsByRNPackages/JobsRNCatalog/src': catalog,
    '../../JobsByRNPackages/JobsRNShell/src/locale': locale,
    '../../JobsByRNPackages/JobsRNShell/src/theme-colors': palette,
    '../../JobsByRNPackages/JobsRNComponents/src/portableScreens': map,
  });
  const rows = tree => [...elements(tree)].filter(node => node.props.accessibilityState?.selected !== undefined);
  const initial = render();
  assert.equal(rows(initial).length, 31);
  const selected = rows(initial)[1];
  selected.props.onPress();
  for (const [language] of locale.languages.slice(1)) {
    const open = [...elements(render())].find(node => node.props.accessibilityState?.expanded === false);
    open.props.onPress();
    const option = rows(render()).find(node => node.key === language);
    option.props.onPress();
    const tree = render();
    const active = rows(tree).find(node => node.props.accessibilityState.selected);
    assert.equal(active.key, selected.key);
    assert.equal(rows(tree).length, 31);
    const title = active.props.children.props.children;
    if (!['zh-Hans', 'zh-Hant', 'ja'].includes(language)) assert.doesNotMatch(title, /\p{Script=Han}/u);
    assert.equal(findProps(tree, 'locale', language).colors, colors);
    const input = findProps(tree, 'placeholder', locale.translateUI('搜索示例', language));
    input.onChangeText(title);
    assert(rows(render()).some(node => node.key === selected.key));
    input.onChangeText('');
  }
});

test('系统开关共用宿主配色，菜单收起后没有可见边框', () => {
  for (const OS of ['ios', 'android', 'web']) {
    const shell = loadModule(src('Shell', 'ui.tsx'), {
      'react-native': {
        ...native, Platform: { OS }, Switch: 'Switch', ScrollView: 'ScrollView',
        Animated: { View: 'AnimatedView', Value: class {} },
      },
      '@expo/vector-icons/Ionicons': {},
      './preferences': { useEnvironment: () => ({ colors: darkColors }) },
      react: { useRef: current => ({ current }), useEffect() {} },
    });
    for (const scheme of [colors, darkColors]) {
      for (const value of [false, true]) {
        let received;
        const control = shell.ThemedSwitch({ colors: scheme, value, accessibilityLabel: '编辑', onValueChange: v => { received = v; } });
        assert.equal(control.props.accessibilityLabel, '编辑');
        assert.equal(control.props.value, value);
        assert.equal(control.props.trackColor[value], value ? scheme.accent : scheme.border);
        assert.equal(control.props.thumbColor, value ? scheme.accentText : scheme.text);
        if (OS === 'web') assert.equal(control.props.activeThumbColor, scheme.accentText);
        control.props.onValueChange(!value);
        assert.equal(received, !value);
      }
    }
    for (const open of [false, true]) {
      const panel = shell.Panel({ open, anchor: { right: 10, top: 0, width: 200 }, height: 120 });
      assert.equal(Object.assign({}, ...panel.props.style).borderWidth, open ? 1 : 0);
      assert.equal(panel.props.pointerEvents, open ? 'auto' : 'none');
    }
  }
});
