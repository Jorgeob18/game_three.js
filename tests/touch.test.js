import test from 'node:test';
import assert from 'node:assert/strict';
import { forEachTouchStep } from '../touch.js';

test('long swipes preserve distance while checking intermediate positions', () => {
  const steps = [];
  forEachTouchStep(120, -60, (x, y) => steps.push([x, y]));
  assert.equal(steps.length, 10);
  assert.equal(steps.reduce((sum, [x]) => sum + x, 0), 120);
  assert.equal(steps.reduce((sum, [, y]) => sum + y, 0), -60);
  assert.ok(steps.every(([x, y]) => Math.max(Math.abs(x), Math.abs(y)) <= 12));
});

test('a finished game stops processing the rest of a swipe', () => {
  let calls = 0;
  forEachTouchStep(120, 0, () => { calls++; return false; });
  assert.equal(calls, 1);
});
