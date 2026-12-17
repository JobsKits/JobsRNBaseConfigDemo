// Jobs · 只在本项目内准备 Hvigor 插件，不修改 CLI 包和全局缓存配置。
import { existsSync, lstatSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../', import.meta.url));
const cli = join(root, 'node_modules', '@react-native-oh', 'react-native-harmony-cli');
const { version } = JSON.parse(readFileSync(join(cli, 'package.json'), 'utf8'));
if (!/^\d+\.\d+\.\d+$/.test(version)) {
  throw new Error('请使用已锁定的 RNOH CLI 稳定版。');
}

const plugin = readFileSync(join(cli, 'harmony', `rnoh-hvigor-plugin-${version}.tgz`));
// pnpm 会把本地归档路径编码为缓存文件名。缩短路径，避免深目录触发 ENAMETOOLONG。
const folder = join(root, '.rnoh');
mkdirSync(folder, { recursive: true });
if (!lstatSync(folder).isDirectory()) {
  throw new Error('.rnoh 必须是当前工程的真实目录。');
}

const target = join(folder, 'hvigor.tgz');
if (!existsSync(target) || !lstatSync(target).isFile() || !readFileSync(target).equals(plugin)) {
  const temporary = join(folder, `${randomUUID()}.tgz`);
  writeFileSync(temporary, plugin, { flag: 'wx' });
  try {
    renameSync(temporary, target);
  } finally {
    rmSync(temporary, { force: true });
  }
}
console.log(`[Jobs RNOH] Hvigor 插件 ${version} 已就绪。`);
