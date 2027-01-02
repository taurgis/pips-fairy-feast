/**
 * @file One push, however soft. She bends with her head in the cold oven and her behind wobbles; she tips,
 * hangs on the edge and paddles her legs; for a moment it seems she will come back. Then Pip breathes out, in
 * she goes, the door falls shut with a click and one shoe stays outside.
 */

import { show } from '../../../render/figures/bake.js';
import { OVEN } from '../places/kitchen.js';
import { AT_OVEN, BENT, SHOE } from '../sheets-kitchen.js';
import { clamp, spot, TAP, timers, shows } from '../../../render/stage/kit.js';

const BEHIND = Object.freeze([AT_OVEN.x - 0.2, 0.95, AT_OVEN.z + 0.22]);
/** How deep she goes. */
const IN = OVEN.z + 0.25;

/** @param {import('../set.js').Stage} stage */
export function pushAct({ theatre, cast, places, sound, shut }) {
  const { gretel, witch, pip } = cast.actors;
  const { go, items, fx } = cast;
  const { kitchen } = places;
  const clock = timers();
  const headSize = witch.head.scale.x;
  let pushed = false;
  let finger = null;
  /** Seconds since the push. */
  let after = -1;
  let time = 0;
  let shown = 0;

  const lerp = (a, b, k) => a + (b - a) * clamp(k);

  function push() {
    if (pushed) return;
    pushed = true;
    after = 0;
    finger = null;
    sound('boing');
    fx.spark(BEHIND.slice(), 6);
    gretel.do('give');
    pip.setPose(null);
    pip.look([AT_OVEN.x, 1, OVEN.z + 1]);
    clock.later(0.5, () => {
      // She hangs on the edge and paddles.
      sound('yelp');
      gretel.do('gasp');
    });
    clock.later(1.55, () => {
      sound('soft');
    });
    clock.later(2.2, () => {
      pip.poke(1);
      sound('puff');
      fx.spark([pip.group.position.x + 0.3, 0.9, pip.group.position.z + 0.2], 4);
    });
    clock.later(2.75, () => {
      sound('thud');
      cast.cloud.at(AT_OVEN.x, OVEN.z + 1.1, 7, 1.1, 0.9, 1.4);
    });
    clock.later(3.05, () => {
      // Out of sight, but her hat still lies there: it is drawn with her.
      show(witch.body, false);
      witch.spot.visible = false;
      cast.posed(null);
      cast.arc(kitchen.oven.door.rotation, { x: 0, y: 0, z: 0 }, 0.28, 0, undefined, true);
    });
    clock.later(3.35, () => {
      shut.door();
      sound('click');
      cast.cloud.at(AT_OVEN.x, OVEN.z + 0.95, 5, 0.7, 0.6, 1);
      // One shoe did not come along.
      cast.drop(items.shoe, [AT_OVEN.x, 0.9, OVEN.z + 0.95]);
      cast.arc(items.shoe.position, { x: SHOE[0], y: SHOE[1], z: SHOE[2] }, 0.55, 0.45, (k) => {
        items.shoe.rotation.set((1 - k) * 4, 0.5 * k, 0);
        if (k >= 1) sound('plank');
      });
    });
    clock.later(4.1, () => {
      shut.rattle();
      sound('grunt');
      pip.setPose('cheer');
      gretel.do('jump');
    });
    clock.later(5.2, () => pip.setPose(null));
  }

  /** Where she is at each moment of the fall. */
  function falls() {
    const t = after;
    // Tip forward, hang, come back a little, and in.
    const tip = clamp(t / 0.5);
    const back = t > 1.55 && t < 2.6 ? Math.sin(clamp((t - 1.55) / 1.05) * Math.PI) : 0;
    const gone = clamp((t - 2.6) / 0.45);
    const pitch = lerp(lerp(1.35, 1.95, tip) - back * 0.5, 2.6, gone);
    const z = lerp(lerp(AT_OVEN.z, OVEN.z + 1.2, tip) + back * 0.14, IN, gone);
    const y = lerp(lerp(0, 0.28, tip) - back * 0.12, 0.62, gone);
    go.witch.me.z = z;
    go.witch.me.y = y;
    // As she goes in, she turns straight to the mouth.
    go.witch.me.x = lerp(AT_OVEN.x, OVEN.x, tip * 0.4 + gone * 0.6);
    go.witch.me.turn = lerp(BENT, Math.PI, tip * 0.5 + gone * 0.5);
    // The paddling swells up and does not start all at once.
    const kick = t > 0.45 && gone < 0.6 && !theatre.calm ? Math.sin((t - 0.45) * 15) * clamp((t - 0.45) / 0.5) : 0;
    // Once she hangs on the edge her arms come in along her sides, so that no hand sticks out under the stones.
    const arms = lerp(2.2, 0.15, (t - 0.25) / 0.35);
    witch.want = { pitch, headP: -0.5, upLx: arms + kick * 0.1, upRx: arms - kick * 0.1, elL: 0.2, elR: 0.2, hipY: 0.1 };
    // Her head is in the oven and out of sight; hidden, its long nose cannot come through the bricks below.
    if (t > 0.35) show(witch.head, false);
    // Her legs paddle in the air.
    const up = clamp((t - 0.25) / 0.4);
    cast.posed(up > 0 && t < 3.05 ? () => witch.legs.forEach((leg, i) => {
      const s = i ? 1 : -1;
      // Wide apart, so that both striped legs are seen kicking out of the frills.
      leg.thigh.rotation.x += (0.6 + s * kick * 0.6 - leg.thigh.rotation.x) * up;
      leg.thigh.rotation.z = -s * (0.85 + kick * 0.15) * up;
      leg.shin.rotation.x += (0.9 - s * kick * 0.6 - leg.shin.rotation.x) * up;
    }) : null);
  }

  return {
    get steps() {
      return pushed ? 1 : 0;
    },
    get done() {
      return after >= 5.3;
    },
    start() {
      theatre.box(1.85, 1.3, 4.2, 3, [2.15, 1.35, 3.4, 3.9]);
      go.gretel.go([[1.35, AT_OVEN.z + 0.35]], 1.5, 1.5);
      go.pip.go([[0.1, AT_OVEN.z + 1.3]], 1.3, 1.5);
      gretel.look(BEHIND.slice());
      pip.look(BEHIND.slice());
    },
    /** @param {number} px @param {number} py @param {boolean} down */
    touch(px, py, down) {
      if (pushed) return false;
      if (down) {
        const hit = theatre.nearest([{ what: 'witch', at: BEHIND.slice(), r: 1.4, run() {} }, { what: 'gretel', at: [1.35, 1, AT_OVEN.z + 0.35], r: 0.8, run() {} }], px, py);
        if (!hit) return false;
        finger = { x: px, y: py };
        witch.want = { ...witch.want, hipY: -0.08 };
        sound('soft');
        return true;
      }
      if (!finger) return false;
      // Any stroke, however soft, is a push.
      if (Math.hypot(px - finger.x, py - finger.y) > TAP) push();
      return true;
    },
    lift() {
      if (finger) push();
      finger = null;
    },
    step() {
      push();
    },
    byItself() {
      push();
    },
    coach() {
      if (pushed || finger) return null;
      const to = spot(theatre, BEHIND.slice(), 0.55);
      // Any touch of her behind pushes: the hint rests right on it.
      return { kind: 'tap', at: [to] };
    },
    help() {
      shows(pip, BEHIND.slice(), sound);
      shown = 1.2;
    },
    update(dt) {
      time += dt;
      shown = Math.max(0, shown - dt);
      clock.update(dt);
      if (after >= 0) {
        after += dt;
        if (after < 3.05) falls();
        return;
      }
      // Her behind wobbles: it asks to be pushed.
      const wobble = theatre.calm ? 0 : Math.sin(time * 6) * (0.07 + (shown > 0 ? 0.07 : 0));
      go.witch.me.x = AT_OVEN.x;
      go.witch.me.turn = BENT;
      witch.want = { pitch: 1.35 + wobble * 0.5, headP: -0.45, roll: wobble, hipX: wobble * 0.6, upLx: 1.5, upRx: 1.5, elL: 0.3, elR: 0.3 };
    },
    stop() {
      clock.clear();
      finger = null;
      witch.want = {};
      gretel.want = {};
      cast.posed(null);
      witch.head.scale.setScalar(headSize);
      for (const leg of witch.legs) leg.thigh.rotation.z = 0;
    },
  };
}
