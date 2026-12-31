/**
 * @file The direction of pages 6 and 7: the wolf is suddenly sweet and asks them to come for turnips, the
 * pigs go an hour early, and when he calls for them they are home again. See sheets.js.
 */

import { HOUSE } from './places/yard.js';
import { HELPERS, WAIT, WINDOW } from './spots.js';

/** @param {import('./set.js').Toolbox} S */
export function turnipSheets(S) {
  const { pip, wolf, p1, p2, p3, cast, go, later, box, cut, L, places, sound } = S;
  const pigs = [p1, p2, p3];
  const atWindows = () => {
    go.p1.put(WINDOW.left[0], WINDOW.left[2], 0.2, WINDOW.left[1]);
    go.p2.put(WINDOW.right[0], WINDOW.right[2], -0.1, WINDOW.right[1]);
    go.p3.put(WINDOW.gable[0], WINDOW.gable[2], 0, WINDOW.gable[1]);
  };
  const gable = [HOUSE[0], 1.7, HOUSE[1]];
  const near = [0.6, 1.3, 7, 3.8];
  const closer = [0.75, 1.3, 4.8, 3.8];

  return {
    // no use | so he was sweet | I know | together? | at six? | all right | said | but at five
    turnips() {
      places.yard.show('brick');
      atWindows();
      go.wolf.put(2.05, 0.55, -1.5);
      go.pip.put(3.8, 0.95, -1.75);
      cast.sit('pip');
      box(near[0], near[1], near[2], near[3], closer);
      const at = [2.05, 1.3, 0.55];
      pigs.forEach((p) => p.look(at));
      /** As good as gold: sitting, head on one side, tail going, eyes shut with sweetness. */
      const sweet = (on) => {
        wolf.turned.headZ = on ? 0.34 : 0;
        wolf.turned.wag = on ? 0.9 : 0;
        wolf.setPose(on ? 'wave' : null);
        // Full in the child's face, so that the tilt of his head is seen.
        wolf.look(on ? [2.7, 1.7, 7] : gable);
      };
      later(L(0, 0.3), () => {
        sound('pant');
        wolf.setPose('oops');
      });
      later(L(1, -0.2), () => {
        cast.sit('wolf');
        sweet(true);
        sound('yip');
      });
      // Is that the same wolf? The two below look at each other, and then at him again.
      later(L(1, 0.9), () => {
        p1.look([WINDOW.right[0], 0.7, WINDOW.right[2]]);
        p2.look([WINDOW.left[0], 0.7, WINDOW.left[2]]);
        p3.look([HOUSE[0], 0.4, HOUSE[1] + 1]);
        pigs.forEach((p) => Object.assign(p, { want: { brow: -0.9, lids: 0.4 } }));
      });
      later(L(2, 0.3), () => pigs.forEach((p) => p.look(at)));
      later(L(3, -0.1), () => {
        wolf.setPose('point');
        p1.do('shiver');
      });
      later(L(4, -0.1), () => sweet(true));
      later(L(5, -0.1), () => {
        pigs.forEach((p) => Object.assign(p, { want: {} }));
        p3.do('nod');
      });
      later(L(6, 0.4), () => sweet(false));
      // An hour before six, in the field, while the wolf still sleeps.
      later(L(7, -0.3), () => {
        wolf.group.visible = false;
        cast.sit('wolf', false);
        cast.sit('pip', false);
        cut('field', [0.3, 0.9, 5.8, 3.2], [-0.35, 0.8, 3.6, 2.9]);
        for (const [i, who] of HELPERS.entries()) {
          const [x, z] = WAIT[who];
          const actor = cast.actors[who];
          if (who !== 'pip') Object.assign(actor, { want: {}, sit: false });
          go[who].put(x + 1.6 + i * 0.35, z, -1.6);
          go[who].go([[x, z]], -0.75, who === 'pip' ? 1.7 : 1.5);
        }
        pip.look(null);
      });
    },
    // at six | ready? | ready? | we are back | called | and the soup | cross | not show it | apples | said | at five? | all right | said
    late() {
      places.yard.show('brick');
      places.yard.harvest.visible = true;
      atWindows();
      go.wolf.put(6.8, -1.2, -1.45);
      go.pip.put(3.8, 0.95, -1.75);
      cast.sit('pip');
      box(near[0], near[1], near[2], near[3], closer);
      later(L(0, -0.1), () => go.wolf.go([[3.8, -0.65], [2.05, 0.55]], -1.5, 2));
      later(L(1, -0.2), () => {
        sound('knock');
        wolf.look([HOUSE[0], 0.7, HOUSE[1] + 0.3]);
      });
      later(L(1, 0.3), () => pigs.forEach((p) => p.look([2.05, 1.3, 0.55])));
      later(L(2, -0.1), () => p3.do('laugh'));
      later(L(3, 0.1), () => {
        sound('giggle');
        p1.do('laugh');
      });
      later(L(5, -0.1), () => {
        sound('munch');
        p3.do('wipe');
        p2.do('nod');
      });
      later(L(6, -0.1), () => {
        sound('growl');
        wolf.hop(0.14);
        wolf.setPose('oops');
      });
      later(L(7, 0.1), () => {
        wolf.setPose(null);
        wolf.perk();
      });
      later(L(8, -0.2), () => {
        wolf.setPose('point');
        wolf.look(gable);
      });
      later(L(9, 0.3), () => wolf.setPose(null));
      later(L(10, -0.1), () => wolf.setPose('wave'));
      later(L(11, -0.1), () => {
        wolf.setPose(null);
        p2.do('nod');
      });
    },
  };
}
