/**
 * @file The direction of pages 1 to 4: the cottage and the pebbles, the crumbs, the night under the tree and
 * the white bird. Cues are times in the story; those that come after a game wait for its sentences.
 */

import { bite } from '../../render/figures/bite.js';
import { BELLS, BOUGH, ROOF, TREE } from './places/wood.js';
import { HOLD } from './games/break.js';
import { along, behind, TRAIL } from './places/path.js';

/** The heel of bread is drawn a little larger than life, to be known at once. */
const LOAF = 1.3;

/** Where the two sit under the tree. */
export const SLEEP = Object.freeze({ hans: [TREE.x - 0.62, TREE.z + 0.75], gretel: [TREE.x + 0.55, TREE.z + 0.78], pip: [TREE.x + 1.55, TREE.z + 1.25], y: 0 });

/** Down on the grass against the trunk, legs stretched out and hands in the lap. */
export const SITS = Object.freeze({ flop: 1, upLx: 0.3, upRx: 0.3, elL: 0.85, elR: 0.85, twL: 0.5, twR: 0.5 });

/** @param {import('./set.js').Toolbox} S */
export function sheets(S) {
  const { hans, gretel, father, pip, go, cast, items, stones, birds, places, later, box, L, long, sound, dim } = S;
  const all = [hans, gretel];
  /** The heel of bread before Hansel's chest, between both hands, wherever he walks. */
  const holdBread = () => {
    cast.drop(items.loaf, [0, 0, 0]);
    items.loaf.scale.setScalar(LOAF);
    const place = () => {
      const p = hans.group.position;
      const a = hans.group.rotation.y;
      // A little to the side of the camera too, or his own arm hides it.
      items.loaf.position.set(p.x + Math.sin(a) * 0.4, p.y + 0.9, p.z + Math.cos(a) * 0.3 + 0.16);
      items.loaf.rotation.y = a * 0.35;
    };
    place();
    cast.posed(place);
  };

  return {
    // There was | two children | no bread | berries | said Gretel | Pip too | pebbles | one…six | the moon | home
    home() {
      const { path } = places;
      path.reset('day');
      go.father.put(-0.95, -1.45, 0.25);
      // In the order they will walk: who goes furthest stands furthest along.
      go.hans.put(-0.34, -0.3, -0.15);
      go.gretel.put(-1.76, -0.35, 0.3);
      go.pip.put(-2.85, 0.05, 0.5);
      cast.carries(['porridge']);
      box(-1.1, 1.8, 6.9, 4.4, [-1.2, 1.8, 4.4, 5]);
      later(L(0, 0.5), () => father.do('wave'));
      later(L(1, 0.3), () => {
        hans.do('wave');
        gretel.hop(0.14);
      });
      later(L(2), () => {
        holdBread();
        hans.want = { ...HOLD, headP: 0.2 };
        father.do('shake');
        gretel.look([-1.3, 0.7, -0.4]);
      });
      later(L(3), () => {
        hans.want = {};
        items.loaf.visible = false;
        gretel.look(null);
        gretel.do('point');
        box(-0.5, 1.8, 6.7, 4.4, [-0.7, 1.75, 4.4, 5]);
      });
      later(L(5), () => {
        pip.hop(0.18);
        sound('yip');
      });
      // The pan would be in the way in the wood: father keeps it, and it stands on the table on page 13. The
      // children step aside, and Pip brings it to him by the handle, in his mouth.
      later(L(5, -0.6), () => {
        go.gretel.go([[0.05, -0.15]], 0.1, 1.3);
        go.hans.go([[1.18, -0.1]], -0.2, 1.3);
        go.pip.go([[-2.42, -0.1]], 1.45, 1.5);
        cast.carries([]);
        const pan = items.porridge;
        // Held in his jaws by the end of the handle, the pot in front.
        bite(cast.actors.pip, pan, 0.16, 0.32);
        pan.scale.setScalar(1 / 1.12);
        pan.rotation.y = Math.PI;
        pan.visible = true;
      });
      // Once the children are out of his way.
      later(L(5, 0.3), () => go.father.go([[-0.9, -0.4]], -1.4, 1.2));
      later(L(5, 1.7), () => {
        father.look([-1.5, 0.6, -0.1]);
        father.want = { pitch: 0.4, headP: 0.2, upLx: 0.85, elL: 0.38 };
      });
      later(L(5, 2.3), () => {
        const pan = items.porridge;
        cast.hold('father', pan, [0, -0.35, -0.02]);
        pan.rotation.set(1.05, Math.PI, 0, 'XYZ');
        pan.scale.setScalar(1);
        sound('clink');
        later(L(5, 2.6), () => {
          father.look(null);
          father.want = { upLx: 0.15, elL: 0.95 };
        });
      });
      // Out of Gretel's way before she sets off.
      later(L(5, 3.4), () => go.pip.go([[-2.85, -0.4]], 1, 1.4));
      later(L(6, -0.1), () => {
        const [x, z] = behind(TRAIL[0] + 0.25);
        // Father steps back, off the path.
        go.father.go([[-0.95, -1.25], [0.35, -1.75]], -0.3, 1.5);
        // Gretel first: Hansel would walk through her.
        later(L(6, 0.65), () => go.gretel.go([behind(TRAIL[0] - 1.1)], 0.7, 1.1));
        later(L(6, 1.25), () => {
          go.hans.go([[x, z]], 0.5, 1.2);
          cast.hold('hans', stones[7].group, [0, -0.02, 0.09]);
          hans.want = { upRx: 0.8, elR: 0.7 };
        });
      });
      // After the sixth pebble: night, the moon, and they light up as they were laid.
      later(L(13, -0.35), () => {
        hans.want = {};
        stones[7].group.visible = false;
        path.land.drift('night');
        dim(0.42);
        sound('soft');
        items.moon.visible = true;
        items.moon.position.set(2, 2.4, -7);
        cast.arc(items.moon.position, { x: 0.9, y: 3.75, z: -7 }, 2.4, 0, null, true);
        // High enough for the whole moon, above the crowns.
        box(0.2, 1.75, 6.8, 5.8, [0.55, 1.7, 5.4, 6.6]);
        for (const who of all) who.look([0.9, 3.75, -7]);
        stones.slice(0, 6).forEach((stone, i) => {
          later(L(13, 0.35 + i * 0.3), () => {
            stone.shine(1);
            sound(`tune${i}`);
            cast.fx.spark([stone.group.position.x, 0.25, stone.group.position.z], 4);
          });
        });
      });
      later(L(14, -0.2), () => {
        for (const who of all) who.look(null);
        path.window(true);
        // Their father waits beside his door, and waves when they come.
        go.father.go([[-0.45, -1.5]], 0.35, 1.2);
        later(L(14, 1.6), () => {
          father.look([0.3, 0.8, -0.2]);
          father.do('wave');
        });
        later(L(14, 3.4), () => father.do('wave'));
        // Home in the order they stand: nobody has to pass anybody.
        go.pip.go([along(2.8), along(1.4), along(0.2)], -2.4, 1.6);
        // Pip goes first: they follow when he has turned round.
        later(L(14, 1.1), () => {
          go.gretel.go([along(4.4), along(3), along(1.6)], -2.4, 1.35);
          go.hans.go([along(5.6), along(4.2), along(2.9)], -2.4, 1.35);
        });
        box(-0.5, 2, 6.6, 5.4, [0.1, 1.75, 5.5, 6.6]);
      });
    },

    // next day | crumbs | birds hungry | peck | gone! | said Hans | give me your hand | said Gretel
    crumbs() {
      const { wood } = places;
      wood.reset(['owl'], 'day');
      go.hans.put(-2.6, 0.9, 1.45);
      go.gretel.put(-3.75, 1.05, 1.45);
      go.pip.put(-5.15, 1.25, 1.45);
      box(-0.6, 1.1, 6.4, 3.2, [-0.6, 1.15, 4.8, 4.5]);
      go.hans.go([[-0.9, 0.9], [0.95, 0.85]], 1, 0.7);
      go.gretel.go([[-2, 1.05], [-0.55, 1.05]], 1.2, 0.7);
      // Pip stays behind: the crumbs and later the birds are in front of him.
      go.pip.go([[-3.35, 1.3], [-2.55, 0.8]], 1.4, 0.75);
      holdBread();
      hans.want = { ...HOLD };
      items.crumbs.forEach((one, i) => {
        // A pinch off the heel, which gets smaller, and a toss to the side of the path.
        later(L(0, 1.35 + i * 0.55), () => {
          hans.want = { ...HOLD, upRx: 0.95, elR: 1.15, headP: 0.2 };
        });
        later(L(0, 1.6 + i * 0.55), () => {
          hans.want = { ...HOLD, upRx: 0.55, elR: 0.3, upRz: 0.35, twR: 0 };
          items.loaf.scale.setScalar(LOAF * (1 - (i + 1) * 0.07));
          const p = hans.group.position;
          cast.drop(one, items.loaf.position.toArray());
          one.rotation.y = i * 1.7;
          cast.arc(one.position, { x: p.x - 0.35, y: 0, z: p.z + 0.72 + (i % 2) * 0.12 }, 0.45, 0.25);
        });
      });
      // The last of it is gone.
      later(L(0, 5.4), () => {
        items.loaf.visible = false;
        hans.want = {};
      });
      const eaters = [birds.one, birds.two, birds.three];
      later(L(2, -0.4), () => {
        eaters.forEach((bird, i) => {
          bird.group.visible = true;
          bird.put([-2.6 + i * 0.65, 4.2 + i * 0.2, 2.4], 1.2);
          // Down on free ground in front of everybody, where the crumbs lie.
          bird.fly([-1.3 + i * 0.65, 0, 1.7 + (i % 2) * 0.12], 1.1 + i * 0.2);
        });
        sound('yip');
      });
      later(L(3), () => {
        eaters.forEach((bird, i) => {
          bird.peck(3);
          later(L(3, 0.2 + i * 0.35), () => sound('click'));
        });
        items.crumbs.forEach((one, i) => later(L(3, 0.25 + i * 0.22), () => {
          one.visible = false;
          if (i < 3) eaters[i].hop([eaters[i].group.position.x + 0.35, 0, eaters[i].group.position.z]);
        }));
      });
      later(L(4, -0.2), () => {
        hans.look([-0.6, 0, 1.65]);
        gretel.look([-0.6, 0, 1.65]);
        hans.do('gasp');
        pip.setPose('oops');
        // Steeply up and away to the left, over Pip's head.
        eaters.forEach((bird, i) => bird.fly([-4.6 - i * 0.5, 5.2 + i * 0.3, 1.7], 1.6));
        box(0, 1.15, 5.4, 3, [0.28, 1.2, 3.4, 3.4]);
      });
      later(L(6, -0.3), () => {
        pip.setPose(null);
        // Near enough for their hands to meet, both turned a little to one another.
        go.gretel.go([[-0.41, 0.85]], 0.2, 0.9);
        // He steps a little forward too: then the hands overlap for the eye without touching.
        go.hans.go([[0.76, 1.2]], -0.2, 0.6);
        hans.look([-0.36, 0.8, 2]);
        gretel.look([0.6, 0.85, 2]);
      });
      // In two steps: arms that swing out at once reach further than where they stop.
      [0.6, 1].forEach((part, i) => later(L(6, 1.1 + i * 0.4), () => {
        gretel.want = { upLz: 0.43 * part, elL: 0.06 };
        hans.want = { upRz: 0.46 * part, elR: 0.06 };
      }));
      // Off together, slowly, hand in hand.
      later(L(7, 0.9), () => {
        go.hans.go([[0.76, 1.64]], 0, 0.35);
        go.gretel.go([[-0.41, 1.3]], 0, 0.35);
        hans.look([-0.36, 0.8, 2.45]);
        gretel.look([0.6, 0.85, 2.45]);
      });
    },

    // dark | we sleep here | said Gretel | under this tree | blanket for Hans | for Gretel | Pip's tail
    tree() {
      const { wood } = places;
      wood.reset(['owl'], 'dawn');
      go.hans.put(-3.2, 1.2, 1.3);
      go.gretel.put(-2.05, 1.2, 1.3);
      go.pip.put(-4.75, 1.6, 1.3);
      box(-0.3, 1.45, 6, 3.7, [-0.1, 1.5, 4.2, 4.6]);
      go.hans.go([[-2, 0.9], SLEEP.hans], 0.5, 1.2);
      go.gretel.go([[-0.8, 1.1], SLEEP.gretel], -0.5, 1.2);
      go.pip.go([[-1, 1.7], SLEEP.pip], -0.5, 1.4);
      later(L(0, 1), () => {
        wood.land.drift('night');
        dim(0.4);
      });
      later(L(1), () => gretel.do('point'));
      later(L(3, -0.2), () => {
        for (const [who, at] of [['hans', SLEEP.hans], ['gretel', SLEEP.gretel]]) {
          const person = cast.actors[who];
          // Down on to the ground bit by bit: nobody is put there in one picture.
          // Turned a little to one another, so that the legs are seen from the side.
          go[who].face(who === 'hans' ? 0.5 : -0.5);
          cast.arc(go[who].me, { x: at[0], y: SLEEP.y, z: at[1] }, 0.6, 0);
          person.want = { ...SITS };
        }
      });
    },

    // morning, a white bird | so beautiful | we must go | whispered | flew and waited | again | to a roof
    bird() {
      const { wood } = places;
      // The house of cake is hidden until the bird sets off for it.
      wood.reset(['bough', 'bells', 'owl', 'curtain'], 'dawn');
      go.hans.put(-2.2, 0.35, 0.75);
      go.gretel.put(-1.05, 0.05, 0.6);
      go.pip.put(2.3, 1.5, -0.9);
      const { white } = birds;
      white.group.visible = true;
      white.put([BOUGH[0], BOUGH[1], BOUGH[2]], -0.45);
      box(0, 1.3, 6, 3.4, [0.05, 1.35, 6, 5]);
      for (const who of all) who.look(BOUGH);
      pip.look(BOUGH);
      later(L(0, 0.8), () => hans.do('yawn'));
      later(L(1), () => {
        white.sing(2.2, true);
        sound('tune2');
        later(L(1, 0.45), () => sound('tune3'));
        later(L(1, 0.9), () => sound('tune5'));
      });
      // After the game of the bells.
      later(L(2, -0.3), () => {
        box(0, 1.3, 6, 3.4, [0.05, 1.35, 6, 5]);
        wood.land.drift('day');
        white.face(-0.2);
        hans.do('hush');
      });
      // The last one ends on the ridge of the far roof.
      const flights = [[L(4, -0.1), [2.6, 1.8, -1.6]], [L(5, -0.1), [3.4, 2.2, -2.8]], [L(6, -0.2), [ROOF[0] + 0.1, ROOF[1] + 0.03, ROOF[2]]]];
      flights.forEach(([when, to], i) => {
        later(when, () => {
          // The bushes part only now, for the roof.
          if (i === 2) {
            wood.house.group.visible = true;
            wood.curtain.forEach((half, n) => cast.arc(half.position, { x: half.position.x + (n ? 2.1 : -2.1), y: 0, z: half.position.z }, 1.2, 0, undefined, true));
          }
          white.fly(to, i === 2 ? 1.6 : 1.1);
          sound(`tune${3 + i}`);
          for (const who of all) who.look(to);
          pip.look(to);
          if (i === 0) {
            box(0.9, 1.5, 6.4, 3.8, [1.2, 1.6, 4.6, 4.6]);
            go.hans.go([[-0.5, 0.5]], 1.9, 0.6);
            go.gretel.go([[0.6, 0.2]], 1.9, 0.6);
          }
          if (i === 1) {
            go.hans.go([[0.9, 0.3]], 2.2, 0.8);
            go.gretel.go([[2.05, 0.05]], 2.2, 0.8);
            go.pip.go([[3.1, 0.85]], 2.3, 1.1);
          }
          if (i === 2) {
            box(2.6, 1.7, 6.6, 4, [3, 1.9, 4.6, 4.8]);
            // Landed, it looks back at them.
            later(when + 1.7, () => white.face(-0.5));
          }
        });
      });
      later(L(6, long(6) + 0.2), () => wood.ring(2));
      return BELLS;
    },
  };
}
