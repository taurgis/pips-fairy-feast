/**
 * @file The direction of page 8: the feast in the house that is theirs now, and everybody to bed.
 */

import { RIDGE } from './places/yard.js';
import { BENCH, FIRE, MAT, STRAW } from './places/inside.js';
import { LANTERN } from './spots.js';

const FOUR = /** @type {const} */ (['donkey', 'dog', 'cat', 'cock']);
/** Who sits where on the bench, and how each is turned. */
const SEATED = /** @type {const} */ ([['cat', 0.55, 0.2], ['cock', 1.15, 0], ['dog', 1.75, -0.2]]);

/**
 * @param {import('./set.js').Toolbox} S
 * @param {(at: readonly number[]) => void} lantern puts the pumpkin on its stump
 */
export function sheetsFeast(S, lantern) {
  const { donkey, dog, cat, cock, pip, go, cast, fx, places, later, box, L, sound, dim, cut } = S;

  return {
    // at the table | as if hungry | a place to sleep | cat by fire | dog by door | donkey in straw |
    // cock on the roof | light out
    feast() {
      const { inside, yard } = places;
      inside.reset();
      cast.carries([]);
      go.donkey.put(-0.75, -0.6, 1.3);
      // The three small ones side by side on the bench behind the table, looking over their supper at us.
      SEATED.forEach(([who, x, turn]) => {
        go[who].put(x, BENCH.at[1], turn, BENCH.seat);
        cast.actors[who].sit = true;
        cast.actors[who].settle();
      });
      go.pip.put(-2.15, 0.55, 1.25);
      box(0.2, 1.15, 6.6, 3.4, [0.2, 1.15, 5.9, 4.4]);
      // As if they had not eaten for a week: one head after another, down and up, without a pause.
      for (let i = 0; i < 22; i += 1) {
        const who = FOUR[i % 4];
        later(L(0, 0.2 + i * 0.34), () => {
          /** @type {any} */ (cast.actors[who]).want = who === 'donkey' ? { headP: 0.6, neck: 0.55 } : { headP: 0.45, neck: 0.3 };
          if (i % 3 === 0) sound('munch');
        });
        later(L(0, 0.52 + i * 0.34), () => {
          const actor = /** @type {any} */ (cast.actors[who]);
          actor.want = {};
          if (i % 5 === 0) actor.do('joy');
          else if (i % 5 === 3) actor.do('nod');
          fx.bits([actor.group.position.x * 0.6 + 0.4, 0.9, -0.55], 3, 0.9);
        });
      }
      for (let i = 0; i < 4; i += 1) later(L(0, 0.9 + i * 1.9), () => pip.hop(0.12));
      // The food goes down in two goes, each behind a shower of crumbs.
      [L(0, 2), L(1, 1.4)].forEach((when, i) => later(when, () => {
        inside.ate(i + 1);
        for (const x of [0.4, 1, 1.5]) fx.bits([x, 0.95, -0.5], 5, 1.3);
        sound('munch');
      }));
      later(L(2), () => {
        donkey.do('yawn');
        sound('soft');
        box(0, 1.3, 7.6, 3.8, [0, 1.35, 5.8, 5]);
      });
      later(L(3), () => {
        // Down behind the bench and along the wall to the fire: nobody is in her way there.
        hopDown('cat', [0.25, -1.95], () => go.cat.go([[-1.5, -1.75], [FIRE.x + 0.65, FIRE.z + 0.8]], -0.7, 1.7));
        // Pip moves up, and does not sit in front of the cat.
        go.pip.go([[-3.3, 0.7]], 1.2, 1.6);
        box(-1.9, 0.9, 4, 2.6, [-2, 0.9, 3, 3.2]);
      });
      later(L(4), () => {
        hopDown('dog', [2.5, -1.4], () => go.dog.go([[MAT[0], MAT[1]]], -0.6, 1.4));
        box(2.2, 0.9, 4, 2.6, [2.4, 0.9, 3, 3.2]);
      });
      later(L(4, 0.6), () => go.donkey.go([[STRAW[0] + 0.05, -0.35], [STRAW[0], STRAW[1]]], 0.9, 1.4));
      later(L(5), () => box(-1, 1, 4.6, 2.8, [-1.2, 1, 3.4, 3.4]));
      // He lies down in the straw before anybody looks away.
      later(L(5, 0.5), () => { donkey.want = { lie: 1 }; });
      later(L(5, 1), () => {
        cat.asleep = true;
        dog.asleep = true;
      });
      later(L(6, 0.5), () => {
        donkey.asleep = true;
        cut('yard', [0, 2.3, 7, 4.2], [-0.1, 2.5, 5.4, 4.8]);
        yard.reset('night');
        yard.window.reset(true);
        yard.ate(true);
        lantern(LANTERN);
        dim(0.4);
        cast.stand([]);
        for (const who of [donkey, dog, cat, pip]) who.group.visible = false;
        // From the grass before the house, up in front of the wall, over the edge of the roof onto the ridge.
        go.cock.put(-0.2, 0.2, 2.3, 0);
        cock.do('flap');
        sound('flap');
        flies([0.6, 3.5, -1], 0.75, () => flies(RIDGE, 0.55, () => {
          go.cock.put(RIDGE[0], RIDGE[2], 0.2, RIDGE[1]);
          cock.asleep = true;
        }));
      });
      later(L(7), () => {
        yard.lit(false);
        dim(0.6);
        sound('soft');
      });
      // Nobody who is not seen stays awake.
      later(L(7, 0.5), () => {
        inside.light(1, 0.1);
        go.cat.put(FIRE.x + 0.65, FIRE.z + 0.8, -0.7);
        go.dog.put(MAT[0], MAT[1], -0.6);
        go.donkey.put(STRAW[0], STRAW[1], 0.9);
        for (const who of [donkey, dog, cat]) who.group.visible = false;
      });
    },
  };

  /** Off the bench, and then on foot. @param {'cat'|'dog'} who @param {number[]} to @param {() => void} then */
  function hopDown(who, [x, z], then) {
    const actor = /** @type {any} */ (cast.actors[who]);
    actor.sit = false;
    const at = actor.group.position;
    cast.arc(at, { x, y: 0, z }, 0.5, 0.35, (k) => {
      go[who].carried(at.x, at.y, at.z);
      if (k < 1) return;
      go[who].put(x, z, who === 'cat' ? -1.6 : 1.2);
      then();
    });
  }

  /** The cock on his wings, to a place. @param {readonly number[]} to @param {number} long @param {() => void} then */
  function flies([x, y, z], long, then) {
    const at = cock.group.position;
    cast.arc(at, { x, y, z }, long, 0.35, (k) => {
      go.cock.carried(at.x, at.y, at.z);
      if (k >= 1) then();
    }, true);
  }
}
