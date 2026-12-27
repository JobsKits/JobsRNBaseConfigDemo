import assert from 'node:assert/strict';
import test from 'node:test';
import { loadModule } from './runtime-module.mjs';

const {
  collectionSite, InvalidResponse, RateLimited, requestCollection, validUDID,
} = loadModule('JobsByRNPackages/JobsRNDeviceCollection/src/protocol.ts');
const cookie = 'jobs_device_session=' + 'x'.repeat(43);
const pairToken = 'a'.repeat(64);
const session = { state: 'waiting', expiresAt: '2026-07-15T12:00:00Z' };
const signal = new AbortController().signal;

test('UDID accepts supported formats and rejects missing or malformed values', () => {
  assert.equal(validUDID('F'.repeat(40)), true);
  assert.equal(validUDID('01234567-89abcdef01234567'), true);
  for (const value of [undefined, '', 'z'.repeat(40), '0'.repeat(39), '01234567-89abcdef01234567!']) {
    assert.equal(validUDID(value), false);
  }
});

test('pairing keeps the cookie in memory, sends no ambient credentials, and opens only the fixed site', async () => {
  const pair = await requestCollection(async (url, init) => {
    assert.equal(url, collectionSite + '/api/pair');
    assert.equal(init.method, 'POST');
    assert.equal(init.headers.Cookie, undefined);
    assert.equal(init.headers.Origin, collectionSite);
    assert.equal(init.body, '{}');
    assert.equal(init.credentials, 'omit');
    assert.equal(init.redirect, 'error');
    assert.equal(init.signal, signal);
    return Response.json({ ok: true, session, pairToken }, { headers: { 'Set-Cookie': cookie + '; Secure; HttpOnly' } });
  }, 'POST', undefined, signal);
  assert.equal(pair.cookie, cookie);
  assert.equal(pair.pairingURL, collectionSite + '/#pair=' + pairToken);
  for (const method of ['GET', 'DELETE']) {
    const result = await requestCollection(async (url, init) => {
      assert.equal(url, collectionSite + '/api/session');
      assert.equal(init.method, method);
      assert.equal(init.headers.Cookie, cookie);
      assert.equal(init.headers['Cache-Control'], 'no-store');
      assert.equal(init.credentials, 'omit');
      assert.equal(init.body, undefined);
      return Response.json({ ok: true, session: null });
    }, method, pair.cookie, signal);
    assert.equal(result.session, undefined);
  }
});

test('device fields are allow-listed, validated and trimmed', async () => {
  const device = {
    product: ' Example ', udid: 'invalid', password: 'not-a-device-field', modelName: 'A\nB',
    serial: 'a'.repeat(321), imei: 42, fieldSources: { product: 'manual' },
  };
  const response = await requestCollection(async () => Response.json({
    ok: true, session: { ...session, state: 'received', callbackError: {}, device },
  }), 'GET', cookie, signal);
  assert.deepEqual(response.session.device, { sources: { product: 'manual' }, product: 'Example' });
  assert.equal(response.session.rejected, true);
  assert.equal(response.session.expiration, Date.parse(session.expiresAt));
});

test('malformed pairing, invalid expiration, bad JSON and rate limits remain distinguishable', async () => {
  const headers = { 'Set-Cookie': cookie };
  const badResponses = [
    Response.json({ ok: true, session, pairToken }),
    Response.json({ ok: true, session, pairToken: 'https://example.invalid' }, { headers }),
    Response.json({ ok: true, session: { ...session, expiresAt: 'invalid' }, pairToken }, { headers }),
    Response.json({ ok: true, session: { ...session, state: 'unsupported' }, pairToken }, { headers }),
    new Response('invalid JSON'),
  ];
  for (const response of badResponses) {
    await assert.rejects(requestCollection(async () => response, 'POST', undefined, signal), InvalidResponse);
  }
  await assert.rejects(requestCollection(async () => new Response('', { status: 429 }), 'GET', cookie, signal), RateLimited);
});

// 只模拟一次挂载及清理。保留确认框持有的回调，所有请求和浏览器操作均由替身接收。
function mountCollection(focused) {
  const cleanups = [];
  const calls = [];
  const effect = setup => {
    const cleanup = setup();
    if (cleanup) cleanups.push(cleanup);
  };
  const state = { currentState: 'active', addEventListener: () => ({ remove() {} }) };
  const { useDeviceCollection } = loadModule('JobsByRNPackages/JobsRNDeviceCollection/src/useDeviceCollection.ts', {
    react: {
      useCallback: callback => callback,
      useEffect: effect,
      useLayoutEffect: effect,
      useRef: current => ({ current }),
      useState: value => [value, () => {}],
    },
    './protocol': loadModule('JobsByRNPackages/JobsRNDeviceCollection/src/protocol.ts'),
    'expo/fetch': { fetch: async (_, init) => {
      calls.push(init.method);
      const active = { ...session, expiresAt: new Date(Date.now() + 60_000).toISOString() };
      return Response.json({ ok: true, session: active, pairToken }, { headers: { 'Set-Cookie': cookie } });
    } },
    'react-native': { AppState: state, Linking: { openURL: async () => calls.push('open') } },
  });
  const api = useDeviceCollection(focused);
  return { api, calls, state, unmount: () => cleanups.forEach(cleanup => cleanup()) };
}

test('确认框在页面卸载后返回，不再发送请求或启动浏览器', async () => {
  const { api, calls, unmount } = mountCollection(true);
  unmount();
  await api.start();
  assert.deepEqual(calls, []);
});

test('失焦和进入后台时拒绝新操作，前台确认仍可创建会话', async () => {
  const hidden = mountCollection(false);
  await hidden.api.start();
  assert.deepEqual(hidden.calls, []);
  hidden.unmount();

  const { api, calls, state, unmount } = mountCollection(true);
  state.currentState = 'background';
  await api.start();
  assert.deepEqual(calls, []);
  state.currentState = 'active';
  await api.start();
  assert.deepEqual(calls, ['POST', 'open']);
  unmount();
});

test('已有配对会话在卸载后不能通过旧操作重新打开、刷新或删除', async () => {
  const { api, calls, unmount } = mountCollection(true);
  await api.start();
  unmount();
  api.open();
  await api.refresh();
  await api.clear();
  assert.deepEqual(calls, ['POST', 'open']);
});
