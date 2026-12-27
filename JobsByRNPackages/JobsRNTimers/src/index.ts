export type Clock = {
  accumulated: number;
  anchor: number | null;
};

export function elapsedMilliseconds(clock: Clock, now = Date.now()) {
  return clock.accumulated + (clock.anchor === null ? 0 : Math.max(0, now - clock.anchor));
}

export type CountdownOptions = {
  from: number;
  to?: number;
  onTick: (remaining: number) => void;
  onFinish: () => void;
};

// 以实际经过的时间计算剩余秒数。恢复前台时跳过错过的刻度。
export function startCountdown({ from, to = 0, onTick, onFinish }: CountdownOptions): () => void {
  if (!Number.isSafeInteger(from) || !Number.isSafeInteger(to) || from <= to || to < 0) {
    throw new RangeError('起始秒数必须大于结束秒数，且均为非负整数');
  }
  const clock = { accumulated: 0, anchor: Date.now() };
  let previous = from;
  let active = true;
  onTick(from);
  const task = setInterval(() => {
    if (!active) return;
    const next = from - Math.floor(elapsedMilliseconds(clock) / 1000);
    if (next <= to) {
      cancel();
      onFinish();
    } else if (next < previous) {
      previous = next;
      onTick(next);
    }
  }, 100);

  function cancel() {
    active = false;
    clearInterval(task);
  }
  return cancel;
}
