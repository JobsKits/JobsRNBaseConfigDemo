import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import test from 'node:test';

const name = '@jobs-rn/example';
const folder = 'JobsByRNPackages/JobsRNExample';

function fixture(t) {
  const root = mkdtempSync(join(tmpdir(), 'jobs-rn-fixture-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const write = (file, value) => writeFileSync(join(root, file), typeof value === 'string' ? value : JSON.stringify(value));
  const run = script => spawnSync(process.execPath, [join(root, 'Scripts/Tools', script)], {
    cwd: tmpdir(), encoding: 'utf8',
  });
  for (const part of [folder + '/src', 'JobsByRNPackages/.官网', 'node_modules/@jobs-rn', 'App']) {
    mkdirSync(join(root, part), { recursive: true });
  }
  for (const path of ['Packages/check.mjs', 'Postinstall/postinstall.mjs', 'Dependencies/graph.mjs']) {
    const target = join(root, 'Scripts/Tools', path);
    mkdirSync(dirname(target), { recursive: true });
    copyFileSync(new URL('../Scripts/Tools/' + path, import.meta.url), target);
  }
  symlinkSync(join(root, folder), join(root, 'node_modules', name), 'junction');
  symlinkSync(join(import.meta.dirname, '../node_modules/typescript'), join(root, 'node_modules/typescript'), 'junction');
  const pkg = { name, version: '1.0.0', main: 'src/index.ts', types: 'src/index.ts', private: true };
  const app = { name: 'jobs-fixture', version: '1.0.0', workspaces: ['JobsByRNPackages/*'], private: true, main: 'index.ts', dependencies: { [name]: pkg.version } };
  const lock = { lockfileVersion: 3, packages: { '': app, [folder]: pkg, ['node_modules/' + name]: { resolved: folder, link: true } } };
  write('package.json', app);
  write('app.json', { expo: { icon: 'icon.png' } });
  write('icon.png', 'fixture');
  write('index.ts', "import '@jobs-rn/example';");
  write('package-lock.json', lock);
  write(folder + '/package.json', pkg);
  write(folder + '/src/index.ts', 'export interface Options {}');
  return { write, pkg, lock, hook: () => run('Postinstall/postinstall.mjs'), check: () => run('Packages/check.mjs') };
}

test('安装从脚本位置解析，允许同级官网，拒绝非私有包和越界入口', t => {
  const { write, hook, pkg } = fixture(t);
  assert.equal(hook().status, 0);
  write(folder + '/package.json', { ...pkg, private: false });
  assert.match(hook().stderr, /私有 workspace/);
  write(folder + '/package.json', { ...pkg, main: '../../index.ts', types: '../../index.ts' });
  assert.match(hook().stderr, /包内源码/);
});

test('有类型引用或孤立页面仍不能代替宿主入口接入', t => {
  const { write, check } = fixture(t);
  write('index.ts', "import type { Options } from '@jobs-rn/example'; export type Demo = Options;");
  write('App/Unused.tsx', "import '@jobs-rn/example';");
  assert.match(check().stderr, /没有宿主调用路径/);
});

test('包内引用宿主资源、未声明依赖和过期锁均拒绝', t => {
  const { write, check, lock } = fixture(t);
  write(folder + '/src/index.ts', "export const icon = require('../../../icon.png');");
  assert.match(check().stderr, /越界/);
  write(folder + '/src/index.ts', "import 'expo-video';");
  assert.match(check().stderr, /未声明 expo-video/);
  lock.packages[folder].version = '0.1.0';
  write('package-lock.json', lock);
  assert.match(check().stderr, /版本锁未同步/);
});
