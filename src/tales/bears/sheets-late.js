/**
 * @file The direction of pages 8 to 13: the walk, the bears come home, the dream, upstairs, the wolf under his
 * tree and the mended chair, and new porridge for everybody. See sheets.js.
 */

import { BEARIES } from './cast.js';
import { BEDS, CHAIRS, DOORWAY, ROOM } from './places/home.js';
import { DOOR, MOSS, UPPER } from './places/front.js';
import { LANE, TREE } from './places/path.js';
import { AT_TABLE, KITCHEN, KITCHEN_TALL, UPSTAIRS, UPSTAIRS_TALL } from './sheets.js';
import { SEAT } from './things.js';

/** Where the bears start their walk, from the left. */
const WALK_FROM = Object.freeze({ b1: -3.15, b2: 1.3, b3: -0.75 });
/** Where the bears stand at the beds, and below the dream. */
const AT_BEDS = Object.freeze({ b1: [-1.45, 0.45], b2: [-0.1, 0.5], b3: [1.2, 0.45] });
const DREAMERS = Object.freeze({ b1: [-1.4, 0.55], b2: [0.25, 0.6], b3: [1.75, 0.55] });
/** Where the chair stands when it is mended, and where Goldilocks holds its leg. */
export const MEND = Object.freeze([0.9, 0.35]);

/** @param {import('./set.js').Toolbox} S */
export function lateSheets(S) {
  const { pip, wolf, goud, b1, b2, b3, cast, things, go, later, box, cut, L, places, sound } = S;
  const bears = { b1, b2, b3 };
  const { home, front, path } = places;

  /** All three go on four paws to places along the path. */
  const march = (to, speed, turn = 1.57) => {
    for (const who of BEARIES) {
      bears[who].four = true;
      go[who].go([[to[who], LANE]], turn, speed[who] ?? 0.9);
    }
  };

  return {
    // in the wood | boem | stap | trippel | cold enough | said the small one | I think so | said the large one | home
    walk() {
      for (const who of BEARIES) {
        go[who].put(WALK_FROM[who], LANE, 1.57);
        bears[who].four = true;
      }
      box(-0.7, 0.95, 7, 3, [-0.7, 0.95, 6.2, 3.3]);
      later(L(0, 0.2), () => {
        for (const who of BEARIES) bears[who].do('sniff');
        sound('sniff');
      });
      // After the game they come together and stop to think about the porridge.
      later(L(4, -0.8), () => {
        // They turn to each other.
        const mid = (go.b1.me.x + go.b2.me.x) / 2;
        for (const who of BEARIES) {
          bears[who].four = false;
          bears[who].want = {};
          go[who].face(go[who].me.x < mid ? 1.15 : -1.15);
        }
      });
      later(L(4, -0.1), () => {
        b1.look([go.b3.me.x, 0.6, LANE]);
        b2.look([go.b3.me.x, 0.6, LANE]);
        b3.look([go.b1.me.x, 1.8, LANE]);
        b3.do('scratch');
      });
      later(L(6, -0.1), () => b1.do('nod'));
      later(L(8, -0.2), () => {
        b1.do('point');
        sound('grunt');
      });
      later(L(8, 1), () => {
        for (const who of BEARIES) bears[who].look(null);
        march({ b1: 6.2, b3: 7.6, b2: 8.9 }, { b1: 0.9, b2: 1.1, b3: 1 });
      });
    },

    // home | porridge? x3 | all gone | chair? x3 | broken
    home() {
      cast.set(1);
      things.bowls.b1.userData.left(0.6);
      things.bowls.b2.userData.left(0.55);
      things.bowls.b3.userData.left(0);
      cast.seats('broken');
      const way = { b1: [[3.75, -1.3], [0.5, -1.25], AT_TABLE.b1], b2: [[3.75, -1.3], [0.6, -1.25], [AT_TABLE.b2[0] + 0.15, AT_TABLE.b2[1]]], b3: [[3.75, -1.3], AT_TABLE.b3] };
      home.door(1, true);
      BEARIES.forEach((who, i) => {
        go[who].put(DOORWAY[0], -1.7, -1.57);
        bears[who].group.visible = false;
        later(0.15 + i, () => {
          bears[who].group.visible = true;
          go[who].go(way[who].slice(1), 0, who === 'b1' ? 2 : 2.2);
        });
      });
      later(3.4, () => {
        home.door(0);
        sound('door');
      });
      box(0.3, 1.4, 8, 3.4, [-1.1, 1.35, 4, 3.3]);
      later(L(0, 1.7), () => box(...KITCHEN, [...KITCHEN_TALL]));
      // The bowls are brought by the child (who.js); then the chair.
      later(L(8, -0.2), () => {
        box(0.1, 1.3, 6.4, 3.2, [0.3, 1.25, 4.5, 3.4]);
        for (const who of BEARIES) bears[who].look([CHAIRS.b3[0], 0.2, 0.4]);
      });
      // And each of them asks after the chair, the large one first.
      for (const [n, who, how, noise] of /** @type {const} */ ([[8, 'b1', 'rumble', 'growl'], [10, 'b2', 'mumble', 'soft'], [12, 'b3', 'squeak', 'squeak'], [14, 'b3', 'empty', 'soft']])) {
        later(L(n, -0.1), () => {
          bears[who].do(how);
          sound(noise);
        });
      }
      // And then three bears look up at the ceiling.
      later(L(14, 1.5), () => {
        for (const who of BEARIES) bears[who].look([go[who].me.x, 4.5, -1]);
      });
    },

    // dreaming | the large bear | the middle | the small | slept on
    dream() {
      cast.lie('b3');
      home.covers.b3.flatly.visible = false;
      home.covers.b3.hump.visible = true;
      for (const who of BEARIES) {
        go[who].put(...DREAMERS[who], 0);
        bears[who].look([BEDS.b3.x, ROOM.up + 1, 0]);
      }
      box(0.45, 2.85, 6.4, 6.1, [0.75, 2.9, 4.4, 6.3]);
      later(L(0, 0.2), () => sound('snore'));
      later(L(4, -0.2), () => {
        goud.asleep = true;
        go.goud.me.x += 0.06;
        goud.group.position.x = go.goud.me.x;
        sound('snore');
      });
    },

    // up the stairs | bed? large | bed? middle | bed? small | there she is | eyes open | three bears | out of bed | window | into the wood
    upstairs() {
      const { up } = ROOM;
      cast.lie('b3');
      home.covers.b3.flatly.visible = false;
      home.covers.b3.hump.visible = true;
      // Up the stairs one by one, the small one first: it has furthest to go, so nobody has to pass.
      for (const [who, after, speed] of /** @type {const} */ ([['b3', 0.1, 1.8], ['b2', 1.1, 1.6], ['b1', 2.2, 1.45]])) {
        go[who].put(-4.3, 0.35, 1.57, up);
        bears[who].group.visible = false;
        later(after, () => {
          bears[who].group.visible = true;
          go[who].go([AT_BEDS[who]], who === 'b3' ? 1.1 : 0, speed);
          sound('creak');
        });
      }
      box(...UPSTAIRS, [...UPSTAIRS_TALL]);
      const at = (who, n, how, noise, look) => {
        later(L(n, -0.3), () => {
          go[who].face(Math.atan2(look - AT_BEDS[who][0], -1));
          bears[who].look([look, up + 0.6, -0.5]);
        });
        later(L(n, -0.05), () => {
          bears[who].do(how);
          sound(noise);
        });
      };
      at('b1', 1, 'rumble', 'growl', BEDS.b1.x);
      at('b2', 3, 'mumble', 'soft', BEDS.b2.x);
      at('b3', 5, 'peer', 'squeak', BEDS.b3.x);
      later(L(7, -0.2), () => {
        b3.do('point');
        b1.look([BEDS.b3.x, up + 0.6, -0.5]);
        b2.look([BEDS.b3.x, up + 0.6, -0.5]);
        go.b1.face(1.3);
        go.b2.face(1.1);
        sound('squeak');
        box(0.5, up + 1.05, 6.2, 3, [1.05, up + 1, 4.7, 3.2]);
      });
      later(L(8, -0.2), () => {
        goud.asleep = false;
        goud.do('gasp');
      });
      later(L(9, -0.2), () => {
        for (const who of BEARIES) bears[who].do('startle');
        cast.sound('boing');
        goud.spot.visible = false;
        cast.seat(BEDS.b3.x + 0.1, -0.45, BEDS.b3.high, up, -0.4);
        home.covers.b3.hump.visible = false;
      });
      // Hop out of bed, hop to the window, hop through it.
      later(L(10, -0.1), () => {
        cast.rise();
        goud.spot.visible = true;
        cast.arc(goud.group.position, { x: 3.0, y: up, z: -0.35 }, 0.55, 0.7);
        sound('boing');
      });
      later(L(11, -0.2), () => {
        home.window(true);
        go.goud.face(2.6);
        cast.arc(goud.group.position, { x: 3.75, y: up + 0.95, z: -1.5 }, 0.5, 0.5);
        sound('boing');
        for (const who of BEARIES) bears[who].look([3.75, up + 1, -1.5]);
      });
      later(L(11, 0.45), () => {
        goud.group.visible = false;
        cut('front', [0.9, 1.9, 6.4, 4.2], [0.9, 1.9, 4.4, 4.4]);
        front.upper(true);
        front.chair(true);
        for (const who of BEARIES) bears[who].group.visible = false;
        go.pip.put(-0.6, 0.95, 1.5);
        cast.sit('pip');
        pip.look([UPPER[0], UPPER[1], UPPER[2]]);
      });
      later(L(11, 0.8), () => {
        go.goud.put(UPPER[0], UPPER[2] + 0.1, 0.3, UPPER[1] - 0.4);
        goud.spot.visible = false;
        cast.arc(goud.group.position, { x: MOSS[0], y: 0.16, z: MOSS[1] }, 0.75, 0.6);
      });
      later(L(11, 1.55), () => {
        // Soft moss: she lands with a puff and bounces up again.
        cast.fx.dust(MOSS[0], MOSS[1], 1.3, 0.1);
        sound('puff');
        go.goud.put(MOSS[0], MOSS[1], 1.3);
        goud.spot.visible = true;
        goud.hop(0.25);
      });
      later(L(12, 0.2), () => {
        go.goud.go([[3.2, 0.3], [8, 0.6]], 1.57, 1.7);
        pip.look([8, 0.8, 0.6]);
        box(1.3, 1.6, 7.4, 3.8, [1.4, 1.5, 5.6, 4]);
      });
    },

    // under a tree | had you asked | no | softly | that evening | sorry | said she | mend | Pip's hammer | tik tik tik | now it is right | said
    sorry() {
      go.wolf.put(TREE[0] - 0.45, TREE[1] + 0.55, -1.25);
      cast.sit('wolf');
      go.goud.put(-4, LANE, 1.57);
      go.pip.put(-5, LANE + 0.45, 1.57);
      box(0.6, 1.15, 6.6, 3.2, [1, 1.15, 3.9, 3.4]);
      later(0.1, () => {
        go.goud.go([[TREE[0] - 2, LANE]], 1.4, 1.5);
        go.pip.go([[TREE[0] - 3, LANE + 0.5]], 1.3, 1.6);
      });
      later(L(1, -0.4), () => {
        wolf.look([go.goud.me.x, 1, LANE]);
        goud.look([TREE[0], 1.4, TREE[1]]);
      });
      later(L(1), () => wolf.perk?.());
      later(L(2, -0.3), () => {
        goud.look([go.goud.me.x + 0.4, 0, LANE + 1]);
        goud.want = { ...goud.want, pitch: 0.22 };
        goud.do('shake');
      });
      // That evening, at the door of the bears.
      later(L(4, -0.5), () => {
        cast.sit('wolf', false);
        wolf.group.visible = false;
        cut('front', [0, 1.45, 5.6, 3.5], [0, 1.4, 3.4, 3.7]);
        path.reset();
        front.night(true);
        front.chair(true);
        front.door(0, true);
        goud.want = { upLz: 0.3, upRz: 0.3 };
        go.goud.put(DOOR.x + 0.6, -0.35, 2.7);
        go.pip.put(1.35, 0.35, -1.25);
        cast.sit('pip');
        goud.look([DOOR.x, 1.2, -2]);
      });
      later(L(4, 1.2), () => {
        goud.do('point');
        sound('knock');
        front.knock();
      });
      later(L(5, -0.5), () => {
        front.door(1);
        sound('door');
        go.b1.put(DOOR.x - 0.1, -1.75, 0.3);
        go.b1.go([[DOOR.x - 0.1, -1.2]], 0.5, 0.7);
      });
      later(L(5, -0.1), () => {
        goud.want = { ...goud.want, pitch: 0.2 };
        b1.look([DOOR.x + 0.6, 0.8, -0.35]);
      });
      later(L(7, -0.1), () => {
        goud.want = { upLz: 0.3, upRz: 0.3 };
        goud.look([DOOR.x, 1.4, -1.2]);
        b1.do('nod');
      });
      // Inside, with the chair before them: one leg is still loose.
      later(L(8, -0.4), () => {
        cut('home', [1.1, 1.05, 4.6, 2.8], [MEND[0], 1, 3, 2.9]);
        home.night(true);
        home.door(0, true);
        front.night(false);
        cast.set(0);
        cast.seats();
        const c = things.chairs.b3;
        c.position.set(MEND[0], 0, MEND[1]);
        go.goud.put(MEND[0] - 0.82, MEND[1] + 0.1, 1.2);
        cast.seat(MEND[0] - 0.82, MEND[1] + 0.1, 0, 0, 1.2);
        go.pip.put(MEND[0] + 1.25, MEND[1] + 0.25, -1.4);
        cast.sit('pip');
        go.b3.put(MEND[0] + 0.3, -0.75, -0.2);
        go.b1.put(-1.7, -0.6, 0.6);
        go.b2.put(-0.55, -0.7, 0.5);
        pip.look([MEND[0], 0.6, MEND[1]]);
        for (const who of BEARIES) bears[who].look([MEND[0], 0.4, MEND[1]]);
      });
      // After the game: the small one sits down, waits, and it holds.
      later(L(12, -1.4), () => {
        things.hammer.visible = false;
        cast.rise();
        go.goud.put(MEND[0] - 0.85, MEND[1] + 0.15, 1.3);
        go.b3.go([[MEND[0], MEND[1] + 0.45]], 0, 0.8);
      });
      later(L(12, -0.2), () => {
        go.b3.put(MEND[0], MEND[1] + 0.05, 0);
        b3.seat = SEAT.b3;
        b3.sit = true;
        sound('creak');
      });
      later(L(12, 0.9), () => {
        b3.do('cheer');
        sound('giggle');
        goud.do('laugh');
      });
    },

    // new porridge | said the large one | enough | Pip gets a pan | sleep well bears | Goldilocks | and you | sleep
    supper() {
      home.night(true);
      home.attic(false);
      cast.set(0);
      cast.seats();
      things.chairs.b3.userData.seat.add(things.patch);
      things.patch.visible = true;
      things.patch.position.set(0, 0.045, 0);
      things.pot.visible = true;
      things.pot.position.set(-0.2, 0, 0.45);
      things.ladle.visible = true;
      things.ladle.position.set(-0.2, 0.5, 0.45);
      go.b1.put(-1.45, 0.1, 0.8);
      go.b2.put(-0.8, -1.15, 0.15);
      go.b3.put(0.85, 0.1, -0.8);
      go.goud.put(0.75, -1.05, -0.3);
      go.pip.put(1.8, 0.55, -1.2);
      cast.sit('pip');
      box(0, 1.15, 5.2, 2.9, [0.05, 1.15, 4.4, 3.1]);
      later(L(0, -0.2), () => {
        b1.look([-0.2, 0.6, 0.45]);
        b1.do('point');
      });
      later(L(3, -0.1), () => {
        cast.carries(['hanky', 'porridge']);
        sound('pop');
        pip.hop(0.2);
        cast.fx.stars([1.8, 1.1, 0.55], 10);
      });
      later(L(3, 1.2), () => sound('yip'));
      // Upstairs they sleep, one in each bed.
      later(L(4, -0.6), () => {
        cut('home', [...UPSTAIRS], [-0.25, ROOM.up + 1.05, 6.6, 3.4]);
        home.attic(true);
        for (const who of BEARIES) {
          cast.tuck(who);
          home.covers[who].hump.visible = true;
          home.covers[who].flatly.visible = false;
        }
        goud.group.visible = false;
        cast.sit('pip', false);
        go.pip.put(3.9, 0.35, -1.6, ROOM.up);
        cast.sit('pip');
        sound('snore');
      });
      // Goldilocks goes home, waving.
      later(L(5, -0.5), () => {
        cut('front', [0.6, 1.3, 6, 3.4], [0.2, 1.3, 3.8, 3.6]);
        cast.stash();
        front.night(true);
        front.mended(true);
        front.door(0, true);
        for (const who of BEARIES) bears[who].group.visible = false;
        go.pip.put(1.6, 0.5, -0.7);
        cast.sit('pip');
        go.goud.put(0, 0.35, -1.2);
        goud.do('wave');
        go.goud.go([[-2.6, 1.35], [-5.5, 2]], -1.6, 0.7);
      });
      later(L(6, -0.1), () => {
        pip.look([0, 1.4, 6]);
        pip.poke(1);
      });
      later(L(7, 0.3), () => {
        pip.look(null);
        pip.setPose(null);
        sound('snore');
      });
    },
  };
}
