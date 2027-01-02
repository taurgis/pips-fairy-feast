/** The shapes of one piece: every point is a number, a skin looks outward, and each quality asks for its own number of faces. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { Vector3 } from 'three';
import { dome, loft, sheet, strand } from '../../src/render/figures/loft.js';
import { setDetail } from '../../src/render/figures/shapes.js';

const RINGS = [{ y: 1, rx: 0.1 }, { y: 0.5, rx: 0.25, rz: 0.2 }, { y: 0, rx: 0.15 }];
const triangles = (g) => g.index.count / 3;
const whole = (g) => ['position', 'normal', 'color'].every((name) => g.attributes[name].array.every(Number.isFinite));

/** Six times the volume inside: below zero for a skin that is inside out. */
function volume(g) {
  const { position } = g.attributes;
  const [a, b, c] = [new Vector3(), new Vector3(), new Vector3()];
  let all = 0;
  for (let i = 0; i < g.index.count; i += 3) {
    a.fromBufferAttribute(position, g.index.getX(i));
    b.fromBufferAttribute(position, g.index.getX(i + 1));
    c.fromBufferAttribute(position, g.index.getX(i + 2));
    all += a.dot(b.cross(c));
  }
  return all;
}

test('a skin over rings is whole and right side out', () => {
  setDetail('high');
  const g = loft(RINGS, '#8a5a3a');
  assert.ok(whole(g));
  assert.ok(volume(g) > 0, 'right side out');
  const { position, normal } = g.attributes;
  // Every point but the two in the middle of the ends looks away from the middle line.
  for (let i = 0; i < position.count - 2; i += 1) {
    assert.ok(position.getX(i) * normal.getX(i) + position.getZ(i) * normal.getZ(i) > 0, `point ${i} looks inward`);
  }
});

test('each quality draws its own number of faces', () => {
  const made = Object.fromEntries(['high', 'balanced', 'saver'].map((quality) => {
    setDetail(/** @type {'high'} */ (quality));
    return [quality, triangles(loft(RINGS, '#8a5a3a', { around: 12, steps: 2 }))];
  }));
  setDetail('high');
  assert.deepEqual(made, { high: 100, balanced: 48, saver: 36 });
});

test('cloth, a lock and an eye are whole and right side out', () => {
  setDetail('high');
  const parts = {
    sheet: sheet(RINGS, '#d8262f', { from: 1, to: 5 }),
    lock: strand([[0, 0.7, 0.3], [0.1, 0.6, 0.36], [0.2, 0.4, 0.3]], 0.08, '#7b4a2b'),
    eye: dome([0, 0.4, 0.3], [0.05, 0.06, 0.02], '#ffffff'),
  };
  for (const [name, g] of Object.entries(parts)) assert.ok(whole(g), name);
  assert.ok(volume(parts.sheet) > 0, 'sheet');
  assert.ok(volume(parts.lock) > 0, 'lock');
  assert.ok(parts.eye.attributes.normal.getZ(0) > 0.9, 'the eye looks forward');
});
