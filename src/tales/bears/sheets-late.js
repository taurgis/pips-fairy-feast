/**
 * @file The direction of pages 8 to 11: the walk, the bears come home, the dream and upstairs. See sheets.js
 * and sheets-end.js.
 */

import { GOUD_SIZE } from '../../render/figures/goldilocks.js';
import { ease } from '../../render/figures/shapes.js';
import { BEARIES } from './cast.js';
import { BEDS, DOORWAY, ROOM, ATTIC_WINDOW } from './places/home.js';
import { MOSS, UPPER } from './places/front.js';
import { LANE } from './places/path.js';
import { AT_TABLE, KITCHEN, KITCHEN_TALL, UPSTAIRS, UPSTAIRS_TALL } from './sheets.js';
import { PIECES } from './who.js';

/** Where the bears start their walk, from the left. */
const WALK_FROM = Object.freeze({ b1: -2.85, b2: 1.5, b3: -0.45 });
/** Where the bears stand at the beds, and below the dream. */
const AT_BEDS = Object.freeze({ b1: [-1.45, 0.45], b2: [0.4, 0.5], b3: [1.35, 0.5] });
const DREAMERS = Object.freeze({ b1: [-1.4, 0.55], b2: [0.25, 0.6], b3: [1.75, 0.55] });

/**
 * Hop, through the round window: head and arms first, her boots last, and a little smaller so that she fits.
 * @param {ReturnType<typeof import('./cast.js').createCast>} cast
 */
function dive(cast) {
  const goud = /** @type {any} */ (cast.actors.goud);
  const [x, y, z] = ATTIC_WINDOW;
  const { position, rotation, scale } = goud.group;
  const turn = rotation.y;
  goud.flying = true;
  goud.spot.visible = false;
  goud.look(null);
  goud.want = { mouth: 0.5, upLx: 2.9, upRx: 2.9, headP: -0.5 };
  cast.sound('boing');
  // Up and over on to her tummy in the air, her head to the window, and then straight on through it. She goes
  // along the line from who looks to the window, so that she is seen to go into its middle.
  cast.arc(position, { x: x - 0.25, y: y + 0.08, z: -0.2 }, 0.55, cast.calm() ? 0 : 0.3, (k) => {
    rotation.x = (-Math.PI / 2) * ease(k * 1.25);
    rotation.y = turn + (Math.PI - turn) * ease(k * 1.25);
    scale.setScalar(GOUD_SIZE * (1 - 0.18 * k));
    if (k >= 1) cast.arc(position, { x, y, z: z - 1.5 }, 0.45, 0);
  });
}

/**
 * Out of the gable window: head first and on her tummy in the air, and then her feet swing under her on the
 * way down, so that she lands on them in the moss.
 * @param {ReturnType<typeof import('./cast.js').createCast>} cast
 */
function out(cast) {
  const goud = /** @type {any} */ (cast.actors.goud);
  const [x, y, z] = UPPER;
  const { position, rotation, scale } = goud.group;
  /** The middle of her, which is what is thrown; half of her height in the world. */
  const middle = { x, y, z: z - 0.7 };
  const half = 0.76;
  const place = (tip, size) => {
    position.set(middle.x, middle.y - half * size * Math.cos(tip), middle.z - half * size * Math.sin(tip));
    rotation.set(tip, 0, 0);
    scale.setScalar(GOUD_SIZE * size);
  };
  cast.go.goud.put(x, z, 0, y);
  goud.flying = true;
  goud.spot.visible = false;
  goud.want = { mouth: 0.6, upLx: 2.9, upRx: 2.9, headP: -0.5 };
  place(Math.PI / 2, 0.82);
  cast.arc(middle, { x, y: y + 0.05, z: z + 0.8 }, 0.45, 0.01, (k) => {
    place(Math.PI / 2, 0.82);
    if (k >= 1) cast.arc(middle, { x: MOSS[0], y: 0.16 + half, z: MOSS[1] }, 0.65, 0.3, (j) => place((Math.PI / 2) * (1 - ease(j)), 0.82 + 0.18 * j));
  });
}

/** @param {import('./set.js').Toolbox} S */
export function lateSheets(S) {
  const { pip, goud, b1, b2, b3, cast, things, go, later, box, cut, L, places, sound } = S;
  const bears = { b1, b2, b3 };
  const { home, front } = places;

  /** All three go on four paws to places along the path. */
  const march = (to, speed, whom = BEARIES) => {
    for (const who of whom) {
      bears[who].four = true;
      go[who].go([[to[who], LANE]], 1.57, speed[who]);
    }
  };

  return {
    // in the wood | boem | stap | trippel | cold enough | said the small one | I think so | said the large one | home
    walk() {
      for (const who of BEARIES) {
        go[who].put(WALK_FROM[who], LANE, 1.57);
        bears[who].four = true;
        // The page opens on four paws, not on the way there.
        bears[who].settle();
      }
      box(-0.35, 0.95, 7.2, 3, [-0.3, 1.7, 6.5, 3.3]);
      later(L(0, 0.2), () => {
        for (const who of BEARIES) bears[who].do('sniff');
        sound('sniff');
      });
      // After the game they come together, up on their hind legs, and stop to think about the porridge.
      later(L(4, -0.8), () => {
        const mid = go.b3.me.x;
        const to = { b1: mid - 1.35, b2: mid + 1.25 };
        for (const who of BEARIES) {
          bears[who].four = false;
          bears[who].want = {};
        }
        for (const who of /** @type {const} */ (['b1', 'b2'])) {
          go[who].go([[to[who], LANE]], who === 'b1' ? 1.15 : -1.15, Math.max(0.8, Math.abs(to[who] - go[who].me.x) / 1.3));
        }
        go.b3.face(-1.15);
        // On a telephone the picture comes near, to the three of them.
        box(-0.35, 0.95, 7.2, 3, [mid, 1.3, 4.3, 3.2]);
        b1.look([mid, 0.6, LANE]);
        b2.look([mid, 0.6, LANE]);
        b3.look([to.b1, 1.8, LANE]);
      });
      // Who speaks turns to us.
      later(L(4, -0.1), () => {
        b3.do('scratch');
        go.b3.face(-0.45);
        b3.look([go.b3.me.x, 1.2, 8]);
      });
      later(L(6, -0.2), () => {
        go.b1.face(0.4);
        b1.look([go.b1.me.x, 1.7, 8]);
        b3.look([go.b1.me.x, 1.8, LANE]);
      });
      later(L(6, -0.1), () => b1.do('nod'));
      later(L(8, -0.2), () => {
        go.b1.face(1.15);
        b1.look(null);
        b1.do('point');
        sound('grunt');
      });
      later(L(8, 1), () => {
        for (const who of BEARIES) bears[who].look(null);
        box(-0.35, 0.95, 7.2, 3, [-0.3, 1.7, 6.5, 3.3]);
        march({ b3: 7.6, b2: 8.9 }, { b2: 1.1, b3: 1 }, ['b2', 'b3']);
      });
      // The large one is long on four paws: he lets the small one get ahead before he goes down.
      later(L(8, 2.4), () => march({ b1: 6.2 }, { b1: 0.9 }, ['b1']));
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
        box(-0.7, 1.3, 6, 3.2, [-0.45, 1.15, 5.5, 3.3]);
        for (const who of BEARIES) bears[who].look([PIECES[0], 0.2, PIECES[1]]);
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
      // Downstairs it is still as they found it.
      cast.set(1);
      things.bowls.b1.userData.left(0.6);
      things.bowls.b2.userData.left(0.55);
      things.bowls.b3.userData.left(0);
      cast.seats('broken');
      for (const who of BEARIES) {
        go[who].put(...DREAMERS[who], 0);
        bears[who].look([BEDS.b3.x, ROOM.up + 1, 0]);
      }
      box(0.45, 2.95, 6.4, 6.3, [0.75, 3, 4.4, 6.4]);
      later(L(0, 0.2), () => sound('snore'));
      later(L(4, -0.2), () => {
        goud.asleep = true;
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
      // Who speaks turns to us, and looks at his bed before and after.
      const at = (who, n, how, noise, look) => {
        const bed = [look, up + 0.6, -0.5];
        later(L(n, -0.3), () => {
          go[who].face(Math.sign(look - AT_BEDS[who][0]) * 0.5);
          bears[who].look(bed);
        });
        later(L(n, -0.05), () => {
          bears[who].do(how);
          sound(noise);
        });
        later(L(n, 0.35), () => bears[who].look([go[who].me.x, up + 1.5, 6]));
        later(L(n + 2, -0.5), () => bears[who].look(bed));
        // And round again to the others, for the next one's turn.
        if (who !== 'b3') later(L(n + 2, -0.2), () => go[who].face(0.55));
      };
      at('b1', 1, 'rumble', 'growl', BEDS.b1.x);
      at('b2', 3, 'mumble', 'soft', BEDS.b2.x);
      at('b3', 5, 'squeak', 'squeak', BEDS.b3.x);
      later(L(7, -0.2), () => {
        // His face to us, and an arm out to where she lies.
        b3.want = { upLx: 0.3, upLz: 1.5, elL: 0.05, mouth: 0.5 };
        go.b3.face(0.35);
        b3.look([b3.group.position.x, up + 1.2, 6]);
        b1.look([BEDS.b3.x, up + 0.6, -0.5]);
        b2.look([BEDS.b3.x, up + 0.6, -0.5]);
        go.b1.face(1.3);
        go.b2.face(1.1);
        sound('squeak');
        box(0.5, up + 1.05, 6.2, 3, [0.75, up + 1, 5.4, 3.3]);
      });
      later(L(8, -0.2), () => {
        b3.want = {};
        b3.look([BEDS.b3.x, up + 0.6, -0.5]);
        goud.asleep = false;
        goud.want = { wide: 1.2, brow: 1, mouth: 0.6 };
        goud.look([BEDS.b1.x, up + 1, 0.5]);
      });
      later(L(9, -0.2), () => {
        for (const who of BEARIES) bears[who].do('startle');
        cast.sound('boing');
        goud.spot.visible = false;
        cast.seat(BEDS.b3.x + 0.1, -0.45, BEDS.b3.high, up, -0.4);
        // She has thrown it back: it lies flat under her.
        home.covers.b3.hump.visible = false;
        home.covers.b3.flatly.visible = true;
        // Such a fright: eyes wide, mouth open, hands up, and for a moment she holds quite still.
        goud.want = { wide: 1.3, brow: 1.2, mouth: 1, upLx: 1.6, upRx: 1.6, elL: 1.6, elR: 1.6, upLz: 1.4, upRz: 1.4, twL: 0.6, twR: 0.6 };
      });
      // A low hop out of bed, the window swings open, and she dives through it.
      later(L(10, -0.1), () => {
        cast.rise();
        goud.want = { wide: 1, brow: 1, mouth: 0.6, upLx: 0.8, upRx: 0.8, upLz: 0.4, upRz: 0.4 };
        // On a telephone the picture goes along to the window, and still holds the large bear.
        box(0.5, up + 1.05, 6.2, 3, [1.3, up + 1, 6.4, 3.5]);
        cast.arc(goud.group.position, { x: 2.35, y: up, z: 0.4 }, 0.6, 0.55);
        sound('boing');
      });
      later(L(11, -0.5), () => {
        home.window(true);
        goud.spot.visible = true;
        go.goud.face(2.5);
        sound('creak');
        for (const who of BEARIES) bears[who].look([ATTIC_WINDOW[0], ATTIC_WINDOW[1], ATTIC_WINDOW[2]]);
      });
      later(L(11, 0.05), () => dive(cast));
      later(L(11, 1.15), () => {
        goud.group.visible = false;
        goud.flying = false;
        goud.want = {};
        goud.group.rotation.set(0, 0, 0);
        goud.group.scale.setScalar(GOUD_SIZE);
        cut('front', [0.7, 1.95, 6.4, 4.4], [0.7, 1.95, 4.4, 4.5]);
        front.upper(true);
        for (const who of BEARIES) bears[who].group.visible = false;
        go.pip.put(-0.6, 0.95, 1.5);
        cast.sit('pip');
        pip.look([UPPER[0], UPPER[1], UPPER[2]]);
      });
      later(L(11, 1.4), () => {
        if (!cast.calm()) out(cast);
      });
      later(L(11, 2.55), () => {
        goud.flying = false;
        goud.want = {};
        goud.group.rotation.set(0, 0, 0);
        goud.group.scale.setScalar(GOUD_SIZE);
        // Soft moss: she lands with a puff and bounces up again.
        cast.fx.dust(MOSS[0], MOSS[1], 1.3, 0.1);
        sound('puff');
        go.goud.put(MOSS[0], MOSS[1], 1.3);
        goud.spot.visible = true;
        goud.hop(0.25);
      });
      // Up again, one look and a wave back, and off she runs: only once she has landed.
      later(L(11, 2.9), () => {
        go.goud.face(-0.25);
        goud.look([-0.6, 1, 4]);
        goud.do('wave');
      });
      later(Math.max(L(12, 0.2), L(11, 3.75)), () => {
        goud.look(null);
        go.goud.go([[3.2, 0.3], [8, 0.6]], 1.57, 2.6);
        pip.look([8, 0.8, 0.6]);
        box(1.3, 1.6, 7.4, 3.8, [1.4, 1.5, 5.6, 4]);
      });
    },
  };
}
