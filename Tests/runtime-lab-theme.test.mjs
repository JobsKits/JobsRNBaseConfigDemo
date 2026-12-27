import assert from 'node:assert/strict';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import { loadModule } from './runtime-module.mjs';

const src = 'JobsByRNPackages/JobsRN';
const { lightColors, darkColors } = loadModule(src + 'Shell/src/theme-colors.ts');
const colorsInOrder = [lightColors, darkColors, lightColors];
const { practiceHTML, practiceAppearance } = loadModule(src + 'Containers/src/Sections/micro-apps/practice.ts');
const { labSource, labPalette, microAppHTML, offlineHTML, sessionHTML } = loadModule(src + 'Containers/src/pages.ts');

function documentStub() {
  const styles = {};
  const elements = {};
  const element = key => elements[key] ??= {
    dataset: {}, textContent: '',
    setAttribute(key, value) { this[key] = value; },
    addEventListener(event, fn) { this[event] = fn; },
  };
  const document = {
    documentElement: { dataset: {}, style: { setProperty: (key, value) => { styles[key] = value; } } },
    querySelector: element, getElementById: element, addEventListener() {}, querySelectorAll: () => [],
  };
  const view = { document, addEventListener() {} };
  view.window = view.parent = view;
  const run = html => runInNewContext(html.split('<script>')[1].split('</script>')[0], view);
  return { styles, element, view, run };
}

test('JobsRemoteKits 明暗切换重绘画布并保留指针、授权和计时', async () => {
  const { styles, element, view, run } = documentStub();
  let now = 1000;
  const pixels = {};
  const drawing = {
    fillRect(x, y, width) { pixels[width === 880 ? 'board' : 'grid'] = this.fillStyle; },
    fillText() { pixels.ink = this.fillStyle; },
    fill() { pixels.pointer = this.fillStyle; },
    arc(x, y) { pixels.point = [x, y]; },
    beginPath() {}, stroke() {},
  };
  const canvas = element('canvas');
  canvas.getContext = () => drawing;
  canvas.getBoundingClientRect = () => ({ left: 0, top: 0, width: 880, height: 495 });
  Object.assign(view, { atob, WebAssembly, performance: { now: () => now }, setInterval() {} });
  await run(practiceHTML('en', false, lightColors));
  const click = () => element('primary').onclick();
  click();
  click();
  click();
  canvas.onclick({ clientX: 95, clientY: 307 });
  const point = pixels.point;
  const status = element('result').textContent;
  assert.notDeepEqual(point, [440, 247]);
  for (const colors of colorsInOrder) {
    now += 2000;
    const appearance = practiceAppearance('en', colors === darkColors, colors);
    view.applyPracticeAppearance(appearance);
    assert.equal(styles['--primary'], colors.accent);
    assert.equal(styles['--stop'], colors.danger);
    assert.equal(styles['--buttonText'], colors.accentText);
    assert.equal(styles['--paper'], colors.background);
    assert.deepEqual(pixels, { board: colors.surface, ink: colors.text, grid: colors.border, pointer: colors.success, point });
    assert.equal(element('result').textContent, status);
    assert.equal(element('state').textContent, appearance.copy.control.replace('%d', 31 - now / 1000));
  }
});

test('微应用、账号与离线包首帧与切换沿用宿主主题，保留输入、草稿和计数', () => {
  for (const html of [microAppHTML, sessionHTML, offlineHTML]) {
    const { styles, element, view, run } = documentStub();
    const source = labSource(html, 'https://jobs-rn-test.invalid', true, darkColors);
    assert(source.html.includes('data-theme="dark"'));
    assert(source.html.includes('--stage:' + darkColors.surface));
    run(source.html);
    if (html === microAppHTML) {
      const input = element('draft');
      input.value = 'user text';
      input.input({ target: input });
    }
    if (html === sessionHTML) view.showSession('Account A · 2', 2);
    if (html === offlineHTML) element('button').click();
    for (const colors of colorsInOrder) {
      view.applyLabAppearance(colors === darkColors, 'en', { draft: 'Draft', initialDraft: 'Example' }, labPalette(colors));
      assert.equal(styles['--stage'], colors.surface);
      assert.equal(styles['--ink'], colors.text);
      assert.equal(styles['--input'], colors.background);
      assert.equal(styles['--focus'], colors.accent);
      if (html === microAppHTML) assert.equal(element('draft').value, 'user text');
      if (html === sessionHTML) assert.equal(element('result').textContent, 'Account A · 2');
      if (html === offlineHTML) assert.equal(element('count').textContent, '1');
    }
  }
});

test('ObjectBox 的主按钮、输入框和键盘在手选主题下更新', () => {
  let colors;
  const { ObjectBoxDemo } = loadModule(src + 'Services/src/Sections/database/ObjectBoxDemo.tsx', {
    '@jobs-rn/shell': { useEnvironment: () => ({ colors, dark: colors === darkColors, t: key => key }) },
    'react-native': {
      View: 'View', Pressable: 'Pressable', Text: 'Text', TextInput: 'TextInput', FlatList: 'FlatList',
      KeyboardAvoidingView: 'KeyboardAvoidingView', Platform: { OS: 'ios' }, StyleSheet: { create: value => value },
    },
    react: { useState: value => [value], useRef: current => ({ current }), useEffect() {} },
    'react-native-safe-area-context': { useSafeAreaInsets: () => ({ bottom: 0 }) },
    '../../database': {}, '../../localization': { useServiceText: () => key => key },
  });
  for (colors of colorsInOrder) {
    const [name, age, actions] = ObjectBoxDemo().props.children[0].props.children;
    for (const input of [name, age]) {
      assert.equal(input.props.keyboardAppearance, colors === darkColors ? 'dark' : 'light');
      assert.equal(input.props.placeholderTextColor, colors.databasePlaceholder);
      assert.equal(input.props.style.at(-1).backgroundColor, colors.background);
    }
    const button = actions.props.children[0];
    assert.equal(button.props.style({ pressed: false })[1].backgroundColor, colors.databaseAction);
    assert.equal(button.props.children.props.style.at(-1).color, colors.accentText);
  }
});
