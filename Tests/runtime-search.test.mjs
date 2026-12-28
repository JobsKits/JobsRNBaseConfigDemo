import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
import { loadModule } from './runtime-module.mjs';

const root = 'JobsByRNPackages/JobsRN';
const source = loadModule(root + 'Catalog/src/catalog.ts');
const catalog = loadModule(root + 'Catalog/src/index.ts', { './catalog': source });
const { languages } = loadModule(root + 'Shell/src/locale.ts');
const { searchKey, Highlight } = loadModule(root + 'Shell/src/ui.tsx', {
  '@expo/vector-icons/Ionicons': {},
  'react-native': { StyleSheet: { create: styles => styles }, Text: 'Text' },
  './preferences': { useEnvironment: () => ({ colors: {} }) },
});
const host = loadModule('App/catalog.ts', {
  '@jobs-rn/catalog': catalog, './catalogFilter': loadModule('App/catalogFilter.ts'),
});
const { searchCatalog } = loadModule('App/catalogSearch.ts', {
  '@jobs-rn/catalog': catalog, './catalog': host, './catalogFilter': loadModule('App/catalogFilter.ts'),
});
const search = (term, locale = 'zh-Hans', order = [], pinned = []) => searchCatalog(term, locale, order, pinned, '置顶');
const rows = groups => groups.flatMap(group => group.rows);
const ids = groups => rows(groups).map(row => row.item.id);

test('Jobs 只命中可见标题，原序号不因筛选改变，完整标识仍能定位', () => {
  const result = search('Jobs');
  assert.equal(rows(result).length, 19);
  assert.deepEqual(result.slice(0, 3).map(group => group.number), [1, 2, 4]);
  assert.deepEqual(ids(result).slice(0, 2), ['JobsRemoteKitsDemo', 'JobsMobileDBDemo']);
  assert(rows(result).every(row => row.title.includes('Jobs')));
  assert.deepEqual(ids(search('  ＪｏＢＳ  ')), ids(result));
  assert.deepEqual(ids(search('jobsmicroapplicationdemovc')), ['JobsMicroApplicationDemoVC']);
  assert.deepEqual(ids(search('JobsRemoteKitsDemo')), ['JobsRemoteKitsDemo']);
  assert.equal(rows(search('JobsMicroApplicationDemoVC'))[0].subtitle, undefined);
  assert.deepEqual(ids(search('WebSocket')), ['JobsWebSocketDemoVC']);
  assert.deepEqual(search('  '), []);
  assert.deepEqual(search('zzzzz987'), []);
});

test('全语言逐个核对可检索的标题、子目录副标题与真实路由', () => {
  const all = source.catalog.flatMap(group => group.children.flatMap(item => [item, ...(item.children ?? [])]));
  for (const [language] of languages) {
    if (language === 'system') continue;
    for (const item of all) {
      const title = host.splitTitle(catalog.translateCatalogText(item.title, language));
      const matches = rows(search(title, language));
      const hit = matches.find(row => row.item.id === item.id);
      assert.equal(hit?.title, title, language + ' ' + item.id);
      if (hit.nested && item.subtitle && item.subtitle !== item.swiftType) {
        const subtitle = catalog.translateCatalogText(item.subtitle, language);
        assert.equal(hit.subtitle, subtitle);
        assert(ids(search(subtitle, language)).includes(item.id));
      } else {
        assert.equal(hit.subtitle, undefined);
      }
    }
  }
});

test('分组、分段、置顶和重排使用首页顺序，子目录不会重复计入', () => {
  assert.equal(ids(search('微应用与容器技术学习')).length, 6);
  assert.equal(ids(search('容器技术学习')).length, 6);
  assert.equal(ids(search('第三方数据库')).length, 4);
  const pinned = ['JobsMobileDBDemo', 'JobsMobileDBDemo'];
  const result = search('Jobs', 'zh-Hans', ['timers'], pinned);
  assert.deepEqual(result.slice(0, 3).map(group => [group.number, group.id]), [[1, 'pinned'], [2, 'timers'], [3, 'micro-apps']]);
  assert.equal(ids(result).length, new Set(ids(result)).size);
  assert.equal(ids(result).length, 19);
  assert.equal(search('编辑个人资料')[0].number, source.catalog.findIndex(group => group.children.some(item => item.title.includes('编辑个人资料'))) + 1);
});

test('按原文高亮所有命中，兼容全角、组合字符及大小写展开', () => {
  for (const [text, search, expected] of [
    ['Jobs · jobs · ＪＯＢＳ', ' Ｊobs ', ['Jobs', 'jobs', 'ＪＯＢＳ']],
    ['İ / Cafe\u0301 / Jobs / Jobs', 'jobs', ['Jobs', 'Jobs']],
    ['Cafe\u0301', 'é', ['e\u0301']],
    ['aﬂoat', 'fl', ['ﬂ']],
  ]) {
    const pieces = Highlight({ text, search }).props.children;
    assert.deepEqual(pieces.filter(p => p?.props).map(p => p.props.children), expected);
    assert.equal(pieces.map(p => p?.props?.children ?? p).join(''), text);
  }
  assert.equal(searchKey('ＪＯＢＳ'), 'jobs');
});

test('目录图标按资源键选取，全部路由在双主题与各平台使用同一字形、尺寸和颜色', () => {
  const { lightColors, darkColors } = loadModule(root + 'Shell/src/theme-colors.ts');
  const routes = [...host.entries.values()].filter(item => !host.groups.includes(item));
  const icons = JSON.parse(readFileSync(new URL('../node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/glyphmaps/Ionicons.json', import.meta.url)));
  assert.equal(routes.length, 172);
  for (const item of routes) {
    const name = host.routeIcon(item);
    assert.notEqual(name, 'help-circle-outline', item.id);
    assert(Object.hasOwn(icons, name), item.id);
    assert.equal(host.routeIcon({ ...item, title: 'WebSocket' }), name);
  }
  for (const [id, name] of Object.entries({
    JobsRemoteKitsDemo: 'desktop-outline', JobsMobileDBDemo: 'server',
    JobsBluetoothDemoVC: 'bluetooth-outline', TimerDemoVC: 'timer-outline',
  })) assert.equal(host.routeIcon(host.entries.get(id)), name);

  for (const colors of [lightColors, darkColors]) {
    const snapshots = ['ios', 'android', 'web'].map(OS => {
      const { CatalogIcon } = loadModule('App/CatalogIcon.tsx', {
        '@jobs-rn/shell': { Icon: 'Icon', useEnvironment: () => ({ colors }) },
        './catalog': host, 'expo-font': { useFonts: () => [true] },
        'react-native': { Platform: { OS }, Image: 'Image', Text: 'Text', StyleSheet: { create: s => s } },
        '../Assets/CatalogIcons/JobsIconfontSample.ttf': 1, '../Assets/CatalogIcons/core-data.png': 2,
        '../Assets/CatalogIcons/device-guard.png': 3, '../Assets/CatalogIcons/debug-panel.png': 4,
      });
      return routes.map(item => {
        let icon = CatalogIcon({ item });
        if (typeof icon.type === 'function') icon = icon.type(icon.props);
        if (icon.type === 'Icon') {
          assert.equal(icon.props.name, host.routeIcon(item));
          assert.equal(icon.props.color, colors.catalogIcon);
        } else if (icon.type === 'Text') {
          assert.equal(icon.props.style.color, colors.catalogGlyph);
        } else {
          assert.equal(icon.type, 'Image');
          if (icon.props.source !== 4) assert.equal(icon.props.style.tintColor, colors.catalogIcon);
        }
        return [item.id, icon.type, icon.props];
      });
    });
    assert.deepEqual(snapshots[0], snapshots[1]);
    assert.deepEqual(snapshots[0], snapshots[2]);
  }
});

test('标题去除系统表情并保留数字和标点，详情和搜索使用同一可见文字', () => {
  assert.equal(host.splitTitle('📹 播放器@BMPlayer(🛜 网络流量监控)'), '播放器@BMPlayer(网络流量监控)');
  assert.equal(host.splitTitle('🐎 跑马灯 / 🛞 轮播图'), '跑马灯 / 轮播图');
  assert.equal(host.splitTitle('3 个入口'), '3 个入口');
  assert.deepEqual(ids(search('跑马灯 / 轮播图')), ['JobsMarqueeDemoVC']);
});
