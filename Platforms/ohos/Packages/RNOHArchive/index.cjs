// RNOH CLI 0.86.1 以默认导入获取写入流，tar 8 改用异步输入并返回 Promise。
const { Duplex } = require('node:stream');
const tar = require('tar8');

exports.extract = ({ cwd }) => Duplex.from(async source => {
  // tar 读到归档尾就会结束。继续接收 gzip 尾部，确保 CLI 收到 finish。
  const input = { [Symbol.asyncIterator]: () => ({ next: () => source.next() }) };
  await tar.extract({ cwd, input });
  for await (const _ of source) {}
});
