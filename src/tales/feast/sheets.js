/** @file The direction of pages 1 to 5: the kitchen, the sisters, the fairy, the coach and the road. */

import { HEARTH } from './places/hearth.js';
import { DOORWAY, MIRROR } from './places/chamber.js';
import { CASTLE_AT, FROM, HOUSE_AT, ROAD_Z, TO } from './places/road.js';
import { team } from './team.js';

/** Where the mice come from, and where they sit in a row. */
export const HOLE = Object.freeze([2.75, -2.6]);
export const ROW = Object.freeze([-0.25, 0.15, 0.55, 0.95, 1.35, 1.75].map((x) => Object.freeze([x, 1.25])));
/** Where the sisters stand before their mirror. */
export const AT_MIRROR = Object.freeze({ tall: [-1.05, -1.2], small: [1.05, -1.2] });

/** @param {import('./set.js').Toolbox} S */
export function sheets(S) {
  const { cinders, belle, stepmother, tall, small, fairy, prince, king, pip, go, cast, car, items, mice, places, later, box, L, sound, cut, dim } = S;

  /** A sister looks cross, or haughty. */
  const cross = (who, on = true) => Object.assign(who, { cross: on, want: on ? { brow: -0.7, worry: 0.8, lids: 0.4 } : {} });

  /** The kitchen with her at her work, and Pip by the table. */
  function kitchen() {
    go.pip.put(2.9, 0.4, -1.2);
    cast.carries(['lantern']);
  }

  return {
    // sweeping, scrubbing | did nothing | by the ashes | Cinderella | the ball
    home() {
      kitchen();
      go.cinders.put(-0.3, -0.25, -0.4);
      go.stepmother.put(2.3, -1.5, -0.5);
      go.tall.put(1.25, -1.75, -0.25);
      go.small.put(3.5, -1.1, -0.75);
      pip.group.visible = false;
      box(0.1, 1.2, 6.4, 3.4, [-0.2, 1.2, 4, 4.4]);
      later(L(0, 0.2), () => {
        cinders.do('squat');
        sound('clink');
      });
      later(L(0, 1.8), () => {
        go.cinders.go([[-1.1, -0.3]], 0.5, 1);
        later(L(0, 2.6), () => cinders.do('search'));
        later(L(0, 3.6), () => cinders.do('search'));
      });
      later(L(1, -0.1), () => {
        box(1.6, 1.3, 4.6, 3, [2.2, 1.2, 3.2, 4]);
        cross(tall);
        stepmother.do('yawn');
        later(L(1, 1.2), () => small.do('yawn'));
      });
      later(L(2, -0.3), () => {
        dim(0.35);
        box(-1.2, 1.1, 4.4, 3, [-1.7, 1.1, 3, 3.8]);
        go.cinders.go([[-1.4, -0.7], [HEARTH.seat[0], HEARTH.seat[1]]], 0.35, 1);
        later(L(2, 1.9), () => {
          cinders.sit = true;
          cinders.want = { lids: 0.5 };
        });
      });
      later(L(3, 0), () => {
        for (let i = 0; i < 4; i += 1) cast.cloud.at(HEARTH.x + 0.2 * i - 0.2, HEARTH.z + 0.8, 2, 0.5, 0.15);
        cinders.do('hush');
      });
      later(L(4, -0.3), () => {
        dim(0);
        cut('hall', [0, 1.5, 6, 3.8], [0, 1.5, 3.6, 4.4]);
        go.king.put(-0.7, -0.2, 0.25);
        go.prince.put(0.6, -0.1, -0.2);
        later(L(4, 0.4), () => {
          prince.do('wave');
          king.do('big');
          sound('yay');
          cast.spark([0.6, 2.2, 0], 10);
        });
      });
    },

    // busy | my hair higher | my bow bigger | combed well | may I | she asked | you? | dirty hands | laughed | gone
    hair() {
      const { tall: t, small: s } = AT_MIRROR;
      go.tall.put(t[0], t[1], 0.55);
      go.small.put(s[0], s[1], -0.55);
      go.cinders.put(0, -1, 0.15);
      go.pip.put(-2.5, 0.5, 1);
      cast.carries(['lantern']);
      cast.hold('cinders', items.comb, [0, -0.02, 0.08]);
      items.bows[1].visible = true;
      items.bows[1].position.set(s[0], 1.55, s[1] + 0.05);
      box(0, 1.35, 6.2, 3.3, [0, 1.35, 3.9, 4.2]);
      later(L(1, -0.1), () => {
        tall.look([MIRROR.x, MIRROR.y, MIRROR.z]);
        tall.do('big');
      });
      later(L(2, -0.1), () => {
        small.look([MIRROR.x, MIRROR.y, MIRROR.z]);
        small.do('point');
      });
      later(L(3, -0.1), () => {
        cinders.do('tie');
        tall.look(null);
        small.look(null);
      });
      later(L(4, -0.2), () => {
        go.cinders.go([[0, -0.2]], 0, 0.9);
        box(0, 1.2, 5, 3.1, [0, 1.1, 3.2, 3.8]);
        cinders.do('give');
      });
      later(L(6, -0.1), () => {
        tall.look([0, 1, -0.2]);
        small.look([0, 1, -0.2]);
        cross(tall);
        tall.do('point');
      });
      later(L(7, 0), () => cross(small));
      later(L(8, 0), () => {
        tall.do('laugh');
        small.do('laugh');
        sound('giggle');
        cinders.want = { worry: 0.8 };
        cinders.look([0, 0, 1]);
      });
      // Their hair is too high for the door: sideways, then.
      later(L(9, -0.4), () => {
        cross(tall, false);
        cross(small, false);
        box(1.6, 1.4, 5, 3.3, [2.2, 1.4, 3.4, 4.2]);
        places.chamber.door.rotation.y = -1.7;
        sound('door');
        go.small.go([[2.2, -1.5], [DOORWAY.x, DOORWAY.z + 0.5], [DOORWAY.x, DOORWAY.z - 0.6]], 1.6, 1.7);
        // One after the other.
        later(L(9, 1.7), () => {
          small.group.visible = false;
        });
        later(L(9, 1.4), () => go.tall.go([[0, -1.9], [2.2, -1.5], [DOORWAY.x, DOORWAY.z + 0.6], [DOORWAY.x, DOORWAY.z - 0.4]], 1.6, 1.5));
      });
    },

    // she cried | a fairy | you too | said | pumpkin? | I have | said Pip | mice | said | six | one … six
    fairy() {
      kitchen();
      go.cinders.put(HEARTH.seat[0], HEARTH.seat[1], 0.5);
      cinders.sit = true;
      cinders.settle();
      cinders.want = { worry: 1, lids: 0.7 };
      go.pip.put(2.4, 0.2, -1.3);
      box(-0.6, 1.1, 5.4, 3.2, [-1, 1.1, 3.4, 4]);
      later(L(0, 0.2), () => {
        cinders.do('shake');
        sound('soft');
      });
      later(L(1, 0), () => {
        cast.spark([-0.3, 0.9, -0.3], 16, 1.6);
        sound('tune5');
        go.fairy.put(-0.3, -0.5, -0.5);
        cast.hold('fairy', items.cheese, [0, -0.04, 0.07]);
        items.cheese.visible = false;
        cinders.look([-0.3, 1, -0.5]);
        cinders.want = {};
      });
      later(L(2, -0.1), () => fairy.do('big'));
      later(L(4, -0.1), () => fairy.do('point'));
      later(L(5, -0.3), () => {
        box(0.6, 1.1, 5.6, 3.2, [0.9, 1, 3.6, 4]);
        car.group.visible = true;
        car.grow(0);
        car.seat(false);
        car.group.scale.setScalar(0.5);
        car.group.position.set(1.45, 0, 0.4);
        cast.arc(car.group.scale, { x: 1.35, y: 1.35, z: 1.35 }, 0.7, 0);
        cast.carries([]);
        cast.spark([1.45, 0.6, 0.5], 10);
        pip.look([1.45, 0.5, 0.4]);
        pip.poke(1);
        sound('yip');
      });
      later(L(7, -0.1), () => {
        pip.look(null);
        fairy.do('nod');
      });
      later(L(9, -0.1), () => {
        box(0.9, 0.9, 5.2, 3, [1, 0.9, 3.4, 4]);
        fairy.do('point');
        items.cheese.visible = true;
        // Two eyes and a nose in the dark of the hole.
        mice[0].place(HOLE[0], HOLE[1], -0.7);
        cast.seen(mice[0], true);
        mice[0].set({ lookX: -0.3 });
      });
    },

    // pumpkin to coach | mice to horses | old dress to ball gown | slippers | twelve | said | don't forget
    coach() {
      dim(0.3);
      go.fairy.put(FROM - 2.35, 0.75, 1.2);
      // Side on to the camera, and beside the pumpkin, not before it.
      go.cinders.put(FROM - 1.6, 1.4, 1.35);
      // Beside the fairy and not behind: his ears would be hers.
      go.pip.put(FROM - 3.25, -0.05, 1.3);
      car.group.visible = true;
      car.grow(0);
      car.seat(false);
      car.group.position.set(FROM, 0, ROAD_Z);
      car.group.rotation.y = 1.2;
      mice.forEach((mouse, i) => {
        mouse.place(FROM + 1.1 + (i % 3) * 0.4, ROAD_Z + (i < 3 ? 0.35 : -0.35), -1.6);
        cast.seen(mouse, true);
      });
      box(FROM + 0.1, 1.2, 6, 3.4, [FROM, 1.1, 4, 4.4]);
      later(L(1, -0.2), () => {
        box(FROM + 1.4, 1.1, 6.6, 3.4, [FROM + 1.6, 1.1, 4.6, 4.4]);
        cast.arc(car.group.rotation, { x: 0, y: Math.PI / 2, z: 0 }, 0.6, 0);
        mice.forEach((mouse, i) => {
          later(L(1, i * 0.12), () => {
            cast.spark([mouse.at.x, 0.2, mouse.at.z], 8);
            cast.seen(mouse, false);
            team(cast, i, FROM);
            sound('pop');
          });
        });
        later(L(1, 1.2), () => sound('yip'));
      });
      later(L(2, -0.1), () => {
        box(FROM - 0.9, 1.1, 5, 3.1, [FROM - 1.55, 1, 3.9, 4.4]);
        cast.spark([FROM - 1.6, 0.8, 1.4], 20, 2);
        cast.cloud.at(FROM - 1.6, 1.45, 7, 1.4, 0.5);
        sound('tune5');
        cinders.group.visible = false;
        go.belle.put(FROM - 1.6, 1.4, 0.5);
        belle.do('twirl');
      });
      later(L(3, 0), () => {
        cast.spark([FROM - 1.7, 0.1, 1.6], 8, 0.5);
        cast.spark([FROM - 1.45, 0.1, 1.6], 8, 0.5);
        belle.look([FROM - 1.6, 0, 2.2]);
      });
      later(L(4, -0.2), () => {
        belle.look(null);
        go.belle.go([[FROM - 1.35, 1.4]], -1.6, 0.6);
        fairy.do('point');
      });
      later(L(6, -0.1), () => {
        fairy.do('shake');
        belle.do('nod');
      });
      later(L(6, 1), () => {
        go.belle.go([[FROM - 0.7, 1.6], [FROM - 0.15, 1.35]], 2.6, 1.1);
        later(L(6, 2.2), () => {
          belle.group.visible = false;
          car.seat(true);
          sound('door');
          fairy.do('wave');
        });
      });
    },

    // through the wood | who is that? | they whispered | nobody knew
    drive() {
      dim(0.45);
      car.group.visible = true;
      car.group.position.set(FROM, 0, ROAD_Z);
      car.group.rotation.y = Math.PI / 2;
      car.seat(true);
      for (let i = 0; i < 6; i += 1) team(cast, i, FROM);
      box(FROM + 2, 1.5, 7.4, 4.2, [FROM + 1.6, 1.4, 5, 5]);
      later(L(1, -0.4), () => {
        box(TO + 1.6, 2, 8, 4.6, [TO + 2.6, 2.4, 5.6, 6.4]);
        car.group.position.x = TO;
        car.roll(TO - FROM);
        for (let i = 0; i < 6; i += 1) team(cast, i, TO);
        for (const id of Object.keys(HOUSE_AT)) places.road.light(id);
        cast.spark([CASTLE_AT, 3.6, -1], 18, 2.5);
      });
    },
  };
}
