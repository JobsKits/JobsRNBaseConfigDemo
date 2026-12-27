const clockHoldMs = 450;
const clockDragDistance = 8;

export type ClockPress = { x: number; y: number; start: number; dragging: boolean };
type ClockEvent = { pageX: number; pageY: number; timestamp: number };

export function clockGesture(press: ClockPress, event: ClockEvent) {
  const dx = event.pageX - press.x;
  const dy = event.pageY - press.y;
  const held = event.timestamp - press.start >= clockHoldMs;
  // Once dragging starts, returning to the origin cannot turn it back into a long press.
  if (press.dragging || Math.hypot(dx, dy) > clockDragDistance) {
    return held || press.dragging ? { kind: 'drag', dx, dy } as const : { kind: 'cancel' } as const;
  }
  return { kind: held ? 'hide' : 'open' } as const;
}

export function clockDragPosition(x: number, y: number, maxX: number, maxY: number) {
  const left = Math.max(0, Math.min(x, maxX));
  const top = Math.max(0, Math.min(y, maxY));
  return { left, top };
}

type Size = { width: number; height: number };
export type ClockDock = { edge: 'left' | 'right' | 'top' | 'bottom'; left: number; top: number };

// Swift 按浮钟中心到安全区各边的距离吸附，宽高不相等时不能只比较外框间距。
export function nearestDock(left: number, top: number, size: Size, area: Size): ClockDock {
  const x = left + size.width / 2;
  const y = top + size.height / 2;
  const distance = Math.min(x, area.width - x, y, area.height - y);
  const edge = distance === x ? 'left' : distance === area.width - x ? 'right' : distance === y ? 'top' : 'bottom';
  return { left, top, edge };
}

export const actionSize = 50;
export const actionInset = 15;
const gap = 8;

export function clockFrame(size: Size, area: Size, initialTop: number, dock?: ClockDock, actionBottom = 0) {
  const maxX = Math.max(0, area.width - size.width);
  const maxY = Math.max(0, area.height - size.height);
  const frame = (x: number, y: number) => ({ ...clockDragPosition(x, y, maxX, maxY), maxX, maxY });
  if (!dock) return frame(15, initialTop);

  // 拖动过程可用整个安全区，松手和窗口重排时给导航键与两个圆钮让位。
  const aboveActions = maxY - actionBottom - actionSize - gap;
  if (dock.edge === 'left' || dock.edge === 'right') {
    const top = Math.min(Math.max(initialTop, dock.top), aboveActions);
    return frame(dock.edge === 'left' ? 0 : maxX, top);
  }
  const atTop = dock.edge === 'top';
  const margin = atTop ? 80 : actionInset + actionSize + gap;
  if (maxX < 2 * margin) {
    return frame(maxX / 2, atTop ? initialTop : aboveActions);
  }
  return frame(Math.min(Math.max(margin, dock.left), maxX - margin), atTop ? 0 : maxY);
}
