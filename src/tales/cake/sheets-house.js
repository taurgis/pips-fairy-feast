/**
 * @file The direction of pages 5 and 6: the house of cake, who lives in it, and the morning Hansel is in the
 * cage. The old woman is shortsighted and vain, somebody to laugh at.
 */

import { CAGE, TABLE } from './places/kitchen.js';
import { DOOR, HOME_Z, STEP } from './places/sweet.js';

/** Where Hansel stands in his cage, with his face clear of the bars. */
export const PEN = Object.freeze({ x: CAGE.x - 0.55, z: CAGE.z + 0.1, y: 0.13 });
/** Where Gretel, Hansel and Pip nibble, before the house. */
// Clear of the three pieces that come off, so that nobody stands before one.
const NIBBLE = Object.freeze({ gretel: [-1.8, 1.4], hans: [2.9, 1.2], pip: [0.75, 2.15] });

/** @param {import('./set.js').Toolbox} S */
export function houseSheets(S) {
  const { hans, gretel, witch, pip, go, cast, items, birds, places, later, box, L, long, sound, cut, swing } = S;
  const children = [hans, gretel];

  return {
    // a house of cake | cake roof, sugar windows | Hans a bite | Gretel a bite | one more | one more |
    // nibble nibble | who nibbles | the wind | they called
    house() {
      const { sweet } = places;
      sweet.reset('day');
      go.hans.put(2.6, 4.2, -2.7);
      go.gretel.put(1.3, 4.4, -2.8);
      go.pip.put(3.5, 5.05, -2.7);
      const { white } = birds;
      white.group.visible = true;
      white.put([1.3, 4.65, HOME_Z + 0.3], -0.3);
      box(0.2, 2.2, 7.4, 4.8, [0, 2.3, 5.6, 5.8]);
      // They end sideways to the house, their faces to us.
      go.hans.go([NIBBLE.hans], -0.85, 1.2);
      go.gretel.go([NIBBLE.gretel], 0.85, 1.2);
      go.pip.go([NIBBLE.pip], -1.5, 1.4);
      later(L(0, 0.4), () => {
        for (const who of children) who.do('gasp');
        white.sing(1, true);
      });
      later(L(1, 0.2), () => box(0.4, 1.9, 6.4, 4, [0.5, 2, 5.8, 5.2]));
      later(L(2, -0.2), () => {
        box(0.55, 1.5, 6.2, 3.6, [0.55, 1.6, 6, 5]);
        hans.do('eat');
        sound('munch');
      });
      later(L(3, -0.1), () => {
        gretel.do('eat');
        sound('munch');
        cast.cheeks('hans');
      });
      later(L(4, 0.1), () => {
        hans.do('eat');
        sound('munch');
        cast.cheeks('gretel');
      });
      later(L(5, 0.1), () => {
        gretel.do('eat');
        sound('munch');
        pip.setPose('think');
      });
      // After the pieces came off: a voice from inside, and all three hold quite still.
      later(L(6, -0.3), () => {
        for (const who of children) {
          who.stop();
          who.want = { mouth: 0.25, headP: -0.05 };
          who.look([DOOR[0], 1.4, DOOR[1]]);
        }
        pip.setPose('oops');
        sound('creak');
        white.fly([4.5, 4.8, -3], 1.4);
        box(0.3, 1.5, 6.6, 3.8, [0.45, 1.65, 6.1, 5.2]);
      });
      later(L(8, -0.2), () => {
        for (const who of children) {
          who.want = {};
          who.look([3, 3, 2]);
        }
        pip.setPose(null);
        gretel.do('big');
      });
      later(L(8, 0.9), () => hans.do('big'));
    },

    // the door opened | old woman | come in | very kindly | pancakes and beds | Hans in a cage | fatten |
    // said | eat you up
    witch() {
      const { sweet, kitchen } = places;
      sweet.reset('day');
      sweet.eaten();
      go.hans.put(1.6, 1.3, -2.3);
      go.gretel.put(0.45, 1.8, -2.4);
      go.pip.put(2.75, 1.95, -2.4);
      box(-0.1, 1.5, 5.8, 3.6, [-0.3, 1.6, 4.5, 4.5]);
      for (const who of children) who.look([DOOR[0], 1.4, DOOR[1]]);
      later(L(0, 0.2), () => {
        sound('door');
        swing(sweet.house.door.rotation, -1.9, 1.2);
        go.witch.put(DOOR[0], DOOR[1] - 0.3, 0.2, 0.06);
      });
      later(L(1, -0.3), () => {
        go.witch.go([STEP], 0.7, 0.7);
        for (const who of children) who.look([STEP[0], 1.4, STEP[1]]);
      });
      later(L(1, 2), () => witch.do('nod'));
      later(L(2, -0.1), () => witch.do('give'));
      later(L(3, 0.3), () => {
        for (const who of children) who.do('nod');
      });
      later(L(4, -0.2), () => {
        cut('kitchen', [-0.4, 1.3, 6.4, 3.5], [-0.6, 1.3, 4.3, 4.4]);
        kitchen.reset();
        for (const who of children) who.look(null);
        go.hans.put(-1.05, 0.45, 0.35);
        go.gretel.put(1.1, 0.4, -0.35);
        go.pip.put(2.3, 1.1, -0.8);
        go.witch.put(-2.4, 0.2, 0.7);
        items.cakes.forEach((cake, i) => cast.drop(cake, [TABLE.x - 0.05 * i, TABLE.top + 0.06 + i * 0.065, TABLE.z]));
        later(L(4, 0.6), () => {
          hans.do('eat');
          sound('munch');
        });
        later(L(4, 1.4), () => gretel.do('eat'));
        later(L(4, 2.4), () => witch.do('hush'));
      });
      later(L(5, -0.2), () => {
        kitchen.reset();
        kitchen.cage.door.rotation.y = -1.9;
        for (const cake of items.cakes) cake.visible = false;
        cut('kitchen', [-1.7, 1.35, 5.4, 3.4], [-2.1, 1.35, 3.8, 4.2]);
        go.hans.put(PEN.x, PEN.z, 0.3, PEN.y);
        go.gretel.put(CAGE.x + 1.75, 0.35, -0.75);
        go.pip.put(CAGE.x + 2.85, 0.95, -0.9);
        go.witch.put(CAGE.x + 0.7, 0.75, -1.4);
        gretel.look([PEN.x, 1.1, PEN.z]);
        pip.setPose('oops');
        later(L(5, 0.5), () => {
          swing(kitchen.cage.door.rotation, 0, 0.6);
          later(L(5, 1.1), () => sound('clink'));
        });
      });
      later(L(6, -0.2), () => {
        go.witch.go([[CAGE.x + 0.45, 0.45]], -1.4, 0.6);
        witch.look([PEN.x, 1.1, PEN.z]);
        witch.do('point');
        pip.setPose(null);
      });
      later(L(8, -0.2), () => {
        witch.look(null);
        go.witch.face(0.2);
        witch.do('big');
      });
      later(L(8, long(8) - 0.2), () => {
        witch.do('laugh');
        hans.look(null);
        hans.do('shake');
      });
    },
  };
}
