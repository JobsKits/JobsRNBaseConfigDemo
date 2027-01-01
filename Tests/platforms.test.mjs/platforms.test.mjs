import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import test from 'node:test';

const root = path.resolve(import.meta.dirname, '../..');
const read = file => JSON.parse(readFileSync(file, 'utf8'));
const { jobsRNPlatforms } = read(path.join(root, 'package.json'));

test('Expo 为 iPhone 和 iPad 生成通用应用，iPad 支持四方向与分屏', () => {
  const { IOSConfig } = createRequire(import.meta.url)('expo/config-plugins');
  const { expo } = read(path.join(root, 'app.json'));
  assert.deepEqual(IOSConfig.DeviceFamily.getDeviceFamilies(expo), [1, 2]);
  const plist = IOSConfig.RequiresFullScreen.setRequiresFullScreen(expo, { ...expo.ios.infoPlist });
  assert.equal(plist.UIRequiresFullScreen, false);
  assert.deepEqual(new Set(plist['UISupportedInterfaceOrientations~ipad']), new Set([
    'UIInterfaceOrientationPortrait', 'UIInterfaceOrientationPortraitUpsideDown',
    'UIInterfaceOrientationLandscapeLeft', 'UIInterfaceOrientationLandscapeRight',
  ]));
});

const targets = [
  ['macos', 'macos', 'react-native-macos', 'macos/Podfile.lock'],
  ['windows', 'windows', 'react-native-windows', 'windows/JobsRNBaseConfigDemo.sln'],
  ['ohos', 'harmony', '@react-native-oh/react-native-harmony', 'harmony/entry/oh-package.json5'],
];

for (const [key, platform, adapter, nativeFile] of targets) {
  const dir = path.join(root, 'Platforms', key);
  const modules = path.join(dir, 'node_modules');
  test(key + ' 原生入口和锁定版本', () => {
    assert.equal(jobsRNPlatforms[key], 'Platforms/' + key);
    assert(existsSync(path.join(dir, nativeFile)), nativeFile);
    const pkg = read(path.join(dir, 'package.json'));
    const lock = read(path.join(dir, 'package-lock.json'));
    for (const name of ['react', 'react-native', adapter]) {
      assert.equal(pkg.dependencies[name], lock.packages['node_modules/' + name].version);
    }
    assert.match(readFileSync(path.join(dir, 'index.js'), 'utf8'), /registerComponent\('JobsRNBaseConfigDemo'/);
  });

  // 未选择的平台可以未安装。已安装时检查真实依赖图，不启动 Metro 服务或原生应用。
  test(key + ' 共享示例只加载本端依赖', { skip: !existsSync(modules) }, async () => {
    const local = createRequire(path.join(dir, 'package.json'));
    const metro = local('metro');
    const config = await metro.loadConfig({
      cwd: dir, config: path.join(dir, 'metro.config.js'), maxWorkers: 2,
    }, { projectRoot: dir });
    config.resolver.useWatchman = false;
    config.resolver.platforms = [...new Set([...config.resolver.platforms, platform])];
    const graph = await metro.buildGraph(config, {
      platform, entries: [path.join(dir, 'index.js')], dev: false,
    });
    const files = [...graph.dependencies.keys()];
    assert(files.includes(path.join(root, 'Platforms/shared/App.tsx')));
    assert(files.includes(path.join(root, 'JobsByRNPackages/JobsRNComponents/src/portableScreens.ts')));
    assert(files.includes(path.join(root, 'JobsByRNPackages/JobsRNShell/src/locale.ts')));
    assert(!files.includes(path.join(root, 'JobsByRNPackages/JobsRNShell/src/preferences.tsx')));
    assert(files.includes(path.join(root, 'JobsByRNPackages/JobsRNControls/src/index.tsx')));
    assert(files.includes(path.join(root, 'JobsByRNPackages/JobsRNTimers/src/index.ts')));
    assert(files.includes(path.join(modules, 'react/index.js')));
    assert(files.some(file => path.dirname(file) === path.join(modules, adapter)
        && /^index(\.[^.]+)?\.js$/.test(path.basename(file))));
    assert.deepEqual(files.filter(file => file.startsWith(path.join(root, 'node_modules') + path.sep)), []);
  });
}
