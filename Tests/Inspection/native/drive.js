import { createElement, useLayoutEffect, useRef } from 'react';
import { Appearance, Platform, View } from 'react-native';
import { useEnvironment } from '@jobs-rn/shell';

const actions = new Map();
const pages = new Map();
let connected = false;
let expandedGroup;

export function bind(id, action) {
  actions.set(id, action);
  return action;
}

export function useInspection(id, navigation) {
  const env = useEnvironment();
  const ref = useRef(null);
  useLayoutEffect(() => {
    pages.set(id, { ref, navigation, env });
    if (!connected && id === 'Home') {
      connected = true;
      setTimeout(connect, 500);
    }
    return () => pages.delete(id);
  });
  return ref;
}

export function ShellPage({ id, navigation, children }) {
  const ref = useInspection(id, navigation);
  return createElement(View, { style: { flex: 1 }, collapsable: false, ref }, children);
}

const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
const frame = () => new Promise(resolve => requestAnimationFrame(resolve));
function top() {
  for (const [id, page] of pages) {
    if (page.navigation.isFocused()) return { id, ...page };
  }
}

async function until(condition, detail) {
  const start = Date.now();
  while (!condition()) {
    if (Date.now() - start > 20000) throw Error('等待超时 ' + detail + ' / ' + (top()?.id ?? '无活动页'));
    await delay(30);
  }
}

function press(id) {
  const fn = actions.get(id);
  if (!fn) throw Error('未找到控件 ' + id);
  fn();
}

async function run({ action, id, parent, group, locale, mode, wait, dark }) {
  if (action === 'reset') {
    const page = top();
    page.env.update({ theme: 'system', language: 'en', showClock: false, deinitTips: false,
      showSplash: false, returnToTop: false, collapseOnReturn: false, pinned: [], tabEntry: false });
    if (page.id !== 'Home') page.navigation.popToTop();
    await until(() => top()?.id === 'Home' && top().env.locale === 'en', '首页');
  }
  if (action === 'drawer' || action === 'dismiss-drawer') press(action);
  if (action === 'shell') {
    if (top()?.id !== 'Home') throw Error('请先返回首页');
    const params = id === 'CrashLogDetail' ? { id: 'range' } : undefined;
    top().navigation.navigate(id, params);
    await until(() => top()?.id === id, id);
  }
  if (action === 'close') {
    top().navigation.goBack();
    await until(() => top()?.id === 'Home', '首页');
  }
  if (action === 'cycle') {
    press('cycle');
    await until(() => top()?.env.prefs.theme === mode, mode);
  }
  if (action === 'open') {
    if (!top()?.navigation.isFocused() || top()?.id !== 'Home') throw Error('没有返回首页');
    const first = 'demo-' + (parent || id);
    if (expandedGroup && expandedGroup !== group) {
      press('group-' + expandedGroup);
      expandedGroup = null;
      await frame();
    }
    if (!actions.has(first)) {
      press('group-' + group);
      await until(() => actions.has(first), group);
    }
    expandedGroup = group;
    press(first);
    await until(() => top()?.id === (parent || id), first);
    if (parent) {
      await delay(110);
      press('demo-' + id);
      await until(() => top()?.id === id, id);
    }
  }
  if (action === 'back') {
    press('back');
    await until(() => top()?.id === (parent || 'Home'), '返回');
    if (parent) {
      await delay(85);
      press('back');
      await until(() => top()?.id === 'Home', '首页');
    }
  }
  if (locale && top().env.locale !== locale) {
    top().env.update({ language: locale });
    await until(() => top()?.env.locale === locale, locale);
  }
  if (mode && mode !== top().env.prefs.theme) {
    press('menu');
    await frame();
    await frame();
    press('mode-' + mode);
    await until(() => top()?.env.prefs.theme === mode, mode);
  }
  if (dark != null) await until(() => top()?.env.dark === dark, '明暗');
  await frame();
  if (wait) await delay(wait);
  const page = top();
  const view = page.ref.current;
  const { colors, prefs, locale: active, dark: resolved, t } = page.env;
  return { id: page.id, locale: active, mode: prefs.theme, dark: resolved, native: Appearance.getColorScheme(),
    background: colors.background, back: t('返回'), text: view?.textContent ?? '', height: view?.getBoundingClientRect().height };
}

function connect() {
  const socket = new WebSocket('ws://127.0.0.1:8765/' + Platform.OS);
  socket.onclose = () => setTimeout(connect, 1500);
  socket.onmessage = async event => {
    try {
      socket.send(JSON.stringify(await run(JSON.parse(event.data))));
    } catch (error) {
      socket.send(JSON.stringify({ error: String(error), stack: String(error.stack).slice(0, 400) }));
    }
  };
}
