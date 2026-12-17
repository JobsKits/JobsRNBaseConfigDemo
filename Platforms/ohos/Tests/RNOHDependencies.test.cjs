const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { Readable } = require('node:stream');
const { pipeline } = require('node:stream/promises');
const { test } = require('node:test');
const { unpackTarGz } = require('@react-native-oh/react-native-harmony-cli/dist/io/TarGz');

const root = path.resolve(__dirname, '..');
const location = value => ({ getValue: () => value });

test('RNOH CLI 解压插件后再通知完成', { timeout: 10000 }, async t => {
  const folder = fs.mkdtempSync(path.join(root, '.rnoh', 'test-'));
  t.after(() => fs.rmSync(folder, { recursive: true, force: true }));

  await unpackTarGz(location(path.join(root, '.rnoh/hvigor.tgz')), location(folder));
  const manifest = JSON.parse(fs.readFileSync(path.join(folder, 'package/package.json'), 'utf8'));
  assert.equal(manifest.name, '@rnoh/hvigor-plugin');
  assert.equal(manifest.version, require('../package.json').devDependencies['@react-native-oh/react-native-harmony-cli']);
});

test('无法解析的归档返回错误', async () => {
  const source = Readable.from([Buffer.from('invalid')]);
  await assert.rejects(pipeline(source, require('tar').extract({ cwd: root })));
});

test('更新鸿蒙依赖版本时保留 JSON5 注释', () => {
  const writer = require('json5-writer').load('{/* RNOH */dependencies:{"@rnoh/react-native-openharmony":"0.86.0"}}');
  const data = { dependencies: { '@rnoh/react-native-openharmony': '0.86.1' } };
  writer.write(data);
  const source = writer.toSource();
  assert.match(source, /\/\* RNOH \*\//);
  assert.deepEqual(require('json5').parse(source), data);
});
