import assert from 'node:assert/strict';
import test from 'node:test';
import { loadModule } from './runtime-module.mjs';

const root = 'JobsByRNPackages/JobsRN';
const { lightColors, darkColors } = loadModule(root + 'Shell/src/theme-colors.ts');
const native = {
  Pressable: 'Pressable', Text: 'Text', View: 'View', TextInput: 'TextInput', Modal: 'Modal',
  Switch: 'Switch', StyleSheet: { create: styles => styles, hairlineWidth: 1 },
};
const controls = loadModule(root + 'Controls/src/index.tsx', { 'react-native': native });
const palettes = [lightColors, darkColors, lightColors];
const style = styles => Object.assign({}, ...[styles].flat(Infinity).filter(Boolean));

function contrast(a, b, label = '') {
  function luminance(color) {
    assert.match(color, /^#[0-9a-f]{6}$/i, label || 'Expected opaque RGB');
    const [r, g, b] = color.slice(1).match(/../g).map(hex => {
      const x = parseInt(hex, 16) / 255;
      return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
    });
    return r * 0.2126 + g * 0.7152 + b * 0.0722;
  }
  const [low, high] = [a, b].map(luminance).sort((x, y) => x - y);
  const ratio = (high + 0.05) / (low + 0.05);
  assert(ratio >= 4.5, `${label} ${a} / ${b} = ${ratio.toFixed(3)}:1`);
}

function blend(color, background, opacity) {
  return '#' + [1, 3, 5].map(index => {
    const channel = hex => parseInt(hex.slice(index, index + 2), 16);
    return Math.round(channel(color) * opacity + channel(background) * (1 - opacity)).toString(16).padStart(2, '0');
  }).join('');
}

test('明暗主题的正文、次要文字、占位字、菜单和操作按钮对比度均达到 4.5∶1', () => {
  for (const colors of [lightColors, darkColors]) {
    const check = (ink, paper) => contrast(colors[ink], colors[paper], `${colors.keyboardAppearance} ${ink}/${paper}`);
    for (const paper of ['background', 'surface', 'raised', 'groupedCard', 'settingsBackground']) {
      for (const ink of ['text', 'muted', 'accent', 'danger', 'success']) check(ink, paper);
    }
    for (const paper of ['accent', 'muted', 'danger', 'success', 'databaseAction', 'floatingClock', 'floatingJump', 'floatingTimer']) {
      check('accentText', paper);
    }
    check('databasePlaceholder', 'background');
    check('drawerDate', 'background');
    check('highlightText', 'highlight');
    check('text', 'menuSurface');
    assert.match(colors.menuPressed, /^#[0-9a-f]{8}$/i);
    const alpha = parseInt(colors.menuPressed.slice(7), 16) / 255;
    contrast(colors.text, blend(colors.menuPressed, colors.menuSurface, alpha), 'menuPressed');
  }
});

function* elements(node) {
  if (Array.isArray(node)) {
    for (const item of node) yield* elements(item);
  } else if (node?.props) {
    yield node;
    yield* elements(node.props.children);
  }
}

// 保留同一页的 hook 槽位。只更换宿主色表，不重建状态或触发原生 I/O。
function screen(module, name, stubs = {}) {
  const state = [];
  let index;
  let environment;
  function useState(initial) {
    const slot = index++;
    if (!(slot in state)) state[slot] = typeof initial === 'function' ? initial() : initial;
    return [state[slot], next => { state[slot] = typeof next === 'function' ? next(state[slot]) : next; }];
  }
  const render = loadModule(root + module + '.tsx', {
    react: { useState, useRef: current => useState({ current })[0], useCallback: fn => fn, useEffect() {} },
    'react-native': native,
    '@jobs-rn/controls': controls,
    '@jobs-rn/shell': { Icon: 'Icon', useEnvironment: () => environment },
    ...stubs,
  })[name];
  return (colors, props = {}) => {
    index = 0;
    environment = { colors, dark: colors === darkColors, locale: 'en', t: text => text };
    return [...elements(render({ ...environment, ...props }))];
  };
}

function inputs(name) {
  return screen('Components/src/Sections/system-ui/Inputs', name, {
    '@react-native-async-storage/async-storage': {},
    '@react-native-picker/picker': { Picker: { Item: 'Picker.Item' } },
    '../../componentText': loadModule(root + 'Components/src/componentText.ts'),
  });
}

test('悬浮时钟、弹跳和计时按钮的底色及每一行文字随宿主一起切换', () => {
  const Animated = {
    View: 'Animated.View', Value: class { interpolate() {} }, ValueXY: class { getTranslateTransform() { return []; } },
  };
  const render = screen('FloatingTools/src/FloatingTools', 'FloatingTools', {
    'react-native': { ...native, AppState: { currentState: 'active' }, Animated },
    'expo-audio': { useAudioPlayer() {} }, './clockGesture': loadModule(root + 'FloatingTools/src/clockGesture.ts'),
  });
  const props = { active: true, interactive: true, showClock: true, top: 0, bottom: 0 };
  render(lightColors, props)[0].props.onLayout({ nativeEvent: { layout: { width: 390, height: 800 } } });
  for (const colors of palettes) {
    const tree = render(colors, props);
    const fuse = tree.find(node => node.props.onTap);
    tree.push(...elements(fuse.type(fuse.props)));
    for (const [label, key] of [['当前时间', 'floatingClock'], ['弹跳按钮', 'floatingJump'], ['暂停计时', 'floatingTimer']]) {
      const button = tree.find(node => node.props.accessibilityLabel === label).props;
      const { backgroundColor } = style(button.style);
      assert.equal(backgroundColor, colors[key]);
      const texts = [...elements(button.children)].filter(node => node.type === 'Text');
      assert.equal(texts.length, key === 'floatingClock' ? 2 : 1);
      for (const text of texts) {
        const { color } = style(text.props.style);
        assert.equal(color, colors.accentText);
        contrast(color, backgroundColor, key);
      }
    }
  }
});

test('数据库的新增、查询和清空按钮按压后按实际页面底色合成，文字对比度依然达标', () => {
  const stubs = {
    'react-native': { ...native, Platform: { OS: 'ios' }, KeyboardAvoidingView: 'KeyboardAvoidingView', FlatList: 'FlatList' },
    'react-native-safe-area-context': { useSafeAreaInsets: () => ({ bottom: 0 }) },
    '../../database': {}, '../../localization': { useServiceText: () => key => key },
  };
  const database = name => screen('Services/src/Sections/database/' + name, name, stubs);
  const objectBox = database('ObjectBoxDemo');
  const users = database('DatabaseUsersDemo');
  for (const colors of palettes) {
    const tree = users(colors);
    const buttons = tree.filter(node => ['add', 'query', 'clear'].includes(node.props.kind));
    assert.equal(buttons.length, 3);
    const actions = buttons.flatMap(node => [false, true].map(disabled => node.type({ ...node.props, disabled })));
    const add = objectBox(colors).find(node => node.type === 'Pressable' && node.props.children.props.children === '新增');
    for (const action of [add, ...actions]) {
      const text = [...elements(action.props.children)].find(node => node.type === 'Text').props;
      const { color } = style(text.style);
      for (const pressed of [false, true]) {
        const { backgroundColor, backgroundImage, opacity = 1 } = style(action.props.style({ pressed }));
        const composite = ink => blend(ink, colors.background, opacity);
        for (const ink of backgroundImage?.match(/#[0-9a-f]{6}/gi) ?? [backgroundColor]) {
          contrast(composite(color), composite(ink), text.children);
        }
      }
    }
  }
});

test('主次按钮按下、禁用和选中时都保留成对的文字与背景', () => {
  for (const colors of palettes) {
    for (const secondary of [false, true]) for (const selected of [false, true]) {
      for (const disabled of [false, true]) {
        const button = controls.Action({ colors, secondary, selected, disabled, title: 'Action' }).props;
        const normal = style(button.style({ pressed: false }));
        const pressed = style(button.style({ pressed: true }));
        assert.equal(normal.backgroundColor, pressed.backgroundColor);
        assert.equal(pressed.opacity ?? 1, 1);
        contrast(button.children.props.style.color, normal.backgroundColor);
      }
    }
  }
});

test('搜索保留输入与选区，关键词及键盘跟随宿主，旧配色回退到强调色对', () => {
  const render = inputs('SearcherDemo');
  const field = tree => tree.find(node => node.type === controls.Field).props;
  field(render(lightColors)).onChangeText('Swift');
  for (const colors of [...palettes, { ...darkColors, highlightText: undefined }]) {
    const tree = render(colors);
    const selection = { start: 1, end: 4 };
    const input = controls.Field({ ...field(tree), selection }).props;
    assert.equal(input.value, 'Swift');
    assert.equal(input.selection, selection);
    assert.equal(input.keyboardAppearance, colors === lightColors ? 'light' : 'dark');
    assert.equal(input.placeholderTextColor, colors.muted);
    contrast(input.placeholderTextColor, style(input.style).backgroundColor);
    const highlight = tree.find(node => node.type === 'Text' && node.props.children === 'Swift').props.style;
    assert.equal(highlight.color, colors.highlightText ?? colors.accentText);
    assert.equal(highlight.backgroundColor, colors.highlightText ? colors.highlight : colors.accent);
    contrast(highlight.color, highlight.backgroundColor);
  }
});

test('原生选择器已打开时切换主题，弹层、选项和已选值同步', () => {
  const render = inputs('PickerDemo');
  render(lightColors).find(node => node.type === 'Pressable').props.onPress();
  const picker = tree => tree.find(node => node.props.selectedValue !== undefined).props;
  picker(render(lightColors)).onValueChange('硕士');
  for (const colors of palettes) {
    const tree = render(colors);
    assert.equal(picker(tree).selectedValue, '硕士');
    const modal = tree.find(node => node.type === 'Modal').props;
    assert(modal.visible);
    assert.equal(modal.children.props.style.backgroundColor, colors.overlay);
    const selected = tree.find(node => node.type === 'Picker.Item' && node.props.value === '硕士').props;
    assert.equal(selected.color, colors.text);
    assert.equal(selected.style.backgroundColor, colors.background);
    contrast(selected.color, selected.style.backgroundColor);
  }
});
