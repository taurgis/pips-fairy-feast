/**
 * @file The direction of page 8: the pigs are up in the apple tree an hour early, the wolf is early too, and
 * after he has run after the last apple they slide down and tiptoe home. See sheets.js.
 */

import { LIFT, TRUNK } from './places/orchard.js';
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
  /** Arms stretched over the branch, the trotters paddling for a hold. */
  const HANG = { upLx: 3.14, upRx: 3.14, upLz: 0.36, upRz: 0.36, elL: 0.05, elR: 0.05, reach: 1.6, kick: 0.8 };
  /** Arms round the trunk. */
  const HUG = { upLx: 1.75, upRx: 1.75, upLz: -0.12, upRz: -0.12, elL: 0.55, elR: 0.55, reach: 0.5 };
  /** Each shins up its own side of the trunk, so that no two are in one place. */
  const SIDE = { p1: -0.34, p2: 0.34, p3: 0 };
  /** In front of the trunk, its back half turned. */
  const trunk = (who, y) => [TRUNK[0] + 0.02 + SIDE[who], y, TRUNK[1] + 0.56 - Math.abs(SIDE[who]) * 0.2, Math.PI - 0.45];
  /** Sitting on it, the trotters in front of its tummy, hardly holding. */
  const PERCH = { upLx: 0.35, upRx: 0.35, upLz: 0.45, upRz: 0.45, elL: 0.25, elR: 0.25 };
  /** Where each of them hangs by its trotters from its branch. */
  const under = (who) => {
    // The top branch comes towards the child: it hangs from that one sideways, so that both trotters are on it.
    if (who === 'p3') return [BRANCH.p3[0] - 0.02, 0.93 + LIFT, 0.05, -Math.PI / 2];
    // Square under its branch, which runs a little to the front: well in from the end, the trotters on top.
    const [x, top, turn] = who === 'p1' ? [-2.0, 1.14, 0.41] : [-0.45, 1.25, -0.41];
    return [x, top + LIFT - 1.06 * pigs[who].height, BRANCH[who][2] - 0.06, turn];
  };

  /** One pull up the trunk, in seconds. */
  const PULL = 0.36;

  /** Down through the knees, onto the trunk, up it in pulls, over to the branch, a paddle, and there it sits. */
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
      p.sit = true;
      p.want = HUG;
      hop(who, trunk(who, 0.3), 0.3, 0.1);
      sound('boing');
    });
    // As high as it will hang, a little under its branch.
    const top = under(who)[1] - 0.15;
    const pulls = Math.ceil((top - 0.3) / 0.55);
    for (let n = 1; n <= pulls; n += 1) {
      later(at + 0.4 + n * PULL, () => {
        p.want = { ...HUG, kick: 0.7 };
        hop(who, trunk(who, 0.3 + ((top - 0.3) * n) / pulls), PULL * 0.65, 0);
        sound('soft');
      });
      later(at + 0.4 + (n + 0.65) * PULL, () => {
        p.want = HUG;
      });
    }
    const up = 0.4 + (pulls + 1) * PULL;
    later(at + up, () => {
      p.sit = false;
      p.want = HANG;
      hop(who, under(who), 0.45, 0);
      sound('boing');
    });
    later(at + up + 0.9, () => {
      p.sit = true;
      p.want = PERCH;
      hop(who, BRANCH[who], 0.45, 0.24);
    });
  };

  /** Off the seat, hanging a moment, over to the trunk and down it on its tummy. */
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
    // It hangs there a moment before it swings over to the trunk.
    later(at + 0.9, () => {
      p.sit = true;
      p.want = HUG;
      hop(who, trunk(who, 1.6), 0.35, 0.05);
      sound('soft');
    });
    later(at + 1.35, () => hop(who, trunk(who, 0.15), 0.6, 0));
    later(at + 2.0, () => {
      p.sit = false;
      p.want = REACH;
      hop(who, to, 0.28, 0.1);
      sound('soft');
    });
    later(at + 2.3, () => {
      p.want = {};
      p.land();
    });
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
      go.pip.put(-2.75, 1.55, 1.15);
      cast.sit('pip');
      box(-0.5, 2.4, 6.4, 5.1, [-0.65, 2.45, 4.4, 5]);
      all.forEach((p) => p.look([TRUNK[0], 4, 0]));
      // Up the trunk one after the other, the third one first, so that nobody is in anybody's way.
      for (const [who, after] of [['p3', 0], ['p1', 2.2], ['p2', 2.5]]) climb(who, L(0, 0.3 + after));
      later(L(2, -0.2), () => {
        box(0, 2.4, 6.4, 5.1, [-0.1, 2.45, 4.9, 5]);
        go.wolf.go([[3.4, 0.7], [WOLF_HOME[0], WOLF_HOME[1]]], -1.2, 2.4);
        pip.look([2, 0.8, 0.8]);
      });
      later(L(2, 0.6), () => all.forEach((p) => p.look([WOLF_HOME[0], 1, WOLF_HOME[1]])));
      later(L(3, -0.1), () => {
        cast.sit('wolf');
        wolf.look([BRANCH.p2[0], BRANCH.p2[1] + 0.4, BRANCH.p2[2]]);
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
      // After the game: down from the branches, the highest first, and off home at a run, Pip with them.
      const down = L(9, -0.6);
      climbDown('p3', down, [0.05, 0, 0.95, -1.57]);
      climbDown('p1', down + 0.75, [-2.4, 0, 0.6, -1.57]);
      climbDown('p2', down + 1.35, [-1.45, 0, 0.75, -1.57]);
      // The third one is last, and has a look back first: is the wolf still gone?
      later(down + 2.4, () => p3.look([3.5, 0.6, 2.5]));
      later(down + 2.5, () => {
        box(-3.4, 1.35, 6.4, 3.7, [-3.4, 1.4, 4.9, 3.6]);
        cast.sit('pip', false);
        go.pip.go([[-5.2, 1.6]], -1.4, 1.6);
      });
      for (const [n, [who, after]] of [['p1', 3.15], ['p2', 3.85], ['p3', 4.4]].entries()) {
        later(down + after, () => {
          pigs[who].look(null);
          pigs[who].emptyHands = false;
          cast.run(who, [[-4.6 + n * 1.1, 0.5 + (n % 2) * 0.25]], -1.1, 1.6);
        });
      }
      later(down + 5.6, () => all.forEach((p) => p.do('laugh')));
    },
  };
}
