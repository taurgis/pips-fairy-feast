/**
 * @file The direction of pages 5 and 6: the house of cake, who lives in it, and the morning Hansel is in the
 * cage. The old woman is shortsighted and vain, somebody to laugh at.
 */

import { Vector3 } from 'three';
import { CAGE, TABLE } from './places/kitchen.js';
import { DOOR, HOME_Z, STEP } from './places/sweet.js';
import { HOLD } from './games/break.js';

/** Where Hansel stands in his cage, with his face clear of the bars. */
export const PEN = Object.freeze({ x: CAGE.x - 0.55, z: CAGE.z + 0.1, y: 0.13 });
/** Close to the wall, each with the left hand at a sweet, and under the pieces that come off later; Pip a
 * little way off. */
const NIBBLE = Object.freeze({ gretel: [1.12, 0.92], hans: [2.28, 0.95], pip: [-0.55, 1.65] });

/** @param {import('./set.js').Toolbox} S */
export function houseSheets(S) {
  const { hans, gretel, witch, pip, go, cast, items, birds, places, later, box, L, long, sound, cut, swing, dim } = S;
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
      // To the wall first: there they pick a sweet off it, and turn round to eat it.
      go.hans.go([[NIBBLE.hans[0] + 0.25, 2], NIBBLE.hans], Math.PI, 1.2);
      go.gretel.go([[NIBBLE.gretel[0], 2], NIBBLE.gretel], Math.PI, 1.2);
      go.pip.go([NIBBLE.pip], 1.9, 1.4);
      later(L(0, 0.4), () => {
        for (const who of children) who.do('gasp');
        white.sing(1, true);
      });
      later(L(1, 0.2), () => box(0.4, 1.9, 6.4, 4, [0.5, 2, 5.8, 5.2]));
      const { morsels } = sweet.house;
      /** The hand to the sweet, and away with it: a hole stays in the wall. */
      const pick = (who, when) => {
        const actor = cast.actors[who];
        const { piece, gap } = morsels[who];
        later(when - 0.5, () => {
          actor.want = { upLx: 1.5, elL: 0.1, headP: 0.1 };
        });
        later(when, () => {
          cast.hold(who, piece, [0, -0.02, 0.05]);
          piece.rotation.x = 2.6;
          piece.scale.setScalar(1.36);
          gap.visible = true;
          sound('snap');
          cast.fx.crumbs(gap.getWorldPosition(new Vector3()).toArray(), 6);
          actor.want = { upLx: 0.5, elL: 1.5 };
          // A step aside, so that the hole is seen.
          const aside = who === 'hans' ? 0.34 : -0.46;
          go[who].go([[NIBBLE[who][0] + aside, NIBBLE[who][1] + 0.25]], -aside * 0.7, 0.9);
        });
      };
      /** To the mouth, and less of it comes back. */
      const mouthful = (who, when, left) => {
        const actor = cast.actors[who];
        const { piece } = morsels[who];
        later(when, () => {
          actor.want = { upLx: 1.6, elL: 2.05, twL: 0.85, headP: 0.3, pitch: 0.08, mouth: 0.9 };
        });
        // Arms are short under so big a head: in the hand it goes the last bit up to the mouth.
        later(when + 0.2, () => cast.arc(piece.position, { x: 0, y: -0.11, z: -0.08 }, 0.3, 0));
        later(when + 0.55, () => {
          piece.scale.setScalar(left);
          sound('munch');
          cast.fx.crumbs(piece.getWorldPosition(new Vector3()).toArray(), 3);
        });
        later(when + 0.9, () => {
          cast.arc(piece.position, { x: 0, y: -0.02, z: 0.05 }, 0.3, 0);
          actor.want = { upLx: 0.5, elL: 1.5, mouth: 0.35 };
        });
      };
      later(L(2, -0.9), () => box(0.9, 1.15, 5, 3.2, [1.05, 1.3, 4, 4.6]));
      pick('hans', L(2, -0.35));
      mouthful('hans', L(2, 0.25), 1);
      pick('gretel', L(3, -0.35));
      later(L(3, 0.2), () => cast.cheeks('hans'));
      mouthful('gretel', L(3, 0.25), 1);
      mouthful('hans', L(4, 0.1), 0.65);
      later(L(4, 0.4), () => cast.cheeks('gretel'));
      later(L(5, 0.1), () => pip.setPose('think'));
      mouthful('gretel', L(5, 0.1), 0.65);
      // After the pieces came off: a voice from inside, and all three hold quite still.
      later(L(6, -0.3), () => {
        for (const who of children) {
          who.stop();
          who.want = { ...HOLD, mouth: 0.25, headP: -0.05 };
          who.look([DOOR[0], 1.4, DOOR[1]]);
        }
        pip.setPose('oops');
        sound('creak');
        white.fly([4.5, 4.8, -3], 1.4);
        box(0.3, 1.5, 6.6, 3.8, [0.45, 1.65, 6.1, 5.2]);
      });
      later(L(8, -0.2), () => {
        for (const who of children) {
          who.want = { ...HOLD };
          who.look([3, 3, 2]);
        }
        pip.setPose(null);
        // It was the wind: one hand points up to it, the other keeps what it has.
        gretel.do('point');
      });
      later(L(8, 0.9), () => hans.do('point'));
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
        // The lock comes with the morning, when he is in.
        kitchen.lock.object.visible = false;
        for (const who of children) who.look(null);
        go.hans.put(-1.05, 0.45, 0.35);
        go.gretel.put(1.1, 0.4, -0.35);
        go.pip.put(2.3, 1.1, -0.8);
        go.witch.put(-2.6, 0.15, 0.7);
        items.cakes.forEach((cake, i) => cast.drop(cake, [TABLE.x - 0.05 * i, TABLE.top + 0.06 + i * 0.065, TABLE.z]));
        later(L(4, 0.6), () => {
          hans.do('eat');
          sound('munch');
        });
        later(L(4, 1.4), () => gretel.do('eat'));
        later(L(4, 2.4), () => witch.do('hush'));
      });
      // The night between the two sentences: the lamp goes low, and it is morning when it comes up again.
      later(L(5, -1.3), () => dim(1));
      later(L(5, -0.2), () => {
        kitchen.reset();
        kitchen.cage.door.rotation.y = -1.9;
        kitchen.lock.object.visible = false;
        for (const cake of items.cakes) cake.visible = false;
        cut('kitchen', [-1.7, 1.35, 5.4, 3.4], [-1.7, 1.35, 4.8, 4.4]);
        dim(0);
        // At the front of his cage, his hands on the sill; she stands beside it, so that nothing is before him.
        go.hans.put(PEN.x, CAGE.z + 0.35, 0.3, PEN.y);
        go.gretel.put(CAGE.x + 2.65, 0.65, -1.2);
        go.pip.put(CAGE.x + 3.4, 1.55, -1);
        go.witch.put(CAGE.x + 1.5, -0.35, -0.9);
        hans.want = { worry: 1, mouth: 0.25, lids: 0.2, headP: 0.12, upLx: 0.8, upRx: 0.8, elL: 0.35, elR: 0.35 };
        gretel.want = { worry: 1, wide: 0.7, mouth: 0.3, upRx: 1.1, elR: 2 };
        gretel.look([PEN.x, 1.1, CAGE.z + 0.35]);
        pip.setPose('oops');
        later(L(5, 0.5), () => {
          swing(kitchen.cage.door.rotation, 0, 0.6);
          later(L(5, 1.2), () => {
            // Out of her hand onto the door, and there it stays until Gretel opens it.
            const { object, at } = kitchen.lock;
            witch.do('give');
            witch.group.updateMatrixWorld(true);
            witch.hand.getWorldPosition(object.position);
            object.visible = true;
            cast.arc(object.position, { x: at[0], y: at[1], z: at[2] }, 0.4, 0.15, (k) => {
              if (k >= 1) sound('clink');
            });
          });
        });
      });
      later(L(6, -0.2), () => {
        witch.look([PEN.x, 1.1, CAGE.z + 0.35]);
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
