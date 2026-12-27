export function isWebSocketURL(url: string): boolean {
  if (!/^wss?:\/\/[^/?#\s@]+(?:[/?][^#\s]*)?$/i.test(url)) return false;
  try {
    return Boolean(new URL(url).hostname);
  } catch {
    return false;
  }
}

export type RequestDeadline = {
  signal?: AbortSignal | null;
  timeoutMs?: number;
};

function cancellation(name: 'TimeoutError' | 'AbortError') {
  const error = new Error(name === 'TimeoutError' ? '请求超时' : '请求已取消');
  error.name = name;
  return error;
}

// 一个截止时间覆盖前置请求、并发请求和响应体读取。调用方仍拥有自己的控制器。
export async function withRequestTimeout<T>(
  run: (signal: AbortSignal) => Promise<T>,
  { signal, timeoutMs = 12_000 }: RequestDeadline = {},
): Promise<T> {
  if (!Number.isInteger(timeoutMs) || timeoutMs < 1 || timeoutMs > 2_147_483_647) {
    throw new RangeError('超时毫秒数必须在 1 至 2147483647 之间');
  }
  if (signal?.aborted) throw cancellation('AbortError');
  const controller = new AbortController();
  let rejectCancellation: (error: Error) => void;
  const cancelled = new Promise<never>((_, reject) => { rejectCancellation = reject; });
  const abort = (name: 'TimeoutError' | 'AbortError') => {
    rejectCancellation(cancellation(name));
    controller.abort();
  };
  const onAbort = () => abort('AbortError');
  const timer = setTimeout(() => abort('TimeoutError'), timeoutMs);
  signal?.addEventListener('abort', onAbort);
  try {
    // 先把同步异常转换为拒绝，避免调用方同步取消并抛错时遗漏取消结果。
    const work = new Promise<T>(resolve => resolve(run(controller.signal)));
    return await Promise.race([cancelled, work]);
  } catch (error) {
    // 并行分支之一失败时，其他尚未结束的请求共用该取消信号。
    controller.abort();
    throw error;
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', onAbort);
  }
}

export function requestWithTimeout(url: string, options: RequestInit = {}, timeoutMs = 12_000) {
  return withRequestTimeout(
    signal => fetch(url, { ...options, signal }),
    { signal: options.signal, timeoutMs },
  );
}
