import {existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync} from 'node:fs';
import {join, relative} from 'node:path';
import {fileURLToPath} from 'node:url';
import {Script} from 'node:vm';
import {detail, directory, versionRange} from './layout.mjs';
import {readme} from './readme.mjs';
import {example} from './examples.mjs';

const root = fileURLToPath(new URL('../../../', import.meta.url));
const base = join(root, 'JobsByRNPackages');
const web = join(base, '.官网');
const read = path => readFileSync(path, 'utf8').replaceAll('\r\n', '\n');
const manifest = folder => JSON.parse(read(join(folder, 'package.json')));
const app = manifest(root);
const check = process.argv.includes('--check');
if (process.argv.slice(2).some(arg => arg !== '--check')) throw Error('仅支持 --check 或无参数生成。');

const upstream = {
  react: 'facebook/react',
  'react-native': 'facebook/react-native',
  'react-native-safe-area-context': 'AppAndFlow/react-native-safe-area-context',
  'react-native-webview': 'react-native-webview/react-native-webview',
  '@react-native-async-storage/async-storage': 'react-native-async-storage/async-storage',
  '@react-native-picker/picker': 'react-native-picker/picker',
  '@react-navigation/native': 'react-navigation/react-navigation',
  '@expo/vector-icons': 'expo/vector-icons',
  expo: 'expo/expo', pako: 'nodeca/pako', 'jpeg-js': 'jpeg-js/jpeg-js', xlsx: 'SheetJS/sheetjs',
};

const packages = new Map();
for (const folder of readdirSync(base, {withFileTypes: true})) {
  if (!folder.isDirectory() || folder.name === '.官网' || folder.name.startsWith('.')) continue;
  if (!/^JobsRN\w+$/.test(folder.name)) throw Error('未知组件目录 ' + folder.name);
  const pkg = manifest(join(base, folder.name));
  if (pkg.private !== true || packages.has(pkg.name) || app.dependencies[pkg.name] !== pkg.version)
    throw Error('请检查私有包声明及宿主版本 ' + folder.name);
  packages.set(pkg.name, {folder: folder.name, pkg});
}

function dependency([name, version]) {
  const local = packages.get(name);
  const project = name.startsWith('expo-') ? 'expo/expo' : upstream[name];
  if (!local && !project) throw Error('请补充依赖的 GitHub 来源 ' + name);
  const href = local ? '../../' + local.folder + '/.官网/index.html' : 'https://github.com/' + project;
  const label = version.startsWith('https://') ? version.split('/').at(-1) : version;
  return {kind: local ? 'owned' : 'external', href, name: name + ' ' + label, label: name + ' ' + versionRange(label)};
}

const names = Object.keys(app.dependencies).filter(k => k.startsWith('@jobs-rn/')).sort();
if (!names.length || names.length !== packages.size) throw Error('宿主与组件目录数量不符');
const rows = names.map(name => {
  const {folder, pkg} = packages.get(name);
  try {
    const contents = readme(read(join(base, folder, 'README.md')), pkg);
    const links = Object.entries({...pkg.dependencies, ...pkg.peerDependencies}).map(dependency);
    const search = [folder, ...links.map(item => item.name)].join(' ');
    return {name, folder, version: pkg.version, reactNative: app.dependencies['react-native'],
      href: '../' + folder + '/.官网/index.html', links, search, ...contents, ...example(name)};
  } catch (cause) {
    throw Error(name + ' ' + cause.message, {cause});
  }
});

for (const file of ['LanguageData.js','Language.js','SourceLinks.js','Directory.css','Detail.css','Directory.js','Three.js','AuthDoor.js','Scene.js','Reader.js']) {
  const source = read(join(web, file));
  if (!source.trim()) throw Error('共享资源为空 ' + file);
  if (file.endsWith('.js')) new Script(source, {filename: file});
}
const platformVersions = Object.entries(app.jobsRNPlatforms).map(([id, path]) => {
  const platform = manifest(join(root, path));
  return [id, platform.dependencies['react-native']];
});
const pages = new Map([[web, directory(rows, app.dependencies, platformVersions)]]);
for (const item of rows) pages.set(join(base, item.folder, '.官网'), detail(item));
let changed = 0;
for (const [folder, html] of pages) {
  const file = join(folder, 'index.html');
  if (existsSync(file) && read(file) === html) continue;
  changed++;
  if (check) console.error('请同步 ' + relative(root, file));
  else {
    mkdirSync(folder, {recursive: true});
    writeFileSync(file, html);
  }
}
if (check && changed) process.exitCode = 1;
console.log(`RN 组件官网 · 1 个目录，${rows.length} 个组件，${changed} 项${check ? '待同步' : '已同步'}。`);
