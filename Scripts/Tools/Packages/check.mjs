import assert from 'node:assert/strict';
import {
  cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync,
  rmSync, symlinkSync, writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const root = fileURLToPath(new URL('../../../', import.meta.url));
const read = file => readFileSync(file, 'utf8');
const json = file => JSON.parse(read(file));
const app = json(join(root, 'package.json'));
const locked = json(join(root, 'package-lock.json')).packages;
const locals = new Map();
const isLocal = name => name.startsWith('@jobs-rn/');
const requested = new Set(process.argv.slice(2));

for (const name of Object.keys(app.dependencies).filter(isLocal)) {
  const link = locked['node_modules/' + name];
  assert(link?.link && /^JobsByRNPackages\/JobsRN\w+$/.test(link.resolved), name + ' 缺少 workspace 锁');
  const folder = join(root, link.resolved);
  const pkg = json(join(folder, 'package.json'));
  assert(pkg.private && pkg.name === name && pkg.version === app.dependencies[name], name + ' 声明不一致');
  assert.equal(locked[''].dependencies[name], pkg.version, name + ' 宿主锁未同步');
  assert.equal(locked[link.resolved].name, name, name + ' 包名锁未同步');
  assert.equal(locked[link.resolved].version, pkg.version, name + ' 版本锁未同步');
  assert.equal(pkg.types, pkg.main, name + ' 类型与运行入口不一致');
  assert.deepEqual(locked[link.resolved].peerDependencies, pkg.peerDependencies, name + ' 依赖锁未同步');
  locals.set(name, { folder, pkg, peers: pkg.peerDependencies ?? {} });
}
assert(locals.size > 0, '未发现私有组件');
for (const name of requested) assert(locals.has(name), '未知组件 ' + name);

function inspectSources(folder, peers, files) {
  const used = new Set();
  const fromApp = folder === root;
  for (const file of files) {
    const source = ts.createSourceFile(file, read(file), ts.ScriptTarget.Latest);
    const label = relative(root, file);
    function inspect(node) {
      let spec;
      if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) spec = node.moduleSpecifier;
      if (ts.isCallExpression(node) && (node.expression.kind === ts.SyntaxKind.ImportKeyword
          || (ts.isIdentifier(node.expression) && node.expression.text === 'require'))) {
        spec = node.arguments[0];
        assert(spec && ts.isStringLiteralLike(spec), label + ' 资源需要静态路径');
      }
      if (spec && ts.isStringLiteralLike(spec)) {
        const path = spec.text;
        assert(!isAbsolute(path), label + ' 禁止绝对路径 ' + path);
        if (path.startsWith('.')) {
          const target = resolve(dirname(file), path);
          const within = relative(folder, target);
          assert(!within.startsWith('..' + sep) && within !== '..', label + ' 越界 ' + path);
          if (fromApp) assert(!within.startsWith('JobsByRNPackages' + sep), label + ' 请按包名导入');
          if (ts.isCallExpression(node) && node.expression.kind !== ts.SyntaxKind.ImportKeyword) {
            assert(existsSync(target), label + ' 缺少资源 ' + path);
            assert(realpathSync(target).startsWith(realpathSync(folder) + sep), label + ' 资源越界 ' + path);
          }
        } else {
          const name = path.split('/').slice(0, path.startsWith('@') ? 2 : 1).join('/');
          assert(Object.hasOwn(peers, name), label + ' 未声明 ' + name);
          if (isLocal(name)) assert.equal(path, name, label + ' 禁止访问其他包的内部文件');
          used.add(name);
        }
      }
      ts.forEachChild(node, inspect);
    }
    inspect(source);
  }
  return used;
}

function sources(dir) {
  return readdirSync(dir, { recursive: true })
    .filter(name => /\.tsx?$/.test(name)).map(name => join(dir, name));
}

const ordered = new Set();
function visit(name, parents) {
  assert(!parents.includes(name), '循环依赖 ' + [...parents, name].join(' → '));
  if (ordered.has(name)) return;
  const { folder, peers } = locals.get(name);
  const used = inspectSources(folder, peers, sources(join(folder, 'src')));
  for (const [peer, version] of Object.entries(peers)) {
    assert(used.has(peer), name + ' 冗余依赖 ' + peer);
    assert.equal(app.dependencies[peer], version, name + ' 未对齐宿主依赖 ' + peer);
    if (isLocal(peer)) visit(peer, [...parents, name]);
  }
  ordered.add(name);
}
inspectSources(root, app.dependencies, [join(root, app.main), ...sources(join(root, 'App'))]);
for (const name of locals.keys()) visit(name, []);

// 只从注册入口追踪已编译的 import、export 和 require，避免类型引用或未挂载页面造成误判。
const reached = new Set();
const visited = new Set();
function trace(file) {
  if (visited.has(file)) return;
  visited.add(file);
  const { outputText } = ts.transpileModule(read(file), {
    fileName: file,
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ESNext, jsx: ts.JsxEmit.ReactJSX },
  });
  for (const { fileName: spec } of ts.preProcessFile(outputText, true, true).importedFiles) {
    if (isLocal(spec)) {
      const { folder, pkg } = locals.get(spec);
      reached.add(spec);
      trace(join(folder, pkg.main));
    } else if (spec.startsWith('.')) {
      const path = resolve(dirname(file), spec);
      const next = [path, path + '.ts', path + '.tsx', join(path, 'index.ts'), join(path, 'index.tsx')]
        .find(candidate => /\.tsx?$/.test(candidate) && existsSync(candidate));
      if (next) trace(next);
    }
  }
}
trace(join(root, app.main));
for (const name of locals.keys()) assert(reached.has(name), name + ' 没有宿主调用路径');

// 每个示例单独编译。临时宿主只带该包的源码、资源、声明的依赖及编译环境。
function compile(name) {
  const temp = mkdtempSync(join(tmpdir(), 'jobs-rn-host-'));
  const installed = new Set();
  function install(dependency) {
    if (installed.has(dependency)) return;
    installed.add(dependency);
    const to = join(temp, 'node_modules', dependency);
    mkdirSync(dirname(to), { recursive: true });
    if (!isLocal(dependency)) {
      symlinkSync(join(root, 'node_modules', dependency), to, 'junction');
      return;
    }
    const { folder, peers } = locals.get(dependency);
    mkdirSync(to);
    for (const part of ['package.json', 'tsconfig.json', 'src', 'Resource']) {
      const from = join(folder, part);
      if (existsSync(from)) cpSync(from, join(to, part), { recursive: true });
    }
    for (const peer of Object.keys(peers)) install(peer);
  }

  try {
    for (const dep of [name, 'expo', '@types']) install(dep);
    const { folder } = locals.get(name);
    const example = /^\x60{3}tsx?\s*\r?\n([\s\S]+?)^\x60{3}/m.exec(read(join(folder, 'README.md')))?.[1];
    assert(example && example.includes(name), name + ' README 缺少可编译接入例');
    const client = join(temp, 'App.tsx');
    writeFileSync(client, example);
    const configFile = join(temp, 'node_modules', name, 'tsconfig.json');
    const config = ts.getParsedCommandLineOfConfigFile(configFile, {}, {
      ...ts.sys,
      onUnRecoverableConfigFileDiagnostic(error) { throw Error(String(error.messageText)); },
    });
    const program = ts.createProgram([...config.fileNames, client], {
      ...config.options, noEmit: false, rootDir: temp, outDir: join(temp, 'compiled'),
    });
    const errors = [...config.errors, ...ts.getPreEmitDiagnostics(program)];
    if (!errors.length) {
      const output = program.emit();
      errors.push(...output.diagnostics);
      assert(!output.emitSkipped, name + ' 未输出 JavaScript');
    }
    if (errors.length) throw Error(ts.formatDiagnostics(errors, {
      getCurrentDirectory: () => temp, getNewLine: () => '\n', getCanonicalFileName: file => file,
    }));
    assert(existsSync(join(temp, 'compiled', 'App.js')), name + ' 缺少接入示例编译结果');
    const jsEntry = locals.get(name).pkg.main.replace(/\.tsx?$/, '.js');
    assert(existsSync(join(temp, 'compiled', 'node_modules', name, jsEntry)), name + ' 缺少公开入口编译结果');
    console.log('✓', name, config.fileNames.length, '个源文件及独立接入示例');
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
}

for (const name of requested.size ? requested : ordered) compile(name);
