/**
 * @file The direction of pages 11 to 13: the wedding, the sisters and the wolf at the door, and the wood
 * that goes to sleep.
 */

import { Quaternion, Vector3 } from 'three';
import { tie } from '../../render/figures/wolf-cloth.js';
import { DOOR, END_SEAT, SEATS, TABLE } from './places/hall.js';
import { PIP_AT } from './places/night.js';
import { seatAll, sit, WEDDING } from './seats.js';

/** The plates on the table, one before every chair. */
export const PLATE_AT = Object.freeze(SEATS.map(([x]) => Object.freeze([x, TABLE.y, TABLE.z - 0.02])));

/** Where his bow sits, from the wolf's neck. */
const CHEST = new Vector3(0, -0.1, 0.16);
/** Where Pip holds a spoon crosswise in his mouth, from his head. */
const MOUTH = new Vector3(0, -0.06, 0.215);
const ACROSS = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), 0.6).multiply(new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), Math.PI / 2));
/** How large a spoon is, and the small sister's, which is the biggest. */
const SPOON = 1.5;
const HUGE = SPOON * 1.5;
/** How large the wolf is everywhere else. */
const WOLF = 1.68;
/** The wolf's own plate, at the end of the table beside him. */
const HIS_PLATE = Object.freeze([2.62, TABLE.y + 0.005, -0.74]);

/** @param {import('./set.js').Toolbox} S */
export function endSheets(S) {
  const { tall, small, stepmother, wolf, pip, go, cast, items, places, later, box, L, long, sound, dim, slant, cut, still } = S;

  /** Head down, mouth turned down, brows up in the middle, hands together. `peep`: looks up a little. */
  const sorry = (who, peep = false) => Object.assign(who, {
    // The face that is cross has the only mouth that turns down; its worry is counted the other way round.
    cross: true,
    want: {
      brow: 0.5, worry: -1, headP: peep ? 0.12 : 0.38, lids: peep ? 0 : 0.35, wide: peep ? 0.4 : 0,
      upLx: 0.5, upRx: 0.5, upLz: -0.1, upRz: -0.1, elL: 1.15, elR: 1.15, twL: 0.55, twR: 0.55,
    },
  });
  const glad = (who) => Object.assign(who, { cross: false, want: { brow: 0.4 } });

  /** Pip keeps one, crosswise in his mouth, as a fox carries. */
  function inMouth(one) {
    one.visible = true;
    one.scale.setScalar(1.6);
    cast.posed(() => {
      const on = pip.bones.head;
      on.updateWorldMatrix(true, false);
      one.position.copy(on.localToWorld(MOUTH.clone()));
      on.getWorldQuaternion(one.quaternion).multiply(ACROSS);
    });
  }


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

  /** Everybody dances: the three couples, the wolf and Pip round and round, the guests on their steps. */
  function dancing() {
    cut('hall', [0, 1.3, 7.4, 4.2], [0, 1.9, 6.8, 7.6]);
    places.hall.reset({ wedding: true });
    seatAll(cast, { row: [null, null, null, null, null, null, 'stepmother'] });
    const floor = [[0, 1.15], [-2.25, 0.25], [2.25, 0.25]];
    [['prince', 'belle'], ['king', 'tall'], ['baker', 'small']].forEach((pair, i) => pair.forEach((who, side) => {
      go[who].put(floor[i][0] + (side ? -0.43 : 0.43), floor[i][1], 0);
      cast.actors[who].want.glee = 1;
    }));
    cast.waltz.start(floor);
    cast.waltz.lively(1);
    wolf.group.scale.setScalar(WOLF * 0.72);
    go.wolf.put(3.1, 1.3, -0.5);
    bow();
    go.pip.put(-3.05, 1.5, 0.7);
    if (!still()) for (const who of [go.wolf, go.pip]) who.spin(1.7, 1);
    cast.choir.cheer();
    sound('yay');
    for (let i = 0; i < 12; i += 1) {
      cast.fx.notes.emit({ at: [-2.8 + i * 0.5, 2 + (i % 3) * 0.25, 0.2], speed: [0, 0.25, 0], long: 2.4, gravity: -0.05, sway: 0.4 });
      cast.fx.petals.emit({ at: [-3 + i * 0.55, 3.1, 0.4], speed: [0, -0.35, 0], long: 3, gravity: 0.3, sway: 0.6 });
    }
  }

  /** Out under the stars: Pip and the wolf where they will sleep. */
  function outside() {
    cast.waltz.stop();
    cast.scatter();
    wolf.group.scale.setScalar(WOLF);
    cut('night', [0, 3.3, 10.4, 6], [0, 3.3, 7.6, 7.4]);
    slant(0.08);
    go.wolf.put(PIP_AT[0] - 2.35, PIP_AT[2] + 0.55, 0.9);
    // He sits, so that he can lie down: a walker that stands would hold him up.
    go.wolf.hold('stand');
    bow();
    go.pip.put(PIP_AT[0], PIP_AT[2], -0.6);
  }

  return {
    // the wedding | the whole wood | cake and porridge | Pip laid them | one for you | and one | and one for me
    table() {
      wedding();
      seatAll(cast, { row: WEDDING });
      sit(cast, 'belle', 3);
      go.pip.put(-1.75, 1.8, 1.3);
      cast.carries(['spoons']);
      box(0, 1.35, 7.4, 4.2, [0, 1.25, 5.8, 5.8]);
      later(L(1, 0), () => {
        cast.choir.cheer();
        sound('yay');
      });
      later(L(2, 0), () => box(0, 1.15, 6.2, 3.4, [0, 1.1, 4.8, 5]));
      later(L(3, 0), () => {
        cast.carries([]);
        go.pip.put(-1.75, 1.8, 1.3);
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
        // One from the bottom of the heap: the others lie on the table. He turns his face to us with it.
        go.pip.face(0.35);
        inMouth(items.spoons[0]);
        pip.poke(1);
        cast.spark([-1.5, 1.2, 1.9], 8);
        box(-1.1, 1.15, 4.4, 2.8, [-1.8, 1.05, 3, 3.4]);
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
        // The small sister's is the biggest.
        items.spoons[i].scale.setScalar(i === PLATE_AT.length - 1 ? HUGE : SPOON);
      }
      items.plates[7].visible = true;
      items.plates[7].position.set(...HIS_PLATE);
      // At table he makes himself small: his head a little above the others.
      wolf.group.scale.setScalar(WOLF * 0.86);
      seatAll(cast, { row: WEDDING });
      sit(cast, 'belle', 3);
      const looking = ['belle', 'prince', 'king', 'baker', 'stepmother'];
      const door = [DOOR.x, 1, DOOR.z];
      // Before the door, close together, and free of every chair.
      go.stepmother.put(3.5, -1.45, -0.35);
      go.tall.put(5.3, -1.4, -0.6);
      go.small.put(4.4, -0.82, -0.4);
      go.pip.put(-2.4, 0.9, 1.2);
      sorry(stepmother);
      sorry(tall);
      sorry(small, true);
      cast.actors.belle.look([4.4, 1, -1.3]);
      box(2.8, 1.3, 6, 3.4, [4.3, 1.2, 3.2, 4.2]);
      later(L(3, 0), () => {
        cast.actors.belle.do('wave');
        box(1.5, 1.3, 9, 4.4, [2.3, 1.2, 5.8, 6.4]);
      });
      // They come in one behind another, between the table and the chairs, each to the nearest free one.
      [[stepmother, go.stepmother, 4], [tall, go.tall, 5], [small, go.small, 6]].forEach(([who, walk, seat], i) => {
        const z = SEATS[seat][1];
        // Wide skirts want a little more room than the chairs are apart.
        const x = SEATS[seat][0] + [-0.03, 0.06, 0.04][i];
        // The small one waits until her sister is past her.
        later(L(3, [0.3, 0.8, 2.1][i]), () => {
          glad(who);
          walk.go(seat === 6 ? [[3.45, -1.55], [x, z]] : [[3.45, -1.62], [2.88, -1.62], [x, z]], -x * 0.03, 1.5);
        });
        later(L(6, -1.75 + i * 0.6), () => {
          who.sit = true;
          who.want = {};
        });
      });
      later(L(5, 0), () => cast.actors.belle.look(null));
      later(L(6, 0), () => {
        sound('knock');
        places.hall.knock();
        for (const who of looking) cast.actors[who].look(door);
        tall.look(door);
        small.look(door);
        pip.look(door);
        box(3.6, 1.3, 5, 3.2, [4.5, 1.35, 2.8, 4.2]);
      });
      later(L(6, 0.85), () => {
        places.hall.open();
        sound('door');
      });
      // Out of the dark, alone, combed and with his bow: only when the door stands open far enough.
      later(L(7, 0.3), () => {
        go.wolf.put(DOOR.x, DOOR.z - 0.55, 0);
        go.wolf.go([[DOOR.x, DOOR.z + 0.6]], -0.25, 0.85);
        bow();
      });
      later(L(8, -0.2), () => wolf.setPose('think'));
      later(L(9, -0.2), () => {
        wolf.setPose(null);
        for (const who of [...looking, 'tall', 'small']) cast.actors[who].do?.('nod');
        cast.choir.cheer();
        sound('yay');
        box(1.4, 1.3, 8.8, 4.4, [3.4, 1.3, 4, 5.2]);
      });
      later(L(9, 0.4), () => {
        for (const who of [...looking, 'tall', 'small']) cast.actors[who].look(null);
        pip.look(null);
        go.wolf.go([[4.4, -1.8], [4.35, -0.8], [4.05, -0.35]], -1.5, 1.4);
      });
      // Up on the chair that was waiting for him.
      later(L(10, 1), () => {
        go.wolf.leap(END_SEAT[0], END_SEAT[1], 0.23, -1.15, 0.5, 0.6);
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
      // First the feast goes on in the hall; then out to the sky, where the stars have come to look, and down.
      dancing();
      later(L(0, 1.9), outside);
      later(L(1, -0.3), () => {
        slant(0.5);
        box(0, 0.8, 10.4, 6, [0, 0.9, 7.6, 7.4]);
      });
      later(L(1, 0.4), () => dim(0.25));
      later(L(2, -0.2), () => {
        box(-0.95, 0.5, 5, 2.9, [-1, 0.5, 4.2, 4.4]);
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
