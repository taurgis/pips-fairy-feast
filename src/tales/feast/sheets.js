/** @file The direction of pages 1 to 5: the kitchen, the sisters, the fairy, the coach and the road. */

import { HEARTH } from './places/hearth.js';
import { DOORWAY, MIRROR } from './places/chamber.js';
import { CASTLE_AT, FROM, HOUSE_AT, ROAD_Z, TO } from './places/road.js';
import { SMALL } from './games/circles.js';
import { team } from './team.js';
import { chores } from './chores.js';
import { whisper } from './whisper.js';

/** Where the mice come from, and where they sit in a row. */
export const HOLE = Object.freeze([2.75, -2.6]);
export const ROW = Object.freeze([-0.25, 0.15, 0.55, 0.95, 1.35, 1.75].map((x) => Object.freeze([x, 1.25])));
/** Where the sisters stand before their mirror. */
export const AT_MIRROR = Object.freeze({ tall: [-1.05, -1.2], small: [1.05, -1.2] });

/** @param {import('./set.js').Toolbox} S */
export function sheets(S) {
  const { cinders, belle, stepmother, tall, small, fairy, prince, king, pip, go, cast, car, items, mice, places, later, box, snap, L, sound, cut, dim } = S;
  const { scrub, ironing, cry } = chores(S);

  /** A sister looks cross, or haughty. */
  const cross = (who, on = true) => Object.assign(who, { cross: on, want: on ? { brow: -0.7, worry: 0.8, lids: 0.4 } : {} });

  /** The kitchen with her at her work, and Pip by the table. */
  function kitchen() {
    go.pip.put(2.9, 0.4, -1.2);
    cast.carries(['lantern']);
  }

  /**
   * One of the sisters turns sideways at the door and shuffles through it.
   * @param {'tall'|'small'} who
   */
  function through(who) {
    const { me } = go[who];
    const from = me.z;
    let k = 0;
    cast.posed((dt) => {
      k = Math.min(1, k + dt);
      me.turn += (Math.PI / 2 - me.turn) * Math.min(1, dt * 10);
      go[who].carried(DOORWAY.x, 0, from - Math.max(0, k - 0.25) * 1.75);
      if (k === 1) cast.actors[who].group.visible = false;
      if (k > 0.5) places.chamber.leave(who);
    });
  }

  return {
    // sweeping, scrubbing | did nothing | by the ashes | Cinderella | the ball
    home() {
      kitchen();
      // A stool beside the warm ashes: that is where she sits in the evening.
      places.hearth.reset(0, { day: true, stool: HEARTH.seat });
      go.cinders.put(-0.3, -0.25, -0.4);
      places.hearth.corner(false);
      go.stepmother.put(2.3, -1.5, -0.5);
      go.tall.put(1.25, -1.75, -0.25);
      go.small.put(3.5, -1.1, -0.75);
      pip.group.visible = false;
      box(0.1, 1.2, 6.4, 3.4, [-0.2, 1.2, 4, 4.4]);
      // Sweeping first, with the broom going to and fro before her; then a picture for each word: on her
      // knees with the brush, and at the table with the iron.
      later(0, () => {
        cinders.do('sweep');
        let t = 0;
        const { broom } = cast.items;
        broom.visible = true;
        cast.posed((dt) => {
          t += dt;
          const { x, z, turn } = go.cinders.me;
          broom.position.set(x, 0, z);
          broom.rotation.set(0, turn + Math.sin(t * 5.4) * 0.45, 0);
        });
        later(L(0, 0.5), () => sound('tick'));
        later(L(0, 1.6), () => sound('tick'));
      });
      later(L(0, 3.3), () => {
        cast.items.broom.visible = false;
        places.hearth.corner(true);
        snap([-0.3, 0.6, 2.8, 1.9], [-0.25, 0.75, 2.1, 2.8]);
        go.cinders.put(0, -1.15, -0.6);
        cinders.stop();
        scrub();
        sound('clink');
      });
      later(L(0, 4.15), () => {
        snap([0.9, 1, 2.6, 1.8], [0.9, 1.05, 2, 2.7]);
        go.cinders.put(0.5, -0.3, 1.2);
        ironing();
        sound('tick');
      });
      later(L(1, -0.1), () => {
        box(1.6, 1.3, 4.6, 3, [2.2, 1.2, 3.2, 4]);
        cross(tall);
        stepmother.do('yawn');
        later(L(1, 1.2), () => small.do('yawn'));
      });
      later(L(2, -0.3), () => {
        cast.posed(null);
        cinders.want = {};
        places.hearth.evening();
        dim(0.65);
        box(-1.2, 1.1, 4.4, 3, [-1.7, 1.1, 3, 3.8]);
        go.cinders.go([[-1.4, -0.7], [HEARTH.seat[0], HEARTH.seat[1]]], 0.35, 1.45);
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
      // Near enough to the middle that a phone holds all of him.
      go.pip.put(-1.75, 0.25, 1.15);
      cast.carries(['lantern']);
      cast.hold('cinders', items.comb, [0, -0.02, 0.08]);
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
        box(0, 1.2, 5, 3.1, [-0.15, 1.15, 3.75, 4]);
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
      // Their hair is too high and their bows too wide for the door: a bump, and sideways, then.
      later(L(8, 0.7), () => {
        cross(tall, false);
        cross(small, false);
        box(1.6, 1.4, 5, 3.3, [2.2, 1.4, 3.4, 4.2]);
        // It opens away from the room, so that nobody walks through the door itself.
        places.chamber.door.rotation.y = 1.7;
        sound('door');
        const front = [DOORWAY.x, DOORWAY.z + 0.65];
        go.small.go([[2.2, -1.4], front], Math.PI, 1.9);
        go.tall.go([[0.3, -1.25], [1.7, -1.15], [2.2, -1.05]], 1.9, 1.6);
        const bump = (who) => () => {
          who.do('gasp');
          sound('boing');
        };
        later(L(8, 1.7), bump(small));
        later(L(8, 2.2), () => through('small'));
        later(L(8, 3), () => go.tall.go([front], Math.PI, 1.5));
        later(L(8, 3.8), bump(tall));
        later(L(8, 4.3), () => through('tall'));
      });
    },

    // she cried | a fairy | you too | said | pumpkin? | I have | said Pip | mice | said | six | one … six
    fairy() {
      kitchen();
      places.hearth.reset(0.18, { stool: HEARTH.seat });
      go.cinders.put(HEARTH.seat[0], HEARTH.seat[1], 0.5);
      cinders.sit = true;
      go.pip.put(2.4, 0.2, -1.3);
      box(-0.6, 1.1, 5.4, 3.2, [-1, 1.1, 3.4, 4]);
      cry();
      later(L(1, 0), () => {
        cast.spark([-0.3, 0.9, -0.3], 16, 1.6);
        sound('tune5');
        go.fairy.put(-0.3, -0.5, -0.5);
        cast.hold('fairy', items.cheese, [0, -0.04, 0.07]);
        items.cheese.visible = false;
        cinders.look([-0.3, 1, -0.5]);
        cast.posed(null);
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
      go.fairy.put(FROM - 2.45, 0.3, 0.75);
      // Side on to the camera, and beside the pumpkin, not before it.
      go.cinders.put(FROM - 1.55, 1.15, 1.35);
      // On the other side: he would stand in one row with the two of them, or before her slippers.
      go.pip.put(FROM + 1.85, -0.1, -1.2);
      car.group.visible = true;
      car.grow(0);
      // As large as the game begins, or it would shrink before it swells.
      car.group.scale.setScalar(SMALL);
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
      // The camera is on her before anything happens.
      later(L(2, -0.9), () => box(FROM - 1.9, 0.95, 3.4, 2.4, [FROM - 1.95, 0.95, 2.6, 3.2]));
      // Sparks from her feet upward, and then she stands there in gold.
      [0.1, 0.4, 0.7, 1].forEach((y, i) => {
        later(L(2, i * 0.22), () => {
          cast.spark([FROM - 1.95, y, 1.3], 9, 0.8);
          sound(`tune${i + 2}`);
        });
      });
      later(L(2, 0.8), () => {
        cast.cloud.at(FROM - 1.95, 1.2, 7, 1.4, 0.5);
        cinders.group.visible = false;
        go.belle.put(FROM - 1.95, 1.1, 0.15);
        belle.do('twirl');
      });
      // At her feet: she lifts her hem, and there they are.
      later(L(3, -0.2), () => {
        box(FROM - 1.95, 0.24, 2.3, 1.4, [FROM - 1.95, 0.28, 1.5, 1.8]);
        belle.do('lift');
        belle.look([FROM - 1.95, 0, 2]);
      });
      for (const plus of [0.6, 1.4, 2.2]) {
        later(L(3, plus), () => {
          // Beside them, not on them: a spark over glass would hide it.
          for (const side of [-1, 1]) cast.spark([FROM - 1.92 + side * 0.42, 0.12, 1.25], 2, 0.25);
          sound('clink');
        });
      }
      later(L(4, -0.2), () => {
        belle.look(null);
        box(FROM - 1.1, 0.85, 5, 3.1, [FROM - 1.75, 0.75, 3.9, 4.4]);
        go.belle.go([[FROM - 1.8, 1.65]], -1.6, 0.6);
        fairy.do('point');
      });
      later(L(6, -0.1), () => {
        fairy.do('shake');
        belle.do('nod');
      });
      // One more wave of the wand, and she is inside: nobody climbs through a wheel.
      later(L(6, 1.2), () => {
        fairy.do('point');
        belle.do('wave');
      });
      later(L(6, 2.2), () => {
        cast.spark([FROM - 1.8, 0.8, 1.7], 24, 1.8);
        cast.cloud.at(FROM - 1.8, 1.75, 7, 1.3, 0.5);
        belle.group.visible = false;
        car.seat(true);
        box(FROM, 1.1, 3.2, 2.6, [FROM, 1.1, 2.6, 3.4]);
        sound('tune5');
      });
      // Close to the window: there she is, and she looks at us.
      later(L(6, 2.9), () => box(FROM - 0.05, 1.25, 2.5, 1.9, [FROM - 0.05, 1.25, 2, 2.4]));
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
        box(TO - 0.4, 1, 5.4, 3.2, [TO - 1, 1.1, 4, 5]);
        car.group.position.x = TO;
        car.roll(TO - FROM);
        for (let i = 0; i < 6; i += 1) team(cast, i, TO);
        for (const id of Object.keys(HOUSE_AT)) places.road.light(id);
        places.road.watch(TO);
        cast.spark([CASTLE_AT, 3.6, -1], 18, 2.5);
        whisper(S);
      });
      // Nobody knew: the two shake their heads, and the castle comes into the picture.
      later(L(3, -0.3), () => {
        cast.posed(null);
        box(TO + 0.9, 1.8, 8, 4.4, [TO + 0.4, 2.1, 6, 6.4]);
        for (const who of ['baker', 'hatter']) {
          cast.actors[who].want = {};
          cast.actors[who].do('shake');
        }
      });
    },
  };
}
