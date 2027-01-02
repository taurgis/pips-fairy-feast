/**
 * @file The ball: the baker plays a small violin until she is there, and brings the dish of oranges when she
 * has sat down between her sisters.
 */

import { SEATS, TABLE } from './places/hall.js';
import { DISH, HEAP, plateAt } from './games/oranges.js';

/** @param {import('./set.js').Toolbox} S */
export function ballroom({ cast, items, sound }) {
  const { fiddle, fiddleBow } = items;
  const { baker } = cast.actors;
  const [x, z] = SEATS[1];
  /** Under his chin, its neck out to one side. */
  const HOLD = [x + 0.08, 1.02, z + 0.3];

  return {
    /** He plays: the bow goes to and fro, and the notes float up. */
    play() {
      for (const thing of [fiddle, fiddleBow]) thing.visible = true;
      fiddle.position.set(...HOLD);
      fiddle.rotation.set(0, 0, -0.22);
      fiddleBow.rotation.set(0, 0, 0.5);
      baker.want = { upLx: 0.9, upLz: 0.55, elL: 1.2, upRx: 0.75, elR: 1.7, twR: 0.6, headR: -0.22, glee: 1 };
      baker.settle();
      let t = 0;
      cast.posed((dt) => {
        t += dt;
        const go = Math.sin(t * 6);
        baker.want.elR = 1.7 + go * 0.3;
        fiddleBow.position.set(HOLD[0] + 0.07 + go * 0.08, HOLD[1] + 0.02 - go * 0.03, HOLD[2] + 0.06);
        if (Math.floor(t * 2.5) !== Math.floor((t - dt) * 2.5)) cast.fx.notes.emit({ at: [HOLD[0] + 0.3, HOLD[1] + 0.55, HOLD[2]], speed: [0.15, 0.4, 0], long: 1.5, sway: 0.5 });
      });
      sound('tune3');
    },
    /** And stops: the violin goes down on the table. */
    lower() {
      cast.posed(null);
      cast.fx.notes.clear();
      baker.want = {};
      cast.arc(fiddle.position, { x: x + 0.1, y: TABLE.y + 0.07, z: z + 0.46 }, 0.8, 0.06);
      cast.arc(fiddleBow.position, { x: x - 0.15, y: TABLE.y + 0.045, z: z + 0.52 }, 0.8, 0.06, (k) => fiddleBow.rotation.set(0, 0, 0.5 + k * 1.07));
    },
    /** From his hands to the table, the oranges heaped on it. */
    serve() {
      items.dish.visible = true;
      items.dish.scale.setScalar(0.8);
      const from = { x: x + 0.15, y: 0.9, z: z + 0.35 };
      const at = { ...from };
      const heap = () => {
        items.dish.position.set(at.x, at.y, at.z);
        items.oranges.forEach((one, i) => one.position.set(at.x + HEAP[i][0], at.y + HEAP[i][1] - 0.04, at.z + HEAP[i][2]));
      };
      items.oranges.forEach((one, i) => {
        one.visible = true;
        one.rotation.set(0, i * 1.7, 0);
      });
      heap();
      baker.do('give');
      cast.arc(at, { x: DISH[0], y: DISH[1], z: DISH[2] }, 1.1, 0.2, heap);
    },
    plateAt,
  };
}
