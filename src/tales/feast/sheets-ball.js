/** @file The direction of pages 6 to 8: the ball in the great hall, the dance, and the clock that strikes. */

import { stepAt } from './places/stairs.js';
import { ROAD_Z } from './places/road.js';
import { seatAll, sit } from './seats.js';

/** Where the dancers stand: she and the prince in the middle, the others round them. */
const AROUND = Object.freeze([[-2.3, -0.9], [2.3, -0.9], [-1.9, -2.1], [1.9, -2.1], [-0.65, -2.4], [0.65, -2.4], [-3.1, -2], [3.1, -2]]);
export const COUPLE = Object.freeze({ belle: [-0.62, 0.8], prince: [0.66, 0.8] });

/** @param {import('./set.js').Toolbox} S */
export function ballSheets(S) {
  const { belle, tall, small, prince, pip, go, cast, items, mice, places, later, box, L, sound, cut } = S;

  /** One orange: up out of the dish into her hand, and from her hand into a sister's, who takes it. */
  function theirs(when, seat, n) {
    const one = items.oranges[n];
    const side = seat < 3 ? -1 : 1;
    const who = seat < 3 ? tall : small;
    later(when, () => {
      belle.look([side, 1.1, -1.5]);
      belle.do('give');
      cast.arc(one.position, { x: side * 0.24, y: 0.98, z: -1.42 }, 0.3, 0.25);
    });
    later(when + 0.65, () => {
      who.do('take');
      cast.arc(one.position, { x: side * 0.8, y: 0.96, z: -1.4 }, 0.5, 0.18);
      sound('pop');
    });
  }

  return {
    // she came in | violins stopped | nobody knew | not even the sisters | sat, oranges | thank you | said they
    hall() {
      seatAll(cast, { skip: 3 });
      go.prince.put(1.5, -0.1, -0.6);
      go.pip.put(-1.9, 1.35, 1.4);
      go.belle.put(5.4, 1.5, -1.7);
      box(0.4, 1.35, 6.8, 3.9, [1.4, 1.35, 4.4, 5]);
      later(L(0, -0.2), () => {
        go.belle.go([[2.4, 1.05], [0.1, 0.9]], 0, 0.85);
        box(0, 1.35, 6.4, 3.7, [0, 1.35, 5, 5.2]);
        for (const who of [tall, small, prince, pip]) who.look?.([0.1, 1, 0.5]);
      });
      // The violins: their notes float, and then stop in the air.
      later(L(0, 0.2), () => {
        for (let i = 0; i < 6; i += 1) cast.fx.notes.emit({ at: [-2.6 + i * 0.3, 2.2, -1.6], speed: [0.2, 0.35, 0], long: 1.4 + i * 0.1, sway: 0.5 });
        sound('tune3');
      });
      later(L(1, 0.4), () => {
        cast.fx.notes.clear();
        prince.do('gasp');
      });
      later(L(2, 0), () => cast.actors.king.do('shake'));
      later(L(3, 0), () => {
        tall.do('shake');
        later(L(3, 0.6), () => small.do('shake'));
      });
      // Between her sisters she takes an orange from the dish for each, and gives it with her own hand.
      later(L(4, -0.2), () => {
        for (const who of [tall, small, prince, pip]) who.look?.(null);
        sit(cast, 'belle', 3);
        box(0, 1.2, 6.6, 3.5, [0, 1.2, 2.9, 3.6]);
        theirs(L(4, 0.9), 2, 7);
        theirs(L(4, 2.5), 4, 6);
      });
      later(L(5, -0.1), () => {
        tall.do('nod');
        small.do('nod');
      });
    },

    // may I dance? | asked the prince | one two three | one two three | all evening | forgot the time
    dance() {
      places.hall.reset({ table: false });
      go.belle.put(COUPLE.belle[0], COUPLE.belle[1], 0.9);
      go.prince.put(2.4, 0.3, -1.4);
      const others = ['tall', 'small', 'king', 'baker', 'hatter', ...cast.guests].slice(0, AROUND.length);
      others.forEach((who, i) => {
        const [x, z] = AROUND[i];
        go[who].put(x, z, -x * 0.25);
      });
      go.pip.put(-2.9, 0.7, 1.2);
      box(0, 1.3, 6.4, 3.7, [0, 1.2, 4.2, 4.8]);
      later(L(0, -0.4), () => {
        go.prince.go([[COUPLE.prince[0], COUPLE.prince[1]]], -0.9, 1);
        later(L(0, 0.6), () => prince.do('give'));
      });
      // One, two, three: they hold each other and are off, and the others with them.
      later(L(2, -0.1), () => {
        cast.waltz.start();
        cast.waltz.lively(0.5);
      });
      later(L(4, -0.2), () => {
        box(0, 1.5, 7.4, 4.2, [0, 1.4, 4.8, 5.6]);
        cast.waltz.lively(1);
        cast.waltz.whirl();
      });
      later(L(5, 0), () => {
        box(0, 2.1, 5, 3.4, [0, 2.1, 3.4, 4.2]);
        for (let i = 0; i < 10; i += 1) cast.fx.petals.emit({ at: [-2 + i * 0.45, 3.2, 0], speed: [0, -0.2, 0], long: 3, gravity: 0.3, sway: 0.6 });
      });
    },

    // the clock struck | one … twelve | I must go | she cried | down the stairs | a pumpkin | mice again
    clock() {
      const [x, y, z] = stepAt(0);
      go.belle.put(x, z, 1.3, y);
      go.prince.put(-4.1, -1.2, 1.4, stepAt(0)[1]);
      // To the left, out of her way.
      go.pip.put(-1.9, 1.3, 1.2);
      places.stairs.update(0, false);
      box(0, 2.2, 7.2, 4.6, [0.35, 2.4, 6.4, 6.6]);
      later(L(0, 0.35), () => {
        places.stairs.strike(false);
        sound('dong');
        belle.do('gasp');
        belle.look([1.9, 3.4, -2.7]);
      });
      later(L(13, -0.2), () => {
        box(0.8, 1.4, 5.8, 3.6, [1.2, 1.3, 4, 5]);
        belle.look(null);
        belle.do('gasp');
      });
      // Her skirt in both hands, out of the door, and one slipper stays on the lowest step.
      const [bx, by, bz] = stepAt(11);
      later(L(15, -0.3), () => {
        items.slipper.visible = true;
        items.slipper.position.set(bx, by + 0.035, bz + 0.3);
        items.slipper.rotation.y = 0.7;
        belle.do('lift');
        go.belle.go([[3.1, -0.4], [4.2, -2.5]], 3.14, 2.9);
        sound('tune4');
        box(2.4, 1.4, 5.4, 3.4, [2.6, 1.3, 4, 5]);
      });
      later(L(15, 1.5), () => {
        belle.group.visible = false;
        box(bx, by + 0.35, 2.2, 1.6, [bx, by + 0.4, 1.8, 2.4]);
      });
      later(L(15, 2.2), () => {
        cast.spark([bx, by + 0.12, bz + 0.3], 12);
        sound('tune5');
      });
      // Outside: the coach is a pumpkin, and the horses are mice.
      later(L(16, -0.3), () => {
        cut('road', [0.2, 0.9, 4.6, 3], [0.2, 0.9, 3.2, 3.6]);
        S.dim(0.5);
        const car = cast.coach;
        car.group.visible = true;
        car.grow(3);
        car.seat(false);
        car.group.position.set(0.2, 0, ROAD_Z);
        car.group.rotation.y = 0.5;
        let k = 3;
        const shrink = () => {
          k -= 0.25;
          car.grow(Math.max(0, k));
          car.group.scale.setScalar(Math.max(1.4, 2.1 * (0.66 + k * 0.113)));
          if (k > 0) later(L(16, -0.3) + (3 - k) * 0.3, shrink);
        };
        later(L(16, 0), shrink);
        sound('tune6');
        cast.spark([0.2, 1, ROAD_Z], 20, 2);
      });
      later(L(17, -0.2), () => {
        sound('squeak');
        mice.forEach((mouse, i) => {
          const at = [-1.1 + i * 0.45, ROAD_Z + 0.9 + (i % 2) * 0.3];
          mouse.place(at[0], at[1], 0.3 - i * 0.1);
          cast.seen(mouse, true);
          cast.spark([at[0], 0.15, at[1]], 5, 0.4);
          mouse.set({ up: i % 2 ? 1 : 0, lookY: 0.4 - i * 0.16 });
        });
      });
    },
  };
}
