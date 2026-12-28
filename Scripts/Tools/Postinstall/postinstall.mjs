import { syncAfterInstall } from '../Dependencies/graph.mjs';
import { existsSync, readFileSync, readdirSync, realpathSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../../', import.meta.url));
const requireFromApp = createRequire(join(root, 'package.json'));
const readJson = (file) => JSON.parse(readFileSync(file, 'utf8'));

function check() {
  const app = readJson(join(root, 'package.json'));
  if (app.private !== true) throw new Error('RN 应用必须保持私有。');
  const { expo } = readJson(join(root, 'app.json'));
  for (const entry of [app.main, expo.icon]) {
    if (!entry || !existsSync(resolve(root, entry))) throw new Error(`缺少启动资源 ${entry}`);
  }
  const workspaces = join(root, 'JobsByRNPackages');
  const packageDirs = readdirSync(workspaces, { withFileTypes: true }).filter((entry) => entry.isDirectory() && entry.name !== '.官网');
  const declared = new Set(Object.keys(app.dependencies).filter((name) => name.startsWith('@jobs-rn/')));
  if (!declared.size) throw new Error('App 未声明本地 RN 包。');
  for (const { name: directory } of packageDirs) {
    const folder = join(workspaces, directory);
    const local = readJson(join(folder, 'package.json'));
    if (local.private !== true || !declared.has(local.name) || app.dependencies[local.name] !== local.version) {
      throw new Error(`${local.name} 必须是应用直接引用的私有 workspace。`);
    }
    const expected = realpathSync(join(folder, local.main));
    if (local.types !== local.main || !expected.startsWith(realpathSync(join(folder, 'src')) + sep)) {
      throw new Error(`${local.name} 的 main 与 types 必须指向同一个包内源码入口。`);
    }
    const resolved = realpathSync(requireFromApp.resolve(local.name));
    if (expected !== resolved) {
      throw new Error(`${local.name} 解析至 ${relative(root, resolved)}，预期 ${relative(root, expected)}。`);
    }
    declared.delete(local.name);
  }
  if (declared.size) throw new Error(`缺少本地 workspace ${[...declared].join(', ')}`);
  console.log(`[Jobs RN postinstall] 已验证 ${packageDirs.length} 个本地私有包和启动入口。`);
}

try {
  check();
} catch (error) {
  console.error('[Jobs RN postinstall]', error instanceof Error ? error.message : error);
  process.exitCode = 1;
}

if (!process.exitCode) syncAfterInstall();
