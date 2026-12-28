// Jobs · npm 工作区声明与锁文件。只读 JSON，不加载依赖代码。
import { randomUUID } from 'node:crypto';
import {
  lstatSync, mkdirSync, readFileSync, readdirSync, realpathSync, renameSync, rmSync, writeFileSync,
} from 'node:fs';
import { join, posix } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { isDeepStrictEqual } from 'node:util';

const root = fileURLToPath(new URL('../../../', import.meta.url));
const fields = ['dependencies', 'devDependencies', 'optionalDependencies', 'peerDependencies'];
const unique = values => [...new Set(values)].sort();
const stat = path => lstatSync(path, { throwIfNoEntry: false });
const compare = (a, b) => a < b ? -1 : a > b ? 1 : 0;

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function read(path) {
  let file = root;
  for (const part of path.split('/')) {
    assert(/^[\w@.-]+$/.test(part) && part !== '.' && part !== '..', '清单路径必须在工程内');
    file = join(file, part);
    assert(!stat(file)?.isSymbolicLink(), '不读取软链接清单');
  }
  try {
    return JSON.parse(readFileSync(file, 'utf8'));
  } catch {
    throw new Error(path + ' 缺失或 JSON 无效');
  }
}

function checkedName(name) {
  assert(typeof name === 'string' && /^(?:@[\w.-]+\/)?[\w.-]+$/.test(name), '依赖名称无效');
  return name;
}

function dependencies(pkg) {
  return unique(fields.flatMap(field => Object.keys(pkg[field] ?? {}))).map(checkedName);
}

// 当前宿主只使用单层前缀通配符。遇到其他写法拒绝发布残缺的清单。
function workspaces(base, app) {
  const folders = [];
  for (const pattern of app.workspaces ?? []) {
    const match = /^([\w-]+)\/([\w-]*)\*$/.exec(pattern);
    assert(match, '不支持的 workspace 模式，请检查 package.json');
    const [, parent, prefix] = match;
    const path = join(root, base, parent);
    assert(stat(path)?.isDirectory(), '工作区目录无效');
    for (const entry of readdirSync(path, { withFileTypes: true })) {
      if (!entry.isDirectory() || !entry.name.startsWith(prefix)) continue;
      if (stat(join(path, entry.name, 'package.json'))) folders.push(parent + '/' + entry.name);
    }
  }
  return folders;
}

function project(base) {
  const manifest = path => posix.join(base, path, 'package.json');
  const app = read(manifest(''));
  const { packages, lockfileVersion } = read(posix.join(base, 'package-lock.json'));
  assert([2, 3].includes(lockfileVersion) && packages?.[''], '需要 npm v2 或 v3 锁文件');
  assert(isDeepStrictEqual(app.workspaces, packages[''].workspaces), '工作区与锁文件不一致');
  const paths = ['', ...workspaces(base, app)];
  const specs = [];
  const localNames = new Map();
  const aliases = new Map();
  // 从宿主显式的相对 file: 引用读取本地清单，不访问远端源或 node_modules。
  for (const [name, ref] of Object.entries({ ...app.dependencies, ...app.devDependencies, ...app.optionalDependencies })) {
    if (!ref.startsWith('file:')) continue;
    const relative = ref.slice(5);
    assert(/^[\w-]+(?:\/[\w.-]+)*$/.test(relative), '本地依赖路径无效');
    paths.push(relative);
    localNames.set(relative, name);
  }
  const local = new Set(paths);
  for (const folder of local) {
    const path = manifest(folder);
    const pkg = folder ? read(path) : app;
    const locked = packages[folder];
    const name = checkedName(pkg.name);
    assert(locked && locked.name === name && locked.version === pkg.version &&
      fields.every(field => isDeepStrictEqual(pkg[field] ?? {}, locked[field] ?? {})), path + ' 与锁文件不一致');
    if (folder) {
      const alias = localNames.get(folder) ?? name;
      const link = packages['node_modules/' + alias];
      assert(link?.link && link.resolved === folder, path + ' 的本地链接不一致');
      aliases.set(alias, name);
    }
    specs.push({ name, path, dependencies: dependencies(pkg) });
  }
  for (const spec of specs) {
    spec.dependencies = unique(spec.dependencies.map(dep => aliases.get(dep) ?? dep));
  }
  const items = new Map();
  for (const path of Object.keys(packages).sort()) {
    assert(!path || path.split('/').every(part => /^[\w@.-]+$/.test(part) && part !== '.' && part !== '..'),
      '锁文件中的包路径无效');
    const pkg = packages[path];
    if (pkg.link) {
      assert(local.has(pkg.resolved), '锁文件指向未登记的本地目录');
      continue;
    }
    assert(local.has(path) || path.includes('node_modules/'), '锁文件包含过期的工作区记录');
    const name = checkedName(local.has(path) ? pkg.name : path.split('node_modules/').at(-1));
    assert(typeof pkg.version === 'string' && /^\d+\.\d+\.\d+[-+.\w]*$/.test(pkg.version), name + ' 的版本无效');
    items.set(path, { name, version: pkg.version, pkg, path });
  }

  // 从实际安装位置逐级向上查找。链接包按其目标目录解析，避免把嵌套版本指向被提升的副本。
  function resolve(path, name) {
    for (let dir = path; ; dir = posix.dirname(dir)) {
      if (posix.basename(dir) !== 'node_modules') {
        const key = posix.join(dir, 'node_modules', name);
        const entry = packages[key];
        if (entry) return items.get(entry.link ? entry.resolved : key);
      }
      if (!dir || dir === posix.dirname(dir)) return;
    }
  }
  return { base, specs, items, resolve };
}

function graph() {
  const platforms = Object.values(read('package.json').jobsRNPlatforms ?? {}).sort();
  assert(platforms.every(path => /^Platforms\/[\w-]+$/.test(path)), '独立宿主路径无效');
  const projects = ['', ...platforms].map(project);
  const specs = projects.flatMap(p => p.specs).sort((a, b) => compare(a.name, b.name));
  const internal = specs.map(s => s.name);
  assert(new Set(internal).size === internal.length, '本地包名称重复');
  const edges = specs.flatMap(s => s.dependencies.map(dep => [s.name, dep]));
  const nodes = unique([...internal, ...edges.map(([, dep]) => dep)]);
  const direct = unique(projects.flatMap(p => p.specs[0].dependencies));
  const items = projects.flatMap(p => [...p.items.values()]);
  const occurrences = new Map();
  for (const { name } of items) occurrences.set(name, (occurrences.get(name) ?? 0) + 1);
  const seen = new Map();
  for (const { items, base } of projects) {
    for (const item of items.values()) {
      let id = item.name;
      if (occurrences.get(id) > 1) {
        id += '@' + item.version;
        if (projects.length > 1) id += ' · ' + (posix.basename(base) || 'App');
      }
      const count = (seen.get(id) ?? 0) + 1;
      seen.set(id, count);
      item.id = count === 1 ? id : id + ' #' + count;
    }
  }
  const installed = items.map(item => item.id).sort();
  const versions = Object.fromEntries(items.map(item => [item.id, item.version]).sort(([a], [b]) => compare(a, b)));
  const lockedEdges = [];
  const lockedDirect = [];
  let omitted = 0;
  for (const { items, resolve } of projects) {
    for (const { id, path, pkg } of items.values()) {
      const targets = [];
      for (const name of dependencies(pkg)) {
        const target = resolve(path, name);
        if (target) targets.push(target.id);
        else if (Object.hasOwn(pkg.optionalDependencies ?? {}, name) || pkg.peerDependenciesMeta?.[name]?.optional) omitted++;
        else throw new Error(id + ' 缺少锁定依赖 ' + name);
      }
      for (const target of unique(targets)) {
        lockedEdges.push([id, target]);
        if (!path) lockedDirect.push(target);
      }
    }
  }
  lockedEdges.sort(([a], [b]) => compare(a, b));
  const notes = [
    '声明包含宿主、工作区与本地文件包的运行、开发、可选和同伴依赖。直接依赖以宿主清单为准。',
    '锁定关系按 npm 安装位置解析。同名包以版本和实例区分，含平台可选项，不代表当前机器已安装。',
  ];
  notes.push('包含根工程及 jobsRNPlatforms 登记的独立 npm 宿主。原生 Pods、Gradle 和 OHPM 不计入此图。');
  if (omitted) notes.push('锁文件中未解析的可选引用共 ' + omitted + ' 条，未生成对应的边。');
  return {
    schemaVersion: 1, nodes, internal, edges, specs, direct, notes,
    resolved: { nodes: installed, direct: unique(lockedDirect), versions, edges: lockedEdges },
  };
}

function write(file, value, check) {
  const info = stat(file);
  assert(!info || info.isFile(), '图谱目标必须是普通文件');
  if (info && readFileSync(file, 'utf8') === value) return false;
  assert(!check, '依赖底稿缺失或过期，请运行 node Scripts/Tools/Dependencies/graph.mjs');
  const temp = file + '.' + randomUUID() + '.tmp';
  try {
    writeFileSync(temp, value, { flag: 'wx' });
    renameSync(temp, file);
  } finally {
    rmSync(temp, { force: true });
  }
  return true;
}

function sync(check) {
  const data = graph();
  const json = JSON.stringify(data, null, 2) + '\n';
  let directory = root;
  for (const part of ['.官网', 'Dependencies']) {
    directory = join(directory, part);
    if (!stat(directory) && !check) mkdirSync(directory);
    assert(stat(directory)?.isDirectory(), '缺少依赖目录或目录为软链接');
  }
  const cache = join(directory, 'offline.js');
  if (!check) assert(!stat(cache) || stat(cache).isFile(), '离线缓存目标必须是普通文件');
  const changed = write(join(directory, 'graph.json'), json, check);
  if (!check) write(cache, 'window.JobsGraph = ' + json, false);
  console.log('[Jobs] 官网依赖图谱' + (changed ? '已同步' : '一致') +
    '，本地清单 ' + data.specs.length + ' 份，锁定节点 ' + data.resolved.nodes.length + ' 个。');
}

// 安装前置校验失败时不调用。图谱异常告警，保持原有安装流程的退出状态。
export function syncAfterInstall() {
  try {
    sync(false);
  } catch (error) {
    console.warn('[Jobs] 依赖图谱未完成同步。' + error.message);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  try {
    const args = process.argv.slice(2);
    assert(args.length === 0 || (args.length === 1 && ['--check', '--postinstall'].includes(args[0])), '仅支持 --check 或 --postinstall');
    if (args[0] === '--postinstall') syncAfterInstall();
    else sync(args[0] === '--check');
  } catch (error) {
    console.error('[Jobs] 依赖图谱检查失败。' + error.message);
    process.exitCode = 1;
  }
}
