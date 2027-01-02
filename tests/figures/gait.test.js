/**
 * The walk of people of one piece: an arm goes with the other leg, the body is highest over the leg that stands,
 * and it goes over from standing to walking without a jump. A foot lands at 0.7 of the stride and the other at 0.2.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { hips, stride } from '../../src/render/figures/gait.js';

const NAMES = ['upLx', 'upRx', 'elL', 'elR', 'twist', 'headY', 'headR', 'hipX', 'hipY', 'roll', 'pitch'];
const at = (f, g = 1, held = false) => {
  const W = Object.fromEntries(NAMES.map((n) => [n, 0]));
  stride(W, f, g, held);
  return W;
};

test('an arm goes forward with the other leg', () => {
  // Above zero is forward. When the left foot lands, the left arm is behind and the right one in front.
  assert.ok(at(0.7).upLx < 0 && at(0.7).upRx > 0);
  assert.ok(at(0.2).upRx < 0 && at(0.2).upLx > 0);
});

test('the body is highest over a straight leg and lowest on both feet', () => {
  const heights = Array.from({ length: 100 }, (_, i) => at(i / 100).hipY);
  const top = Math.max(...heights);
  const bottom = Math.min(...heights);
  assert.equal(at(0).hipY, top);
  assert.equal(at(0.5).hipY, top);
  assert.equal(at(0.25).hipY, bottom);
  assert.equal(at(0.75).hipY, bottom);
});

test('from standing to walking nothing jumps', () => {
  for (let f = 0; f < 1; f += 0.05) {
    for (const [name, value] of Object.entries(at(f, 0))) assert.equal(value, 0, `${name} at rest`);
    for (const [name, value] of Object.entries(at(f, 0.01))) assert.ok(Math.abs(value) < 0.01, `${name} at the first step`);
    const turn = hips(f, 0.01);
    assert.ok(Math.abs(turn.yaw) < 0.01 && Math.abs(turn.roll) < 0.01);
  }
});

test('who carries something swings that arm less', () => {
  assert.ok(Math.abs(at(0.7, 1, true).upLx) < Math.abs(at(0.7).upLx));
});
