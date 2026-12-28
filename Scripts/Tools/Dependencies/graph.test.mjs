import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import {
  copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, symlinkSync, writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import test from 'node:test';

function fixture(t) {
  const folder = mkdtempSync(join(tmpdir(), 'Jobs npm 图谱-'));
  t.after(() => rmSync(folder, { recursive: true, force: true }));
  const file = path => join(folder, path);
  const write = (path, data) => {
    mkdirSync(dirname(file(path)), { recursive: true });
    writeFileSync(file(path), JSON.stringify(data));
  };
  const script = file('Scripts/Tools/Dependencies/graph.mjs');
  mkdirSync(dirname(script), { recursive: true });
  copyFileSync(new URL('./graph.mjs', import.meta.url), script);
  const run = (...args) => spawnSync(process.execPath, [script, ...args], { cwd: tmpdir(), encoding: 'utf8', timeout: 10000 });
  const root = {
    name: 'jobs-host', version: '1.0.0', workspaces: ['Local/Jobs*'],
    dependencies: { '@jobs/widget': '1.0.0', engine: '2' }, devDependencies: { builder: '3' },
  };
  const local = {
    name: '@jobs/widget', version: '1.0.0', dependencies: { engine: '1' },
    peerDependencies: { ui: '1', plugin: '*' }, peerDependenciesMeta: { plugin: { optional: true } },
  };
  const lock = {
    lockfileVersion: 3, packages: {
      '': root,
      'Local/JobsWidget': local,
      'node_modules/@jobs/widget': { link: true, resolved: 'Local/JobsWidget' },
      'node_modules/engine': { version: '2.0.0', resolved: 'https://registry.invalid/private.tgz' },
      'Local/JobsWidget/node_modules/engine': { version: '1.0.0', dependencies: { ui: '1' } },
      'node_modules/ui': { version: '1.0.0', dependencies: { engine: '2' } },
      'node_modules/builder': { version: '3.0.0', optionalDependencies: { addon: '*' } },
    },
  };
  write('package.json', root);
  write('Local/JobsWidget/package.json', local);
  write('Local/.官网/package.json', { name: 'non-workspace' });
  write('package-lock.json', lock);
  const graph = file('.官网/Dependencies/graph.json');
  const cache = file('.官网/Dependencies/offline.js');
  return { file, write, run, lock, graph, cache };
}

test('区分声明与解析，按安装位置处理嵌套版本、工作区和可选依赖', t => {
  const { run, graph, cache } = fixture(t);
  assert.notEqual(run('--check').status, 0);
  assert(!existsSync(graph));
  assert.equal(run().status, 0);
  const json = readFileSync(graph, 'utf8');
  const data = JSON.parse(json);
  assert.equal(data.schemaVersion, 1);
  assert.deepEqual(data.internal, ['@jobs/widget', 'jobs-host']);
  assert.deepEqual(data.direct, ['@jobs/widget', 'builder', 'engine']);
  assert.deepEqual(data.resolved.direct, ['@jobs/widget', 'builder', 'engine@2.0.0']);
  assert.deepEqual(data.resolved.edges, [
    ['@jobs/widget', 'engine@1.0.0'], ['@jobs/widget', 'ui'],
    ['engine@1.0.0', 'ui'], ['jobs-host', '@jobs/widget'], ['jobs-host', 'builder'],
    ['jobs-host', 'engine@2.0.0'], ['ui', 'engine@2.0.0'],
  ]);
  assert(data.nodes.includes('plugin'));
  assert(!data.resolved.nodes.includes('plugin'));
  assert.equal(data.resolved.versions['engine@1.0.0'], '1.0.0');
  assert.doesNotMatch(json, /registry\.invalid|node_modules|non-workspace/);
  assert.equal(readFileSync(cache, 'utf8'), 'window.JobsGraph = ' + json);
});

test('无变化不改写，校验只读，缺失的离线缓存可单独恢复', t => {
  const { run, graph, cache, lock, write } = fixture(t);
  assert.equal(run().status, 0);
  const time = statSync(graph).mtimeMs;
  rmSync(cache);
  assert.equal(run('--check').status, 0);
  assert(!existsSync(cache));
  assert.equal(run('--postinstall').status, 0);
  assert(existsSync(cache));
  assert.equal(statSync(graph).mtimeMs, time);
  lock.packages['node_modules/builder'].version = '3.2.0';
  write('package-lock.json', lock);
  assert.notEqual(run('--check').status, 0);
  assert.equal(statSync(graph).mtimeMs, time);
  assert.equal(run().status, 0);
  assert.equal(JSON.parse(readFileSync(graph, 'utf8')).resolved.versions.builder, '3.2.0');
});

test('验证失败或缺锁保留底稿，安装收尾只告警', t => {
  const { file, run, graph, cache, lock, write } = fixture(t);
  assert.equal(run().status, 0);
  const json = readFileSync(graph, 'utf8');
  delete lock.packages['node_modules/ui'];
  write('package-lock.json', lock);
  assert.notEqual(run().status, 0);
  rmSync(file('package-lock.json'));
  assert.notEqual(run('--check').status, 0);
  const hook = run('--postinstall');
  assert.equal(hook.status, 0);
  assert.match(hook.stderr, /package-lock.json/);
  assert.equal(readFileSync(graph, 'utf8'), json);
  assert.equal(readFileSync(cache, 'utf8'), 'window.JobsGraph = ' + json);
});

test('拒绝通过软链接覆盖站点外的文件', t => {
  const { file, run } = fixture(t);
  mkdirSync(file('target'));
  symlinkSync(file('target'), file('.官网'), 'junction');
  assert.notEqual(run().status, 0);
  assert(!existsSync(file('target/Dependencies')));
});

test('锁文件顺序不改变输出，越界路径与清单漂移拒绝同步', t => {
  const { run, lock, graph, write } = fixture(t);
  assert.equal(run().status, 0);
  const json = readFileSync(graph, 'utf8');
  lock.packages = Object.fromEntries(Object.entries(lock.packages).reverse());
  write('package-lock.json', lock);
  assert.equal(run('--check').status, 0);
  const path = '/node_modules/invalid';
  lock.packages[path] = { version: '1.0.0', dependencies: { missing: '1' } };
  write('package-lock.json', lock);
  assert.match(run().stderr, /包路径无效/);
  delete lock.packages[path];
  lock.packages['Local/JobsWidget'].version = '1.0.1';
  write('package-lock.json', lock);
  assert.match(run().stderr, /与锁文件不一致/);
  assert.equal(readFileSync(graph, 'utf8'), json);
});
