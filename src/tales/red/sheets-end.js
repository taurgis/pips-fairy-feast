/**
 * @file The direction of the hunter and the stones. The scissors are quick and funny: a seam as in cloth, and
 * out they jump. Then she fetches stones.
 */

import { STONES } from './game-props.js';
import { PILE } from './games/stones.js';
import { CHAIR, DOORWAY, inRoom, INSIDE, TUMMY, TWO } from './rooms.js';

/** @param {import('./set.js').Toolbox} S */
export function ending(S) {
  const { pip, wolf, red, grandma, hunter, go, cast, things, later, box, L, places, basket, sound, seen } = S;
  const { belly } = wolf;
  const here = places.room;
  const { indoors, snoring, dropped } = inRoom(S);
  const { scissors } = things;
  /** Where each stone lies beside the bed. */
  const rest = (i) => /** @type {[number, number, number]} */ ([PILE[i][0], STONES[i] * 0.75, PILE[i][1]]);
  return {
    // ran outside | Hunter! | snoring | a barrel | Something moves | said | scissors | snip | out jumped | dark | grandmother | warm
    hunter: () => {
      indoors();
      snoring();
      belly.set(TWO, true);
      // Where the page before left him, at the back of the room.
      go.pip.put(0.75, -0.75, -1.4);
      basket.visible = true;
      dropped();
      box(0.3, 1.75, 7.6, 4.3, [0, 1.7, 6.6, 4.3]);
      later(0.1, () => {
        here.entry(1);
        sound('door');
        go.pip.go([[1.5, 0.8], [2.8, 1.4], [4.6, 0.2], INSIDE, DOORWAY], Math.PI, 3.4);
      });
      later(L(1, 0.3), () => {
        go.pip.put(DOORWAY[0], DOORWAY[1], -0.2);
        go.pip.go([INSIDE, [4.2, 0.9], [2.4, 1.55], [1.35, 1.5]], -1.2, 2.6);
        box(0.9, 1.9, 8.4, 4.7, [0.7, 1.9, 7.4, 4.7]);
      });
      later(L(1, 1.25), () => {
        go.hunter.put(DOORWAY[0] + 0.1, DOORWAY[1], -0.2);
        go.hunter.go([INSIDE, [3.6, 0.5], [1.4, 0.05], [0.05, -0.35]], -1.4, 2.2);
      });
      later(L(2, 0.1), () => sound('snore'));
      later(L(3, -0.1), () => {
        box(-0.75, 1.75, 6.4, 4, [-0.7, 1.75, 5.6, 4]);
        hunter.look(TUMMY);
        pip.look(TUMMY);
        pip.setPose('point');
      });
      later(L(4, -0.4), () => {
        belly.wiggle(2.4);
        hunter.do('gasp');
      });
      // "Something is moving": he points at it.
      later(L(4, 0.5), () => hunter.do('point', { lift: 1.3, out: 0.1 }));
      later(L(5, 0.2), () => {
        pip.setPose(null);
        go.hunter.go([[-1.2, -0.72]], -1.35, 1.4);
      });
      later(L(6, -0.1), () => {
        cast.give(hunter, scissors);
        scissors.userData.aim = { x: -0.3, y: -1, z: 0 };
        hunter.want = { upLx: 0.6, elL: 0.6 };
        sound('pop');
      });
      // "A pair of scissors": he turns to the child and holds them out beside him, twice open and shut.
      later(L(6, 0.15), () => {
        go.hunter.face(-0.3);
        scissors.userData.aim = { x: 0.45, y: 0.9, z: 0 };
        hunter.want = { upLz: 2.1, elL: 0.35 };
      });
      for (const at of [0.45, 0.8]) {
        later(L(6, at), () => scissors.open(0.5));
        later(L(6, at + 0.17), () => {
          scissors.open(0.04);
          sound('click');
        });
      }
      // "Snip, snip": down the tummy, in front of it, and the seam opens after them.
      later(L(7, -0.25), () => {
        go.hunter.face(-1.35);
        scissors.userData.aim = { x: -1, y: -0.3, z: 0 };
        hunter.want = { upLx: 1.95, elL: 0.05 };
        belly.wiggle(1);
      });
      [0.05, 0.55].forEach((at, i) => {
        later(L(7, at), () => scissors.open(0.55));
        later(L(7, at + 0.25), () => {
          scissors.open(0.04);
          hunter.want = { upLx: 1.5 - i * 0.35, elL: 0.05 };
          sound('snip');
        });
      });
      later(L(7, 1), () => {
        belly.seam(true);
        belly.set(0.95);
        belly.bounce();
        // Before she jumps: the picture has time to make room over their heads.
        box(-1.3, 2.08, 6.2, 4.5);
      });
      later(L(7, 1.4), () => {
        hunter.want = { upLx: 0.5, elL: 0.7 };
      });
      later(L(8, 0), () => {
        scissors.visible = false;
        hunter.want = {};
        cast.hopOut('red', TUMMY, [-3.95, 0.85], 0.55);
        belly.set(0.8);
        belly.bounce(1.3);
      });
      later(L(8, 1), () => {
        red.do('jump');
        pip.look(seen(red));
        pip.setPose('cheer');
        hunter.look(seen(red));
      });
      later(L(9, 0.4), () => red.do('laugh'));
      // He steps back with his scissors: she comes out past him.
      later(L(9, 0.5), () => go.hunter.go([[-0.75, -0.9]], -1.35, 0.6));
      later(L(10, 0), () => {
        belly.wiggle(0.5);
        cast.hopOut('grandma', TUMMY, [-2.55, 0.95], 0.1);
        belly.set(0.6);
        belly.bounce(1.3);
      });
      later(L(11, 0), () => {
        grandma.do('laugh');
        pip.setPose(null);
        red.look(seen(grandma));
      });
    },
    // open | I know what | said | fetched stones | Bonk | Bonk | Bonk | get up | plof | there he lay | Oof | sighed | too much | slept on | laugh | out again
    stones: () => {
      indoors();
      snoring();
      belly.set(0.6, true);
      belly.seam(true);
      belly.gape(true);
      here.entry(0, true);
      go.red.put(-3.55, 0.75, 0.9);
      // On the floor beside the bed, his nose over its edge.
      go.pip.put(-0.85, -0.5, -1.7);
      // Her chair nearer to the bed, so that a narrow screen has her in it too.
      here.chair.position.set(1.65, 0, -0.75);
      go.grandma.put(1.62, -0.68, CHAIR[2], CHAIR[3]);
      grandma.sit = true;
      here.chair.visible = true;
      go.hunter.put(0.4, -1.5, -0.9);
      hunter.look(TUMMY);
      basket.visible = false;
      const whole = () => box(-0.8, 1.7, 6.6, 4.1, [-0.9, 1.7, 6.4, 4.2]);
      whole();
      red.look(TUMMY);
      pip.look(TUMMY);
      hunter.look(TUMMY);
      grandma.look(TUMMY);
      later(L(0, 0.2), () => sound('snore'));
      later(L(1, 0), () => {
        red.look([0, 1.6, 4]);
        red.hopNow();
      });
      // "And she fetched stones": she goes off to the left, and comes back rolling them in.
      later(L(2, 0.1), () => go.red.go([[-6.4, 0.95]], -1.57, 3.2));
      things.stones.bones.forEach((bone) => {
        bone.scale.setScalar(0.00001);
        bone.rotation.set(0, 0, 0);
      });
      [2, 1, 0].forEach((i, n) => {
        later(L(3, 0.15 + n * 0.45), () => {
          const bone = things.stones.bones[i];
          const [x, y, z] = rest(i);
          things.stones.object.visible = true;
          bone.scale.setScalar(1);
          bone.position.set(-5.3, y, z);
          cast.arc(bone.position, { x, y, z }, 1.3, 0, () => {
            bone.rotation.z = (x - bone.position.x) / STONES[i];
          });
        });
        later(L(3, 1.4 + n * 0.45), () => sound('thud'));
      });
      later(L(3, 1.2), () => go.red.go([[-3.55, 0.75]], 0.9, 2));
      later(L(3, 2.7), () => {
        red.look([-0.4, 0.2, 0.7]);
        red.do('point', { lift: 0.8, out: 0.15 });
      });
      later(L(7, -0.05), () => {
        wolf.doze(false);
        wolf.lie(false);
        wolf.perk();
        belly.bounce(1.5);
        here.dip(0.4, 0.3);
        box(-1, 2.2, 6.6, 3.9, [-0.95, 2.15, 6.4, 4]);
      });
      later(L(8, 0.05), () => {
        wolf.lie(true);
        belly.bounce(2);
        here.dip(1, 0.55);
        cast.poof(-2.7, -0.4, 1.3);
        sound('thud');
      });
      later(L(10, -0.1), () => {
        wolf.feel('sulk');
        sound('inhale');
      });
      later(L(12, -0.1), () => wolf.look([0, 2, 5]));
      later(L(13, 0), () => {
        wolf.feel('calm');
        wolf.look(null);
        wolf.doze(true);
        sound('snore');
      });
      later(L(14, 0), () => {
        whole();
        red.do('laugh');
        grandma.do('laugh');
        hunter.do('laugh');
        pip.setPose('cheer');
      });
      // And out they come again, one after another, each back to its own place.
      [2, 1, 0].forEach((i, n) => {
        later(L(15, 0.25 + n * 0.55), () => {
          const bone = things.stones.bones[i];
          things.stones.object.visible = true;
          bone.scale.setScalar(1);
          bone.position.set(-2.68, 1.75, -1.05);
          const [x, y, z] = rest(i);
          cast.arc(bone.position, { x, y, z }, 0.7, 1);
          belly.stones(i);
          belly.bounce();
          here.dip(0.3, i * 0.12);
          here.cover(cast.lumps.lying(i));
          sound('pop');
          if (!i) {
            pip.setPose(null);
            belly.gape(true);
          }
        });
      });
    },
  };
}
