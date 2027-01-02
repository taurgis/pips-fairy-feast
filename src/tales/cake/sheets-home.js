/**
 * @file The direction of pages 11 to 13: over the water on the duck's back, along the pebbles home, and the
 * feast in their own cottage, where Pip gets a pumpkin and everybody sleeps.
 */

import { BEDS, BED_TOP, TABLE } from './places/cottage.js';
import { FAR, LEVEL, NEAR } from './places/water.js';
import { COTTAGE, FOUND, along, TRAIL } from './places/path.js';
import { DOOR, HOME_Z, STEP } from './places/sweet.js';
import { HOUSE, LARGE } from './places/cake-house.js';

/** Where the duck waits, and where everybody stands before and after the crossing. */
export const CROSS = Object.freeze({
  bank: [-1.25, NEAR - 0.55],
  there: [1.05, FAR + 0.5],
  // At the left edge, so that the duck is alone on the water while it is spoken to.
  wait: { gretel: [-1.5, NEAR + 0.3], hans: [-2.41, NEAR + 0.65], pip: [-3.3, NEAR + 1.05] },
  landed: { gretel: [1.25, FAR - 0.7], hans: [2.4, FAR - 0.45], pip: [0.05, FAR - 0.8] },
});
/** Out in the middle of the water, where the duck is first seen. */
const AFLOAT = Object.freeze([0.55, 0.05]);
/** The pebbles as they are met on the way home: the last one laid comes first. */
const HOMEWARD = Object.freeze([...TRAIL].reverse());
/** Where Pip's pan of porridge has stood all the while. */
const PAN = Object.freeze([TABLE.x + 0.35, TABLE.top + 0.02, TABLE.z + 0.05]);

/** @param {import('./set.js').Toolbox} S */
export function homeSheets(S) {
  const { hans, gretel, father, soot, pip, wolf, go, cast, duck, items, stones, places, later, box, L, long, sound, cut, swing, dim } = S;

  /** Where a pearl comes to lie on the table. */
  const onTable = (i) => ({ x: TABLE.x + 0.35 + (i % 7) * 0.08, y: TABLE.top + 0.08 + Math.floor(i / 7) * 0.09, z: TABLE.z + 0.22 - Math.floor(i / 7) * 0.08 });

  /** Somebody gets into bed, under the quilt. */
  function toBed(who, i) {
    const person = cast.actors[who];
    go[who].put(BEDS[i][0], BEDS[i][1] + 0.62, 0, BED_TOP - 0.06);
    // The quilt rises over whoever is under it, so that no clothes come through.
    places.cottage.beds[i].quilt.scale.y = 1.3;
    cast.abed(who);
    // Chin down a little on the pillow, so that the whole face shows over the quilt.
    Object.assign(person, { lying: 1, asleep: true, sit: false, want: { headP: 0.18, upLx: -0.3, upRx: -0.3 } });
    person.spot.visible = false;
    person.settle();
  }

  return {
    // a great water | little duck | one by one | said the duck | first Gretel | then Hans | then Pip
    duck() {
      const { water } = places;
      water.reset();
      for (const [who, at] of Object.entries(CROSS.wait)) go[who].put(at[0], at[1], who === 'gretel' ? 1.55 : 1.45);
      items.pearls.forEach((pearl, i) => cast.pocketed(pearl, i));
      duck.group.visible = true;
      duck.swimming = true;
      duck.speed = 0;
      duck.group.position.set(AFLOAT[0], LEVEL, AFLOAT[1]);
      duck.group.rotation.set(0, -0.9, 0);
      duck.update(1 / 30, false);
      const her = [AFLOAT[0], 0.5, AFLOAT[1]];
      for (const who of [hans, gretel]) who.look(her);
      pip.look(her);
      box(-1, 0.9, 6.8, 3.6, [-1.45, 1, 5.2, 4.6]);
      later(L(0, 0.6), () => {
        // A great water: they look across it.
        hans.look([2, 0.4, FAR]);
        gretel.look([2, 0.4, FAR]);
      });
      later(L(1, -0.2), () => {
        hans.look(her);
        gretel.look(her);
        gretel.do('wave');
        duck.look([CROSS.wait.gretel[0], 1.2, CROSS.wait.gretel[1]]);
        box(-1.1, 0.85, 6, 3.4, [-1.4, 0.95, 5, 4.2]);
      });
      for (const at of [L(2, -0.1), L(2, 0.7), L(3, 0.1), L(3, 0.8)]) {
        later(at, () => {
          duck.quack(0.35);
          sound('cluck');
        });
      }
      later(L(2, -0.1), () => duck.wag(1.8));
      // Then she comes to the bank, and turns to carry them over.
      later(L(3, 0.2), () => {
        duck.look(null);
        box(-0.9, 0.9, 7, 4, [-1.1, 1, 6, 4.4]);
        const p = duck.group.position;
        const way = Math.atan2(CROSS.bank[0] - p.x, CROSS.bank[1] - p.z);
        cast.arc(duck.group.rotation, { x: 0, y: way, z: 0 }, 0.3, 0, undefined, true);
        cast.arc(p, { x: CROSS.bank[0], y: LEVEL, z: CROSS.bank[1] }, 1, 0, (k) => {
          duck.speed = k < 1 ? 1.3 : 0;
          if (k >= 1) cast.arc(duck.group.rotation, { x: 0, y: 1.9, z: 0 }, 0.5, 0, undefined, true);
        }, true);
      });
    },

    // something shone in the grass | my pebbles | said Hans | six…one | behind the trees, home
    back() {
      const { path } = places;
      path.reset('dawn');
      dim(0.12);
      // The house is not to be seen yet, and the first pebble glows in the grass.
      for (const one of [...path.screen, path.tuft]) one.visible = true;
      // Not so much as the edge of its roof between the crowns.
      path.cottage.visible = false;
      const [fx, fz] = FOUND;
      go.hans.put(fx + 0.65, fz + 0.2, -1.9);
      go.gretel.put(fx + 1.6, fz + 0.45, -1.9);
      go.pip.put(fx + 2.35, fz - 0.28, -1.9);
      items.pearls.forEach((pearl, i) => cast.pocketed(pearl, i));
      stones.slice(0, 6).forEach((stone, i) => {
        const [x, z] = i ? along(HOMEWARD[i]) : FOUND;
        stone.group.visible = true;
        stone.group.position.set(x, 0, z);
        stone.shine(0);
      });
      box(2.4, 0.55, 6, 3.4, [2.95, 0.6, 5, 5.2]);
      later(L(0, 0.5), () => {
        stones[0].shine(1);
        sound('tune5');
        cast.fx.spark([fx, 0.3, fz], 6);
      });
      later(L(1, -0.2), () => {
        hans.do('jump');
        hans.look([fx, 0, fz]);
      });
      // After the last pebble: past the trees, and there is their own house, with its door.
      later(L(9, -0.2), () => {
        box(-0.75, 1.3, 6.4, 3.8, [-0.8, 1.4, 5.2, 5.2]);
        path.cottage.visible = true;
        path.screen.forEach((half, i) => {
          if (cast.calm()) half.visible = false;
          else cast.arc(half.position, { x: i ? 7 : -4.5, y: 0, z: 0 }, 1.8, 0, (k) => (half.visible = k < 1), true);
        });
        sound('soft');
        later(L(9, 0.7), () => {
          const door = [COTTAGE.x + 0.7, 1, COTTAGE.z + 0.8];
          go.hans.face(-0.75);
          go.gretel.face(-1.5);
          go.pip.face(-0.7);
          for (const who of [hans, gretel]) who.look(door);
          pip.look(door);
          hans.do('point');
          pip.setPose('point');
          sound('yay');
        });
        later(L(9, 1.7), () => gretel.do('nod'));
      });
    },

    // there was dad | looked everywhere | the porridge still on the table | pearls | the witch? | called till the wolf |
    // promise? | he asked | she promised | out, black with soot | a pumpkin | sleep well Hans | Gretel | you
    // too | sleep well
    feast() {
      const { cottage, sweet } = places;
      cottage.reset();
      go.father.put(0.75, -0.35, 0);
      go.hans.put(2.9, 1.1, -1.4);
      go.gretel.put(4, 0.8, -1.4);
      go.pip.put(5.1, 1.35, -1.5);
      cast.drop(items.porridge, PAN);
      items.pearls.forEach((pearl, i) => cast.pocketed(pearl, i));
      box(0.6, 1.4, 6, 3.6, [0.6, 1.5, 4.2, 4.8]);
      // Down on his knees with his arms wide; they run into them, and his arms close round them.
      father.look([0.75, 0.6, 1]);
      father.want = { hipY: -0.22, pitch: 0.16, headP: 0.1, upLz: 1.1, upRz: 1.1, upLx: 0.55, upRx: 0.55 };
      go.hans.go([[1.9, 1.15], [0.22, 0.24]], 0.3, 1.9);
      go.gretel.go([[2.2, 0.75], [1.32, 0.2]], -0.3, 1.9);
      later(L(0, 0.3), () => sound('yay'));
      later(L(0, 1.1), () => {
        father.want = { hipY: -0.22, pitch: 0.2, headP: 0.24, headR: 0.1, upLz: 0.3, upRz: 0.3, upLx: 1.15, upRx: 1.15, elL: 0.65, elR: 0.65, twL: 0.7, twR: 0.7, lids: 1 };
        hans.want = { glee: 1 };
        gretel.want = { glee: 1 };
        sound('soft');
      });
      later(L(2, -0.6), () => go.pip.go([[2.6, 1.9], [1, 1.45]], -1.6, 1.7));
      later(L(2, 0.9), () => {
        pip.look([PAN[0], PAN[1] + 0.1, PAN[2]]);
        pip.poke(1);
        sound('yip');
        box(-0.6, 1.5, 5, 3.3, [-0.2, 1.5, 4.8, 4.8]);
      });
      // Out of their father's arms, and Hans pours his pockets out on the table.
      later(L(3, -0.5), () => {
        father.want = {};
        father.look(null);
        hans.want = {};
        gretel.want = {};
        go.father.go([[1.7, -0.35]], -1.1, 1.6);
        go.gretel.go([[1.5, 0.85]], -1.2, 1.4);
        go.hans.go([[0.4, 0.3], [-0.22, -0.36]], -1.57, 1.8);
      });
      later(L(3, 0.35), () => {
        hans.want = { upLx: 1.2, upRx: 1.2, elL: 0.35, elR: 0.35, headP: 0.15, pitch: 0.08 };
        items.pearls.forEach((pearl, i) => {
          const [x, y, z] = cast.before('hans', 0.4, (i % 2 ? -0.11 : 0.11) + (i % 3) * 0.02, 0.98);
          cast.unpocketed(pearl);
          cast.arc(pearl.position, { x, y, z }, 0.3, 0.2);
          later(L(3, 0.8 + i * 0.11), () => cast.arc(pearl.position, onTable(i), 0.35, 0.12));
        });
        later(L(3, 1.4), () => sound('clink'));
        later(L(3, 2.4), () => {
          sound('clink');
          hans.want = {};
        });
      });
      // Meanwhile, at the house of cake, still short of what was eaten from it.
      later(L(4, -0.35), () => {
        cut('sweet', [-0.3, 1.6, 6.2, 3.8], [-0.5, 1.7, 4.6, 4.8]);
        sweet.reset('dawn');
        sweet.eaten();
        for (const pearl of items.pearls) pearl.visible = false;
        items.porridge.visible = false;
        // Nobody of the family is at the house of cake.
        for (const who of ['pip', 'hans', 'gretel', 'father']) cast.actors[who].group.visible = false;
        go.wolf.put(1.75, 1.75, -2.1);
        go.wolf.go([[1.45, 1.1]], -2.15, 0.9);
      });
      // He puts his ear to the wall, asks with his head on one side, waits, and nods.
      later(L(5, 0.3), () => {
        sound('clink');
        Object.assign(wolf.turned, { headZ: -0.75, headX: 0.2, headY: 0.35 });
      });
      later(L(6, -0.2), () => {
        go.wolf.face(-1.6);
        Object.assign(wolf.turned, { headZ: 0.6, headX: 0, headY: 0 });
        wolf.look([HOUSE.window * LARGE, 1.7, HOME_Z + 1.2]);
      });
      later(L(7, 0), () => {
        // A puff of soot out of the window: somebody is moving in there.
        cast.cloud.at(HOUSE.window * LARGE, HOME_Z + 1.35, 5, 0.55, 1.9, 1.1);
      });
      later(L(8, -0.1), () => sound('rattle'));
      for (const [at, deep] of [[0.1, 0.65], [0.55, -0.1], [1, 0.65], [1.45, 0]]) {
        later(L(8, at), () => {
          wolf.turned.headZ = 0;
          wolf.turned.headX = deep;
        });
      }
      // He takes the knob in his teeth and the door comes open; only then is there anybody to be seen.
      later(L(9, -0.4), () => {
        wolf.look(null);
        go.wolf.go([[0.35, 1.02]], -1.7, 1.5);
      });
      later(L(9, 0.1), () => {
        wolf.turned.gape = 0.8;
        wolf.turned.headX = -0.15;
      });
      later(L(9, 0.35), () => {
        sound('door');
        swing(sweet.house.door.rotation, -1.9, 0.8);
      });
      later(L(9, 0.85), () => {
        wolf.turned.gape = 0;
        wolf.turned.headX = 0;
        go.soot.put(DOOR[0], DOOR[1] - 0.25, 0.3, 0.06);
        // He steps out of her way.
        go.wolf.go([[1.2, 1.4]], -1.55, 1.5);
        later(L(9, 1.3), () => go.soot.go([STEP], 0.6, 0.6));
        cast.cloud.at(DOOR[0], DOOR[1] + 0.2, 7, 1.3, 0.9, 1.6);
        sound('sneeze');
        wolf.look([STEP[0], 1.4, STEP[1]]);
      });
      later(L(9, 2.3), () => soot.do('shake'));
      // Home again: their father rolls in the pumpkin, and then to bed.
      later(L(10, -0.35), () => {
        cut('cottage', [0, 1.55, 5.8, 3.9], [0.15, 1.5, 4.9, 4.8]);
        cottage.reset();
        go.soot.put(0, -30, 0);
        for (const who of ['soot', 'wolf']) cast.actors[who].group.visible = false;
        for (const who of ['pip', 'hans', 'gretel', 'father']) cast.actors[who].group.visible = true;
        cast.drop(items.porridge, PAN);
        items.pearls.forEach((pearl, i) => {
          const at = onTable(i);
          cast.drop(pearl, [at.x, at.y, at.z]);
        });
        hans.want = {};
        gretel.want = {};
        go.father.put(-2.7, 1.2, 1.57);
        go.hans.put(0.95, 0.05, -0.5);
        go.gretel.put(2.11, -0.1, -0.55);
        go.pip.put(2.3, 1.25, -1.45);
        const pumpkin = items.pumpkin;
        cast.drop(pumpkin, [-1.65, 0, 1.2]);
        // Bent over behind it with both hands out, as it rocks along before him.
        father.want = { pitch: 0.4, hipY: -0.08, upLx: 1, upRx: 1, elL: 0.2, elR: 0.2, headP: -0.2 };
        cast.posed(() => {
          const x = father.group.position.x + 1.05;
          pumpkin.position.x = x;
          pumpkin.rotation.z = Math.sin(x * 7) * 0.09;
        });
        go.father.go([[-0.15, 1.2]], 1.57, 1.5);
        pip.look(pumpkin.position);
        later(L(10, 1.5), () => {
          cast.posed(null);
          pumpkin.rotation.z = 0;
          sound('pop');
          father.want = {};
          go.father.go([[-0.6, 0.85]], 0.9, 1);
        });
        later(L(10, 2), () => {
          pip.look([0.9, 0.7, 1.2]);
          pip.poke(1);
          sound('yip');
        });
        later(L(10, 2.7), () => {
          pip.setPose('cheer');
          pip.hop(0.22);
        });
      });
      later(L(11, -0.8), () => {
        pip.setPose(null);
        pip.look(null);
        cast.posed(null);
        cut('cottage', [1.8, 1.4, 5.6, 3.9], [1.85, 1.45, 5, 5.2]);
        cottage.night(0.6);
        dim(0.3);
        toBed('hans', 0);
        toBed('gretel', 1);
        father.want = {};
        go.father.put(4.35, 0.5, -1.9);
        go.pip.put(0.85, 0.95, -1.4);
        go.pip.hold(null);
        items.pumpkin.rotation.z = 0;
        items.pumpkin.position.set(-0.05, 0, 0.15);
      });
      later(L(11, -0.1), () => {
        father.do('squat');
        sound('soft');
      });
      later(L(12, -0.1), () => go.father.go([[3.95, 0.5]], -1.9, 0.5));
      later(L(13, -0.6), () => {
        pip.setPose('tired');
        cottage.night(1);
        dim(0.55);
        go.father.go([[3.75, 0.45]], -0.45, 0.8);
      });
      // Their father sits down on the floor against the foot of a bed, and he is asleep too.
      later(L(13, 0.4), () => {
        father.want = { flop: 1 };
      });
      later(L(14, -0.4), () => {
        father.want = { flop: 1, pitch: 0.12, roll: -0.16, headP: 0.12 };
        father.asleep = true;
        pip.dozing = true;
      });
      later(L(14, long(14) + 0.1), () => sound('snore'));
    },
  };
}
