// 只在本机转接巡检端口。Android Debug 仍从 Metro 读取真实应用资源。
const http = require('node:http');
const { WebSocketServer, Server } = require('ws');
const host = '127.0.0.1';
const peers = new Map();
const hub = new (WebSocketServer ?? Server)({ host, port: 8765, maxPayload: 1024 * 1024 });

hub.on('connection', (client, request) => {
  const id = request.url.slice(1);
  if (!['ios', 'android', 'inspect-ios', 'inspect-android'].includes(id) ||
      (request.headers.origin && request.headers.origin !== 'http://' + host + ':8765') || peers.has(id)) {
    client.close();
    return;
  }
  const driver = id.startsWith('inspect-');
  const recipient = driver ? id.slice(8) : 'inspect-' + id;
  peers.set(id, client);
  console.log('已连接', id);
  client.on('close', () => {
    peers.delete(id);
    console.log('已断开', id);
  });
  client.on('error', () => client.terminate());
  client.on('message', message => {
    const peer = peers.get(recipient);
    if (peer) peer.send(message.toString());
    else if (driver) client.send(JSON.stringify({ error: '模拟器尚未连接 ' + recipient }));
  });
});

http.createServer((request, response) => {
  const url = new URL(request.url, 'http://' + host);
  const bundle = url.pathname.endsWith('.bundle');
  if (request.method !== 'GET' || !(bundle || url.pathname === '/status' || url.pathname.startsWith('/assets/'))) {
    response.writeHead(404).end();
    return;
  }
  if (bundle) {
    url.pathname = '/build/native-audit/index.bundle';
    url.searchParams.set('dev', 'false');
    url.searchParams.set('lazy', 'false');
    url.searchParams.set('minify', 'true');
  }
  const upstream = http.get({ hostname: host, port: 8097, path: url.pathname + url.search }, reply => {
    response.writeHead(reply.statusCode, reply.headers);
    reply.pipe(response);
  });
  upstream.on('error', () => response.writeHead(502).end());
}).listen(8082, host);
