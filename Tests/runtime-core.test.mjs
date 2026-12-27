import assert from 'node:assert/strict';
import test from 'node:test';
import { inflateSync } from 'node:zlib';
import { loadModule } from './runtime-module.mjs';

const codecs = loadModule('JobsByRNPackages/JobsRNCodecs/src/index.ts');
const { startCountdown, elapsedMilliseconds } = loadModule('JobsByRNPackages/JobsRNTimers/src/index.ts');
const { isWebSocketURL, withRequestTimeout, requestWithTimeout } = loadModule('JobsByRNPackages/JobsRNNetworking/src/index.ts');

test('字符串归档兼容多字节、空串与换行，拒绝截断及超限输入', () => {
  for (const text of ['', '早上好 👋\nབོད་ཡིག', 'a'.repeat(80_000)]) {
    const archive = codecs.compressString(text);
    assert.equal(codecs.decompressString(' \n' + archive), text);
    assert.throws(() => codecs.decompressString(archive.slice(0, -5)));
  }
  assert.throws(() => codecs.decompressString('A'.repeat(2_000_001)), /上限/);
});

test('6 种图像编码处理不同块长，拒绝标记损坏与非法字符', () => {
  assert.equal(codecs.imageCodecs.length, 6);
  for (const codec of codecs.imageCodecs) {
    for (const length of [1, 2, 3, 4, 5, 7, 16, 257]) {
      const bytes = Uint8Array.from({ length }, (_, i) => 255 - i);
      const archive = codecs.encodeImage(bytes, codec);
      assert.deepEqual(codecs.decodeImage(archive, codec), bytes);
      assert.throws(() => codecs.decodeImage(archive.slice(1), codec));
    }
  }
  const invalid = codecs.encodeImage(Uint8Array.of(1), 'Base64').replace('AQ==', 'A?==');
  assert.throws(() => codecs.decodeImage(invalid, 'Base64'));
});

test('PNG 可由标准 zlib 解压得到原始扫描行', () => {
  const bytes = codecs.encodePNG(1, 1, Uint8Array.of(255, 0, 0, 128));
  assert.deepEqual([...bytes.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10]);
  const length = new DataView(bytes.buffer).getUint32(33);
  assert.deepEqual([...inflateSync(bytes.subarray(41, 41 + length))], [0, 255, 0, 0, 128]);
  assert.throws(() => codecs.encodePNG(2, 1, Uint8Array.of(1)));
});

test('六种图像编码均支持空字节往返', () => {
  const empty = new Uint8Array();
  for (const codec of codecs.imageCodecs) {
    assert.deepEqual(codecs.decodeImage(codecs.encodeImage(empty, codec), codec), empty, codec);
  }
});

test('Base32、Base64 与 MIME 支持省略填充，拒绝缺损或多余填充', () => {
  for (const codec of ['Base32', 'Base64', 'MIME']) {
    const bytes = Uint8Array.of(1);
    const encoded = codecs.encodeImage(bytes, codec);
    assert.deepEqual(codecs.decodeImage(encoded.replace(/=+/, ''), codec), bytes);
    assert.throws(() => codecs.decodeImage(encoded.replace('=', ''), codec));
    assert.throws(() => codecs.decodeImage(encoded.replace('=', '====='), codec));
  }
});

test('PNG 拒绝小数尺寸，即使像素总数与 RGBA 长度吻合', () => {
  for (const [width, height] of [[1.5, 2], [2, 1.5]]) {
    assert.throws(() => codecs.encodePNG(width, height, new Uint8Array(12)), /RGBA/);
  }
});

test('倒计时不重复发刻度，跳过后台时间，结束一次后释放', t => {
  t.mock.timers.enable({ apis: ['Date', 'setInterval'], now: 1000 });
  const log = [];
  const stop = startCountdown({ from: 7, to: 1, onTick: n => log.push(n), onFinish: () => log.push('done') });
  t.mock.timers.tick(1050);
  assert.deepEqual(log, [7, 6]);
  t.mock.timers.setTime(7800);
  t.mock.timers.tick(500);
  t.mock.timers.tick(1000);
  stop();
  assert.deepEqual(log, [7, 6, 'done']);
});

test('计时器取消幂等，暂停不累加时间，非法区间不调度', t => {
  t.mock.timers.enable({ apis: ['Date', 'setInterval'] });
  const log = [];
  const opts = { from: 2, onTick: n => log.push(n), onFinish: assert.fail };
  const stop = startCountdown(opts);
  stop();
  stop();
  t.mock.timers.tick(10_000);
  assert.deepEqual(log, [2]);
  for (const to of [-1, 1.5, 2, Infinity]) assert.throws(() => startCountdown({ ...opts, to }), RangeError);
  assert.equal(elapsedMilliseconds({ accumulated: 800, anchor: null }, 5000), 800);
  assert.equal(elapsedMilliseconds({ accumulated: 800, anchor: 3000 }, 5000), 2800);
});

test('WebSocket 地址接受局域网和 IPv6，拒绝凭据、片段和非法端口', () => {
  for (const s of ['ws://192.168.1.15:8765', 'wss://[::1]:9090/echo?q=1']) assert(isWebSocketURL(s));
  for (const s of ['http://example.org', 'ws://', 'ws://x:99999', 'ws://a@b', 'ws://x/y#z']) assert(!isWebSocketURL(s));
});

test('读取完成及网络异常均会释放取消监听，保留原始错误', async () => {
  const controller = new AbortController();
  let inner;
  const value = await withRequestTimeout(async signal => {
    inner = signal;
    return 42;
  }, { signal: controller.signal });
  controller.abort();
  assert.equal(value, 42);
  assert(!inner.aborted);
  const failure = new Error('模拟网络不可用');
  let sibling;
  await assert.rejects(withRequestTimeout(signal => {
    sibling = signal;
    return Promise.all([Promise.reject(failure), new Promise(() => {})]);
  }), e => e === failure);
  assert(sibling.aborted);
  const external = new AbortController();
  await assert.rejects(withRequestTimeout(() => {
    external.abort();
    throw failure;
  }, { signal: external.signal }), { name: 'AbortError' });
  await assert.rejects(withRequestTimeout(assert.fail, { timeoutMs: 0 }), RangeError);
});

test('主动取消、已取消和超时互相独立，不向外发送请求', async () => {
  const controller = new AbortController();
  let during;
  const pending = withRequestTimeout(signal => {
    during = signal;
    return new Promise(() => {});
  }, { signal: controller.signal });
  controller.abort();
  await assert.rejects(pending, { name: 'AbortError' });
  assert(during.aborted);
  await assert.rejects(withRequestTimeout(assert.fail, { signal: controller.signal }), { name: 'AbortError' });
  await assert.rejects(withRequestTimeout(() => new Promise(() => {}), { timeoutMs: 5 }), { name: 'TimeoutError' });
  const response = await requestWithTimeout('data:text/plain,offline');
  assert.equal(await response.text(), 'offline');
});
