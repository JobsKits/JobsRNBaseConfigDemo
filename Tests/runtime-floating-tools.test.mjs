import assert from 'node:assert/strict';
import test from 'node:test';
import { loadModule } from './runtime-module.mjs';

const { clockDragPosition, clockFrame, clockGesture, nearestDock } = loadModule('JobsByRNPackages/JobsRNFloatingTools/src/clockGesture.ts');
const press = { x: 12, y: 80, start: 100, dragging: false };

test('clock press distinguishes taps, holds, and early motion at the exact limits', () => {
  assert.equal(clockGesture(press, { pageX: 20, pageY: 80, timestamp: 549 }).kind, 'open');
  assert.equal(clockGesture(press, { pageX: 20, pageY: 80, timestamp: 550 }).kind, 'hide');
  assert.equal(clockGesture(press, { pageX: 18, pageY: 86, timestamp: 549 }).kind, 'cancel');
});

test('clock stays in drag mode after moving back to the press origin', () => {
  const drag = clockGesture(press, { pageX: 18, pageY: 86, timestamp: 550 });
  assert.deepEqual(drag, { kind: 'drag', dx: 6, dy: 6 });
  const back = clockGesture({ ...press, dragging: true }, { pageX: 12, pageY: 80, timestamp: 850 });
  assert.deepEqual(back, { kind: 'drag', dx: 0, dy: 0 });
});

const size = { width: 114, height: 64 };
const portrait = { width: 390, height: 763 };

test('initial clock sits 15 points from the left and 8 below the header, even before measurement', () => {
  for (const measured of [{ width: 0, height: 0 }, size, { width: 198, height: 92 }]) {
    const frame = clockFrame(measured, portrait, 44 + 8);
    assert.equal(frame.left, 15);
    assert.equal(frame.top, 52);
  }
  assert.deepEqual(clockFrame(size, { width: 90, height: 60 }, 52), { left: 0, top: 0, maxX: 0, maxY: 0 });
});

test('drag respects the safe area and snaps to the nearest of four edges by center', () => {
  assert.deepEqual(clockDragPosition(-20, 800, 276, 699), { left: 0, top: 699 });
  assert.deepEqual(clockDragPosition(400, -40, 276, 699), { left: 276, top: 0 });
  for (const [left, top, edge, x, y] of [
    [12, 300, 'left', 0, 300], [220, 310, 'right', 276, 310],
    [8, 14, 'top', 80, 0], [90, 680, 'bottom', 90, 699],
  ]) {
    const dock = nearestDock(left, top, size, portrait);
    assert.equal(dock.edge, edge);
    const frame = clockFrame(size, portrait, 52, dock);
    assert.deepEqual([frame.left, frame.top], [x, y]);
  }
});

test('resizing preserves the dock edge and clamps the other axis without losing portrait position', () => {
  const dock = nearestDock(250, 500, size, portrait);
  const resized = clockFrame({ width: 150, height: 75 }, { width: 750, height: 320 }, 52, dock);
  assert.equal(resized.left, 600);
  assert.equal(resized.top, 187);
  const restored = clockFrame(size, portrait, 52, dock);
  assert.equal(restored.left, 276);
  assert.equal(restored.top, 500);
});

test('clock avoids corner buttons when rotating, including narrow layouts and larger text', () => {
  const right = nearestDock(270, 348, size, portrait);
  const rotated = clockFrame(size, { width: 750, height: 364 }, 52, right, 20);
  assert.equal(rotated.left, 636);
  assert.equal(rotated.top + size.height, 364 - 20 - 50 - 8);
  const bottom = nearestDock(276, 699, size, portrait);
  const narrow = clockFrame({ width: 240, height: 80 }, { width: 320, height: 640 }, 52, bottom, 20);
  assert.equal(narrow.top + 80, 640 - 20 - 50 - 8);
  assert.equal(narrow.left, 40);
});
