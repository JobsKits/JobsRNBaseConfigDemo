import { useEffect, useRef, useState } from 'react';
import { File, Paths } from 'expo-file-system';
import { Platform } from 'react-native';
import { Actions, Console, Field, Note, ServiceAction, ServiceScreen, errorText, type ServiceProps } from '../../ui';

const lanEndpoint = 'ws://192.168.1.15:8765';
type SocketState = '空闲' | '连接中…' | '已连接' | '断开中…' | '已断开' | '连接失败';

export function WebSocketDemo({ colors }: ServiceProps) {
  const reference = useRef<WebSocket | null>(null);
  const timeout = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [address, setAddress] = useState(lanEndpoint);
  const [draft, setDraft] = useState('Hello WebSocket');
  const [state, setState] = useState<SocketState>('空闲');
  const [lines, setLines] = useState<string[]>([]);
  const active = state === '连接中…' || state === '已连接';
  const busy = active || state === '断开中…';
  const message = draft.trim();

  function append(line: string) {
    const time = new Date().toLocaleTimeString();
    setLines(current => [...current.slice(-99), `[${time}] ${line}`]);
  }

  function change(stateValue: SocketState) {
    setState(stateValue);
    append(`状态：${stateValue}`);
  }

  function connect() {
    if (reference.current) return;
    const endpoint = address.trim();
    if (!/^wss?:\/\/[^/?#\s@]+(?:[/?][^#\s]*)?$/i.test(endpoint)) {
      change('连接失败');
      append('请输入有效的 ws:// 或 wss:// 地址。');
      return;
    }
    append(`开始连接：${endpoint}`);
    change('连接中…');

    try {
      const client = new WebSocket(endpoint);
      reference.current = client;
      timeout.current = setTimeout(() => {
        if (reference.current !== client) return;
        reference.current = null;
        client.close();
        change('连接失败');
        append('连接超时，请确认局域网服务已启动。');
      }, 10_000);
      client.onopen = () => {
        if (reference.current !== client) return;
        clearTimeout(timeout.current);
        change('已连接');
      };
      client.onmessage = event => {
        if (reference.current !== client) return;
        if (typeof event.data === 'string') {
          append(`← ${event.data}`);
        } else {
          const bytes = (event.data as { byteLength?: number; size?: number }).byteLength
            ?? (event.data as { size?: number }).size;
          append(bytes === undefined ? '← 二进制数据' : `← 二进制数据：${bytes} bytes`);
        }
      };
      client.onerror = () => {
        if (reference.current !== client) return;
        clearTimeout(timeout.current);
        reference.current = null;
        client.close();
        change('连接失败');
      };
      client.onclose = event => {
        if (reference.current !== client) return;
        clearTimeout(timeout.current);
        reference.current = null;
        change('已断开');
        if (event.code && event.code !== 1000) append(`断开代码：${event.code}`);
      };
    } catch (error) {
      reference.current = null;
      change('连接失败');
      append(errorText(error));
    }
  }

  function disconnect() {
    const client = reference.current;
    if (!client) return;
    append('主动断开连接');
    change('断开中…');
    clearTimeout(timeout.current);
    timeout.current = setTimeout(() => {
      if (reference.current !== client) return;
      reference.current = null;
      change('已断开');
    }, 2000);
    client.close();
  }

  function send() {
    const client = reference.current;
    if (client?.readyState !== WebSocket.OPEN || !message) return;
    try {
      client.send(message);
      append(`→ ${message}`);
    } catch (error) {
      append(`发送失败：${errorText(error)}`);
    }
  }

  useEffect(() => () => {
    clearTimeout(timeout.current);
    const client = reference.current;
    reference.current = null;
    client?.close();
  }, []);

  return (
    <ServiceScreen colors={colors}>
      <Field colors={colors} label="WebSocket 地址" value={address} editable={!busy}
        testID="websocket-address" onChangeText={setAddress} autoCapitalize="none" autoCorrect={false} keyboardType="url" />
      <Field
        colors={colors}
        label="发送内容"
        placeholder="输入要发送的消息"
        value={draft}
        testID="websocket-message"
        onChangeText={setDraft}
        returnKeyType="send"
        onSubmitEditing={send}
      />
      <Actions>
        <ServiceAction colors={colors} title="连接" testID="websocket-connect" onPress={connect} disabled={busy} />
        <ServiceAction colors={colors} title="断开" testID="websocket-disconnect" onPress={disconnect} disabled={!active} variant="danger" />
        <ServiceAction colors={colors} title="发送" testID="websocket-send" onPress={send} disabled={state !== '已连接' || !message} variant="success" />
      </Actions>
      <Note colors={colors}>状态：{state}</Note>
      <Console colors={colors} value={lines.join('\n')} />
    </ServiceScreen>
  );
}

type NetworkAction = {
  title: string;
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' | 'HEAD' | 'OPTIONS' | 'TRACE' | 'CONNECT' | 'UPLOAD' | 'DOWNLOAD';
  path: string;
  fixture?: boolean;
  parallel?: boolean;
  before?: string;
  baseURL?: string;
};

const echo = 'https://httpbin.org';
const localActions: [NetworkAction, ...NetworkAction[]] = [
  { title: 'GET', method: 'GET', path: '/api/get/dashboard?tab=overview&client=rn-demo', fixture: true },
  { title: 'POST', method: 'POST', path: '/api/post/orders', fixture: true },
  { title: 'PUT', method: 'PUT', path: '/api/put/profile', fixture: true },
  { title: 'PATCH', method: 'PATCH', path: '/api/patch/settings', fixture: true },
  { title: 'DELETE', method: 'DELETE', path: '/api/delete/order/ORD-20260324-0001', fixture: true },
  { title: 'UPLOAD', method: 'UPLOAD', path: '/api/upload/file', fixture: true },
  { title: 'DOWNLOAD', method: 'DOWNLOAD', path: '/api/download/file?fileName=download-demo.txt', fixture: true },
];

const publicActions: [NetworkAction, ...NetworkAction[]] = [
  { title: '请求接口', method: 'GET', path: '/get', before: '/uuid' },
  { title: '上传文件', method: 'UPLOAD', path: '/post' },
  { title: '同步并发请求', method: 'GET', path: '/uuid', parallel: true },
  { title: '下载文件到本地', method: 'DOWNLOAD', path: '/bytes/1048576' },
  { title: '一般数据请求', method: 'GET', path: '/delay/3' },
];

const ytkActions = [
  'GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'HEAD', 'OPTIONS', 'CONNECT', 'TRACE',
].map(method => ({
  title: method, method: method as NetworkAction['method'], path: `/anything/jobs-ytk-demo/${method.toLowerCase()}`,
})) as [NetworkAction, ...NetworkAction[]];

const thirdPartyActions: [NetworkAction, ...NetworkAction[]] = [
  { title: 'GET /zen', method: 'GET', path: '/zen', baseURL: 'https://api.github.com' },
  { title: 'GET /users/apple', method: 'GET', path: '/users/apple', baseURL: 'https://api.github.com' },
  { title: 'POST /login (ReqRes)', method: 'POST', path: '/login', baseURL: 'https://reqres.in/api' },
  { title: 'UPLOAD /post', method: 'UPLOAD', path: '/post' },
  { title: 'DOWNLOAD /image/png', method: 'DOWNLOAD', path: '/image/png' },
  { title: 'DOWNLOAD /bytes/524288', method: 'DOWNLOAD', path: '/bytes/524288' },
  { title: '异步 /search/users', method: 'GET', path: '/search/users?q=apple', baseURL: 'https://api.github.com' },
  { title: 'Stub: sampleData', method: 'GET', path: '/users/apple', fixture: true },
];

function chooseActions(title: string, id: string, source: unknown): [NetworkAction, ...NetworkAction[]] {
  const key = `${id} ${title} ${String(source ?? '')}`;
  if (/Moya|Alamofire|AFDemoVC/i.test(key)) return thirdPartyActions;
  if (/猿题库|YTKNetwork/i.test(key)) {
    const action = ytkActions.find(item => id.endsWith(`.${item.method}`) || title === item.method);
    return action ? [action] : ytkActions;
  }

  const method = /\b(GET|POST|PUT|PATCH|DELETE|UPLOAD|DOWNLOAD)\b/i.exec(title)?.[1]?.toUpperCase();
  if (method) {
    const action = localActions.find(item => item.method === method);
    if (action) return [action];
  }
  if (id === 'JobsNetworkingDemoVC' || title.includes('本地模拟')) return localActions;
  const individualAction = publicActions.find(action => title.includes(action.title));
  return individualAction ? [individualAction] : publicActions;
}

async function saveDownload(bytes: Uint8Array, path: string) {
  const name = path.includes('/image/png') ? 'demo-image.png' : 'demo-download.bin';
  const destination = new File(Paths.cache, name);
  await destination.write(bytes);
  return `${destination.uri}\n${bytes.byteLength} bytes`;
}

async function runFixture(action: NetworkAction, input: string, simulateError: boolean): Promise<string> {
  if (simulateError) throw new Error('本地模拟返回 400 · 请求参数不完整');
  if (action.method === 'DOWNLOAD') {
    const file = new File(Paths.cache, 'download-demo.txt');
    await file.write('这是 Jobs RN 本地文件下载 Demo。');
    return `本地模拟 · 已保存\n${file.uri}\n${await file.text()}`;
  }
  if (action.title === 'Stub: sampleData') {
    return '本地模拟 · HTTP 200\n' + JSON.stringify({ login: 'apple', id: 1 }, null, 2);
  }

  let data: unknown;
  switch (action.method) {
    case 'GET':
      data = { tab: 'overview', client: 'rn-demo', totalOrders: 18, fulfilledOrders: 16 };
      break;
    case 'POST':
      data = { orderID: 'ORD-20260324-0001', status: 'created', detail: JSON.parse(input) };
      break;
    case 'PUT':
      data = { profile: JSON.parse(input), replaced: true };
      break;
    case 'PATCH':
      data = { settings: JSON.parse(input), updated: true };
      break;
    case 'DELETE':
      data = { orderID: 'ORD-20260324-0001', deleted: true };
      break;
    case 'UPLOAD': {
      const file = new File(Paths.cache, 'rn-upload-demo.txt');
      await file.write(input);
      data = { file: file.name, size: file.size, category: 'demo' };
      break;
    }
  }
  const reply = { code: 0, message: 'ok', source: 'local', method: action.method, path: action.path, data };
  return `本地模拟 · HTTP ${action.method === 'POST' ? '201' : '200'}\n${JSON.stringify(reply, null, 2)}`;
}

async function runNetwork(action: NetworkAction, input: string, signal: AbortSignal): Promise<string> {
  if (action.method === 'CONNECT' || action.method === 'TRACE') {
    throw new Error(`${action.method} 超出本页 Fetch 传输能力。`);
  }

  const path = `${action.baseURL ?? echo}${action.path}`;
  if (action.parallel) {
    const responses = await Promise.all(
      [1, 2, 3].map(index => fetch(`${path}?index=${index}`, { signal })),
    );
    return (await Promise.all(responses.map(async (response, index) =>
      `请求 ${index + 1} · HTTP ${response.status}\n${await response.text()}`,
    ))).join('\n\n');
  }

  const method = action.method === 'UPLOAD' ? 'POST' : action.method === 'DOWNLOAD' ? 'GET' : action.method;
  const headers: Record<string, string> = { Accept: 'application/json', 'X-Jobs-Demo': 'React-Native' };
  let body: string | FormData | undefined;
  if (action.method === 'UPLOAD') {
    const file = new File(Paths.cache, 'rn-upload-demo.txt');
    await file.write(input);
    body = new FormData();
    // React Native FormData resolves the URI through its native networking layer.
    body.append('file', { uri: file.uri, name: file.name, type: 'text/plain' } as unknown as Blob);
    body.append('category', 'demo');
  } else if (method === 'PUT' || method === 'POST' || method === 'PATCH') {
    JSON.parse(input);
    headers['Content-Type'] = 'application/json';
    body = input;
  }

  let prior = '';
  if (action.before) {
    const first = await fetch(`${action.baseURL ?? echo}${action.before}`, { headers, signal });
    prior = `GET ${action.before} · HTTP ${first.status}\n${await first.text()}\n\n`;
  }
  const response = await fetch(path, { method, headers, body, signal });
  const responseTitle = `${prior}${method} ${path}\nHTTP ${response.status} ${response.statusText}`;
  if (response.ok && action.method === 'DOWNLOAD' && Platform.OS !== 'web') {
    const file = await saveDownload(new Uint8Array(await response.arrayBuffer()), action.path);
    return `${responseTitle}\n已保存\n${file}`;
  }
  if (method === 'HEAD') {
    const received: Record<string, string> = {};
    response.headers.forEach((value, key) => { received[key] = value; });
    return `${responseTitle}\n${JSON.stringify(received, null, 2)}`;
  }
  return `${responseTitle}\n${(await response.text()).slice(0, 8000)}`;
}

export function HTTPDemo({ colors, title, id, source }: ServiceProps) {
  const actions = chooseActions(title, id, source);
  const [activeTitle, setActiveTitle] = useState(actions[0].title);
  const [input, setInput] = useState('{"name":"Jobs","client":"React Native"}');
  const [result, setResult] = useState('');
  const [busy, setBusy] = useState(false);
  const connection = useRef<AbortController | null>(null);
  const current = actions.find(action => action.title === activeTitle) ?? actions[0];

  useEffect(() => () => {
    const active = connection.current;
    connection.current = null;
    active?.abort();
  }, []);

  async function execute(triggerError = false) {
    if (connection.current) return;
    const controller = new AbortController();
    connection.current = controller;
    setBusy(true);
    const timeout = setTimeout(() => controller.abort(), 12_000);
    try {
      const output = current.fixture
        ? await runFixture(current, input, triggerError)
        : await runNetwork(current, input, controller.signal);
      if (connection.current === controller) setResult(output);
    } catch (error) {
      if (connection.current === controller) {
        setResult(controller.signal.aborted ? '请求已取消或超时。' : `请求失败：${errorText(error)}`);
      }
    } finally {
      clearTimeout(timeout);
      if (connection.current === controller) {
        connection.current = null;
        setBusy(false);
      }
    }
  }

  return (
    <ServiceScreen colors={colors}>
      {actions.length > 1 && (
        <Actions>
          {actions.map(action => (
            <ServiceAction
              colors={colors}
              key={action.title}
              title={action.title}
              selected={action.title === current.title}
              variant={action.title === current.title ? 'primary' : 'secondary'}
              onPress={() => {
                setActiveTitle(action.title);
                setResult('');
              }}
              disabled={busy}
            />
          ))}
        </Actions>
      )}
      <Note colors={colors}>{current.method} {current.fixture ? '本地数据适配器' : current.baseURL ?? echo}{current.path}</Note>
      {['POST', 'PUT', 'PATCH', 'UPLOAD'].includes(current.method) && (
        <Field colors={colors} label="请求参数" value={input} onChangeText={setInput} multiline autoCapitalize="none" />
      )}
      <Actions>
        <ServiceAction colors={colors} title={busy ? '执行中…' : '发送请求'} onPress={() => void execute()} disabled={busy} />
        {current.fixture ? (
          <ServiceAction colors={colors} title="触发错误" variant="secondary" onPress={() => void execute(true)} disabled={busy} />
        ) : (
          <ServiceAction
            colors={colors}
            title={busy ? '取消请求' : '清空日志'}
            variant="secondary"
            onPress={() => {
              if (busy) connection.current?.abort();
              else setResult('');
            }}
          />
        )}
      </Actions>
      <Console colors={colors} value={result} label="响应结果" />
    </ServiceScreen>
  );
}
