/**
 * @file Where the coach stops, two of the town put their heads together: one whispers behind a hand, the
 * other points after it.
 */

import { ROAD_Z, TO } from './places/road.js';

const AT = Object.freeze({ baker: [TO - 2.5, ROAD_Z + 1.3, 0.55], hatter: [TO - 1.36, ROAD_Z + 1.4, -0.1] });

/** @param {import('./set.js').Toolbox} S */
export function whisper({ cast, go }) {
  const { baker, hatter } = cast.actors;
  for (const [who, [x, z, turn]] of Object.entries(AT)) {
    go[who].put(x, z, turn);
    if (cast.actors[who].spot) cast.actors[who].spot.visible = true;
  }
  // Behind a hand, and leaning to the other's ear.
  baker.want = { roll: -0.14, headR: -0.18, upRx: 1, elR: 1.95, twR: 0.75, brow: 0.6, wide: 0.4 };
  // The arm out to the side, after the coach.
  hatter.want = { roll: 0.08, headR: 0.12, upLx: 0.9, upLz: 1.35, elL: 0, brow: 0.8, wide: 0.6, mouth: 0.5 };
  baker.settle();
  hatter.settle();
  let t = 0;
  cast.posed((dt) => {
    t += dt;
    baker.want.mouth = 0.25 + Math.max(0, Math.sin(t * 13)) * 0.35;
  });
}
