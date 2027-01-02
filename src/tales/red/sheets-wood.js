/** @file The direction of the two pages in the deep wood: the butterflies, and the way through the branches. */

/** @param {import('./set.js').Toolbox} S */
export function deepWood(S) {
  const { pip, red, go, later, box, L, long, held, basket, things, cast, places, sound, seen } = S;
  const pick = (i, x, z) => {
    go.red.go([[x, z]], 0.3, 1.2);
    return () => {
      red.look([places.glade.flowers[i].userData.x, 0.3, places.glade.flowers[i].userData.z]);
      red.do('pick');
      cast.pluck(places.glade.flowers[i], 0.8);
    };
  };
  return {
    // knew nothing | picking | Butterflies! | sit still | whispered | they come to you | on her hood | on his nose | tickles
    butterflies: () => {
      go.red.put(-2.3, 0.25, 0.6);
      go.pip.put(-3.15, 1.25, 1.2);
      box(-0.2, 1.55, 6.2, 3.8, [-0.85, 1.55, 5.6, 3.8]);
      held(red);
      basket.flower(0);
      basket.flower(1);
      basket.flower(2);
      red.want.upLx = 0.3;
      red.want.elL = 0.4;
      let take = () => {};
      later(L(0, 0.2), () => {
        take = pick(0, -2.05, 0.05);
      });
      later(L(0, 1.6), () => take());
      later(L(1, 0.3), () => {
        take = pick(1, -1.2, -0.22);
        go.pip.go([[-2.5, 1.2]], 1.4, 1);
      });
      later(L(1, 1.9), () => take());
      later(L(1, long(1) - 0.2), () => {
        go.red.go([[-0.95, 0.75]], 0.4, 1.3);
        go.pip.go([[0.15, 1.72], [1.15, 1.1]], -0.6, 1.9);
        things.flutter.show(true);
        sound('soft');
      });
      later(L(2, 0.2), () => {
        red.look([0.4, 2.2, 1]);
        red.do('point', { lift: 1.6, out: 0.25 });
        pip.look([0.4, 2, 1]);
      });
      later(L(3, -0.1), () => {
        pip.look(seen(red));
        pip.setPose(null);
      });
      later(L(3, 0.8), () => red.do('nod'));
      later(L(5, 0.3), () => {
        pip.look([0.2, 1.8, 1.4]);
        red.look([0.2, 1.8, 1.4]);
      });
      // The game releases the two sentences; after it he sneezes and they all fly off.
      later(L(8, -0.05), () => {
        cast.sneeze();
        things.flutter.scatter();
        pip.look(null);
      });
      later(L(8, 0.8), () => {
        pip.setPose(null);
        red.look(seen(pip));
        red.do('laugh');
      });
    },
    // full of flowers | thought of grandmother | Where is the path? | owl | squirrel | path | house | open | That is odd | said Pip
    branches: () => {
      go.red.put(-4.6, 1.8, 1.6);
      go.pip.put(-5.85, 2.4, 1.6);
      box(0.1, 2.05, 7, 4.3, [0.1, 2.1, 6, 4.6]);
      held(red);
      basket.flower(0);
      basket.flower(1);
      basket.flower(2);
      red.want.upLx = 0.3;
      red.want.elL = 0.4;
      // Her arms full: the other one holds the rest of what she picked.
      things.posy.visible = true;
      red.want.upRx = 0.05;
      red.want.elR = 0.35;
      red.want.upRz = 0.6;
      places.thicket.branches.reset();
      later(0.05, () => {
        go.red.go([[-3.0, 1.75], [-1.45, 1.65]], 0.55, 1.5);
        go.pip.go([[-4.0, 2.97], [-2.3, 2.97], [-0.4, 2.4], [2.0, 1.35]], -0.5, 2.3);
      });
      later(L(1, 0.4), () => {
        red.look([2, 3.2, 3]);
        go.red.face(0.2);
      });
      later(L(2, -0.1), () => {
        go.red.face(1.6);
        red.look([2, 2.6, -3]);
        red.do('search');
        pip.look([2.6, 2, -2]);
      });
      later(L(6, -0.2), () => {
        box(0.3, 1.75, 5.8, 3.8, [0.15, 1.8, 6, 4.2]);
        red.look([2.2, 1.6, -4]);
      });
      later(L(7, 0), () => red.do('point', { lift: 1.45, out: 0.1 }));
      // He looks at the open door, half turned to us, and points at it.
      later(L(8, -0.2), () => {
        box(0.1, 1.8, 6, 4.3, [0, 1.85, 5.6, 4.4]);
        go.pip.face(-1.15);
        pip.look([0.2, 0.9, -4]);
        pip.setPose('point');
      });
      later(L(9, 0.4), () => {
        pip.look(seen(red));
        go.red.face(0.8);
        red.look(seen(pip));
      });
    },
  };
}
