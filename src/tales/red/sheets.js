/**
 * @file The direction of pages 1 to 4, outside: who walks where, what they do, and at which word.
 * `L(n, s)` is the moment sentence n begins, plus s seconds. Timed on the approved trial.
 */

/** @param {import('./set.js').Toolbox} S */
export function outside(S) {
  const { pip, wolf, red, mother, go, later, box, L, long, held, basket, things, sound, seen } = S;
  return {
    // Once upon a time | sewn | Red Riding Hood | Pip
    once: () => {
      basket.visible = false;
      box(0.35, 1.55, 5.4, 3.7, [0.65, 1.55, 4.5, 3.6]);
      go.red.put(-1.75, -1.75, 0.2);
      // He plays with a butterfly by the roses until he is named.
      go.pip.put(2.6, -0.35, -0.3);
      things.flutter.show(true);
      // Above and beside his head, so that his face stays to be seen.
      const over = () => [go.pip.me.x - 0.55, 1.75, go.pip.me.z - 0.2];
      things.flutter.near(0, over, 0.7);
      things.flutter.perch(1, () => [-1.6, 2.6, -4]);
      things.flutter.perch(2, () => [3.4, 0.5, -1.2]);
      pip.look([2.2, 1.2, 0]);
      later(0.1, () => go.red.go([[-1.2, -0.6], [0.35, 0.55]], 0.1, 1.35));
      later(L(0, 0.8), () => pip.hop(0.18));
      later(L(0, 2), () => go.pip.go([[2.45, 0.2]], -1.2, 1));
      later(L(1, 0.5), () => {
        red.do('twirl');
        go.red.spin(1.3);
        pip.hop(0.2);
        things.flutter.near(0, over, 0.5);
      });
      later(L(2, 0.3), () => red.wave());
      later(L(2, 1.2), () => {
        things.flutter.scatter();
        pip.look(seen(red));
      });
      later(L(3, 0.1), () => go.pip.go([[1.65, 0.75]], -0.35, 1.8));
      later(L(3, 0.2), () => {
        red.look(seen(pip));
        go.red.face(0.45);
      });
      later(L(3, 1.5), () => {
        red.hopNow();
        pip.look(seen(red));
      });
      later(L(3, 2.4), () => {
        pip.look(null);
        pip.setPose('cheer');
      });
      later(L(3, 3), () => red.do('laugh'));
      later(L(3, 5), () => {
        pip.setPose(null);
        red.look(null);
        go.red.face(0.1);
      });
    },
    // Mother gives the basket | Grandmother is ill | I promise | said | And I come too! | called | That cake smells
    basket: () => {
      go.mother.put(-1.75, -1.6, 0.4);
      go.red.put(0.7, 0.6, -0.5);
      go.pip.put(2.0, 0.85, -0.5);
      box(0.4, 1.65, 5.2, 3.9, [0.55, 1.55, 4.2, 3.7]);
      held(mother);
      later(0.05, () => go.mother.go([[-1.48, -0.61], [-0.76, 0.23]], 0.9, 1.5));
      red.look([-0.6, 1.7, 0.2]);
      later(L(0, 1.7), () => {
        mother.look(seen(red));
        mother.do('give');
        mother.want = { pitch: -0.16, elL: -0.2, elR: -0.35 };
      });
      later(L(0, 3), () => (mother.want = {}));
      later(L(0, 1.95), () => red.do('take'));
      later(L(0, 2.35), () => {
        held(red);
        red.want.upLx = 0.55;
        red.want.elL = 0.7;
        sound('pop');
      });
      later(L(0, 1), () => pip.look(seen(red)));
      // She squats down to her, ties the hood and points the way along the path.
      later(L(1, -0.2), () => mother.do('squat', { long: long(1) + 0.3 }));
      // She keeps her head back and stretches her arms, so that the two faces stay apart.
      later(L(1, 0.7), () => {
        mother.do('tie', { squat: true });
        mother.want = { pitch: -0.26, upLx: 0.25, upRx: 0.25, elL: -0.6, elR: -0.6 };
        sound('soft');
      });
      later(L(1, 2.6), () => (mother.want = {}));
      later(L(1, 2.9), () => mother.do('point', { lift: 1.2, out: 0.1, squat: true }));
      // Meanwhile his nose finds the basket.
      later(L(1, 1.3), () => {
        go.pip.go([[1.62, 1]], -1.45, 0.8);
        pip.look([0.9, 0.7, 0.6]);
      });
      later(L(1, 2.4), () => {
        pip.setPose('think');
        sound('sniff');
      });
      later(L(2, 0.1), () => red.do('nod'));
      later(L(3, -0.2), () => {
        mother.look(seen(pip));
        pip.setPose('oops');
        sound('yip');
      });
      later(L(3, 0.5), () => go.pip.go([[2.0, 0.85]], -0.5, 1));
      later(L(4, -0.1), () => {
        pip.look(null);
        pip.setPose('cheer');
        red.look(seen(pip));
        mother.look(seen(pip));
      });
      later(L(5), () => mother.do('laugh'));
      later(L(6, -0.2), () => {
        pip.setPose(null);
        go.pip.go([[1.74, 1.05]], -0.95, 1.2);
      });
      later(L(6, 0.6), () => {
        pip.look([0.95, 0.55, 0.65]);
        pip.setPose('think');
        sound('sniff');
      });
    },
    // The wood was green | a wolf from behind a tree | Good day | To grandmother | said | three big oaks
    wood: () => {
      go.red.put(-5.4, 0.8, 1.5);
      go.pip.put(-6.95, 1, 1.5);
      go.wolf.put(3.15, -2.9, 0.75);
      box(0, 1.6, 6.5, 3.9, [-0.15, 1.55, 5.6, 3.9]);
      held(red);
      red.want.upLx = 0.3;
      red.want.elL = 0.4;
      later(0.05, () => {
        go.red.go([[-3.2, 0.7], [-1.0, 0.7]], 0.5, 1.75);
        go.pip.go([[-4.65, 1.0], [-2.35, 0.9]], 0.55, 1.9);
      });
      later(L(1, 0.25), () => go.wolf.go([[3.5, -1.75], [2.8, -0.7], [1.9, -0.3]], -0.8, 1.9));
      later(L(1, 0.5), () => pip.setPose('think'));
      later(L(1, 1.2), () => {
        red.look([1.6, 1.9, -0.3]);
        red.do('gasp');
        pip.setPose(null);
        pip.look([1.6, 1.4, -0.3]);
        go.pip.face(0.75);
      });
      later(L(2, -0.1), () => {
        wolf.look(seen(red));
        wolf.setPose('wave');
      });
      // A step nearer with each thing he asks.
      later(L(2, 0.9), () => go.wolf.go([[1.55, -0.12]], -0.95, 0.8));
      later(L(3, -0.1), () => {
        wolf.setPose(null);
        red.do('nod');
      });
      later(L(3, 0.4), () => wolf.setPose('think'));
      later(L(4, 0.2), () => go.wolf.go([[1.25, 0.02]], -1, 0.7));
      later(L(4, 0.5), () => go.red.face(1.35));
      later(L(5, 0), () => {
        red.look([6, 2.6, -4]);
        red.do('point', { lift: 1.75, out: 0.35 });
      });
      later(L(5, 0.9), () => {
        wolf.setPose(null);
        wolf.look([6, 2.4, -4]);
        wolf.perk();
      });
      later(L(5, 1.6), () => go.wolf.go([[1.05, 0.12]], -1.05, 0.6));
      later(L(5, 2.6), () => {
        go.red.face(0.55);
        red.look(seen(wolf));
        wolf.look([0, 1.4, 5]);
      });
    },
    // Pretty flowers | said the wolf | That was true | off the path (the game) | Pip looked round | Where is the wolf?
    flowers: () => {
      go.red.put(-1.0, 0.7, 0.5);
      go.pip.put(-2.3, 0.55, 0.55);
      go.wolf.put(1.65, -0.25, -0.6);
      box(0, 1.5, 6.4, 3.8, [-0.35, 1.45, 5.2, 3.8]);
      held(red);
      red.want.upLx = 0.3;
      red.want.elL = 0.4;
      red.look(seen(wolf));
      later(L(0, 0.1), () => {
        wolf.look([-0.6, 0.4, 2]);
        wolf.setPose('point');
      });
      later(L(0, 1.2), () => {
        red.look([-1.5, 0.5, 2.2]);
        go.red.face(0.15);
      });
      later(L(2, -0.1), () => {
        red.do('nod');
        wolf.setPose(null);
        wolf.look(null);
      });
      later(L(6, -0.1), () => {
        box(-0.4, 1.5, 6.4, 3.8, [-0.8, 1.45, 5, 3.8]);
        go.pip.face(0.9);
        pip.look([5, 0.8, -1.5]);
        pip.setPose('point');
      });
      later(L(7, 0), () => {
        pip.look([0, 1.2, 5]);
        pip.setPose('think');
      });
      later(L(7, 0.8), () => {
        red.look([5, 1.4, -1]);
        red.do('search');
      });
      later(L(7, 3), () => {
        pip.setPose(null);
        pip.look(null);
      });
    },
  };
}
