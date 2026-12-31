/**
 * @file The direction of pages 5 to 9, in grandmother's room and in the night. See sheets.js. The gulp
 * and the scissors are quick and funny: a cloud, a cap that whirls down, a tummy round as a barrel, and a
 * seam as in cloth. The tummy is part of the wolf, so it goes where he goes.
 */

/** Where the wolf sits in bed: x, z, which way, and how high. */
const BED = [-2.7, -1.95, 0.1, 0.75];
/** Where he is when he lies back: further down the bed, so that his head comes on the pillow. */
const DOWN = [-2.7, -0.95, 0.1, 1];
/** About where his tummy is then, for who looks at it and who jumps out of it. */
const TUMMY = [-2.68, 1.6, -1.15];
/** How round he is after one gulp and after two, and while he is emptied and sewn. */
const ONE = 1;
const TWO = 1.22;

/** @param {import('./set.js').Toolbox} S */
export function inside(S) {
  const { pip, wolf, red, grandma, hunter, go, cast, things, later, box, L, long, places, held, basket, plate, sound, seen } = S;
  const { belly } = wolf;
  const room = places.room;
  const inBed = (capped) => {
    go.wolf.put(BED[0], BED[1], BED[2], BED[3]);
    wolf.cap(capped);
  };
  const indoors = (night = 0) => {
    room.door(0, true);
    room.night(night, true);
  };
  /** Flat on his back against the pillow, tummy up, asleep. */
  const snoring = () => {
    go.wolf.put(DOWN[0], DOWN[1], DOWN[2], DOWN[3]);
    wolf.cap(true);
    wolf.doze(true);
    wolf.lie(true, true);
  };
  /** The basket that Little Red Riding Hood let go of. */
  const dropped = () => {
    red.held = null;
    basket.removeFromParent();
    red.group.parent.add(basket);
    // Its round bottom reaches 18 cm under its own middle: it stands on the rug, not in it.
    basket.position.set(-1.5, 0.2, 0.8);
    // The hand had turned it with her arm; on the floor it stands upright.
    basket.rotation.set(0, 0.5, 0);
  };
  return [
    // Knock | Who is there | asked | Red Riding Hood | a very high voice | Come in | gulp | gone | glasses and all | her cap
    () => {
      indoors();
      go.grandma.put(-2.7, -2.15, 0.12, 0.34);
      cast.arc(grandma.cap.scale, { x: 1, y: 1, z: 1 }, 0.01, 0);
      basket.visible = false;
      box(-0.7, 1.8, 6.4, 3.9);
      grandma.look([3, 1.6, 1]);
      later(L(0, 0.1), () => sound('knock'));
      later(L(3, -0.9), () => {
        go.wolf.put(6.2, 1.2, -1.4);
        go.wolf.go([[4, 1.3], [2.1, 0.9]], -1.3, 1.7);
        box(-0.3, 1.9, 7.2, 4.5);
      });
      later(L(4, 0.2), () => wolf.setPose('wave'));
      later(L(5, -0.1), () => {
        wolf.setPose(null);
        grandma.do('wave');
      });
      later(L(5, 1), () => go.wolf.go([[0.7, 0.4], [-0.9, -0.3]], -2, 1.7));
      later(L(6, -0.45), () => go.wolf.leap(-2.5, -1.5, 0.95, -0.4, 0.8, 0.6));
      later(L(6, 0.45), () => {
        cast.poof(-2.7, -1.7, 1.6);
        grandma.group.visible = false;
        belly.set(ONE);
        things.cap.position.set(-2.55, 2.5, -1.6);
        things.cap.visible = true;
        cast.arc(things.cap.position, { x: 1.2, y: 0.09, z: 0.55 }, 2.2, 1.2, (k) => {
          things.cap.rotation.y = k * 14;
          things.cap.rotation.z = Math.sin(k * 9) * 0.5 * (1 - k);
        });
        box(-1.3, 1.85, 5.6, 4.1);
      });
      later(L(7, 0.2), () => {
        go.wolf.leap(0.05, 0.66, 0, 0.4, 0.6, 0.6);
      });
      later(L(8, 0.3), () => wolf.setPose('cheer'));
      later(L(9, 0.1), () => {
        wolf.setPose(null);
        cast.arc(things.cap.position, { x: 0.05, y: 1.9, z: 0.81 }, 0.6, 0.6);
      });
      later(L(9, 0.75), () => {
        things.cap.visible = false;
        wolf.cap(true);
        sound('pop');
      });
      later(L(9, 1.3), () => go.wolf.leap(BED[0], BED[1], BED[3], BED[2], 0.7, 0.7));
      later(L(9, 2.6), () => {
        belly.wiggle(0.6);
        sound('boing');
        box(-1.8, 2.05, 4.8, 3.9);
      });
    },
    // came in | It smells funny | said | ears | hear | eyes | see | hands | catch | mouth | GOBBLE | gulp | gone | hood and all
    () => {
      indoors();
      inBed(true);
      belly.set(ONE, true);
      go.red.put(3.6, 1.5, -1.5);
      go.pip.put(4.9, 1.7, -1.5);
      held(red);
      red.want.upLx = 0.3;
      red.want.elL = 0.4;
      box(-0.35, 2, 6.6, 4.4);
      later(0.05, () => {
        go.red.go([[1.8, 1.15], [0.1, 0.55]], -0.8, 1.5);
        go.pip.go([[2.9, 1.45], [1.25, 0.95]], -0.65, 1.7);
      });
      later(L(1, -0.3), () => {
        pip.look([-2.6, 1.6, -1.9]);
        sound('sniff');
      });
      later(L(1, 0.6), () => pip.setPose('think'));
      // After the game: he has found the wolf out and steps back beside her; she goes up to the bed. Not
      // before sentence 3, or they would walk while he is still to follow the scent.
      later(L(3), () => go.pip.go([[-0.6, 1.75], [0.9, 1.5]], -1.5, 2.2));
      later(L(3, 0.9), () => go.red.go([[-0.55, 0.62]], -0.85, 0.9));
      later(L(3, -0.15), () => {
        pip.setPose(null);
        red.look([-2.6, 1.9, -1.9]);
        red.do('big');
        box(-1.75, 2.2, 4.3, 3.6);
      });
      later(L(4, -0.1), () => {
        wolf.perk();
        wolf.hop(0.05);
        wolf.look([-0.3, 1.5, 0.6]);
      });
      later(L(4, 0.7), () => wolf.perk());
      later(L(5, -0.15), () => red.do('big'));
      later(L(6, -0.1), () => {
        wolf.look([-1.6, 2.1, 6]);
        box(-2.05, 2.25, 3.9, 3.3);
        wolf.perk();
      });
      later(L(7, -0.15), () => red.do('big'));
      later(L(8, -0.1), () => {
        wolf.setPose('wave');
        box(-1.6, 2.15, 4.4, 3.6);
      });
      later(L(9, -0.15), () => {
        wolf.setPose(null);
        red.do('big');
      });
      later(L(10, -0.1), () => {
        wolf.setPose('jump');
        wolf.perk();
        box(-1.3, 2.05, 5.4, 4);
      });
      later(L(11, -0.5), () => {
        go.wolf.leap(-0.05, 0.84, 0, -0.2, 0.9, 0.6);
      });
      later(L(11, 0.4), () => {
        cast.poof(-0.45, 0.75, 0.9);
        // Swallowed: down on all fours at once, so that his tail stays clear of the bed.
        wolf.setPose(null);
        red.group.visible = false;
        belly.set(TWO);
        dropped();
        pip.setPose('oops');
        go.pip.go([[2.3, 1.55]], -1.1, 2.4);
      });
      later(L(13, 0.3), () => go.wolf.leap(DOWN[0], DOWN[1], DOWN[3], DOWN[2], 0.9, 0.7));
      later(L(13, 1.5), () => {
        belly.wiggle(0.6);
        sound('boing');
        wolf.doze(true);
        wolf.lie(true);
      });
    },
    // ran outside | Hunter! | snoring | a barrel | Something moves | said | scissors | snip | out jumped | dark | grandmother | warm
    () => {
      indoors();
      snoring();
      belly.set(TWO, true);
      go.pip.put(0.6, 1, 1.6);
      basket.visible = true;
      dropped();
      box(-0.6, 1.75, 6.6, 4);
      later(0.1, () => go.pip.go([[2.8, 1.5], [6.6, 1.6]], 1.6, 3.2));
      later(L(1, 0.3), () => {
        go.pip.put(6.4, 1.6, -1.5);
        go.pip.go([[3.4, 1.6], [0.8, 1.35]], -1.2, 2.4);
        go.hunter.put(7.6, 1.2, -1.5);
        go.hunter.go([[3.2, 1.1], [0.25, 0.1]], -1.4, 2);
      });
      later(L(2, 0.1), () => sound('snore'));
      later(L(3, -0.1), () => {
        box(-1.35, 1.7, 5.5, 3.5);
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
        // Before she jumps: the picture has time to make room over their heads.
        box(-1.3, 2.08, 6.2, 4.5);
      });
      later(L(8, 0), () => {
        things.scissors.visible = false;
        cast.hopOut('red', TUMMY, [-3.95, 0.85], 0.55);
        belly.set(0.8);
      });
      later(L(8, 1), () => {
        red.do('jump');
        pip.look(seen(red));
        pip.setPose('cheer');
        hunter.look(seen(red));
      });
      later(L(9, 0.4), () => red.do('laugh'));
      later(L(10, 0), () => {
        belly.wiggle(0.5);
        cast.hopOut('grandma', TUMMY, [-0.35, 0.7], -0.4);
        belly.set(0.6);
      });
      later(L(11, 0), () => {
        grandma.do('laugh');
        pip.setPose(null);
        red.look(seen(grandma));
      });
    },
    // needle and thread | good at sewing | woke | empty | Sorry | said | hungry | just asked | said | cut (game) | the wolf too | juice
    () => {
      indoors();
      snoring();
      belly.set(0.6, true);
      belly.seam(true);
      go.grandma.put(-0.95, -0.35, -2.1);
      cast.give(grandma, things.needle);
      go.red.put(0.1, 1.25, -1.2);
      go.pip.put(1.35, 1.6, -1.5);
      // His own place, clear of grandmother when she has come round with the cake.
      go.hunter.put(3.55, 0.4, -0.9);
      box(0, 1.8, 7.6, 4.6);
      basket.visible = false;
      red.look(TUMMY);
      pip.look(TUMMY);
      plate.position.set(1.45, 0.04, 1.55);
      for (let i = 0; i < 6; i += 1) {
        later(L(0, 0.9 + i * 0.6), () => {
          if (i % 2 === 0) grandma.do('cut');
          belly.sew();
          sound('click');
        });
      }
      later(L(1, 0.4), () => grandma.look(seen(red)));
      // They step aside before he jumps up: she goes round by the back, and is past when he comes down.
      later(L(2, -0.9), () => {
        go.grandma.go([[-0.5, -1.38], [1.5, -1.6], [2.55, 0.05]], -0.75, 1.9);
        go.red.go([[-0.85, 0.6]], 0.6, 1.2);
        go.pip.go([[0, 1.75], [-1.95, 1.2]], 0.7, 2.4);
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
        go.wolf.leap(0.6, -0.45, 0, 0.1, 0.62, 0.55);
        red.look([0.8, 1.5, -0.4]);
        pip.look([0.8, 1.2, -0.4]);
        box(0.55, 1.75, 7, 4.4);
      });
      later(L(3, 0.1), () => wolf.setPose('oops'));
      later(L(4, -0.05), () => {
        wolf.look([2.5, 1.7, 0.1]);
        grandma.look([0.8, 1.6, -0.4]);
      });
      later(L(6, 1), () => red.do('nod'));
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
        go.grandma.go([[2.1, 0.95]], -0.8, 1.1);
      });
      later(L(11, -0.1), () => {
        cast.give(hunter, things.bottle);
        hunter.do('eat');
        sound('pop');
      });
      later(L(11, 1.2), () => hunter.do('eat'));
    },
    // stay on the path | said | dark | stars | a handkerchief | yawned | yawned | Pip lay down | Sleep well | Sleep well | And you too | Sleep well
    () => {
      room.door(0, true);
      room.night(1);
      go.red.put(-2.7, -2.15, 0.12, 0.35);
      go.grandma.put(2.9, -0.68, -0.4, 0.02);
      grandma.sit = true;
      room.chair.visible = true;
      go.wolf.put(1, 0.3, -0.4);
      go.pip.put(-0.5, 0.75, 0.5);
      basket.visible = false;
      box(0.1, 1.65, 7, 3.9);
      red.look([1.2, 2.6, -3]);
      pip.look([1.2, 2.4, -3]);
      grandma.want.headY = -0.3;
      later(L(0, 0.2), () => red.do('nod'));
      later(L(3, 1.4), () => {
        red.look(null);
        pip.look(null);
      });
      later(L(4, 0.2), () => {
        cast.give(grandma, things.hanky);
        grandma.do('give');
      });
      later(L(4, 1.6), () => {
        const hanky = things.hanky;
        red.group.parent.add(hanky);
        hanky.position.set(2.45, 1.1, -0.3);
        cast.arc(hanky.position, { x: 0.05, y: 0.02, z: 1.2 }, 1.3, 0.8, (k) => {
          hanky.rotation.y = k * 3;
        });
        pip.look([0.05, 0.2, 1.2]);
      });
      later(L(4, 3.6), () => pip.look(null));
      later(L(5, -0.3), () => wolf.setPose('tired'));
      later(L(6, -0.1), () => red.do('yawn'));
      later(L(6, 2.8), () => {
        red.asleep = true;
      });
      // A fox turns round once before lying down.
      later(L(7, -0.3), () => go.pip.go([[-0.3, 0.95], [-0.35, 0.4], [-0.7, 0.35], [-0.75, 0.85], [-0.4, 0.85]], 0.55, 1.25));
      later(L(7, long(7) + 0.3), () => pip.setPose('tired'));
      later(L(8, 0.2), () => {
        grandma.do('hush');
        box(-0.1, 1.55, 6.2, 3.5);
      });
      later(L(10, 0.4), () => {
        grandma.asleep = true;
        grandma.want.headY = 0;
      });
      later(L(10, 0.8), () => room.dim(0.55));
    },
  ];
}
