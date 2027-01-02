/** @file The direction of pages 6 to 8: the ball in the great hall, the dance, and the clock that strikes. */

import { show } from '../../render/figures/bake.js';
import { heightAt, stepAt } from './places/stairs.js';
import { ROAD_Z, TO } from './places/road.js';
import { team } from './team.js';
import { seatAll, sit } from './seats.js';
import { ballroom } from './ballroom.js';
import { DOOR } from './places/hall.js';

/** Where the dancers stand: she and the prince in the middle, the others round them. */
const AROUND = Object.freeze([[-2.3, -0.9], [2.3, -0.9], [-1.9, -2.1], [1.9, -2.1], [-0.65, -2.4], [0.65, -2.4], [-3.1, -2], [3.1, -2]]);
export const COUPLE = Object.freeze({ belle: [-0.62, 0.8], prince: [0.66, 0.8] });

/** @param {import('./set.js').Toolbox} S */
export function ballSheets(S) {
  const { belle, tall, small, prince, pip, go, cast, items, mice, places, later, box, snap, L, sound, cut } = S;
  const { play, lower, serve, plateAt } = ballroom(S);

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
    // And lays it before her.
    later(when + 1.5, () => {
      const [x, y, z] = plateAt(seat);
      cast.arc(one.position, { x, y, z }, 0.4, 0.1);
    });
  }

  return {
    // she came in | violins stopped | nobody knew | not even the sisters | sat, oranges | thank you | said they
    hall() {
      seatAll(cast, { skip: 3 });
      go.prince.put(2.85, -0.15, -0.9);
      go.pip.put(-3.3, 0.9, 1.4);
      // Behind the door, which is shut.
      go.belle.put(DOOR.x, DOOR.z + 0.4, 0);
      belle.group.visible = false;
      box(1.2, 1.4, 6.8, 3.9, [2.4, 1.5, 4.4, 5]);
      play();
      later(L(0, -0.5), () => places.hall.open());
      // The door is half open: there she is, and comes in past the table.
      later(L(0, 0.5), () => {
        belle.group.visible = true;
        go.belle.go([[4.35, -2], [4.2, 0.2], [2.7, 1.05], [0.1, 0.9]], 0, 1.5);
        box(0.4, 1.35, 6.8, 3.9, [3, 1.35, 4.4, 5]);
        for (const who of [tall, small, prince, pip]) who.look?.([3.5, 1, 0]);
      });
      // Even the violins stop.
      later(L(1, 0.2), () => {
        lower();
        prince.do('gasp');
      });
      later(L(1, 0.9), () => {
        box(0, 1.35, 6.4, 3.7, [0, 1.35, 5, 5.2]);
        for (const who of [tall, small, prince, pip]) who.look?.([0.1, 1, 0.5]);
        go.prince.go([[1.9, 0.15]], -1.3, 0.9);
      });
      later(L(2, 0), () => cast.actors.king.do('shake'));
      later(L(2, 0.8), () => prince.do('nod'));
      later(L(3, 0), () => {
        tall.do('shake');
        later(L(3, 0.6), () => small.do('shake'));
      });
      // While we look at the baker with his dish, she has sat down between her sisters.
      later(L(4, -0.3), () => {
        for (const who of [tall, small, prince, pip]) who.look?.(null);
        snap([-2, 1.05, 1.5, 1.3]);
        go.prince.put(3.35, 0.25, -0.9);
        go.pip.put(-3.7, 0.4, 1.4);
        sit(cast, 'belle', 3);
        serve();
      });
      // Between her sisters she takes an orange from the dish for each, and gives it with her own hand.
      later(L(4, 1.1), () => {
        snap([0, 1.15, 6, 3.4], [0, 1.15, 2.9, 3.6]);
        theirs(L(4, 1.6), 2, 7);
        theirs(L(4, 3), 4, 6);
      });
      later(L(5, -0.1), () => {
        box(0, 1.15, 6, 3.4, [0, 1.15, 5.4, 5]);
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
      go.pip.put(-2.1, 1.5, 1.2);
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
      // All evening: above them the hands run on, and they do not look up.
      later(L(4, 0.4), () => places.hall.late());
      later(L(5, 0), () => {
        box(0, 1.65, 6.2, 3.9, [0, 1.65, 3.8, 4.8]);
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
        box(0.2, 2.1, 7.2, 4.5, [-0.1, 2.3, 6.9, 7]);
        belle.look(null);
        belle.do('gasp');
      });
      // Her skirt in both hands, down the stairs, and one slipper stays on the lowest step.
      const [bx, by, bz] = stepAt(11);
      let dropped = false;
      later(L(14, 0.2), () => {
        belle.do('lift');
        go.belle.go([[stepAt(8)[0], stepAt(8)[2] + 0.2], [bx, bz + 0.22], [2.5, 0.75]], 1, 1.6);
        cast.posed(() => {
          const height = heightAt(go.belle.me.x);
          go.belle.me.y = height;
          belle.group.position.y = height;
          if (dropped || go.belle.me.x < bx + 0.05) return;
          dropped = true;
          items.slipper.visible = true;
          items.slipper.position.set(bx, by + 0.035, bz + 0.3);
          items.slipper.rotation.y = 0.9;
          show(belle.bare, true);
          cast.spark([bx, by + 0.12, bz + 0.35], 10);
          sound('tune4');
        });
        // The prince comes after her as far as the top step, his hand out.
        go.prince.go([[-3.2, -1.05]], 1.25, 1.1);
        later(L(14, 1.2), () => {
          prince.want = { upRx: 1.35, elR: 0.1, pitch: 0.16 };
        });
      });
      later(L(15, -0.2), () => box(0.6, 2, 7.2, 4.4, [1.3, 1.5, 4.6, 5.6]));
      // She looks back.
      later(L(15, 0.7), () => belle.look([bx, by + 0.1, bz + 0.3]));
      later(L(15, 1.4), () => {
        belle.look(null);
        go.belle.go([[3.3, -0.4], [4.2, -2.5]], 3.14, 3);
      });
      later(L(15, 2.4), () => {
        belle.group.visible = false;
        box(bx, by + 0.35, 2.2, 1.6, [bx, by + 0.4, 1.8, 2.4]);
        cast.spark([bx, by + 0.12, bz + 0.3], 12);
        sound('tune5');
      });
      // Midnight, once and outside, before the gate of the castle: she stands by her coach.
      later(L(16, -0.1), () => {
        cast.posed(null);
        items.slipper.visible = false;
        cut('road', [20.9, 1.1, 6, 3.5], [20.2, 1.2, 4.4, 5]);
        S.dim(0.5);
        const car = cast.coach;
        car.group.visible = true;
        car.grow(3);
        car.seat(false);
        car.group.position.set(TO, 0, ROAD_Z);
        car.group.rotation.y = Math.PI / 2;
        for (let i = 0; i < 6; i += 1) team(cast, i, TO);
        go.belle.put(18.75, 1.55, 0.6);
        belle.look([TO, 1, ROAD_Z]);
      });
      // The coach is a pumpkin again, and her gown the old dress; one slipper of glass she still has.
      later(L(16, 0.3), () => {
        const car = cast.coach;
        belle.group.visible = false;
        go.cinders.put(18.75, 1.55, 0.6);
        cast.hold('cinders', items.other, [0, 0.02, 0.1]);
        cast.actors.cinders.want = { upRx: 0.55, elR: 1.2 };
        cast.actors.cinders.do('gasp');
        cast.spark([18.75, 0.8, 1.85], 16, 1.2);
        cast.spark([TO, 1, 1.6], 20, 2);
        sound('tune6');
        let k = 3;
        const shrink = () => {
          k -= 0.25;
          car.grow(Math.max(0, k));
          car.group.scale.setScalar(Math.max(1.4, 2.1 * (0.66 + k * 0.113)));
          if (k > 0) later(L(16, 0.3) + (3 - k) * 0.22, shrink);
        };
        shrink();
      });
      // And the horses are mice again.
      later(L(17, -0.2), () => {
        sound('squeak');
        cast.horses.forEach((horse) => {
          cast.spark([horse.at.x, 0.5, horse.at.z], 6, 0.8);
          cast.seen(horse, false);
        });
        mice.forEach((mouse, i) => {
          const at = [20.4 + i * 0.37, ROAD_Z + 0.45 + (i % 2) * 0.35];
          mouse.place(at[0], at[1], -0.5 - i * 0.12);
          cast.seen(mouse, true);
          cast.spark([at[0], 0.15, at[1]], 5, 0.4);
          mouse.set({ up: i % 2 ? 1 : 0, lookY: 0.4 - i * 0.16 });
        });
        cast.actors.cinders.look([21.4, 0.1, 1.5]);
      });
    },
  };
}
