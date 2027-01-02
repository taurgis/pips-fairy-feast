/**
 * @file The direction of pages 1 to 4: mother's goodbye and the three heaps, the three houses going up, and
 * the wolf at the house of straw and of wood. Cues are times in the story; those that come after a game wait
 * for its sentences.
 */

import { takesUp } from './bundles.js';
import { HOUSE } from './places/yard.js';
import { DOOR, INSIDE, LOOSE, PILE, START, WEIGHTS } from './spots.js';

/** @param {import('./set.js').Toolbox} S */
export function sheets(S) {
  const { pip, wolf, p1, p2, p3, mama, cast, go, later, box, L, places, sound } = S;
  const pigs = [p1, p2, p3];
  const look = (at) => pigs.forEach((p) => p.look(at));
  /** The wolf draws breath and blows: `long` seconds of wind. */
  const huff = (when, long = 1.2) => {
    later(when, () => {
      cast.tricks.breath(1);
      cast.wind('in');
      sound('inhale');
    });
    later(when + 0.75, () => {
      cast.tricks.hold(true);
      cast.wind(null);
    });
    later(when + 1.1, () => {
      cast.tricks.blow(true);
      cast.wind([HOUSE[0], 1.1, HOUSE[1]]);
      sound('gust');
    });
    later(when + 1.1 + long, () => {
      cast.tricks.blow(false);
      cast.wind(null);
    });
  };
  /** The wolf comes from the right and stops before the house. */
  const arrives = (when) => {
    // From behind: Pip sits in front, to the right.
    go.wolf.put(6.6, -1.3, -1.45);
    later(when, () => go.wolf.go([[3.6, -0.7], [1.75, 0.5]], -1.55, 1.7));
  };

  return {
    // There were three | they grew | build your own | said mum | look out | straw | said | light | wood | said | stone | said | heavy
    home() {
      places.clearing.mode('heaps');
      for (const [name, at] of Object.entries(WEIGHTS)) {
        S.things[name].visible = true;
        S.things[name].position.set(at[0], at[1], at[2]);
        // Large enough for a small finger.
        S.things[name].scale.setScalar(1.05);
      }
      go.mama.put(START.mama[0], START.mama[1], 0.9);
      go.p1.put(START.p1[0], START.p1[1], -0.35);
      go.p2.put(START.p2[0], START.p2[1], -0.45);
      go.p3.put(START.p3[0], START.p3[1], -0.55);
      go.pip.put(START.pip[0], START.pip[1], -1.1);
      cast.sit('pip');
      // Upright, everybody stays in one closer picture, mother to Pip.
      const all = [0, 0.95, 5.5, 3.3];
      box(0.2, 1.0, 7.2, 3.7, all);
      pigs.forEach((p, i) => later(L(0, 0.5 + i * 0.35), () => p.hop(0.14)));
      later(L(1, 0.2), () => {
        look([-3.5, 1, -2.5]);
        p3.do('point');
        box(-0.2, 1.2, 7, 3.7, [-0.3, 1.2, 5.2, 3.3]);
      });
      later(L(2, -0.1), () => {
        look([-2.9, 1.1, 0.3]);
        mama.do('show');
        box(0, 1.0, 7, 3.6, all);
      });
      later(L(4, -0.1), () => mama.do('point'));
      later(L(4, 0.6), () => p1.do('shiver'));
      // After the lifting: each takes up what he chose, as he says so, and mother waves them off.
      later(L(5, -0.4), () => {
        look(null);
        box(0.2, 1.0, 7.2, 3.7, all);
      });
      takesUp(S, L(5, -0.4), 'straw', 'p1', 0.15);
      takesUp(S, L(8, -0.4), 'wood', 'p2', -0.15);
      takesUp(S, L(10, -0.4), 'stone', 'p3', -0.35);
      later(L(11, 0.2), () => {
        pigs.forEach((p) => {
          p.want = { ...p.want, headP: -0.2 };
        });
      });
      later(L(11, 0.2), () => mama.do('wave'));
    },
    // straw by lunch | wood by supper | and stone? | took and took | one more stone | and one more | and one more
    building() {
      places.clearing.mode('built');
      // Only up to the sills: it took and it took.
      const { brick } = places.clearing;
      brick.stage('low', true);
      // Two short: the last of the row is there already.
      brick.laid(0, true);
      brick.paws(0, false);
      const sweat = () => {
        const { x, z } = p3.group.position;
        for (const side of [-1, 1]) cast.fx.drops.emit({ at: [x + side * 0.3, 1, z + 0.2], speed: [side * 0.7, 1.3, 0.1], size: 1.1, long: 0.7, gravity: 5 });
      };
      go.p1.put(-2.75, 0.2, 0.1);
      go.p2.put(-0.1, 0.15, 0.05);
      go.p3.put(1.75, 0.35, 0.85);
      go.pip.put(PILE.pip[0], PILE.pip[1], PILE.turn);
      box(-1.9, 1.0, 4.6, 3.1, [-2.55, 1.0, 3.3, 3]);
      later(L(0, 0.6), () => p1.do('proud'));
      later(L(1, -0.3), () => {
        box(0, 1.0, 4.6, 3.1, [-0.05, 1.0, 3.3, 3]);
        p2.do('proud');
      });
      later(L(2, -0.3), () => {
        box(3.2, 1.1, 5, 3.2, [3.35, 1.1, 4.4, 3.2]);
        p3.do('wipe');
      });
      later(L(2, 0.4), sweat);
      later(L(2, 1.1), sweat);
      // One more course and one more, until only the last one is open.
      later(L(3, -0.2), () => {
        brick.stage('walls');
        sound('clink');
        for (const x of [2.1, 2.8, 3.5]) cast.dust(x, -0.65, 0.5, 0.9);
      });
      later(L(3, 0.1), () => p3.do('push'));
      // After the last brick.
      later(L(6, 0.6), () => p3.do('cheer'));
    },
    // the wolf came | hungry | let me in | no, no | huff and puff | he huffed | and away
    straw() {
      places.yard.show('straw');
      cast.loose(LOOSE);
      go.p1.put(INSIDE.straw[0], INSIDE.straw[1], 0.1);
      // Pip sits in front on the left, so that the wolf does not come from behind them.
      go.pip.put(-3, 1.45, 1.25);
      cast.sit('pip');
      box(-0.35, 1.2, 7.4, 3.8, [-0.6, 1.2, 6.7, 3.4]);
      arrives(L(0, -0.2));
      later(L(0, 0.9), () => {
        box(-0.3, 1.3, 7.5, 4, [-0.6, 1.3, 6.7, 3.6]);
        pip.look([1.75, 1.3, 0.5]);
      });
      // Hungry: down low, his nose along the ground towards the door.
      later(L(1, -0.1), () => {
        go.wolf.hold('gather', 0.5);
        wolf.feel('sniff');
      });
      later(L(1, 0.4), () => {
        wolf.look([-1.15, 0.7, -0.5]);
        wolf.perk();
        sound('sniff');
      });
      later(L(2, -0.2), () => {
        // Down on his haunches, as good as gold.
        cast.sit('wolf');
        wolf.feel('sweet');
        sound('knock');
      });
      later(L(2, 0.1), () => p1.look([1.75, 1.2, 0.5]));
      later(L(3, -0.1), () => {
        p1.do('no');
        wolf.feel('startled');
      });
      later(L(4, -0.1), () => {
        cast.sit('wolf', false);
        wolf.feel('boast');
        wolf.hop(0.05);
      });
      later(L(5, -0.2), () => wolf.feel());
      // Puffed out: he pants with his head down, sits a moment, noses through the straw, and only then
      // looks which way the pig went.
      later(L(6, 0.2), () => {
        cast.tricks.tongue(true);
        sound('pant');
        wolf.feel('sulk');
      });
      later(L(6, 1.5), () => cast.sit('wolf'));
      later(L(6, 3), () => {
        cast.tricks.tongue(false);
        cast.sit('wolf', false);
        wolf.feel('sniff');
        go.wolf.go([[0.35, 0.45]], -1.55, 0.8);
      });
      later(L(6, 4.6), () => {
        sound('sniff');
        go.wolf.hold('gather', 0.5);
      });
      later(L(6, 6), () => {
        go.wolf.hold(null);
        wolf.feel();
        wolf.look([-6, 0.5, 0]);
      });
      later(L(5, 0.3), () => {
        p1.look(null);
        p1.do('squeal');
        box(0, 1.1, 8, 3.8, [-0.4, 1.2, 6, 3.6]);
      });
      later(L(5, 1.6), () => {
        sound('squeal');
        cast.run('p1', [[-2.6, -0.3], [-6.5, 0.1]], -1.6);
        pip.look([-6, 0.5, 0]);
      });
    },
    // the first ran | let me in | no, no | huff and puff | he huffed | and away
    wood() {
      places.yard.show('wood');
      // What lay about after the house of straw is still there, blown a bit further.
      cast.loose({ hen: [-0.9, 0, 1.3], straw_hat: [-1.9, 0, 1.55], cap: [-0.1, 0, 1.7] });
      const house = places.yard.houses.wood;
      go.p2.put(INSIDE.right[0], INSIDE.right[1], -0.1);
      go.p1.put(-6.4, 0.7, 1.57);
      go.pip.put(-3, 1.7, 1.25);
      cast.sit('pip');
      box(0, 1.2, 8, 3.6, [-0.8, 1.2, 6.4, 3.6]);
      later(L(0, -0.3), () => cast.run('p1', [[-3.6, 0.15], [INSIDE.left[0], DOOR.out[1]]], 3.14, 2.4));
      later(L(0, 2), () => {
        house.door(true);
        sound('door');
        p2.do('wave');
      });
      later(L(0, 2.6), () => go.p1.go([[INSIDE.left[0], INSIDE.left[1]]], 0.1, 1.4));
      later(L(0, 3.9), () => house.door(false));
      arrives(L(0, 2.6));
      later(L(0, 4), () => box(-0.2, 1.3, 7.5, 3.8, [-0.6, 1.3, 6.7, 3.6]));
      later(L(1, -0.2), () => {
        sound('knock');
        cast.sit('wolf');
        wolf.feel('sweet');
      });
      later(L(1, 0.2), () => [p1, p2].forEach((p) => p.look([1.75, 1.2, 0.5])));
      later(L(2, -0.1), () => {
        p2.do('no');
        wolf.feel('startled');
      });
      later(L(3, -0.1), () => {
        cast.sit('wolf', false);
        wolf.feel('boast');
        p1.do('shiver');
      });
      later(L(4, -0.8), () => wolf.feel());
      later(L(5, 0.2), () => wolf.feel('glad'));
      // Where did they go? His nose after them.
      later(L(5, 1.8), () => wolf.feel('sniff'));
      huff(L(4, -0.2), 1.4);
      later(L(4, 0.9), () => house.shake(1));
      later(L(5, -0.4), () => {
        house.blow(-1);
        sound('planks');
        [p1, p2].forEach((p) => p.do('squeal'));
        box(0, 1.1, 8, 3.8, [-0.4, 1.2, 6, 3.6]);
      });
      later(L(5, 1), () => {
        sound('squeal');
        cast.run('p1', [[-2.9, -0.7], [-6.8, -0.2]], -1.6);
        pip.look([-6, 0.5, 0]);
      });
      // A moment behind the first, so that they do not run into each other.
      later(L(5, 1.4), () => cast.run('p2', [[-1.9, -1], [-5.3, -1.1]], -1.6, 2.2));
    },
  };
}
