/**
 * @file Nothing strange at the wolf's mouth: no two bones of a fox go by one name, or the later one takes the
 * place of the first, and what hangs at his snout touches it.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createPip } from 'pips-engine/fox/Pip.js';
import { Vector3 } from 'three';
import { JAW } from '../../src/render/figures/jaw.js';
import { createWolf } from '../../src/render/figures/wolf.js';
import { CARRIED } from '../../src/render/wood/items.js';
import { PUFF } from '../../src/tales/pigs/wolf-tricks.js';

const skinOf = (fox) => fox.group.getObjectByName('pip');

test('every bone of a fox has a name of its own', () => {
  const foxes = {
    'the wolf': createWolf(),
    'the wolf of the wood': createWolf({ plain: true }),
    'the wolf who blows': createWolf({ more: PUFF }),
    'the wolf who gulps': createWolf({ more: JAW }),
    'Pip with his things': createPip({ extras: CARRIED }),
  };
  for (const [who, fox] of Object.entries(foxes)) {
    const { bones } = skinOf(fox).skeleton;
    assert.equal(new Set(bones).size, bones.length, who);
  }
});

test('the tongue of the wolf touches his snout, and his breath leaves him there', () => {
  const skin = skinOf(createWolf({ more: PUFF }));
  const { position, skinIndex } = skin.geometry.attributes;
  const pointsOf = (name) => {
    const points = [];
    for (let i = 0; i < position.count; i += 1) {
      if (skin.skeleton.bones[skinIndex.getX(i)].name === name) points.push(new Vector3().fromBufferAttribute(position, i));
    }
    return points;
  };
  const head = pointsOf('head');
  const near = (a) => Math.min(...head.map((b) => a.distanceTo(b)));
  const tongue = pointsOf('tongue');
  assert.ok(tongue.length > 0, 'the tongue is there');
  assert.ok(Math.min(...tongue.map(near)) < 0.04, 'the tongue hangs off his head');
  // The shapes are built at twice the figure's numbers.
  const mouth = new Vector3(...PUFF.bones.find((bone) => bone.name === 'blowing').at).multiplyScalar(2);
  assert.ok(near(mouth) < 0.04, `the breath leaves him ${near(mouth).toFixed(3)} from his head`);
});
