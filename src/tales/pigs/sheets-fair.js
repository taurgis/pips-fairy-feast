/**
 * @file The direction of page 9: the wolf asks them to the fair, and they are on the merry-go-round long
 * before he thinks. Afterwards there is a barrel. See sheets.js.
 */

import { ease } from '../../render/figures/shapes.js';
import { BOUGHT } from './places/fair.js';
import { riding } from './ride.js';
import { WINDOW } from './spots.js';

/** The barrel that is for sale stands beside the stall, nearly as big as it will be on the hill. */
const SIZE = 0.9;
const FOR_SALE = [1.92, -2.05];
/** Where the third pig stands to pay, where its coin comes to lie, and where the hen sits who keeps the stall. */
const TILL = [3.05, -1.75];
const COUNTER = { x: 3.0, y: 1.1, z: -2.36 };
const PERCH = [3.36, 1.1, -2.42];
/** Where the other two wait for the barrel. */
const WAITS = { p1: [1.9, 1.35], p2: [1.1, 0.25] };
/** Half as high as the barrel is, and how thick it is where it rolls on. */
const HALF = 0.62 * SIZE;
const THICK = 0.56 * SIZE;

const clamp = (v) => Math.min(1, Math.max(0, v));

/** The barrel goes over onto its side, rolls once round to where it is going, and stands up. @param {number} k 0 to 1 */
function rolled(barrel, k) {
  const tip = ease(clamp(Math.min(k, 1 - k) / 0.15));
  const way = clamp((k - 0.15) / 0.7);
  const over = tip * (Math.PI / 2);
  barrel.rotation.set(way * Math.PI * 2, 0, over);
  barrel.position.set(
    FOR_SALE[0] + (BOUGHT[0] - FOR_SALE[0]) * way + HALF * Math.sin(over),
    HALF + (THICK - HALF) * tip - HALF * Math.cos(over),
    FOR_SALE[1] + (BOUGHT[1] - FOR_SALE[1]) * way,
  );
}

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
          Object.assign(p, { want: riding(i, 0, 0), sit: true, seat: 0.04, emptyHands: true });
        });
        const { barrel, hen } = things;
        barrel.position.set(FOR_SALE[0], 0, FOR_SALE[1]);
        barrel.scale.setScalar(SIZE);
        barrel.visible = true;
        hen.position.set(...PERCH);
        hen.rotation.y = -Math.PI / 2;
        hen.scale.setScalar(1.4);
        hen.visible = true;
        pip.look([places.fair.pole[0], 1.4, places.fair.pole[1]]);
      });
      // When they are off and steady on their legs: one pays, the hen is content, and the barrel is theirs.
      // The story waits for the game, so this comes after its last word about the ride.
      const sale = L(10, 0.35);
      later(sale, () => {
        box(0.5, 1.45, 6.8, 3.8, [1.35, 1.45, 5.4, 3.6]);
        for (const [who, p] of [['p1', p1], ['p2', p2], ['p3', p3]]) {
          Object.assign(p, { want: {} });
          p.look(null);
          // Round the front of the merry-go-round, not through its seats.
          const { x, z } = p.group.position;
          const round = x < 1 && z < 1 ? [[0.3, 1.65]] : [];
          if (who === 'p3') cast.run(who, [...round, [2.6, 0.6], TILL], Math.PI);
          else go[who].go([...round, WAITS[who]], 1.9);
        }
        things.coin.position.copy(p3.group.position);
        things.coin.visible = true;
        cast.hold(things.coin, p3.hand, [0, -0.03, 0.04], [0, 0, 0], 0);
      });
      later(sale + 1.9, () => {
        const { coin } = things;
        cast.letGo(coin);
        coin.rotation.set(0, 0, 0);
        cast.arc(coin.position, COUNTER, 0.4, 0.3);
        p3.look([PERCH[0], 1.3, PERCH[2]]);
        pip.look([PERCH[0], 1.2, PERCH[2]]);
      });
      later(sale + 2.3, () => {
        sound('clink');
        // She has it: into her feathers.
        things.coin.visible = false;
        later(sale + 2.4, () => sound('cluck'));
        const { bird } = cast.parts;
        if (!cast.calm()) {
          cast.arc({ x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 }, 0.9, 0, (k) => {
            const flap = Math.sin(k * Math.PI * 6) * (1 - k);
            bird.wings.forEach((wing, i) => {
              wing.rotation.x = (i ? 1 : -1) * Math.abs(flap) * 1.1;
            });
            bird.head.rotation.z = -Math.abs(flap) * 0.5;
          });
        }
      });
      later(sale + 2.5, () => {
        sound('creak');
        cast.arc({ x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 }, 1.9, 0, (k) => rolled(things.barrel, k));
        p3.look(null);
        go.p3.go([[BOUGHT[0] + 0.95, BOUGHT[1] - 0.2]], -0.6);
        for (const p of [p1, p2]) p.look([BOUGHT[0], 0.5, BOUGHT[1]]);
      });
      later(sale + 4.4, () => {
        sound('thud');
        for (const [i, p] of pigs.entries()) later(sale + 4.45 + i * 0.15, () => p.do('cheer'));
        sound('oink');
      });
    },
  };
}
