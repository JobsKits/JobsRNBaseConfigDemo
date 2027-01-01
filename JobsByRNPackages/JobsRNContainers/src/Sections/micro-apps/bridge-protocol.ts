// 只接收单个动作和可安全转换的数字请求号，计数由页面会话维护。
export function bridgeRequestId(data: unknown) {
  if (typeof data !== 'string' || data.length > 28) return;
  const match = /^jobs:([1-9]\d{0,8}):(?:unity|flutter|web):(?:click|reply)$/.exec(data);
  if (match) return Number(match[1]);
}
