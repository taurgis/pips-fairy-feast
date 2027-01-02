/**
 * @file The direction from the sewing to the end of the day: a needle and blue thread, the cake out of the
 * basket, a piece for the wolf and the juice for the hunter, and everybody to sleep.
 */

import { Vector3 } from 'three';
import { show } from '../../render/figures/bake.js';
import { CAKE_AT } from './games/cake.js';
import { handkerchief } from './handkerchief.js';
import { CHAIR, inRoom, TUMMY } from './rooms.js';

/** The bed post where her hood hangs for the night. */
const POST = [-1.6, 1.32, 0.42];
/** Where the basket stands on the rug at the table. */
const BASKET = [1.65, 0.2, 0.85];
/** Where the plate is pushed to for the wolf. */
const FOR_WOLF = { x: 0.8, y: 0.04, z: 0.85 };

/** @param {import('./set.js').Toolbox} S */
export function supper(S) {
  const { pip, wolf, red, grandma, hunter, go, cast, things, later, box, L, long, places, basket, plate, sound, seen } = S;
  const { belly } = wolf;
  const here = places.room;
  const { indoors, snoring, stand } = inRoom(S);
  const { needle, cap, bottle, jug } = things;
  /** A point on the front of a person, in the figure's own numbers. */
  const on = (who, y, z) => who.hand.parent.parent.parent.localToWorld(new Vector3(0, y, z));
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
    // needle and thread | good at sewing | woke | empty | Sorry | said | hungry | just asked | said | cut (game) | the wolf too | juice
    cake: () => {
      indoors();
      snoring();
      belly.set(0.6, true);
      belly.seam(true);
      // Beside the bed and half turned to us, the needle raised.
      go.grandma.put(-1.22, -0.6, -1.15);
      cast.give(grandma, needle);
      needle.rotation.set(Math.PI, 0, 0);
      needle.scale.setScalar(1.6);
      grandma.want = { upLx: 1.9, elL: 0.35 };
      grandma.look(TUMMY);
      go.red.put(-0.4, 1.1, -1.4);
      go.pip.put(0.75, 1.65, -1.7);
      // His own place, clear of grandmother when she has come round with the cake.
      go.hunter.put(3.72, 0.48, -0.9);
      here.chair.visible = true;
      box(-1.3, 1.75, 6, 3.9, [-1.5, 1.8, 4.8, 4]);
      stand(BASKET, -0.4);
      jug.visible = true;
      red.look(TUMMY);
      pip.look(TUMMY);
      // One cross for each stitch: her hand goes to the seam, and draws the thread out again.
      for (let i = 0; i < 4; i += 1) {
        const at = L(0, 0.8 + i * 0.85);
        const seam = new Vector3(-2.55, 1.85 - i * 0.17, -0.55);
        later(at - 0.35, () => {
          cast.sew(seam);
          grandma.want = { upLx: 1.4, elL: 0.05, pitch: 0.16 };
        });
        later(at, () => {
          belly.sew();
          sound('click');
        });
        later(at + 0.2, () => {
          grandma.want = { upLx: 2.05, elL: 0.45 };
        });
      }
      later(L(1, 0.4), () => grandma.look(seen(red)));
      // They step aside before he jumps up: she goes round by the back, and is past when he comes down.
      later(L(2, -1.7), () => {
        cast.sew(null);
        needle.visible = false;
        grandma.want = {};
        box(0, 1.8, 7.6, 4.6, [0.4, 1.8, 7.2, 4.6]);
        go.grandma.go([[-0.5, -1.38], [1.45, -1.6], [2.15, -0.2], [CHAIR[0], CHAIR[1]]], CHAIR[2], 1.5);
        go.red.go([[-0.85, 0.6]], 0.6, 1.2);
        go.pip.go([[0, 1.75], [-1.45, 1.95]], 0.7, 2.4);
      });
      later(L(2, -0.1), () => {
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
        // The cap flies off as he jumps, and lands on the arm of the chair.
        wolf.cap(false);
        cap.visible = true;
        cap.position.set(-2.7, 2.7, -1.6);
        cap.scale.setScalar(1);
        // It comes to rest tipped towards the child, so that it still looks like a cap and not a plate.
        cast.arc(cap.position, { x: 2.35, y: 0.96, z: -0.38 }, 1, 1.1, (k) => {
          cap.rotation.z = Math.sin(k * Math.PI * 2) * 0.6 - 0.25 * k;
          cap.rotation.x = 0.2 * k;
          // Off a head it stands up in a soft crown, narrower round the rim.
          cap.scale.set(1 - 0.22 * k, 1 + 0.75 * k, 1 - 0.22 * k);
        });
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
      // "said grandmother": she takes her cap back and puts it on.
      later(L(8, -0.1), () => {
        grandma.want = { upLx: 2.5, upRx: 2.5, elL: 0.9, elR: 0.9 };
        cast.arc(cap.position, on(grandma, 1.64, -0.02), 0.7, 0.35, (k) => {
          cap.rotation.set(0.2 * (1 - k), 0, -0.25 * (1 - k));
          cap.scale.set(0.78 + 0.22 * k, 1.75 - 0.75 * k, 0.78 + 0.22 * k);
        });
      });
      later(L(8, 0.65), () => {
        cap.visible = false;
        show(grandma.cap, true);
        grandma.want = {};
        sound('pop');
      });
      later(L(9, -0.1), () => {
        grandma.look(null);
        grandma.sit = false;
        go.grandma.go([[2.3, -0.1], [2.55, 0.95]], -0.9, 1.1);
      });
      // The cake that was in the basket all along, on her plate.
      later(L(9, 0.7), () => {
        basket.cake(false);
        cast.cake(true);
        plate.position.set(BASKET[0], 0.5, BASKET[2]);
        plate.scale.setScalar(0.45);
        const [x, y, z] = CAKE_AT;
        cast.arc(plate.position, { x, y, z }, 1, 0.6, (k) => plate.scale.setScalar(0.45 + 1.05 * k));
        grandma.do('give');
        sound('pop');
      });
      // "Even the wolf got a piece": she pushes the plate to him.
      later(L(10, -0.1), () => {
        box(1, 1.6, 6.6, 4, [0.8, 1.6, 6.8, 4]);
        grandma.do('give');
        cast.arc(plate.position, { ...FOR_WOLF }, 0.7, 0.03);
        wolf.look(grandma.group.position.toArray());
        sound('soft');
      });
      later(L(10, 0.8), () => {
        const i = things.cake.pieces.findIndex((piece) => !piece.gone);
        if (i >= 0) cast.eat(i, wolf);
        wolf.look(null);
      });
      // "And the hunter got the juice": the bottle out of the basket, and to his mouth.
      later(L(11, -0.2), () => {
        basket.bottle(false);
        bottle.visible = true;
        bottle.position.set(BASKET[0] + 0.15, 0.4, BASKET[2]);
        bottle.scale.setScalar(1.5);
        bottle.userData.tip = { x: 0, y: 0, z: 0 };
        hunter.want = { upLx: 0.9, elL: 0.8 };
        cast.arc(bottle.position, on(hunter, 0.6, 0.5), 0.55, 0.5, (k) => {
          if (k >= 1) {
            cast.give(hunter, bottle);
            bottle.scale.setScalar(1.15);
          }
        });
        sound('pop');
      });
      later(L(11, 1), () => {
        hunter.want = { upLx: 1.5, upLz: -0.2, elL: 1.2, twL: 0.55, headP: -0.25 };
        cast.arc(bottle.userData.tip, { x: 1, y: 0, z: 0 }, 0.45, 0);
        sound('munch');
      });
      later(L(11, 2.7), () => {
        hunter.want = { upLx: 0.5, elL: 0.9 };
        cast.arc(bottle.userData.tip, { x: 0, y: 0, z: 0 }, 0.4, 0);
        hunter.do('laugh');
      });
    },
    // stay on the path | said | dark | stars | a handkerchief | yawned | yawned | Pip lay down | Sleep well | Sleep well | And you too | Sleep well
    night: () => {
      indoors();
      // Still evening: it grows dark when the words say so.
      here.evening(true);
      here.stars(0);
      // She sits on the bed, her hood already on its post; grandmother in her chair; the wolf on the rug.
      go.red.put(-2.7, -1.35, 0.15, 0.55);
      red.sit = true;
      red.bare = true;
      things.hood.visible = true;
      things.hood.position.set(...POST);
      things.hood.rotation.z = 0.12;
      go.grandma.put(CHAIR[0], CHAIR[1], CHAIR[2], CHAIR[3]);
      grandma.sit = true;
      show(grandma.cap, true);
      jug.visible = true;
      here.chair.visible = true;
      go.wolf.put(1.0, 0.75, -0.4);
      go.pip.put(-0.55, 0.85, 0.5);
      basket.visible = false;
      box(0.1, 1.65, 7, 3.9, [0.2, 1.65, 6.6, 4]);
      red.look([1.2, 2.6, -3]);
      pip.look([1.2, 2.4, -3]);
      grandma.want.headY = -0.3;
      later(L(0, 0.2), () => red.do('nod'));
      later(L(2, 0), () => here.night(1));
      later(L(3, 0.1), () => {
        here.stars('rise');
        sound('soft');
      });
      later(L(3, 1.4), () => {
        red.look(null);
        pip.look(null);
      });
      handkerchief(S, 4);
      // The wolf turns round three times and curls up, as his kind do: on the free half of the rug.
      later(L(5, -0.3), () => wolf.setPose('tired'));
      later(L(5, 1.2), () => {
        wolf.setPose(null);
        go.wolf.go(circle(1.35, 0.9, 0.25), -1.35, 1.3);
      });
      later(L(6, -0.1), () => {
        red.do('yawn');
      });
      later(L(6, 2.8), () => {
        red.sit = false;
        red.lying = 1;
        cast.arc(go.red.me, { x: -2.7, y: 1.01, z: -0.88 }, 0.9, 0.12);
        go.red.face(0);
        here.cover(cast.lumps.red, 0);
        red.asleep = true;
        go.grandma.go([[2, -0.95], [-0.5, -0.85], [-1.2, -1.15]], -1.75, 1.4);
        grandma.sit = false;
      });
      // Down on his belly, his chin on his paws and his tail round to his nose.
      later(L(7, -0.3), () => {
        wolf.setPose('tired');
        wolf.turned.headX = 0.45;
      });
      // A fox turns round once before lying down.
      later(L(7, 0), () => go.pip.go([[-0.9, 0.8], [-1.1, 0.4], [-0.8, 0.15], [-0.5, 0.4], [-1.14, 0.68]], 1.4, 1.25));
      later(L(7, long(7) + 0.3), () => pip.setPose('tired'));
      // The quilt up to her chin, no higher.
      later(L(8, -0.4), () => {
        grandma.do('give');
        here.cover(cast.lumps.red, 0);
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
    },
  };
}
