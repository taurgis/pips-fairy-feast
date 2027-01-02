/**
 * @file The direction of page 9: the wolf asks them to the fair, and they are on the merry-go-round long
 * before he thinks. Afterwards there is a barrel. See sheets.js.
 */

import { BOUGHT, STALL } from './places/fair.js';
import { riding } from './ride.js';
import { WINDOW } from './spots.js';

/** @param {import('./set.js').Toolbox} S */
export function fairSheets(S) {
  const { pip, wolf, p1, p2, p3, cast, things, go, later, box, cut, L, places, sound } = S;
  const pigs = [p1, p2, p3];

  return {
    // again | the fair | together? | at three? | all right | said | when did they go? | right | much earlier | round | a barrel
    fair() {
      places.yard.show('brick');
      go.p1.put(WINDOW.left[0], WINDOW.left[2], 0.2, WINDOW.left[1]);
      go.p2.put(WINDOW.right[0], WINDOW.right[2], -0.1, WINDOW.right[1]);
      go.p3.put(WINDOW.gable[0], WINDOW.gable[2], 0, WINDOW.gable[1]);
      go.wolf.put(2.05, 0.55, -1.5);
      go.pip.put(3.8, 0.95, -1.75);
      cast.sit('pip');
      box(0.6, 1.3, 7, 3.8, [0.05, 1.3, 4.9, 3.8]);
      later(L(0, 0.2), () => pigs.forEach((p) => p.look([1, 1.3, 6])));
      later(L(1, -0.1), () => {
        cast.sit('wolf');
        wolf.turned.wag = 0.8;
        wolf.setPose('wave');
      });
      later(L(3, -0.1), () => wolf.setPose(null));
      later(L(4, -0.1), () => p1.do('nod'));
      // Hours too early, at the fair, while he still sleeps.
      later(L(6, -0.3), () => {
        wolf.group.visible = false;
        cast.sit('wolf', false);
        cast.sit('pip', false);
        cut('fair', [0.2, 1.65, 6.8, 4], [0.05, 1.65, 6.2, 4]);
        go.pip.put(-2.8, 1.15, 1.1);
        cast.sit('pip');
        places.fair.ride([p1, p2, p3], (i) => {
          const who = ['p1', 'p2', 'p3'][i];
          go[who].put(0, 0, Math.PI / 2);
          const p = cast.actors[who];
          p.spot.visible = false;
          p.look(null);
          // On the seat, its legs over the front edge.
          Object.assign(p, { want: riding(0, 0), sit: true, seat: 0.04, emptyHands: true });
        });
        const barrel = things.barrel;
        barrel.position.set(STALL[0], 1.1, STALL[1] + 0.3);
        barrel.scale.setScalar(0.55);
        barrel.visible = true;
        pip.look([places.fair.pole[0], 1.4, places.fair.pole[1]]);
      });
      // Sold: over the grass to them.
      later(L(10, -0.3), () => {
        box(0.5, 1.45, 6.8, 3.8, [0.55, 1.5, 5.6, 3.6]);
        const barrel = things.barrel;
        cast.arc(barrel.position, { x: BOUGHT[0], y: 0, z: BOUGHT[1] }, 0.8, 1.4, (k) => {
          barrel.scale.setScalar(0.55 + 0.35 * k);
        });
        sound('boing');
        for (const [i, p] of pigs.entries()) {
          later(L(10, -0.3) + 0.5 + i * 0.2, () => {
            p.look([BOUGHT[0], 0.6, BOUGHT[1]]);
            p.do('cheer');
          });
        }
      });
      later(L(10, 0.5), () => sound('thud'));
    },
  };
}
