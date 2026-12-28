import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../../', import.meta.url));
if (!process.argv[2]) throw Error('请传入尚不存在的导出目录。');
const output = resolve(process.argv[2]);
const lock = JSON.parse(readFileSync(join(root, 'package-lock.json'), 'utf8'));
const assets = ['Directory.css', 'Directory.js', 'Detail.css', 'Three.js', 'Scene.js',
  'AuthDoor.js', 'Reader.js', 'SourceLinks.js', 'LanguageData.js', 'Language.js', 'index.html'];
const folder = 'JobsByRNPackages/.官网';
const files = assets.map(file => folder + '/' + file);
for (const name of Object.keys(lock.packages[''].dependencies).filter(name => name.startsWith('@jobs-rn/'))) {
  const source = lock.packages['node_modules/' + name];
  if (!source?.link || !/^JobsByRNPackages\/JobsRN\w+$/.test(source.resolved)) throw Error(name);
  files.push(source.resolved + '/.官网/index.html');
}

// 隐藏目录仅供本地使用，公开链接保持原有路径。
const published = path => path.replaceAll('/.官网/', '/官网/');
mkdirSync(output);
for (const file of files) {
  const source = join(root, file);
  const destination = join(output, published(file));
  mkdirSync(dirname(destination), {recursive: true});
  if (file.endsWith('.html')) {
    writeFileSync(destination, published(readFileSync(source, 'utf8')));
  } else {
    copyFileSync(source, destination);
  }
}
writeFileSync(join(output, 'index.html'), `<!doctype html><html lang="zh-CN"><meta charset="utf-8">
<title>RN/JobsByRNPackages</title><meta http-equiv="refresh" content="0;url=./${published(folder + "/index.html")}">
<a href="./${published(folder + "/index.html")}">RN 组件目录</a></html>\n`);
console.log('已导出', files.length - assets.length, '个组件及汇总页。');
