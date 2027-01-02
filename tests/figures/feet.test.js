/**
 * The feet of a walk: when it stops with a foot in the air, that foot comes down from where it is and does not
 * leap back. A foot in the air goes 6 to 10 cm a picture in any walk, so that is the measure: never more than in
 * the walk itself.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { Group } from 'three';
import { makeFeet, step } from '../../src/render/figures/feet.js';
import { walker } from '../../src/render/stage/walk.js';

const DT = 1 / 60;

/** One walk of `long` metres as a tale gives it. @returns the longest way a foot went in one picture, on the way and after arriving */
function walk(long, speed, stride) {
  const group = new Group();
  const feet = makeFeet([0.13, -0.13]);
  const was = { x: 0, z: 0 };
  let far = 0;
  let gait = 0;
  const way = walker({ group, walk(f, k) { far = f; gait = k; } }, { speed });
  way.put(0, 0, 0);
  way.go([[0, long]], 0);
  const most = { walking: 0, after: 0, aloft: false };
  for (let n = 0, stood = 0; n < 900 && stood < 40; n += 1) {
    const before = feet.map(({ x, y, z }) => ({ x, y, z }));
    const going = way.going;
    way.update(DT);
    step(feet, { at: group.position, turn: 0, size: 1, far, gait, stride, loose: false, was }, DT);
    Object.assign(was, { x: group.position.x, z: group.position.z });
    if (going && !way.going) most.aloft = feet.some((foot) => foot.u >= 0);
    if (!way.going) stood += 1;
    if (n === 0) continue;
    const moved = Math.max(...feet.map((foot, i) => Math.hypot(foot.x - before[i].x, foot.y - before[i].y, foot.z - before[i].z)));
    const part = way.going ? 'walking' : 'after';
    most[part] = Math.max(most[part], moved);
  }
  return most;
}

test('a walk that ends with a foot in the air lets it land gently', () => {
  for (const [speed, stride] of [[0.7, 0.56], [0.9, 0.8], [1.2, 0.84]]) {
    let aloft = 0;
    // Ways of all lengths, so that it ends at every moment of a step.
    for (let i = 0; i < 60; i += 1) {
      const long = 1 + i * 0.02;
      const most = walk(long, speed, stride);
      if (most.aloft) aloft += 1;
      assert.ok(most.after <= Math.min(most.walking, 0.08), `${long.toFixed(2)} m at ${speed}, stride ${stride}: ${(most.after * 100).toFixed(1)} cm in one picture after arriving, ${(most.walking * 100).toFixed(1)} on the way`);
    }
    assert.ok(aloft > 10, `a foot was in the air often enough to say something (${aloft} at ${speed})`);
  }
});
