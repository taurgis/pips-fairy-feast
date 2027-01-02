/**
 * @file The direction of pages 9 and 10: from house to house with the slipper, and in the kitchen, where it
 * fits one foot only.
 */

import { Vector3 } from 'three';
import { show } from '../../render/figures/bake.js';
import { CURTAIN } from './places/curtain.js';

/** Where the tall sister tugs in the kitchen, and where Cinderella tries it. */
export const TRY = Object.freeze({ tall: [0.4, 0.3], cinders: [-0.55, 0.45] });
/** The stool the small one sits on. */
const STOOL = Object.freeze([1.6, 0.3]);

const mix = (from, to, k) => from + (to - from) * k;

/** Both her arms out to a point in the world, so that her hands are on what she holds; `k` is how much. */
function reach(who, to, k) {
  who.torso.updateWorldMatrix(true, false);
  const local = who.torso.worldToLocal(new Vector3().copy(to));
  for (const arm of who.arms) {
    const x = local.x - arm.upper.position.x;
    const y = local.y - arm.upper.position.y;
    const z = local.z - arm.upper.position.z;
    const { upper, fore } = arm;
    const side = arm.s * Math.max(-0.2, Math.atan2(x * arm.s, Math.hypot(y, z)));
    upper.rotation.set(mix(upper.rotation.x, -Math.atan2(z, -y), k), 0, mix(upper.rotation.z, side, k), 'XZY');
    fore.rotation.set(mix(fore.rotation.x, -0.2, k), 0, mix(fore.rotation.z, 0, k));
  }
}

/** @param {import('./set.js').Toolbox} S */
export function shoeSheets(S) {
  const { cinders, tall, small, prince, pip, go, cast, items, places, later, box, L, sound, still } = S;

  /** The prince carries the slipper on a cushion, before him in both hands. */
  function carried() {
    const { cushion, slipper } = items;
    prince.want = { upLx: 0.85, upRx: 0.85, elL: 0.75, elR: 0.75 };
    cushion.visible = true;
    cushion.add(slipper);
    slipper.visible = true;
    slipper.position.set(0, 0.06, 0);
    slipper.rotation.set(0, 0, 0);
    slipper.scale.setScalar(1.3);
    cast.posed(() => {
      const [a, b] = prince.arms.map((arm) => arm.hand.getWorldPosition(new Vector3()));
      const turn = prince.group.rotation.y;
      cushion.position.copy(a.add(b).multiplyScalar(0.5));
      cushion.position.x += Math.sin(turn) * 0.1;
      cushion.position.z += Math.cos(turn) * 0.1;
      cushion.rotation.y = turn;
    });
  }

  return {
    // from house to house | whose slipper? | too small | too narrow | too many toes
    shoe() {
      go.prince.put(-4.5, 1.15, 1.4);
      go.pip.put(-5.65, 0.55, 1.4);
      cast.carries(['lantern']);
      carried();
      box(-4.4, 0.85, 3.4, 1.95, [-4.4, 1, 3.3, 3.4]);
      later(L(0, 0), () => {
        go.prince.go([[-3.75, 1.15]], 0.6, 1.3);
        go.pip.go([[-4.95, 0.6]], 0.9, 0.5);
      });
      // Then along to the curtain, and the feet that wait there.
      later(L(1, -0.5), () => {
        go.prince.go([[-3.15, 0.9]], 0.9, 0.9);
        go.pip.go([[-5.6, 0.6]], 1.4, 0.8);
        box(-0.45, 1, 6.3, 3, [-0.45, 1.4, 6.3, 4.6]);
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
      const seat = places.hearth.stool;
      // Narrow enough to be all under her skirt.
      seat.scale.set(0.7, 1, 0.7);
      go.small.put(STOOL[0], STOOL[1], -1.4);
      small.sit = true;
      small.settle();
      go.tall.put(TRY.tall[0] + 0.05, TRY.tall[1], 1.4);
      go.cinders.put(-1.95, 0.75, 1);
      go.prince.put(-1.62, -0.45, 1.1);
      go.pip.put(3.3, -0.8, -1.2);
      cast.carries(['lantern']);
      items.slipper.visible = true;
      items.slipper.scale.setScalar(1.2);
      // The tall one has the slipper in both hands, and the small one her foot in it.
      show(small.bare, true);
      const holding = { brow: -0.4, lids: 0.4 };
      tall.want = { ...holding };
      const knee = { x: 0.2, y: 0, z: 0 };
      const bend = (x) => cast.arc(knee, { x, y: 0, z: 0 }, 0.4, 0);
      const reaching = { x: 0.35, y: 0, z: 0 };
      const stand = (x) => cast.arc(reaching, { x, y: 0, z: 0 }, 0.4, 0);
      const facing = { x: 1.4, y: 0, z: 0 };
      /** How much the two still hold on, by the slipper between them. */
      const hold = { x: 1, y: 0, z: 0 };
      let shown = false;
      const at = new Vector3();
      let time = 0;
      /** How far they are over: on their seats with their legs in the air. */
      const air = { x: 0, y: 0, z: 0 };
      const over = (x) => cast.arc(air, { x, y: 0, z: 0 }, x ? 0.4 : 0.6, 0);
      /** Legs up over the front of the gowns, where they are seen, turned enough toward us. */
      const kicking = (k) => {
        [tall, small].forEach((who, i) => {
          who.group.rotation.y = mix(who.group.rotation.y, i ? -facing.x : facing.x, k);
          who.skirt.scale.y = mix(who.skirt.scale.y, 0.48, k);
          who.legs.forEach((leg, n) => {
            const kick = still() ? 0 : Math.sin(time * 9 + n * Math.PI + i);
            const { position, rotation, userData } = leg.thigh;
            userData.x ??= position.x;
            userData.y ??= position.y;
            position.set(userData.x * mix(1, 1.3, k), userData.y + 0.17 * k, 0.27 * k);
            leg.thigh.scale.setScalar(mix(1, 1.35, k));
            rotation.set(mix(rotation.x, -2.6 + kick * 0.3, k), 0, mix(rotation.z, (n ? -1 : 1) * 0.38, k));
            leg.shin.rotation.x = mix(leg.shin.rotation.x, 0.35 + kick * 0.2, k);
          });
        });
      };
      cast.posed((dt) => {
        time += dt;
        const k = hold.x;
        const leg = small.legs[0];
        // Stretched out from under the gown, so that there is room between the two.
        leg.thigh.userData.x ??= leg.thigh.position.x;
        leg.thigh.userData.y ??= leg.thigh.position.y;
        leg.thigh.position.z = 0.13 * k;
        if (k > 0) {
          leg.thigh.rotation.set(mix(leg.thigh.rotation.x, -1.98, k), 0, mix(leg.thigh.rotation.z, 0, k));
          leg.shin.rotation.x = mix(leg.shin.rotation.x, knee.x, k);
          leg.foot.rotation.x = mix(leg.foot.rotation.x, 1.98 - knee.x, k);
          leg.foot.updateWorldMatrix(true, false);
          leg.foot.localToWorld(at.set(0, -0.03, 0.15));
          if (k === 1) {
            items.slipper.position.copy(at);
            leg.foot.getWorldQuaternion(items.slipper.quaternion);
            // She stands where her hands reach it: close when she pushes, at arm's length when she pulls.
            tall.group.position.x = Math.min(0.6, at.x - reaching.x);
            go.tall.me.x = tall.group.position.x;
          }
          reach(tall, at, k);
        }
        if (air.x > 0) kicking(air.x);
        if (!shown) return;
        cinders.hand.getWorldPosition(items.other.position).y += 0.02;
        items.other.position.z += 0.08;
      });
      box(0.3, 0.9, 5.4, 3.2, [0.05, 0.9, 4.45, 4.4]);
      /** The stool tumbles away as she goes over, and stands again as she gets up. */
      const tumble = (away) => {
        const to = { x: STOOL[0] + (away ? 1.05 : 0), y: away ? 0.19 : 0, z: STOOL[1] + (away ? 0.4 : 0) };
        cast.arc(seat.position, to, 0.5, 0.35, (k) => {
          seat.rotation.z = -(away ? k : 1 - k) * Math.PI * 1.5;
        });
      };
      later(L(0, 0), () => {
        // She leans away from the pushing.
        small.want = { brow: 0.5, worry: 0.6, lids: 0.5, pitch: -0.3 };
        tall.want = { ...holding, pitch: 0.08 };
        bend(0.85);
        stand(0.33);
        sound('creak');
      });
      later(L(1, 0), () => {
        tall.want = { ...holding, pitch: -0.3, mouth: 0.4 };
        bend(-0.15);
        stand(0.4);
        sound('creak');
      });
      // Off it comes, and over they go, both of them backward.
      later(L(2, 0), () => {
        cast.arc(hold, { x: 0, y: 0, z: 0 }, 0.25, 0);
        over(1);
        // Backward, both of them, away from each other.
        cast.arc(go.tall.me, { x: 0.25, y: go.tall.me.y, z: go.tall.me.z }, 0.4, 0, () => {
          tall.group.position.x = go.tall.me.x;
        });
        cast.arc(facing, { x: 0.5, y: 0, z: 0 }, 0.4, 0);
        sound('boing');
        items.slipper.rotation.set(0, Math.PI / 2, 0);
        cast.arc(items.slipper.position, { x: TRY.cinders[0] + 0.3, y: 0.02, z: TRY.cinders[1] + 0.55 }, 0.9, 1.1, (k) => {
          items.slipper.rotation.y = Math.PI / 2 + k * Math.PI * 4;
        });
        for (const who of [tall, small]) {
          who.stop();
          who.want = { flop: 1, pitch: -0.35, upLx: 1, upRx: 1, upLz: 0.6, upRz: 0.6, elL: 0.5, elR: 0.5, wide: 0.8, brow: 1, mouth: 0.7 };
        }
        small.sit = false;
        tumble(true);
        later(L(2, 0.5), () => sound('clink'));
      });
      later(L(3, -0.5), () => {
        over(0);
        cast.arc(facing, { x: 1.4, y: 0, z: 0 }, 0.4, 0);
        for (const who of [tall, small]) who.want = {};
        small.sit = true;
        tumble(false);
      });
      later(L(3, 0.3), () => {
        go.cinders.go([[TRY.cinders[0], TRY.cinders[1]]], 0.35, 1.3);
        go.tall.go([[0, 0], [0.45, -0.65]], 0.15, 1);
        box(0, 0.85, 4.6, 2.9, [-0.1, 0.85, 3.95, 3.9]);
      });
      later(L(5, 0), () => {
        tall.do('laugh');
        small.do('laugh');
        sound('giggle');
      });
      later(L(6, 0.3), () => {
        cinders.look([TRY.cinders[0], 0, TRY.cinders[1] + 0.8]);
      });
      // The other one: out of her apron pocket, up beside her face for all to see, and on.
      later(L(8, 0), () => {
        cinders.want = { glee: 0.6, upLx: 0.3, elL: 1.1, headP: 0.3 };
        cinders.look(null);
      });
      later(L(8, 0.5), () => {
        shown = true;
        items.other.visible = true;
        items.other.rotation.set(-0.25, 0.9, 0);
        items.other.scale.setScalar(0.5);
        cast.arc(items.other.scale, { x: 1.7, y: 1.7, z: 1.7 }, 0.35, 0);
        cinders.want = { glee: 1, brow: 0.6, upLx: 0.75, upLz: 0.8, elL: 1.9 };
        sound('tune5');
      });
      later(L(8, 1), () => {
        const up = [TRY.cinders[0] - 0.45, 0.95, TRY.cinders[1] + 0.2];
        for (const who of [prince, tall, small]) {
          who.look(up);
          who.do('gasp');
        }
        pip.look(up);
        cast.spark(up, 12);
      });
      later(L(8, 2.4), () => {
        shown = false;
        cinders.want = { glee: 1, brow: 0.6 };
        const leg = cinders.legs[0].foot.getWorldPosition(new Vector3());
        cast.arc(items.other.position, { x: leg.x, y: 0.02, z: leg.z }, 0.45, 0.15, (k) => {
          items.other.rotation.set(-0.25 * (1 - k), 0.9 - 0.55 * k, 0);
          if (k < 1) return;
          items.other.visible = false;
          show(cinders.glassL, true);
          const [, shoe] = items.shoes;
          shoe.visible = true;
          shoe.position.set(leg.x + 0.4, 0, leg.z + 0.1);
          shoe.rotation.y = 0.7;
          cast.spark([leg.x, 0.2, leg.z + 0.1], 12);
          sound('click');
        });
      });
    },
  };
}
