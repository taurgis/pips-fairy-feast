/**
 * @file The direction of pages 11 to 13: over the water on the duck's back, along the pebbles home, and the
 * feast in their own cottage, where Pip gets a pumpkin and everybody sleeps.
 */

import { BEDS, BED_TOP, TABLE } from './places/cottage.js';
import { FAR, LEVEL, NEAR } from './places/water.js';
import { COTTAGE, along, LONG, TRAIL } from './places/path.js';
import { DOOR, HOME_Z, STEP } from './places/sweet.js';
import { HOUSE, LARGE } from './places/cake-house.js';

/** Where the duck waits, and where everybody stands before and after the crossing. */
export const CROSS = Object.freeze({
  bank: [-1.25, NEAR - 0.35],
  there: [1.05, FAR + 0.5],
  // Whoever waits stands left of the way the duck swims, so nobody hides it.
  wait: { gretel: [-1.55, NEAR + 0.25], hans: [-2.5, NEAR + 0.6], pip: [-3.35, NEAR + 1.3] },
  landed: { gretel: [1.25, FAR - 0.7], hans: [2.4, FAR - 0.45], pip: [0.05, FAR - 0.8] },
});
/** The pebbles as they are met on the way home: the last one laid comes first. */
const HOMEWARD = Object.freeze([...TRAIL].reverse());
/** Where Pip's pan of porridge has stood all the while. */
const PAN = Object.freeze([TABLE.x + 0.35, TABLE.top + 0.02, TABLE.z + 0.05]);

/** @param {import('./set.js').Toolbox} S */
export function homeSheets(S) {
  const { hans, gretel, father, soot, pip, wolf, go, cast, duck, items, stones, places, later, box, L, long, sound, cut, swing, dim } = S;

  /** Somebody gets into bed, under the quilt. */
  function toBed(who, i) {
    const person = cast.actors[who];
    go[who].put(BEDS[i][0], BEDS[i][1] + 0.75, 0, BED_TOP - 0.13);
    // The quilt rises over whoever is under it, so that no clothes come through.
    places.cottage.beds[i].quilt.scale.y = 1.16;
    cast.abed(who);
    Object.assign(person, { lying: 1, asleep: true, sit: false, want: {} });
    person.spot.visible = false;
    person.settle();
  }

  return {
    // a great water | little duck | one by one | said the duck | first Gretel | then Hans | then Pip
    duck() {
      const { water } = places;
      water.reset();
      for (const [who, at] of Object.entries(CROSS.wait)) go[who].put(at[0], at[1], who === 'pip' ? 2.2 : 2);
      duck.group.visible = true;
      duck.swimming = true;
      duck.group.position.set(CROSS.bank[0], LEVEL, CROSS.bank[1]);
      duck.group.rotation.y = 1.9;
      box(-1, 0.9, 6.8, 3.6, [-1.75, 1, 4.8, 4.2]);
      later(L(0, 0.6), () => {
        hans.look([2, 0, FAR]);
        gretel.look([2, 0, FAR]);
        box(-0.5, 0.9, 7.6, 4, [-0.9, 1, 6, 4.4]);
      });
      later(L(1, -0.2), () => {
        hans.look(null);
        gretel.look([CROSS.bank[0], 0.5, CROSS.bank[1]]);
        gretel.do('wave');
        box(-1.6, 0.85, 5.4, 3, [-2.2, 0.95, 4.4, 4.2]);
      });
      later(L(2, -0.1), () => {
        duck.look([CROSS.wait.gretel[0], 1, CROSS.wait.gretel[1]]);
        duck.wag(1.8);
        sound('cluck');
      });
    },

    // something shone in the grass | my pebbles | said Hans | six…one | behind the trees, home
    back() {
      const { path } = places;
      path.reset('dawn');
      dim(0.12);
      const start = along(Math.min(LONG, HOMEWARD[0] + 0.9));
      go.hans.put(start[0], start[1], -1.9);
      go.gretel.put(start[0] + 1.05, start[1] + 0.25, -1.9);
      go.pip.put(start[0] + 1.95, start[1] - 0.35, -1.9);
      stones.slice(0, 6).forEach((stone, i) => {
        const [x, z] = along(HOMEWARD[i]);
        stone.group.visible = true;
        stone.group.position.set(x, 0, z);
        stone.shine(0);
      });
      box(1.5, 0.95, 6, 3.5, [1.75, 0.95, 4.8, 5.2]);
      later(L(0, 0.5), () => {
        stones[0].shine(1);
        sound('tune5');
        cast.fx.spark([stones[0].group.position.x, 0.3, stones[0].group.position.z], 6);
      });
      later(L(1, -0.2), () => {
        hans.do('jump');
        hans.look([stones[0].group.position.x, 0, stones[0].group.position.z]);
      });
      // After the last pebble: their own house, with its window lit.
      later(L(9, -0.2), () => {
        for (const who of [hans, gretel]) who.look([COTTAGE.x, 1.4, COTTAGE.z]);
        box(-0.6, 1.35, 6.6, 4, [-1, 1.5, 4.6, 5.2]);
        path.window(true);
        sound('soft');
        later(L(9, 0.8), () => {
          go.hans.go([along(1.5), along(0.25)], -2.5, 1.3);
          go.gretel.go([along(2.7), along(1.45)], -2.5, 1.2);
          go.pip.go([along(3.9), along(2.7)], -2.5, 1.35);
          for (const who of [hans, gretel]) who.look(null);
          later(L(9, 1.6), () => hans.do('wave'));
        });
      });
    },

    // there was dad | looked everywhere | the porridge still on the table | pearls | the witch? | called till the wolf |
    // promise? | he asked | she promised | out, black with soot | a pumpkin | sleep well Hans | Gretel | you
    // too | sleep well
    feast() {
      const { cottage, sweet } = places;
      cottage.reset();
      go.father.put(0.75, -0.35, -0.5);
      go.hans.put(2.9, 1.1, -1.4);
      go.gretel.put(4, 0.8, -1.4);
      go.pip.put(5.1, 1.35, -1.5);
      cast.drop(items.porridge, PAN);
      box(0.6, 1.4, 6, 3.6, [0.6, 1.5, 4.2, 4.8]);
      go.hans.go([[2, 0.35]], -1.2, 1.5);
      go.gretel.go([[1.9, 1.65], [-0.35, 0.45]], 1.1, 1.7);
      later(L(0, 0.3), () => {
        father.do('big');
        sound('yay');
      });
      later(L(1, -0.1), () => {
        father.do('squat');
        hans.do('big');
        gretel.do('big');
      });
      later(L(2, -0.6), () => go.pip.go([[2.6, 1.9], [1, 1.45]], -1.6, 1.7));
      later(L(2, 0.9), () => {
        pip.look([PAN[0], PAN[1] + 0.1, PAN[2]]);
        pip.poke(1);
        sound('yip');
        box(-0.6, 1.5, 5, 3.3, [-0.2, 1.5, 4.8, 4.8]);
      });
      later(L(3, -0.1), () => {
        items.pearls.forEach((pearl, i) => {
          later(L(3, i * 0.09), () => {
            cast.drop(pearl, [hans.group.position.x, 0.8, hans.group.position.z + 0.2]);
            cast.arc(pearl.position, { x: TABLE.x - 0.45 + (i % 7) * 0.1, y: TABLE.top + 0.08 + Math.floor(i / 7) * 0.09, z: TABLE.z + 0.2 - Math.floor(i / 7) * 0.08 }, 0.55, 0.5);
          });
        });
        later(L(3, 1.4), () => sound('clink'));
      });
      // Meanwhile, at the house of cake.
      later(L(4, -0.35), () => {
        cut('sweet', [-0.3, 1.6, 6.2, 3.8], [-0.5, 1.7, 4.6, 4.8]);
        sweet.reset('dawn');
        for (const pearl of items.pearls) pearl.visible = false;
        items.porridge.visible = false;
        // Nobody of the family is at the house of cake.
        for (const who of ['pip', 'hans', 'gretel', 'father']) cast.actors[who].group.visible = false;
        go.wolf.put(3.6, 2.2, -1.9);
        go.wolf.go([[1.6, 1.5]], -1.45, 1.3);
      });
      later(L(5, 0.3), () => {
        sound('clink');
        wolf.look([HOUSE.window * LARGE, 1.7, HOME_Z + 1.2]);
      });
      later(L(6, -0.2), () => wolf.setPose('wave'));
      later(L(7, 0), () => {
        wolf.setPose(null);
        wolf.poke(1);
        // A puff of soot out of the window: somebody is moving in there.
        cast.cloud.at(HOUSE.window * LARGE, HOME_Z + 1.35, 5, 0.55, 1.9, 1.1);
      });
      later(L(8, -0.1), () => sound('rattle'));
      later(L(9, -0.3), () => {
        sound('door');
        swing(sweet.house.door.rotation, -1.9, 0.8);
        go.soot.put(DOOR[0], DOOR[1] - 0.25, 0.3, 0.06);
        later(L(9, 0.5), () => {
          go.soot.go([STEP], 0.6, 0.6);
          cast.cloud.at(DOOR[0], DOOR[1] + 0.2, 7, 1.3, 0.9, 1.6);
          sound('sneeze');
          wolf.look([STEP[0], 1.4, STEP[1]]);
        });
        later(L(9, 2.2), () => soot.do('shake'));
      });
      // Home again: the pumpkin, and bed.
      later(L(10, -0.35), () => {
        cut('cottage', [0, 1.55, 5.8, 3.9], [0.15, 1.5, 4.9, 4.8]);
        cottage.reset();
        go.soot.put(0, -30, 0);
        for (const who of ['soot', 'wolf']) cast.actors[who].group.visible = false;
        for (const who of ['pip', 'hans', 'gretel', 'father']) cast.actors[who].group.visible = true;
        cast.drop(items.porridge, PAN);
        items.pearls.forEach((pearl, i) => {
          cast.drop(pearl, [TABLE.x - 0.45 + (i % 7) * 0.1, TABLE.top + 0.08 + Math.floor(i / 7) * 0.09, TABLE.z + 0.2 - Math.floor(i / 7) * 0.08]);
        });
        go.father.put(-0.6, -0.9, 0.55);
        go.hans.put(0.95, 0.1, -0.5);
        go.gretel.put(2.05, -0.05, -0.55);
        go.pip.put(-0.1, 0.85, 0.3);
        cast.drop(items.pumpkin, [0.75, 0, 0.95]);
        items.pumpkin.scale.setScalar(0.01);
        cast.arc(items.pumpkin.scale, { x: 1, y: 1, z: 1 }, 0.6, 0, null, true);
        later(L(10, 0.2), () => {
          sound('pop');
          pip.look([0.75, 0.6, 0.95]);
          pip.hop(0.22);
          father.do('give');
        });
        later(L(10, 1.6), () => pip.setPose('cheer'));
      });
      later(L(11, -0.8), () => {
        pip.setPose(null);
        pip.look(null);
        cut('cottage', [1.6, 1.4, 5.4, 3.8], [1.9, 1.45, 3.9, 4.6]);
        cottage.night(0.6);
        dim(0.3);
        toBed('hans', 0);
        toBed('gretel', 1);
        go.father.put(3.95, -0.55, -0.9);
        go.pip.put(0.15, -0.15, 1.2);
        go.pip.hold(null);
        items.pumpkin.position.set(0.25, 0, 0.85);
      });
      later(L(11, -0.1), () => {
        father.do('squat');
        sound('soft');
      });
      later(L(12, -0.1), () => go.father.go([[3.75, -0.5]], -0.7, 0.5));
      later(L(13, -0.3), () => {
        pip.setPose('tired');
        cottage.night(1);
        dim(0.55);
      });
      later(L(14, -0.2), () => {
        go.father.face(0);
        father.do('hush');
      });
      later(L(14, long(14) + 0.1), () => sound('snore'));
    },
  };
}
