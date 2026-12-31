/**
 * @file The gulp, the same for both who go in. He draws back, opens wide and is still for a moment; who he swallows
 * sails up into his mouth, growing small on the way, before his snout is near; then it snaps, and a lump goes down
 * his neck.
 */
import { Vector3 } from 'three';
import { ease } from '../../render/figures/shapes.js';

/** Seconds from the first drawing back: still and wide, the slide, the snap, and all down. */
export const GULP = { wide: 0.3, slide: 0.66, snap: 0.98, down: 1.34 };
/** From somebody's feet to their middle. */
const MIDDLE = 0.85;

/**
 * @param {import('./set.js').Toolbox} S
 * @param {number} at where in the story he draws back
 * @param {'grandma' | 'red'} who
 * @param {{ head: number, off?: () => void, down: () => void }} how `head`: how far his head comes round to us;
 * `off`: her feet leave the floor; `down`: she is inside
 */
export function gulp(S, at, who, { head, off, down }) {
  const { wolf, go, cast, later, sound } = S;
  const person = cast.actors[who];
  const throat = new Vector3();
  // His head is round before the mouth opens, or it sweeps past her face.
  later(at - 0.3, () => Object.assign(wolf.turned, { headX: -0.3, headY: head, earL: 1, earR: 1 }));
  later(at + 0.05, () => wolf.gape(true, true));
  later(at + GULP.wide, () => {
    wolf.turned.headX = -0.45;
    wolf.throat(throat);
    person.look([throat.x, throat.y, throat.z]);
  });
  later(at + GULP.slide, () => {
    wolf.throat(throat);
    const size = person.group.scale.x;
    off?.();
    // First she goes, then she grows small: in an arc up and in, until she is behind his lower jaw.
    cast.arc(go[who].me, { x: throat.x, y: throat.y, z: throat.z }, GULP.snap - GULP.slide - 0.02, 0.45, (k) => {
      const small = 1 - 0.9 * ease((k - 0.2) / 0.8);
      go[who].me.y -= MIDDLE * small * k;
      person.group.scale.setScalar(size * small);
      if (k < 1) return;
      person.group.visible = false;
      person.group.scale.setScalar(size);
      person.look(null);
    });
  });
  later(at + GULP.snap, () => {
    wolf.gape(false);
    wolf.throat(throat);
    // In front of his mouth, not over his eyes.
    cast.puff(throat.x + Math.sin(go.wolf.me.turn) * 0.35, throat.z + 0.1, throat.y - 0.35);
    Object.assign(wolf.turned, { headX: -0.6, earL: 0, earR: 0 });
    wolf.swallow();
  });
  later(at + GULP.down, () => {
    Object.assign(wolf.turned, { headX: 0, headY: 0 });
    sound('pop');
    down();
  });
}
