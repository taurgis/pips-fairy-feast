/**
 * @file The direction of the pages in grandmother's room until Little Red Riding Hood is gone. The gulp is
 * quick and funny: a cloud, a cap that whirls down, and a tummy round as a barrel.
 */

import { BED, DOORWAY, DOWN, inRoom, INSIDE, ONE, TWO } from './rooms.js';

/** @param {import('./set.js').Toolbox} S */
export function inside(S) {
  const { pip, wolf, red, grandma, go, cast, things, later, box, L, places, held, basket, sound } = S;
  const { belly } = wolf;
  const here = places.room;
  const { inBed, indoors, dropped } = inRoom(S);
  return {
    // Knock | Who is there | asked | Red Riding Hood | a very high voice | Come in | gulp | gone | glasses and all | her cap
    knock: () => {
      indoors();
      go.grandma.put(-2.7, -2.15, 0.12, 0.34);
      here.cover([[-2.7, -1.2, 0.5, 0.7, 0.18]], 0, true);
      cast.arc(grandma.cap.scale, { x: 1, y: 1, z: 1 }, 0.01, 0);
      basket.visible = false;
      box(-0.7, 1.8, 6.4, 3.9, [-1.7, 1.8, 4.6, 3.9]);
      grandma.look([3, 1.6, 1]);
      later(L(0, 0.1), () => {
        sound('knock');
        box(1.2, 1.9, 9, 4.7, [1.3, 1.9, 8.2, 4.6]);
      });
      later(L(3, -1.6), () => {
        here.entry(1);
        sound('door');
      });
      later(L(3, -0.9), () => {
        go.wolf.put(DOORWAY[0], DOORWAY[1], -0.2);
        go.wolf.go([INSIDE, [4, 0.7], [2.1, 0.9]], -1.3, 2.1);
      });
      later(L(4, 0.2), () => {
        wolf.setPose('wave');
        box(-0.3, 1.9, 7.2, 4.5, [0, 1.9, 6.4, 4.4]);
      });
      later(L(4, 1), () => here.entry(0));
      later(L(5, -0.1), () => grandma.do('wave'));
      // Closer while she is still waving. A walk must be over before the leap: it would take him back.
      later(L(5, -0.45), () => {
        wolf.setPose(null);
        go.wolf.go([[0.7, 0.45]], -2.2, 2.2);
      });
      // Up on the foot of the bed: the mattress gives and lifts her.
      later(L(6, -1.15), () => {
        // On his four legs when he lands: sitting, he would hide her.
        go.wolf.hold('go', 0);
        go.wolf.leap(-1.95, -0.6, 0.95, -1.75, 0.8, 0.62);
      });
      later(L(6, -0.2), () => {
        here.dip(1);
        grandma.hop(0.22);
        sound('creak');
        box(-1.9, 2, 5, 3.8);
      });
      // A moment they look at each other, and he crouches; then his mouth wide over her, and one gulp.
      later(L(6, -0.1), () => {
        grandma.look([-2.6, 2.1, -0.5]);
        grandma.do('gasp');
        go.wolf.leap(-2.35, -1.4, 0.95, -2.1, 0.4, 0.3);
      });
      // He leaps facing away: his head comes far round to the child, or the open mouth is not seen.
      later(L(6, -0.15), () => {
        wolf.gape(true);
        wolf.turned.headY = 1.15;
      });
      later(L(6, 0.52), () => {
        wolf.gape(false);
        wolf.turned.headY = 0;
        go.wolf.hold(null);
        cast.poof(-2.7, -1.9, 1.6);
        grandma.group.visible = false;
        here.cover(cast.lumps.sitting);
        belly.set(ONE);
        belly.bounce(1.4);
        things.cap.position.set(-2.55, 2.5, -1.6);
        things.cap.visible = true;
        cast.arc(things.cap.position, { x: 1.2, y: 0.09, z: 0.55 }, 2.2, 1.2, (k) => {
          things.cap.rotation.y = k * 14;
          things.cap.rotation.z = Math.sin(k * 9) * 0.5 * (1 - k);
        });
        box(-1.3, 1.85, 5.6, 4.1);
      });
      later(L(7, 0.2), () => go.wolf.leap(0.05, 0.66, 0, 0.4, 0.6, 0.6));
      later(L(8, 0.3), () => wolf.setPose('cheer'));
      later(L(9, 0.1), () => {
        wolf.setPose(null);
        cast.arc(things.cap.position, { x: 0.05, y: 1.9, z: 0.81 }, 0.6, 0.6);
      });
      later(L(9, 0.75), () => {
        things.cap.visible = false;
        wolf.cap(true);
        sound('pop');
      });
      later(L(9, 1.3), () => go.wolf.leap(BED[0], BED[1], BED[3], BED[2], 0.7, 0.7));
      later(L(9, 2.4), () => {
        here.dip(0.6);
        belly.bounce();
        sound('boing');
        here.cover(cast.lumps.sitting);
        box(-1.8, 2.05, 4.8, 3.9);
      });
    },
    // much too small | one ear in, out popped the other | Stay put | growled | the blanket | and he waited
    cap: () => {
      indoors();
      inBed(true);
      belly.set(ONE, true);
      basket.visible = false;
      box(-2.4, 2.45, 4, 3.3, [-2.6, 2.55, 3, 3.4]);
      wolf.look([-1.6, 2.4, 4]);
      later(L(2, -0.2), () => {
        wolf.feel('angry');
        wolf.hop(0.05);
        sound('growl');
        box(-2.3, 2.4, 4.4, 3.5, [-2.6, 2.5, 3, 3.4]);
      });
      later(L(4, -0.1), () => {
        wolf.feel('sulk');
        here.cover(cast.lumps.sitting, 1);
      });
      later(L(5, 0), () => {
        wolf.feel('calm');
        wolf.look([DOORWAY[0], 1.4, DOORWAY[1]]);
      });
      later(L(5, 0.6), () => wolf.perk());
    },
    // came in | It smells funny | said | ears | hear | eyes | see | hands | catch | mouth | GOBBLE | gulp | gone | hood and all
    bed: () => {
      indoors();
      here.entry(1, true);
      inBed(true);
      belly.set(ONE, true);
      go.red.put(5.3, -1.5, -0.8);
      go.pip.put(6.05, -2.9, -0.6);
      held(red);
      red.want.upLx = 0.3;
      red.want.elL = 0.4;
      box(0.6, 2, 8, 4.6, [0.3, 2, 7.6, 4.6]);
      later(0.05, () => {
        go.red.go([[4.2, 0.2], [1.8, 1.15], [0.1, 0.55]], -0.8, 2);
        go.pip.go([[5.2, -1.2], [4.3, 0.5], [2.9, 1.5], [1.45, 1.1]], -0.65, 2.3);
      });
      later(L(1, -0.3), () => {
        pip.look([-2.6, 1.6, -1.9]);
        sound('sniff');
        box(-0.35, 2, 6.6, 4.4, [-0.75, 1.9, 5.3, 4.2]);
      });
      later(L(1, 0.6), () => pip.setPose('think'));
      // After the game: he has found the wolf out, passes beside her and on out of the picture, where the
      // closer frames of the talk at the bed would cut him in half; she goes up to the bed. Not before
      // sentence 3, or they would walk while he is still to follow the scent.
      later(L(3), () => {
        go.pip.go([[-0.6, 1.8], [1.62, 1.75], [3.6, 1.6]], -1.5, 2.2);
        box(-1.75, 2.2, 4.3, 3.6);
      });
      later(L(3, 0.9), () => go.red.go([[-0.55, 0.62]], -0.85, 0.9));
      later(L(3, -0.15), () => {
        pip.setPose(null);
        red.look([-2.6, 1.9, -1.9]);
        red.do('big');
      });
      later(L(4, -0.1), () => {
        wolf.perk();
        wolf.hop(0.05);
        wolf.look([-0.3, 1.5, 0.6]);
      });
      later(L(4, 0.7), () => wolf.perk());
      later(L(5, -0.15), () => red.do('big'));
      later(L(6, -0.1), () => {
        wolf.look([-1.6, 2.1, 6]);
        box(-2.05, 2.25, 3.9, 3.3);
        wolf.perk();
      });
      later(L(7, -0.15), () => red.do('big'));
      later(L(8, -0.1), () => {
        wolf.setPose('wave');
        box(-1.6, 2.15, 4.4, 3.6);
      });
      later(L(9, -0.15), () => {
        wolf.setPose(null);
        red.do('big');
      });
      later(L(9, 1.3), () => wolf.gape(true));
      later(L(9, 2.8), () => wolf.gape(false));
      later(L(10, -0.1), () => {
        wolf.perk();
        box(-1.3, 2.05, 5.4, 4);
      });
      // He comes down in front of her, his mouth wide, and only then the one gulp.
      later(L(10, 0.6), () => {
        go.wolf.leap(-1.85, 0.75, 0, 1.25, 0.8, 0.6);
        wolf.gape(true);
      });
      later(L(11, -0.35), () => go.wolf.leap(-1.2, 0.72, 0, 1.2, 0.45, 0.3));
      later(L(11, 0.3), () => {
        wolf.gape(false);
        cast.poof(-0.45, 0.75, 0.9);
        // Swallowed: down on all fours at once, so that his tail stays clear of the bed.
        wolf.setPose(null);
        red.group.visible = false;
        belly.set(TWO);
        belly.bounce(1.6);
        dropped();
        pip.setPose('oops');
      });
      later(L(13, 0.3), () => go.wolf.leap(DOWN[0], DOWN[1], DOWN[3], DOWN[2], 0.9, 0.7));
      later(L(13, 1.25), () => {
        here.dip(1);
        here.cover(cast.lumps.lying());
        belly.bounce(1.2);
        sound('boing');
        wolf.doze(true);
        wolf.lie(true);
      });
    },
  };
}
