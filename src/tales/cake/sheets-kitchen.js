/**
 * @file The direction of pages 7 to 10, in her kitchen: the pancakes, the little bone, the push into the
 * cold oven and the key of the cage. The oven is cold and dark on every page; no fire burns anywhere.
 */

import { holds, inHand, SIZE as BONE_SIZE } from './games/bone.js';
import { CAGE, CHEST, OVEN, TABLE } from './places/kitchen.js';
import { PEN } from './sheets-house.js';

/** Where the old woman bends into her oven, and where her shoe stays behind. */
export const AT_OVEN = Object.freeze({ x: OVEN.x - 0.66, z: OVEN.z + 0.92 });
/** Bent into it she stands slantwise, so that we see her from the side and never from right behind. */
export const BENT = Math.PI - 0.9;
export const SHOE = Object.freeze([OVEN.x + 0.45, 0.02, OVEN.z + 0.95]);

/** Where the pan stands on the stove. */
const STOVE_PAN = Object.freeze([0.95, 1.1, -1.75]);
/** The plate on the table, for Hansel. */
export const PLATE = Object.freeze([TABLE.x - 0.6, TABLE.top + 0.05, TABLE.z + 0.15]);

/** @param {import('./set.js').Toolbox} S */
export function kitchenSheets(S) {
  const { hans, gretel, witch, pip, go, cast, items, places, later, box, L, long, sound, swing, shut } = S;
  const { kitchen } = places;

  /** Everybody where the morning finds them: Hans in the cage, the door to. */
  function morning() {
    kitchen.reset();
    go.hans.put(PEN.x, PEN.z, 0.35, PEN.y);
  }
  /** Her voice as from a tin can, and the oven door that rattles with it. */
  const rattles = (when) => later(when, () => {
    sound('clink');
    shut.rattle();
  });

  return {
    // had to cook | pancakes for Hans | and Gretel? | a crust | one for Hans | one more | on the hat | who did
    // that | she called | the wind | said Gretel
    cook() {
      morning();
      go.gretel.put(0.9, -0.35, -0.3);
      go.pip.put(-1.75, 1.2, 0.9);
      go.witch.put(2.35, 0.35, -0.65);
      box(-0.45, 1.35, 6.8, 3.4, [-0.5, 1.45, 6.7, 5.6]);
      cast.drop(items.pan, [STOVE_PAN[0], STOVE_PAN[1], STOVE_PAN[2]]);
      items.pan.rotation.y = Math.PI;
      cast.drop(items.plate, [PLATE[0], PLATE[1], PLATE[2]]);
      // There are pancakes for Hans from the first word.
      items.served.forEach((one, i) => {
        cast.drop(one, [PLATE[0] + i * 0.04 - 0.02, PLATE[1] + 0.05 + i * 0.05, PLATE[2]]);
        one.rotation.y = i * 2;
        one.scale.setScalar(1.1);
      });
      later(L(0, 0.3), () => gretel.do('cut'));
      later(L(1, -0.1), () => {
        hans.do('eat');
        sound('munch');
        hans.look([STOVE_PAN[0], 1.1, STOVE_PAN[2]]);
      });
      later(L(2, -0.1), () => {
        hans.look(null);
        gretel.look([0.2, 2, 3]);
      });
      later(L(3, -0.2), () => {
        cast.hold('gretel', items.crust, [0, -0.02, 0.08]);
        gretel.want = { upRx: 1, elR: 0.7, headP: 0.35 };
        pip.look([0.75, 0.9, -1]);
      });
      // After the third pancake.
      later(L(7, -0.3), () => {
        witch.look(null);
        witch.want = { upRx: 2.2, elR: 1.4 };
        sound('yelp');
      });
      later(L(8, 0.2), () => {
        witch.want = {};
        witch.do('search');
      });
      later(L(9, -0.3), () => {
        gretel.look([0, 3, 1]);
        gretel.do('shake');
        pip.setPose('think');
      });
    },

    // your finger | said the witch | poor glasses | Hans was clever | a little bone | bah | said she |
    // far too thin | every day
    bone() {
      morning();
      go.witch.put(-1.15, 0.45, -1.4);
      go.gretel.put(-0.3, 1.3, -0.95);
      go.pip.put(0.9, 1.75, -1);
      box(-1.5, 1.25, 5.4, 3.2, [-1.7, 1.35, 4.8, 5]);
      witch.look([PEN.x, 1, PEN.z]);
      later(L(0, -0.1), () => {
        witch.do('point');
        witch.want = { pitch: 0.2 };
      });
      later(L(2, -0.1), () => {
        witch.want = { pitch: 0.28, upRx: 2.1, elR: 1.9 };
        sound('click');
      });
      later(L(3, -0.1), () => {
        witch.want = { pitch: 0.3, upLx: 0.9, elL: 0.5 };
        hans.do('laugh');
      });
      // He steps up to the bars with it, and keeps hold of it until she has had her say.
      later(L(4, -0.1), () => {
        go.hans.go([[PEN.x + 0.05, CAGE.z + 0.35]], 0.5, 0.8);
        cast.drop(items.bone, [PEN.x, 1, CAGE.z]);
        items.bone.scale.setScalar(BONE_SIZE);
        hans.want = holds(0);
        cast.posed(() => inHand(hans, items.bone));
        gretel.do('hush');
      });
      later(L(5, 0.8), () => {
        hans.want = holds(0);
        later(L(5, 1.3), () => {
          items.bone.visible = false;
          cast.posed(null);
          hans.want = {};
        });
      });
      // Far too thin, says she, and he takes a bite of his pancake.
      later(L(7, 0.4), () => {
        const cake = items.cakes[0];
        cast.hold('hans', cake, [0.05, -0.02, 0.14]);
        cake.scale.setScalar(0.8);
        cake.rotation.x = 1.3;
        hans.want = { upLx: 0.9, elL: 1.6 };
        hans.do('eat');
        sound('munch');
      });
      // After the game: cross, and off she stamps, into the door of her own oven.
      later(L(5, -0.3), () => {
        witch.want = {};
        witch.do('shake');
      });
      later(L(7, -0.1), () => witch.do('big'));
      later(L(8, -0.2), () => {
        witch.look(null);
        box(-0.2, 1.25, 7, 3.4, [0.2, 1.3, 4.8, 4.6]);
        go.witch.go([[-0.4, 0.3], [1.15, 0.35]], 1.45, 1.35);
        sound('stomp');
        later(L(8, 0.45), () => sound('stomp'));
        later(L(8, 0.9), () => sound('stomp'));
      });
      later(L(8, long(8) + 0.35), () => {
        sound('thud');
        shut.clang();
        witch.stop();
        witch.do('gasp');
        go.witch.go([[0.85, 0.4]], 1.3, 0.6);
        hans.do('laugh');
      });
    },

    // waited enough | is the oven warm | I don't know how | said Gretel | show me | silly child | like this |
    // deep into the oven | one push | click | cold | stuck | who opens | she called | the wind
    oven() {
      morning();
      // Wide open, so that she can stand before the mouth.
      kitchen.oven.door.rotation.y = -2.55;
      // Face to face, with the oven behind them; his cage is not in this picture.
      go.witch.put(1.85, 0.55, -1.25);
      go.gretel.put(0.25, 0.55, 1.25);
      go.pip.put(-0.75, 1.3, 1);
      witch.look([0.25, 1.1, 0.55]);
      gretel.look([1.85, 1.5, 0.55]);
      box(1.55, 1.35, 5.2, 3.4, [1.3, 1.4, 4.4, 5]);
      later(L(0, 0.4), () => {
        witch.do('big');
        sound('stomp');
      });
      later(L(1, -0.1), () => {
        witch.look([OVEN.x, 1, OVEN.z]);
        witch.do('point');
        later(L(1, 1.6), () => witch.look([0.25, 1.1, 0.55]));
      });
      later(L(2, -0.1), () => gretel.do('shake'));
      later(L(4, -0.1), () => gretel.do('give'));
      later(L(5, -0.1), () => witch.do('shake'));
      later(L(6, -0.1), () => {
        witch.look(null);
        gretel.look([AT_OVEN.x, 1, AT_OVEN.z]);
        box(2, 1.35, 5, 3.4, [1.65, 1.4, 4.4, 5]);
        pip.look([AT_OVEN.x, 1, AT_OVEN.z]);
        go.witch.go([[2.4, 0.4], [AT_OVEN.x, AT_OVEN.z]], BENT, 0.95);
      });
      later(L(7, -0.2), () => {
        go.witch.face(BENT);
        witch.want = { pitch: 1.1, headP: -0.45, upLx: 2.2, upRx: 2.2, elL: 0.15, elR: 0.15 };
        sound('creak');
        // Her hat is wider than the mouth of the oven: off it comes.
        later(L(7, 0.45), () => {
          const hat = cast.hatOff();
          cast.arc(hat.position, { x: OVEN.x + 0.8, y: 0.04, z: OVEN.z + 1.85 }, 0.8, 0.5, (k) => {
            hat.rotation.x = -0.14 * (1 - k);
            hat.rotation.z = k * 0.12 + Math.sin(k * 9) * 0.1 * (1 - k);
          });
          later(L(7, 1.3), () => sound('soft'));
        });
      });
      // After the push she bangs on the door from inside, and Pip puts his ear to it.
      // She steps back from the oven, out of Pip's way.
      later(L(9, 0.1), () => go.gretel.go([[1.3, OVEN.z + 1.9]], 1.6, 0.6));
      later(L(10, 0.1), () => gretel.do('nod'));
      rattles(L(11, 0.3));
      later(L(11, 0.5), () => {
        go.pip.go([[1.6, 1.4], [2.35, 0.55], [2.2, -0.05]], 2.5, 1);
        pip.look(null);
      });
      later(L(12, -0.1), () => pip.setPose('think'));
      rattles(L(12, 0.1));
      for (const n of [10, 13]) {
        later(L(n, 0.9), () => {
          shut.rattle();
          sound('grunt');
          cast.cloud.at(OVEN.x, OVEN.z + 0.95, 4, 0.5, 0.9, 0.7);
        });
      }
      later(L(14, -0.3), () => {
        gretel.do('big');
        go.pip.go([[2.35, 0.9], [1.5, 1.5], [0.3, 1.35]], 0.5, 2);
        go.gretel.face(0.2);
        pip.setPose('cheer');
        later(L(14, 1), () => pip.setPose(null));
      });
    },

    // opened the cage, Hans danced out | a chest of pearls | it came along | prettier than pebbles | said
    // Hans | pockets full
    // The game of the key comes first: until it is done, Hansel stays where he is.
    key() {
      morning();
      shut.door();
      cast.drop(items.shoe, [SHOE[0], SHOE[1], SHOE[2]]);
      items.shoe.rotation.y = 0.5;
      go.hans.put(PEN.x, PEN.z, 0.2, PEN.y);
      // The game takes her to the door with the key; Pip watches from the side, out of the way.
      go.gretel.put(CAGE.x + 3, 0.15, -1.35);
      go.pip.put(CAGE.x - 1.05, 1.5, 1.9);
      box(-2.15, 1.3, 4.6, 3, [-2.45, 1.35, 3.6, 4.2]);
      gretel.look([PEN.x, 1.1, PEN.z]);
      later(L(0, 0.6), () => {
        hans.do('twirl');
        go.hans.spin(1.2, 2);
        sound('yay');
      });
      later(L(1, -0.2), () => {
        const treasure = [CHEST.x, CHEST.y + 0.5, CHEST.z + 0.25];
        box(-0.5, 1.2, 4.4, 2.8, [-0.3, 1.35, 4.3, 4.6]);
        go.hans.go([[-1.45, 0.45]], 0.55, 1);
        go.gretel.go([[0.45, 0.15]], -0.6, 1);
        later(L(1, 0.1), () => go.pip.go([[1.25, 1]], -2.3, 1.2));
        for (const who of [hans, gretel, pip]) who.look(treasure);
        sound('creak');
        kitchen.cupboard.doors.forEach((door, i) => swing(door.rotation, i ? 2.1 : -2.1, 0.9));
        later(L(1, 0.8), () => {
          sound('creak');
          swing(kitchen.chest.lid.rotation, -1.4, 0.8, 'x');
        });
        later(L(1, 1.6), () => cast.fx.spark(treasure, 10));
      });
      later(L(2, -0.1), () => gretel.do('nod'));
      later(L(3, -0.2), () => {
        hans.look(null);
        hans.do('big');
        cast.fx.spark([CHEST.x, CHEST.y + 0.55, CHEST.z + 0.25], 6);
      });
      later(L(5, -0.4), () => {
        gretel.look([-1.45, 0.6, 0.45]);
        // Four handfuls: caught in his two hands, and each put away.
        for (let n = 0; n < 4; n += 1) {
          const handful = items.pearls.map((pearl, i) => /** @type {[any, number]} */ ([pearl, i])).filter(([, i]) => i % 4 === n);
          later(L(5, -0.3 + n * 0.6), () => {
            hans.want = { upLx: 1.15, upRx: 1.15, elL: 0.5, elR: 0.5, headP: 0.12 };
            for (const [pearl, i] of handful) {
              cast.drop(pearl, [CHEST.x + ((i % 5) - 2) * 0.08, CHEST.y + 0.52, CHEST.z + 0.2]);
              const [x, y, z] = cast.before('hans', 0.38, (i % 2 ? -0.12 : 0.12) + (i % 3) * 0.02, 0.74);
              cast.arc(pearl.position, { x, y, z }, 0.28, 0.5);
            }
          });
          later(L(5, 0.05 + n * 0.6), () => {
            hans.want = { upLx: 0.1, upRx: 0.1, elL: 0.9, elR: 0.9, headP: 0.28 };
            for (const [pearl, i] of handful) {
              cast.arc(pearl.position, cast.pocket(i), 0.2, 0.06, (k) => {
                if (k >= 1) cast.pocketed(pearl, i);
              });
            }
            sound(`tune${n * 2}`);
          });
        }
        later(L(5, 2.3), () => {
          hans.want = {};
        });
      });
    },
  };
}
