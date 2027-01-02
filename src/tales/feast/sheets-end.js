/**
 * @file The direction of pages 9 to 13: the slipper and whom it fits, the wedding, the sisters and the wolf
 * at the door, and the wood that goes to sleep.
 */

import { Vector3 } from 'three';
import { tie } from '../../render/figures/wolf-cloth.js';
import { CURTAIN } from './places/curtain.js';
import { DOOR, END_SEAT, SEATS, TABLE } from './places/hall.js';
import { PIP_AT } from './places/night.js';
import { seatAll, sit, WEDDING } from './seats.js';

/** Where the tall sister tugs in the kitchen, and where Cinderella tries it. */
export const TRY = Object.freeze({ tall: [0.4, 0.3], cinders: [-0.55, 0.45] });
/** The stool the small one sits on. */
const STOOL = Object.freeze([1.6, 0.3]);
/** The plates on the table, one before every chair. */
export const PLATE_AT = Object.freeze(SEATS.map(([x]) => Object.freeze([x, TABLE.y, TABLE.z - 0.02])));

/** Where his bow sits, from the wolf's neck. */
const CHEST = new Vector3(0, -0.1, 0.16);

/** @param {import('./set.js').Toolbox} S */
export function endSheets(S) {
  const { cinders, tall, small, stepmother, prince, wolf, pip, go, cast, items, places, later, box, L, long, sound, dim, slant } = S;

  const sisters = () => /** @type {const} */ ([tall, small, stepmother]);
  const sorry = (who) => Object.assign(who, { cross: false, want: { brow: 0.4, worry: 1, headX: 0.25 } });

  /** The wedding table, with a plate and a fork for everybody. */
  function wedding() {
    places.hall.reset({ wedding: true });
    PLATE_AT.forEach(([x, y, z], i) => {
      items.plates[i].visible = true;
      items.plates[i].position.set(x, y + 0.005, z);
      if (i < items.glasses.length) {
        items.glasses[i].visible = true;
        items.glasses[i].position.set(x + 0.3, y + 0.005, z - 0.22);
      }
    });
  }

  /** The wolf's bow, on his chest however he stands or lies. */
  function bow() {
    const [one] = items.bows;
    one.visible = true;
    // For the feast he is dressed up: a bow, and not the handkerchief.
    tie(wolf, false);
    cast.posed(() => {
      const on = wolf.bones.neck;
      on.updateWorldMatrix(true, false);
      one.position.copy(on.localToWorld(CHEST.clone()));
      on.getWorldQuaternion(one.quaternion);
    });
  }

  return {
    // from house to house | whose slipper? | too small | too narrow | too many toes
    shoe() {
      go.prince.put(-4.4, 1.3, 1.4);
      cast.hold('prince', items.slipper, [0, 0, 0.1]);
      go.pip.put(-5.8, 1.1, 1.4);
      cast.carries(['lantern']);
      box(-1.4, 1.2, 7.4, 4, [-2.4, 1.6, 4.4, 4.8]);
      later(L(0, 0.2), () => {
        go.prince.go([[-3.6, 1.2]], 0.7, 0.9);
        go.pip.go([[-4.8, 1.5]], 1.2, 1);
        box(0, 1.1, 7.2, 3.9, [0, 1.55, 5.4, 5.4]);
      });
      later(L(1, -0.1), () => {
        prince.do('give');
        places.curtain.giggle(CURTAIN.wide * 0.25);
        sound('giggle');
      });
    },

    // one pushed | the other pulled | it did not fit | may I try? | she asked | you? | they laughed | it fitted | the other one
    fits() {
      places.hearth.reset(0, { day: true, stool: STOOL });
      // The slipper hangs on the small one's toes; the tall one has it by the heel.
      const toes = [STOOL[0] - 0.42, 0.1, STOOL[1]];
      go.small.put(STOOL[0], STOOL[1], -1.4);
      small.sit = true;
      small.settle();
      go.tall.put(TRY.tall[0], TRY.tall[1], 1.4);
      go.cinders.put(-2.15, 0.75, 1);
      go.prince.put(-1.8, -0.45, 1.1);
      go.pip.put(3.3, -0.8, -1.2);
      cast.carries(['lantern']);
      items.slipper.visible = true;
      items.slipper.position.set(toes[0], toes[1], toes[2]);
      items.slipper.rotation.y = Math.PI / 2;
      box(0.3, 0.9, 5.4, 3.2, [0.4, 0.9, 3.8, 4]);
      const seat = places.hearth.stool;
      /** The stool goes out from under the small one as she goes over, and stands again as she gets up. */
      const topple = (down) => {
        cast.arc(seat.position, { x: STOOL[0] - 0.1, y: down ? 0.27 : 0, z: STOOL[1] + (down ? 0.75 : 0) }, 0.45, 0.2, (k) => {
          seat.rotation.x = (down ? k : 1 - k) * (Math.PI / 2);
        });
      };
      /** The slipper goes to `x`, and back. */
      const tug = (x) => cast.arc(items.slipper.position, { x, y: toes[1], z: toes[2] }, 0.35, 0.04);
      later(L(0, 0), () => {
        tall.do('give');
        go.tall.go([[TRY.tall[0] + 0.14, TRY.tall[1]]], 1.4, 0.5);
        small.want = { brow: 0.5, worry: 0.6, lids: 0.5 };
        tall.want = { brow: -0.4, lids: 0.5 };
        tug(toes[0] + 0.08);
        sound('creak');
      });
      later(L(1, 0), () => {
        tall.do('take');
        go.tall.go([[TRY.tall[0] - 0.15, TRY.tall[1]]], 1.4, 0.7);
        tug(toes[0] - 0.22);
        sound('creak');
      });
      // Off it comes, and over they go, both of them backward.
      later(L(2, 0), () => {
        sound('boing');
        cast.arc(items.slipper.position, { x: TRY.cinders[0] + 0.3, y: 0.02, z: TRY.cinders[1] + 0.55 }, 0.9, 1.1, (k) => {
          items.slipper.rotation.y = Math.PI / 2 + k * Math.PI * 4;
        });
        for (const who of [tall, small]) {
          who.stop();
          who.want = { wide: 0.8, brow: 1, mouth: 0.7 };
          who.lying = 1;
        }
        small.sit = false;
        topple(true);
        later(L(2, 0.5), () => sound('clink'));
      });
      later(L(3, -0.5), () => {
        for (const who of [tall, small]) {
          who.lying = 0;
          who.want = {};
        }
        small.sit = true;
        topple(false);
      });
      later(L(3, 0.3), () => {
        go.cinders.go([[TRY.cinders[0], TRY.cinders[1]]], 0.35, 1.3);
        go.tall.go([[0.5, -0.65]], 0.15, 1);
        box(0, 0.85, 4.6, 2.9, [-0.2, 0.8, 3.4, 3.6]);
      });
      later(L(5, 0), () => {
        tall.do('laugh');
        small.do('laugh');
        sound('giggle');
      });
      later(L(6, 0.3), () => {
        cinders.look([TRY.cinders[0], 0, TRY.cinders[1] + 0.8]);
      });
      later(L(8, 0.6), () => {
        cinders.want = {};
        cinders.do('search');
        later(L(8, 1.6), () => {
          items.other.visible = true;
          items.other.position.set(TRY.cinders[0] - 0.16, 0.02, TRY.cinders[1] + 0.5);
          cast.spark([TRY.cinders[0] - 0.16, 0.25, TRY.cinders[1] + 0.5], 12);
          sound('tune5');
          prince.do('gasp');
          tall.do('gasp');
          small.do('gasp');
        });
      });
    },

    // the wedding | the whole wood | cake and porridge | Pip laid them | one for you | and one | and one for me
    table() {
      wedding();
      seatAll(cast, { row: WEDDING });
      sit(cast, 'belle', 3);
      go.pip.put(-2.3, 1.7, 1.4);
      cast.carries(['spoons']);
      box(0, 1.35, 7.4, 4.2, [0, 1.25, 5.8, 5.8]);
      later(L(1, 0), () => {
        cast.choir.cheer();
        sound('yay');
      });
      later(L(2, 0), () => box(0, 1.15, 6.2, 3.4, [0, 1.1, 4.8, 5]));
      later(L(3, 0), () => {
        cast.carries([]);
        go.pip.put(-2.3, 1.7, 1.4);
        pip.setPose('cheer');
        sound('yip');
      });
      later(L(4, 0), () => {
        pip.setPose('point');
        pip.look([-0.8, 0.9, -1.1]);
      });
      later(L(5, 0), () => pip.look([0.8, 0.9, -1.1]));
      later(L(6, 0), () => {
        pip.setPose(null);
        pip.look(null);
        pip.group.updateMatrixWorld(true);
        const spoon = items.spoons[8];
        spoon.visible = true;
        spoon.position.set(pip.group.position.x + 0.5, 0.86, pip.group.position.z + 0.16);
        spoon.rotation.set(0, Math.PI / 2, 0);
        pip.poke(1);
        cast.spark([spoon.position.x, 1.2, spoon.position.z], 8);
        box(-1.6, 1.15, 4.4, 2.8, [-2.4, 1.05, 3, 3.4]);
      });
    },

    // the stepmother and the sisters at the door | sorry | they said | come in | she said | there is room | knock | the wolf |
    // may I? | there is room! | cried everybody
    door() {
      wedding();
      for (let i = 0; i < PLATE_AT.length; i += 1) {
        const [x, y, z] = PLATE_AT[i];
        items.spoons[i].visible = true;
        items.spoons[i].position.set(x + 0.23, y + 0.005, z);
        // The small sister's is the one that is as big as she is.
        items.spoons[i].scale.setScalar(i === PLATE_AT.length - 1 ? 3.3 : 1.5);
      }
      seatAll(cast, { row: WEDDING });
      sit(cast, 'belle', 3);
      const chairs = { tall: SEATS[0], stepmother: SEATS[5], small: SEATS[6] };
      const looking = ['belle', 'prince', 'king', 'baker', 'stepmother'];
      const door = [DOOR.x, 1, DOOR.z];
      go.tall.put(DOOR.x - 0.45, DOOR.z + 1.15, -0.8);
      go.small.put(DOOR.x + 0.55, DOOR.z + 1.55, -1);
      go.stepmother.put(DOOR.x - 1.55, DOOR.z + 1, -0.6);
      // Out of everybody's way, and small.
      go.pip.put(-4.35, 0.5, 1.2);
      for (const who of sisters()) sorry(who);
      box(2.4, 1.3, 6.4, 3.6, [4.1, 1.3, 3.4, 4.4]);
      // She has not said it yet, and the tall one has the longer way: round the whole table.
      later(L(2, 0.1), () => {
        cast.actors.belle.do('nod');
        box(0.5, 1.3, 10.2, 4.6, [1, 1.2, 6.8, 6.6]);
        for (const who of [tall, stepmother]) who.want = {};
        go.stepmother.go([[3.45, -1.9], [2.9, -1.7], chairs.stepmother], -0.15, 1.5);
        go.tall.go([[4.4, -0.9], [4.1, 0.3], [2.8, 0.6], [-1.6, 0.6], [-3.4, -0.1], [-3.45, -1.5], chairs.tall], 0.25, 2.9);
      });
      later(L(3, 0), () => {
        small.want = {};
        small.do('wave');
        go.small.go([[3.9, -1.95], [3.3, -1.85], chairs.small], -0.2, 1.5);
      });
      later(L(5, 0), () => {
        small.sit = true;
        stepmother.sit = true;
      });
      later(L(6, -0.15), () => {
        tall.sit = true;
      });
      later(L(6, 0), () => {
        sound('knock');
        places.hall.knock();
        for (const who of looking) cast.actors[who].look(door);
        tall.look(door);
        small.look(door);
        pip.look(door);
        box(3.6, 1.3, 5, 3.2, [4.5, 1.35, 2.8, 4.2]);
      });
      later(L(6, 1.1), () => {
        places.hall.open();
        sound('door');
      });
      // Out of the dark, alone, combed and with his bow.
      later(L(7, -0.2), () => {
        go.wolf.put(DOOR.x, DOOR.z - 0.9, 0);
        go.wolf.go([[DOOR.x, DOOR.z + 0.6]], -0.25, 0.9);
        bow();
      });
      later(L(8, -0.2), () => wolf.setPose('think'));
      later(L(9, -0.2), () => {
        wolf.setPose(null);
        for (const who of [...looking, 'tall', 'small']) cast.actors[who].do?.('nod');
        cast.choir.cheer();
        sound('yay');
        box(2, 1.3, 7.4, 4, [3.4, 1.3, 4, 5.2]);
      });
      later(L(9, 0.4), () => {
        for (const who of [...looking, 'tall', 'small']) cast.actors[who].look(null);
        pip.look(null);
        go.wolf.go([[4.4, -1.8], [4.35, -0.8], [4.05, -0.35]], -1.5, 1.4);
      });
      // Up on the chair that was waiting for him.
      later(L(10, 1), () => {
        go.wolf.leap(END_SEAT[0], END_SEAT[1], 0.36, -1.15, 0.4, 0.6);
        go.wolf.hold('stand');
      });
      later(L(10, 2.4), () => {
        box(0.7, 1.4, 9.8, 4.6, [3.4, 1.3, 4, 5.2]);
        pip.setPose('cheer');
        cast.choir.cheer();
        for (let i = 0; i < 20; i += 1) cast.fx.petals.emit({ at: [-3 + i * 0.4, 3.4, 0.3], speed: [0, -0.2, 0], long: 3.4, gravity: 0.25, sway: 0.7 });
      });
    },

    // danced and ate | the lights go out | the wolf slept | Pip curled up | sleep well …
    sleep() {
      go.wolf.put(PIP_AT[0] - 2.3, PIP_AT[2] - 0.35, 0.9);
      // He sits, so that he can lie down: a walker that stands would hold him up.
      go.wolf.hold('stand');
      bow();
      go.pip.put(PIP_AT[0], PIP_AT[2], -0.6);
      box(0, 0.8, 10.4, 6, [0, 0.9, 7.6, 7.4]);
      // Up to the sky, where the stars have come to look; and down again.
      later(L(0, 1.8), () => {
        slant(0.08);
        box(0, 3.3, 10.4, 6, [0, 3.3, 7.6, 7.4]);
      });
      later(L(1, -0.3), () => {
        slant(0.5);
        box(0, 0.8, 10.4, 6, [0, 0.9, 7.6, 7.4]);
      });
      later(L(1, 0.4), () => dim(0.25));
      later(L(2, -0.2), () => {
        box(-0.7, 0.5, 4.6, 2.7, [-0.9, 0.5, 4, 4.2]);
        wolf.setPose('tired');
        wolf.doze?.(true);
        later(L(2, 0.8), () => sound('snore'));
      });
      // A fox turns round once before lying down.
      // He ends with his left side to who looks: that is where his tail comes round over his nose.
      later(L(3, -0.3), () => go.pip.go([[PIP_AT[0] + 0.6, PIP_AT[2] + 0.2], [PIP_AT[0] + 0.4, PIP_AT[2] + 0.55], [PIP_AT[0] + 0.05, PIP_AT[2] + 0.35]], -1.2, 1.1));
      later(L(3, long(3) + 0.2), () => pip.setPose('tired'));
      later(L(4, -0.3), () => box(0, 1.4, 10.4, 6.4, [0, 1.6, 7.6, 8.4]));
      // Only the moon and the stars are awake.
      later(L(6, -0.3), () => {
        slant(0.08);
        box(0, 2.7, 10.4, 6.4, [0, 2.8, 7.6, 8.4]);
      });
    },
  };
}
