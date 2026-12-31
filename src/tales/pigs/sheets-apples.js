/**
 * @file The direction of page 8: the pigs are up in the apple tree an hour early, the wolf is early too, and
 * after he has run after the last apple they slide down and tiptoe home. See sheets.js.
 */

import { TRUNK } from './places/orchard.js';
import { BRANCH, PIGGIES_ORDER, WOLF_HOME } from './spots.js';

/** @param {import('./set.js').Toolbox} S */
export function orchardSheets(S) {
  const { pip, wolf, p1, p2, p3, cast, go, later, box, L, sound } = S;
  const pigs = { p1, p2, p3 };
  const all = Object.values(pigs);

  /** From where it is, over an arc, to a place: a pig that climbs or slides. */
  const hop = (who, [x, y, z, turn], long, up) => {
    const { me } = go[who];
    const at = { x: me.x, y: me.y, z: me.z };
    cast.arc(at, { x, y, z }, long, up, () => go[who].put(at.x, at.z, turn, at.y));
  };

  return {
    // at four | they climbed | early too | well | nice apples | very nice | said | catch | it rolled | down | home
    apples() {
      for (const [i, who] of PIGGIES_ORDER.entries()) go[who].put(TRUNK[0] - 1.6 + i * 1.3, 0.8, 0.5);
      go.wolf.put(6.8, 0.4, -1.57);
      go.pip.put(-3.25, 1.55, 1.15);
      cast.sit('pip');
      box(-0.5, 1.4, 6.4, 3.7, [-0.65, 1.45, 4.4, 3.4]);
      all.forEach((p) => p.look([TRUNK[0], 2.4, 0]));
      // Up into the branches, one after the other.
      for (const [i, who] of PIGGIES_ORDER.entries()) {
        later(L(1, -0.5 + i * 0.35), () => {
          pigs[who].sit = true;
          hop(who, BRANCH[who], 0.7, 0.8);
          sound('boing');
        });
      }
      later(L(2, -0.2), () => {
        box(0, 1.35, 6.4, 3.7, [-0.1, 1.4, 4.9, 3.4]);
        go.wolf.go([[3.4, 0.7], [WOLF_HOME[0], WOLF_HOME[1]]], -1.2, 2.4);
        pip.look([2, 0.8, 0.8]);
      });
      later(L(2, 0.6), () => all.forEach((p) => p.look([WOLF_HOME[0], 1, WOLF_HOME[1]])));
      later(L(3, -0.1), () => {
        cast.sit('wolf');
        wolf.look([BRANCH.p2[0], 1.6, BRANCH.p2[2]]);
      });
      later(L(4, -0.1), () => {
        wolf.turned.wag = 0.8;
        wolf.setPose('wave');
      });
      later(L(5, -0.1), () => {
        wolf.setPose(null);
        p2.do('nod');
      });
      later(L(7, -0.2), () => p2.do('laugh'));
      // After the game: quiet, down the trunk, and home on tiptoe.
      for (const [i, who] of PIGGIES_ORDER.entries()) {
        later(L(9, -0.4 + i * 0.5), () => {
          const p = pigs[who];
          p.items.stick?.scale.setScalar(1);
          p.stop();
          p.want = {};
          p.sit = false;
          p.look(null);
          hop(who, [-2.4 + i * 1.05, 0, 0.3 + (i % 2) * 0.1, -1.57], 0.6, 0.3);
          sound('soft');
        });
        later(L(10, -0.3), () => go[who].go([[-7 + i * 1.1, 0.3 + (i % 2) * 0.1]], -1.57, 0.9));
      }
    },
  };
}
