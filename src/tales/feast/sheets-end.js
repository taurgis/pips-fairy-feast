/**
 * @file The direction of pages 9 to 13: the slipper and whom it fits, the wedding, the sisters and the wolf
 * at the door, and the wood that goes to sleep.
 */

import { CURTAIN } from './places/curtain.js';
import { DOOR, SEATS, TABLE } from './places/hall.js';
import { PIP_AT } from './places/night.js';
import { seatAll, sit } from './seats.js';

/** Where the sisters try the slipper in the kitchen, and where she does. */
export const TRY = Object.freeze({ tall: [0.55, 0.15], small: [1.7, 0.35], cinders: [-0.55, 0.45] });
/** The plates on the table, one before every chair. */
export const PLATE_AT = Object.freeze(SEATS.map(([x]) => Object.freeze([x, TABLE.y, TABLE.z - 0.02])));

/** @param {import('./set.js').Toolbox} S */
export function endSheets(S) {
  const { cinders, tall, small, prince, wolf, pip, go, cast, items, places, later, box, L, long, sound, dim } = S;

  const sisters = () => /** @type {const} */ ([tall, small]);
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

  return {
    // from house to house | whose slipper? | too small | too narrow | too many toes
    shoe() {
      go.prince.put(-4.4, 1.3, 1.4);
      cast.hold('prince', items.slipper, [0, 0, 0.1]);
      go.pip.put(-5.8, 1.1, 1.4);
      cast.carries(['lantern']);
      box(-1.4, 1.2, 7.4, 4, [-2.4, 1.1, 4.4, 4.8]);
      later(L(0, 0.2), () => {
        go.prince.go([[-3.6, 1.2]], 0.7, 0.9);
        go.pip.go([[-4.8, 1.5]], 1.2, 1);
        box(0, 1.1, 7.2, 3.9, [0, 1, 5.4, 5.4]);
      });
      later(L(1, -0.1), () => {
        prince.do('give');
        places.curtain.giggle(CURTAIN.wide * 0.25);
        sound('giggle');
      });
    },

    // one pushed | the other pulled | it did not fit | may I try? | she asked | you? | they laughed | it fitted | the other one
    fits() {
      go.tall.put(TRY.tall[0], TRY.tall[1], -0.25);
      go.small.put(TRY.small[0], TRY.small[1], -1);
      go.cinders.put(-2.2, -0.3, 0.8);
      go.prince.put(-1.65, 0.9, 1.1);
      go.pip.put(2.55, 0.85, -1.1);
      cast.carries(['lantern']);
      items.slipper.visible = true;
      items.slipper.position.set(TRY.tall[0] + 0.14, 0.02, TRY.tall[1] + 0.5);
      items.slipper.rotation.y = Math.PI / 2;
      box(0.2, 0.9, 5.4, 3.2, [0.3, 0.9, 3.6, 4]);
      later(L(0, 0), () => {
        small.do('squat');
        tall.want = { brow: -0.5, worry: 0.6, lids: 0.6 };
        sound('creak');
      });
      later(L(1, 0), () => {
        small.do('take');
        cast.arc(items.slipper.position, { x: TRY.tall[0] + 0.14, y: 0.02, z: TRY.tall[1] + 0.62 }, 0.3, 0.06);
        sound('creak');
      });
      later(L(2, 0), () => {
        sound('boing');
        cast.arc(items.slipper.position, { x: TRY.cinders[0] + 0.3, y: 0.02, z: TRY.cinders[1] + 0.55 }, 0.9, 1.1, (k) => {
          items.slipper.rotation.y = k * Math.PI * 4;
        });
        small.do('gasp');
        tall.do('shake');
      });
      later(L(3, -0.4), () => {
        go.cinders.go([[TRY.cinders[0], TRY.cinders[1]]], 0.35, 1);
        box(-0.1, 0.85, 4.6, 2.9, [-0.3, 0.8, 3.2, 3.6]);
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
      seatAll(cast);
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

    // the sisters at the door | sorry | they said | come in | she said | there is room | knock | the wolf |
    // may I? | there is room! | cried everybody
    door() {
      wedding();
      for (let i = 0; i < items.spoons.length - 2; i += 1) {
        const [x, y, z] = PLATE_AT[i];
        items.spoons[i].visible = true;
        items.spoons[i].position.set(x + 0.23, y + 0.005, z);
      }
      seatAll(cast, { row: ['hatter', 'baker', null, 'belle', 'prince', 'king', 'fairy'] });
      sit(cast, 'belle', 3);
      go.tall.put(DOOR.x - 0.6, DOOR.z + 1.4, -1);
      go.small.put(DOOR.x - 1.9, DOOR.z + 1.9, -1);
      go.pip.put(-0.45, 2.9, 1.1);
      for (const who of sisters()) sorry(who);
      box(1.4, 1.35, 6.4, 3.6, [3.2, 1.2, 3.6, 4.4]);
      later(L(3, -0.3), () => {
        box(0.4, 1.3, 7, 3.8, [0.8, 1.2, 5.6, 5.4]);
        cast.actors.belle.do('nod');
      });
      later(L(5, -0.1), () => {
        for (const who of sisters()) {
          who.want = {};
          who.do('wave');
        }
        go.tall.go([[3.7, 0.2], [3.5, 0.6]], -0.3, 1.4);
        go.small.go([[2.4, -0.2], [1.2, 0.75]], -0.1, 1.4);
      });
      later(L(6, 0), () => {
        sound('knock');
        for (const who of ['belle', 'prince', 'king', 'baker', 'fairy']) cast.actors[who].look([DOOR.x, 1, DOOR.z]);
        pip.look([DOOR.x, 1, DOOR.z]);
        box(2, 1.3, 6, 3.6, [3.2, 1.3, 3.8, 4.4]);
      });
      later(L(7, -0.3), () => {
        sound('door');
        go.wolf.put(DOOR.x + 0.6, DOOR.z, -1.2);
        go.wolf.go([[DOOR.x - 0.5, DOOR.z + 0.9]], -0.7, 0.9);
        items.bows[0].visible = true;
        cast.posed(() => {
          const at = wolf.group.position;
          const turn = wolf.group.rotation.y;
          items.bows[0].position.set(at.x + Math.sin(turn) * 0.42, at.y + 0.86, at.z + Math.cos(turn) * 0.42);
          items.bows[0].rotation.y = turn;
        });
      });
      later(L(8, -0.2), () => wolf.setPose('think'));
      later(L(9, -0.2), () => {
        wolf.setPose(null);
        for (const who of ['belle', 'prince', 'king', 'baker', 'fairy']) {
          cast.actors[who].look(null);
          cast.actors[who].do?.('nod');
        }
        cast.choir.cheer();
        sound('yay');
      });
      later(L(10, 0.4), () => {
        box(0.6, 1.3, 7, 3.8, [1.4, 1.2, 5, 5.2]);
        go.wolf.go([[2.35, 0.45]], -0.3, 1.1);
      });
      later(L(10, 2.2), () => {
        wolf.setPose('cheer');
        for (let i = 0; i < 20; i += 1) cast.fx.petals.emit({ at: [-3 + i * 0.32, 3.4, 0.3], speed: [0, -0.2, 0], long: 3.4, gravity: 0.25, sway: 0.7 });
      });
    },

    // danced and ate | the lights go out | the wolf slept | Pip curled up | sleep well …
    sleep() {
      go.wolf.put(PIP_AT[0] - 1.85, PIP_AT[2] - 0.35, 0.9);
      // He sits, so that he can lie down: a walker that stands would hold him up.
      go.wolf.hold('stand');
      go.pip.put(PIP_AT[0], PIP_AT[2], -0.6);
      box(0, 0.8, 10.4, 6, [0, 0.9, 7.6, 7.4]);
      later(L(1, 0.4), () => dim(0.25));
      later(L(2, -0.2), () => {
        box(-0.4, 0.5, 4.4, 2.6, [-0.5, 0.5, 3.2, 3.6]);
        wolf.setPose('tired');
        wolf.doze?.(true);
        later(L(2, 0.8), () => sound('snore'));
      });
      // A fox turns round once before lying down.
      later(L(3, -0.3), () => go.pip.go([[PIP_AT[0] + 0.5, PIP_AT[2] + 0.2], [PIP_AT[0] + 0.15, PIP_AT[2] + 0.55], [PIP_AT[0] - 0.2, PIP_AT[2] + 0.25]], 0.5, 1.1));
      later(L(3, long(3) + 0.2), () => pip.setPose('tired'));
      later(L(4, -0.3), () => box(0, 1.4, 10.4, 6.4, [0, 1.6, 7.6, 8.4]));
    },
  };
}
