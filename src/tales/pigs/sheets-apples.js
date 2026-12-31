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

  /** From where it is, over an arc, to a place: a pig that climbs or slides. It turns there as it goes. */
  const hop = (who, [x, y, z, turn], long, up) => {
    const { me } = go[who];
    const at = { x: me.x, y: me.y, z: me.z };
    const from = me.turn;
    const off = Math.atan2(Math.sin(turn - from), Math.cos(turn - from));
    cast.arc(at, { x, y, z }, long, up, (k) => go[who].put(at.x, at.z, from + off * k, at.y), true);
  };

  /** Arms half way up. */
  const REACH = { upLx: 1.4, upRx: 1.4, upLz: 0.3, upRz: 0.3, elL: 0.3, elR: 0.3 };
  /** Arms up to the branch, and paddling for a hold. */
  const HANG = { upLx: 2.9, upRx: 2.9, upLz: 0.35, upRz: 0.35, elL: 0.1, elR: 0.1, kick: 1 };
  /** Sitting on it, the trotters in front of its tummy, hardly holding. */
  const PERCH = { upLx: 0.35, upRx: 0.35, upLz: 0.45, upRz: 0.45, elL: 0.25, elR: 0.25 };
  /** Where each of them hangs by its trotters from its branch. */
  const under = (who) => {
    const [x, y, z, turn] = BRANCH[who];
    return [x, y + 0.3 - 0.9 * pigs[who].height, z + 0.1, turn];
  };

  /** Down through the knees, up to the branch, a paddle, a leg over, and there it sits. */
  const climb = (who, at) => {
    const p = pigs[who];
    later(at, () => {
      p.look(null);
      p.do('crouch');
    });
    later(at + 0.24, () => {
      p.want = REACH;
    });
    later(at + 0.34, () => {
      p.want = HANG;
      hop(who, under(who), 0.45, 0.15);
      sound('boing');
    });
    later(at + 1.25, () => {
      p.sit = true;
      p.want = PERCH;
      hop(who, BRANCH[who], 0.45, 0.24);
    });
  };

  /** Off the seat, hanging a moment, and down into the knees. */
  const climbDown = (who, at, to) => {
    const p = pigs[who];
    later(at, () => {
      p.look(null);
      p.stop();
      p.want = REACH;
    });
    later(at + 0.12, () => {
      p.sit = false;
      p.want = HANG;
      hop(who, under(who), 0.5, 0.16);
    });
    later(at + 0.85, () => {
      p.want = REACH;
      hop(who, to, 0.4, 0.06);
      sound('soft');
    });
    later(at + 1.05, () => {
      p.want = {};
    });
    later(at + 1.25, () => p.land());
  };

  return {
    // at four | they climbed | early too | well | nice apples | very nice | said | catch | it rolled | down | home
    apples() {
      // Each waits under its own branch.
      for (const who of PIGGIES_ORDER) {
        go[who].put(BRANCH[who][0], 0.8, 0.3);
        pigs[who].emptyHands = true;
      }
      go.wolf.put(6.8, 0.4, -1.57);
      go.pip.put(-3.25, 1.55, 1.15);
      cast.sit('pip');
      box(-0.5, 1.4, 6.4, 3.7, [-0.65, 1.45, 4.4, 3.4]);
      all.forEach((p) => p.look([TRUNK[0], 2.4, 0]));
      // Up into the branches, one after the other.
      for (const [i, who] of PIGGIES_ORDER.entries()) climb(who, L(1, -0.7 + i * 0.45));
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
      // After the game: quiet, down from the branches, and home on tiptoe.
      for (const [i, who] of PIGGIES_ORDER.entries()) {
        climbDown(who, L(9, -0.6 + i * 0.5), [-2.4 + i * 1.05, 0, 0.3 + (i % 2) * 0.1, -1.57]);
        later(L(10, -0.3), () => {
          pigs[who].emptyHands = false;
          go[who].go([[-7 + i * 1.1, 0.3 + (i % 2) * 0.1]], -1.57, 0.9);
        });
      }
    },
  };
}
