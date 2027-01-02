/**
 * @file The direction from the hunter to the end of the day. The scissors are quick and funny: a seam as in
 * cloth, and out they jump. Then stones, the cake, and everybody to sleep.
 */

import { STONES } from './game-props.js';
import { PILE } from './games/stones.js';
import { handkerchief } from './handkerchief.js';
import { DOORWAY, inRoom, INSIDE, TUMMY, TWO } from './rooms.js';

/** The bed post where her hood hangs for the night. */
const POST = [-1.6, 1.3, 0.42];
/** Where grandmother's chair stands. */
const CHAIR = [2.9, -0.68, -0.4, 0.02];

/** @param {import('./set.js').Toolbox} S */
export function ending(S) {
  const { pip, wolf, red, grandma, hunter, go, cast, things, later, box, L, long, places, basket, plate, sound, seen } = S;
  const { belly } = wolf;
  const here = places.room;
  const { indoors, snoring, dropped } = inRoom(S);
  /** Where each stone lies beside the bed. */
  const rest = (i) => /** @type {[number, number, number]} */ ([PILE[i][0], STONES[i] * 0.75, PILE[i][1]]);
  /** Three times round, and down. */
  const circle = (x, z, r) => {
    const points = [];
    for (let i = 1; i <= 9; i += 1) {
      const a = (i / 3) * Math.PI * 2;
      points.push([x + Math.cos(a) * r, z + Math.sin(a) * r * 0.75]);
    }
    return points;
  };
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
      later(L(5, 0.2), () => {
        pip.setPose(null);
        go.hunter.go([[-0.92, -0.7]], -1.55, 1);
      });
      later(L(6, 0.2), () => {
        cast.give(hunter, things.scissors);
        sound('pop');
      });
      later(L(7, -0.05), () => {
        hunter.do('cut');
        sound('snip');
        belly.wiggle(1);
      });
      later(L(7, 1), () => {
        sound('snip');
        belly.seam(true);
        belly.set(0.95);
        belly.bounce();
        // Before she jumps: the picture has time to make room over their heads.
        box(-1.3, 2.08, 6.2, 4.5);
      });
      later(L(8, 0), () => {
        things.scissors.visible = false;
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
      later(L(9, 0.5), () => go.hunter.go([[-0.55, -1.05]], -1.35, 0.8));
      later(L(10, 0), () => {
        belly.wiggle(0.5);
        cast.hopOut('grandma', TUMMY, [-0.35, 0.7], -0.4);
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
      go.grandma.put(CHAIR[0], CHAIR[1], CHAIR[2], CHAIR[3]);
      grandma.sit = true;
      here.chair.visible = true;
      go.hunter.put(0.9, -1.45, -1.1);
      hunter.look(TUMMY);
      basket.visible = false;
      box(-1.1, 1.65, 6.4, 4, [-1.5, 1.65, 5.6, 4]);
      red.look(TUMMY);
      pip.look(TUMMY);
      hunter.look(TUMMY);
      grandma.look(TUMMY);
      later(L(0, 0.2), () => sound('snore'));
      later(L(1, 0), () => {
        red.look([0, 1.6, 4]);
        red.hopNow();
      });
      later(L(3, -0.1), () => {
        red.look([-0.4, 0.2, 0.7]);
        red.do('point', { lift: 0.8, out: 0.15 });
        things.stones.object.visible = true;
      });
      things.stones.bones.forEach((bone, i) => {
        bone.scale.setScalar(0.00001);
        later(L(3, 0.4 + i * 0.45), () => {
          things.stones.object.visible = true;
          bone.scale.setScalar(1);
          bone.position.set(...rest(i));
          sound('thud');
        });
      });
      later(L(7, -0.05), () => {
        wolf.doze(false);
        wolf.lie(false);
        wolf.perk();
        belly.bounce(1.5);
        here.dip(0.4, 0.3);
        box(-1.6, 2, 5.4, 3.8, [-1.2, 1.95, 5.6, 3.9]);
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
        box(-1.1, 1.65, 6.4, 4, [-1.2, 1.65, 5.6, 4]);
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
    // needle and thread | good at sewing | woke | empty | Sorry | said | hungry | just asked | said | cut (game) | the wolf too | juice
    cake: () => {
      indoors();
      snoring();
      belly.set(0.6, true);
      belly.seam(true);
      go.grandma.put(-0.95, -0.35, -2.1);
      cast.give(grandma, things.needle);
      go.red.put(0.1, 1.25, -1.2);
      go.pip.put(1.35, 1.6, -1.5);
      // His own place, clear of grandmother when she has come round with the cake.
      go.hunter.put(3.72, 0.48, -0.9);
      here.chair.visible = true;
      box(0, 1.8, 7.6, 4.6, [0.4, 1.8, 7.2, 4.6]);
      basket.visible = false;
      red.look(TUMMY);
      pip.look(TUMMY);
      plate.position.set(1.35, 0.04, 1.6);
      plate.scale.setScalar(1.5);
      // One cross for each time her hand goes down.
      for (let i = 0; i < 4; i += 1) {
        later(L(0, 0.6 + i * 0.9), () => {
          grandma.do('cut');
          belly.sew();
          sound('click');
        });
      }
      later(L(1, 0.4), () => grandma.look(seen(red)));
      // They step aside before he jumps up: she goes round by the back, and is past when he comes down.
      later(L(2, -1.6), () => {
        go.grandma.go([[-0.5, -1.38], [1.45, -1.6], [2.15, -0.2], [CHAIR[0], CHAIR[1]]], CHAIR[2], 1.5);
        go.red.go([[-0.85, 0.6]], 0.6, 1.2);
        go.pip.go([[0, 1.75], [-1.6, 1.65]], 0.7, 2.4);
      });
      later(L(2, -0.1), () => {
        things.needle.visible = false;
        wolf.doze(false);
        wolf.lie(false);
        wolf.perk();
      });
      later(L(2, 0.8), () => {
        // Empty again, and the seam is under his own fur.
        belly.set(0);
        belly.seam(false);
        here.cover([]);
        go.wolf.leap(0.45, -0.45, 0, 0.1, 0.62, 0.55);
        red.look([0.8, 1.5, -0.4]);
        pip.look([0.8, 1.2, -0.4]);
        box(0.55, 1.75, 7, 4.4, [0.5, 1.7, 7, 4.4]);
      });
      // Round the back and into her chair.
      later(L(3, 0.9), () => {
        grandma.sit = true;
      });
      // Ears down until he has said sorry.
      later(L(3, -0.3), () => wolf.feel('sulk'));
      later(L(4, -0.05), () => {
        wolf.look([2.5, 1.7, 0.1]);
        grandma.look([0.8, 1.6, -0.4]);
      });
      later(L(6, 1), () => red.do('nod'));
      later(L(5, 0.6), () => wolf.feel('calm'));
      later(L(7, -0.2), () => {
        grandma.do('laugh');
        wolf.look(null);
        wolf.perk();
      });
      later(L(8, 0.1), () => {
        wolf.cap(false);
        sound('pop');
        grandma.do('point', { lift: 1.0, out: 0.1 });
      });
      later(L(9, -0.1), () => {
        grandma.look(null);
        grandma.sit = false;
        go.grandma.go([[2.3, -0.1], [2.55, 0.95]], -0.9, 1.1);
      });
      later(L(10, 0), () => box(1, 1.6, 6.6, 4, [0.8, 1.6, 6.8, 4]));
      later(L(11, -0.1), () => {
        cast.give(hunter, things.bottle);
        hunter.do('eat');
        sound('pop');
      });
      later(L(11, 1.2), () => hunter.do('eat'));
    },
    // stay on the path | said | dark | stars | a handkerchief | yawned | yawned | Pip lay down | Sleep well | Sleep well | And you too | Sleep well
    night: () => {
      indoors();
      here.night(1);
      // She sits on the bed; grandmother in her chair; the wolf on the rug.
      go.red.put(-2.7, -1.35, 0.15, 0.55);
      red.sit = true;
      go.grandma.put(CHAIR[0], CHAIR[1], CHAIR[2], CHAIR[3]);
      grandma.sit = true;
      here.chair.visible = true;
      go.wolf.put(1.1, 0.3, -0.4);
      go.pip.put(-0.55, 0.85, 0.5);
      basket.visible = false;
      box(0.1, 1.65, 7, 3.9, [0.2, 1.65, 6.6, 4]);
      red.look([1.2, 2.6, -3]);
      pip.look([1.2, 2.4, -3]);
      grandma.want.headY = -0.3;
      later(L(0, 0.2), () => red.do('nod'));
      later(L(3, 1.4), () => {
        red.look(null);
        pip.look(null);
      });
      handkerchief(S, 4);
      // The wolf turns round three times and curls up, as his kind do.
      later(L(5, -0.3), () => wolf.setPose('tired'));
      later(L(5, 1.2), () => {
        wolf.setPose(null);
        go.wolf.go(circle(1.6, 0.5, 0.28), -1.35, 1.3);
      });
      later(L(6, -0.1), () => {
        red.do('yawn');
      });
      later(L(6, 2.2), () => {
        // Her hood on the post of the bed, and she lies down.
        red.bare = true;
        things.hood.visible = true;
        things.hood.position.set(...POST);
        things.hood.scale.setScalar(0.9);
        cast.arc(things.hood.scale, { x: 1, y: 1, z: 1 }, 0.4, 0.1);
        sound('soft');
      });
      later(L(6, 2.8), () => {
        red.sit = false;
        red.lying = 1;
        cast.arc(go.red.me, { x: -2.7, y: 0.98, z: -0.75 }, 0.9, 0.12);
        go.red.face(0);
        here.cover(cast.lumps.red, 0);
        red.asleep = true;
        go.grandma.go([[2, -0.95], [-0.5, -0.85], [-1.2, -1.15]], -1.75, 1.4);
        grandma.sit = false;
      });
      // Down on his belly, his chin on his paws and his tail round to his nose.
      later(L(7, -0.3), () => wolf.setPose('tired'));
      // A fox turns round once before lying down.
      later(L(7, 0), () => go.pip.go([[-0.9, 0.8], [-1.1, 0.4], [-0.8, 0.15], [-0.5, 0.4], [-1.14, 0.68]], 1.4, 1.25));
      later(L(7, long(7) + 0.3), () => pip.setPose('tired'));
      later(L(8, -0.4), () => {
        grandma.do('give');
        here.cover(cast.lumps.red, 0.22);
        sound('soft');
      });
      later(L(8, 0.9), () => {
        grandma.do('hush');
        box(-0.6, 1.4, 6.2, 3.5, [0, 1.5, 6.4, 3.8]);
      });
      later(L(8, 2.3), () => go.grandma.go([[-0.5, -0.85], [2, -0.95], [CHAIR[0], CHAIR[1]]], CHAIR[2], 1.2));
      later(L(10, 1.6), () => {
        grandma.sit = true;
        grandma.asleep = true;
        grandma.want.headY = 0;
      });
      later(L(10, 0.8), () => here.dim(0.55));
      // Asleep, his head sinks on to his paws.
      later(L(7, -0.3), () => {
        wolf.turned.headX = 0.45;
      });
    },
  };
}
