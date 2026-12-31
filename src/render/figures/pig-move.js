/**
 * @file How a pig moves, after real ones: it walks with short quick steps, freezes and squeals when it is
 * frightened and runs off on all four with a bounding gallop, its tail straight and its ears flat; glad, it
 * curls its tail and wags it; idle, its snout twitches and an ear flicks. It sleeps on its side with its
 * legs stretched out. Sources: docs/research.md. Every joint hangs on a spring, as with Pip.
 */

import { Vector3 } from 'three';
import { show } from './bake.js';
import { PIG_GESTURES } from './pig-gestures.js';
import { legs, legsFour, PIG } from './pig-legs.js';
import { clamp, ease } from './shapes.js';

const { sin, cos, PI, abs, max, min, atan2, hypot, sqrt, floor } = Math;

/** Beats a second, damping (1 does not overshoot) and rest. */
const SPRINGS = {
  four: [1.9, 0.85],
  lie: [1.2, 1],
  sit: [2, 0.9],
  /** Fallen on its bottom, trotters in the air: how far it has tipped back. */
  tip: [3.6, 0.5],
  hipY: [4.2, 0.55],
  pitch: [3, 0.62],
  roll: [3, 0.55],
  tall: [5, 0.34],
  headP: [3.4, 0.55],
  headY: [3.4, 0.6],
  headR: [2.8, 0.5],
  earL: [3.6, 0.32],
  earR: [3.6, 0.32],
  curl: [3, 0.5, 1],
  wag: [5, 0.9],
  snout: [5, 0.9],
  upLx: [3.2, 0.55],
  upLz: [3.2, 0.5, 0.28],
  elL: [3.6, 0.5, 0.3],
  upRx: [3.2, 0.55],
  upRz: [3.2, 0.5, 0.28],
  elR: [3.6, 0.5, 0.3],
  stamp: [9, 1],
  brow: [6, 0.7],
  worry: [5, 0.8],
  wide: [8, 0.6],
  glee: [8, 1],
  lids: [10, 1],
  mouth: [11, 0.75],
};
const NAMES = Object.keys(SPRINGS);
const STEP = 1 / 120;
/** A face turns no further than this from the child. */
const FRONT = 0.9;
const frac = (v) => v - floor(v);

/** @param {any} b the bones and measures of pig.js */
export function movePig(b) {
  const s0 = b.height;
  const at = {};
  const speed = {};
  const want = {};
  for (const n of NAMES) {
    at[n] = SPRINGS[n][2] ?? 0;
    speed[n] = 0;
  }
  let t = 2.3 + s0 * 5.1;
  let talk = 0;
  let level = 0;
  let voice = 0;
  let blink = 1.8;
  let act = null;
  let since = 0;
  let glance = 0;
  let glanceIn = 2;
  let flick = 3;
  let flickSide = 0;
  let sniff = 4;
  let hop = 0;
  let rise = 0;
  let goal = null;
  /** How far was walked, for where each foot stands, and how much of a walk it is. */
  let far = 0;
  let gait = 0;
  let turned = 0;
  let shuffle = 0;
  const was = new Vector3(NaN);
  const v = new Vector3();

  const self = {
    ...b,
    want: {},
    hand: b.arms[1]?.hand,
    /** How it stands: on all four (frightened or running), lying on its side, or sitting on a seat. */
    four: false,
    asleep: false,
    sit: false,
    seat: 0.3,
    calm: false,
    say(s) {
      talk = s;
    },
    loud(value) {
      level = value;
    },
    /** A gesture of pig-gestures.js. */
    do(name, more) {
      act = { name, more, long: PIG_GESTURES[name].long };
      since = 0;
    },
    get doing() {
      return act?.name ?? null;
    },
    stop() {
      act = null;
    },
    hop(h = 0.14) {
      if (hop <= 0 && !self.calm && !self.sit && !self.asleep) {
        rise = sqrt(2 * 5.2 * h);
        hop = 0.0001;
      }
    },
    /** Looks at a point of the world, or again round about. */
    look(point) {
      goal = point;
    },
    /** How far it walked, and how much of a walk this still is. */
    walk(f, k) {
      far = f;
      gait = self.calm ? k * 0.4 : k;
    },
    /** At once where it has to be, without moving there first. */
    settle() {
      for (const n of NAMES) speed[n] = 0;
      act = null;
      hop = 0;
      gait = 0;
      far = 0;
      talk = 0;
      level = 0;
      goal = null;
      was.set(NaN, NaN, NaN);
      turned = 0;
      ask();
      for (const n of NAMES) at[n] = want[n];
      self.update(0);
    },
    update(dt) {
      t += dt;
      since += dt;
      talk = max(0, talk - dt);
      if (act && since > act.long) act = null;
      ask();
      moved(dt);
      const h = min(dt, 0.05);
      for (let i = 0; i < Math.ceil(h / STEP); i++) step(min(STEP, h - i * STEP));
      if (hop > 0) {
        rise -= 5.2 * dt;
        hop = max(0, hop + rise * dt);
        if (hop === 0) speed.tall -= 1.2;
      }
      voice = level;
      level *= Math.exp(-dt * 9);
      blink -= dt;
      if (blink < -0.11) blink = 1.4 + frac(t * 0.37) * 3;
      pose();
    },
  };

  /** What it wants now: how it rests, and what the gesture, the look and the talking add. */
  function ask() {
    const live = self.calm ? 0 : 1;
    for (const n of NAMES) want[n] = SPRINGS[n][2] ?? 0;
    want.four = self.four ? 1 : 0;
    want.lie = self.asleep ? 1 : 0;
    want.sit = self.sit ? 1 : 0;
    if (self.asleep) {
      want.lids = 1;
      want.earL = 0.6;
      want.earR = 0.6;
      want.curl = 0.45;
      want.headR = -0.3;
    } else {
      idle(live);
    }
    // What it holds, it holds up in front of it.
    if (b.items.stick) {
      want.elR = 1.25;
      want.upRx = -0.2;
      want.upRz = 0.42;
    } else if (b.items.trowel) {
      // Low and out to the side, clear of its chin.
      want.elR = 0.4;
      want.upRx = -0.05;
      want.upRz = 0.66;
    }
    Object.assign(want, self.want);
    look();
    if (talk > 0 && !self.asleep) {
      const loud = level > 0.01 || voice > 0.01 ? voice : 0.5 + 0.5 * sin(t * 12);
      want.mouth = max(want.mouth, 0.2 + loud * 0.9);
      want.headP += -0.05 * loud * live;
      want.earL += -0.12 * loud * live;
      want.earR += -0.12 * loud * live;
    }
    if (act) PIG_GESTURES[act.name].move(want, since, self, act.more);
    // With its trowel it keeps that arm low and out, so that the blade stays clear of its chin.
    if (b.items.trowel) {
      want.elR = min(want.elR, 0.55);
      want.upRz = max(want.upRz, 0.66);
      want.upRx = max(want.upRx, -0.15);
    }
    // Running, the tail stands out behind and the ears blow back.
    if (self.four && gait > 0.3) {
      want.curl -= 0.97;
      want.earL += 0.55;
      want.earR += 0.55;
    }
    // Calm motion: what flaps and twitches stays still.
    if (!live) {
      want.wag = 0;
      want.snout = 0;
    }
  }

  /** Waiting: it looks about, an ear flicks, the snout sniffs the air. */
  function idle(live) {
    glanceIn -= STEP;
    want.headY += glance;
    want.earL += sin(t * 0.7) * 0.04 * live;
    want.earR += sin(t * 0.7 + 1) * 0.04 * live;
    if (flickSide && flick > -0.18) want[flickSide > 0 ? 'earL' : 'earR'] += 0.55;
    if (sniff < 0.9 && sniff > 0) want.snout += 1;
  }

  /** The head turns to what it looks at. */
  function look() {
    if (!goal || self.asleep) return;
    b.group.getWorldPosition(v);
    const dx = goal[0] - v.x;
    const dz = goal[2] - v.z;
    const off = atan2(dx, dz) - b.group.rotation.y;
    const yaw = atan2(sin(off), cos(off));
    want.headY += clamp(yaw, -FRONT, FRONT);
    want.headP += clamp(-atan2(goal[1] - v.y - 0.9 * s0, max(0.4, hypot(dx, dz))), -0.45, 0.4);
  }

  /** How fast it turns: who turns on the spot takes little steps, and the ears follow late. */
  function moved(dt) {
    b.group.getWorldPosition(v);
    const turn = b.group.rotation.y;
    if (Number.isFinite(was.x) && dt > 0) {
      let spin = turn - turned;
      spin = atan2(sin(spin), cos(spin)) / dt;
      if (abs(spin) > 0.9 && gait < 0.3) {
        shuffle = min(1, shuffle + dt * 6);
        far += abs(spin) * 0.08 * dt;
      } else shuffle = max(0, shuffle - dt * 4);
      speed.roll += clamp(spin, -6, 6) * 0.012;
    }
    was.copy(v);
    turned = turn;
    flick -= dt;
    if (flick < -0.2) {
      flick = 2.2 + frac(t * 0.71) * 3.5;
      flickSide = frac(t * 1.37) < 0.5 ? 1 : -1;
    }
    sniff -= dt;
    if (sniff < 0) sniff = 4 + frac(t * 0.53) * 5;
    if (glanceIn < 0) {
      glanceIn = 1.6 + frac(t * 0.29) * 3;
      glance = [-0.35, 0, 0.3, 0, 0][floor(frac(t * 0.83) * 5)];
    }
  }

  function step(h) {
    for (const n of NAMES) {
      const [f, z] = SPRINGS[n];
      const w = 2 * PI * f;
      speed[n] += (w * w * (want[n] - at[n]) - 2 * z * w * speed[n]) * h;
      at[n] += speed[n] * h;
    }
  }

  function pose() {
    const live = self.calm ? 0 : 1;
    const breathe = sin(t * (self.asleep ? 1.6 : 2.6)) * live;
    const four = clamp(at.four, 0, 1);
    const lie = clamp(at.lie, 0, 1);
    const sit = clamp(at.sit, 0, 1);
    const up = 1 - four;
    const walking = max(gait, shuffle * 0.6);
    const scale = s0;
    // Upright it takes short steps; on all four each stride of the gallop carries it further.
    const phase = far / scale / (0.34 + four * 0.9);
    const bounce = abs(sin(phase * PI * 2)) * walking * live;
    // All four off the ground, around the start of each stride; and the back rocks a little with it.
    const flight = max(0, cos(phase * PI * 2)) * walking * four * live;
    const rock = sin(phase * PI * 2) * walking * four * live;
    const hipStand = PIG.hip + at.hipY - 0.008 * bounce * up;
    const hipFour = 0.38 + at.hipY * 0.3 + 0.09 * flight;
    const hipLie = 0.27;
    let hipY = hipStand * up + hipFour * four;
    hipY += (hipLie - hipY) * lie;
    hipY += (self.seat / scale - hipY) * sit;
    const pitch = at.pitch * up + (1.5 + at.pitch * 0.25 - rock * 0.1) * four;
    const roll = at.roll + sin(phase * PI * 2) * 0.09 * walking * up * live;

    b.body.position.set(lie * 0.24, hipY + hop + 0.012 * bounce * up, 0);
    b.body.rotation.set(-at.tip, 0, lie * 1.45);
    const tall = 1 + at.tall;
    const thin = 1 / sqrt(max(0.5, tall));
    b.torso.scale.set(thin * (1 + breathe * 0.012), tall * (1 + breathe * 0.008), thin * (1 + breathe * 0.02));
    b.torso.rotation.set(pitch, 0, roll * up, 'YXZ');
    // On all four the back is flat and the belly no rounder than a running pig's.
    // It reaches out long as the front trotters go forward.
    const stretch = -cos(phase * PI * 2) * walking * four * live;
    b.trunk.scale.set(1, 1 + four * 0.08 + stretch * 0.09, 1 - four * 0.18);
    if (b.tail.length) b.tail[0].position.z = b.tailAt * (1 - four * 0.18);
    b.head.position.set(PIG.head[0], PIG.head[1] + four * 0.18 + stretch * 0.05, PIG.head[2] + four * 0.01);
    b.head.scale.setScalar(1 - four * 0.13);
    // The head stays level when the body leans or goes down on all four.
    b.head.rotation.set(at.headP - pitch * 0.9 + 0.06 * bounce * up + (self.asleep ? breathe * 0.02 : 0), at.headY, at.headR - roll * 0.5, 'YXZ');

    const wiggle = sin(t * 17) * clamp(at.snout, 0, 1) * live;
    b.snout.rotation.set(wiggle * 0.1, wiggle * 0.12, 0);
    b.snout.scale.set(1 + wiggle * 0.04, 1 - wiggle * 0.05, 1);
    b.ears.forEach((e, i) => {
      const s = i ? -1 : 1;
      const k = i ? at.earR : at.earL;
      // Back and flat when it is afraid, forward when it listens. They flap with each step.
      e.rotation.set(-k * 0.95 - bounce * 0.12, 0, s * (k * 0.35 + bounce * 0.14));
    });
    const wag = sin(t * 14) * clamp(at.wag, 0, 1) * live;
    b.tail.forEach((piece, i) => {
      const curl = at.curl;
      // Curled it winds round on itself; straight it hangs out behind, a little down.
      piece.rotation.set(curl * 1.12 + (i ? 0 : -0.35 - pitch * 0.35 * four), curl * 0.3 + (i ? 0 : wag * 0.8), 0);
      if (!i) piece.rotation.x += (1 - clamp(curl, 0, 1)) * -0.25;
    });
    legs(b, { four, lie, sit, phase, walking, hipY, hop, stamp: at.stamp, live });
    if (four > 0.01) legsFour(b, { four, phase, walking, hipY, hop, pitch });
    arms(up, four, lie, phase, walking);
    face(live);
    held(four, lie);
    b.spot.scale.set(0.36 * (1 + four * 0.2 + lie * 0.5) * (1 - min(0.4, hop)), 0.34 * (1 + four * 0.5) * (1 - min(0.4, hop)), 1);
    b.spot.position.z = four * 0.18;
    b.spot.position.x = -lie * 0.08;
  }

  /** The arms upright; on all four they are front legs (pig-legs.js). */
  function arms(up, four, lie, phase, walking) {
    b.arms.forEach(({ upper, fore, s }) => {
      const a = s > 0 ? 'L' : 'R';
      const swing = sin(phase * PI * 2 + (s > 0 ? PI : 0)) * walking * 0.45;
      if (four > 0.5) return;
      upper.rotation.set(-at[`up${a}x`] - swing * up - lie * 1.25, 0, s * at[`up${a}z`] * (1 - lie), 'XZY');
      fore.rotation.set(-max(0.02, at[`el${a}`]) * (1 - lie * 0.7), 0, 0);
    });
  }

  /** What it carries stays upright in the trotter, whatever the arm does; lying down it lets go. */
  function held(four, lie) {
    for (const item of [b.items.stick, b.items.trowel]) {
      if (!item) continue;
      const arm = b.arms[1];
      const out = item === b.items.trowel ? 1.2 : 0.25;
      item.rotation.set(-arm.upper.rotation.x - arm.fore.rotation.x - b.torso.rotation.x + 0.2, 0, out);
      show(item, lie < 0.4 && four < 0.4);
    }
    if (b.items.straw) show(b.items.straw, lie < 0.4);
  }

  function face() {
    const closed = at.lids > 0.55 || (blink < 0 && at.glee < 0.5);
    const glad = !closed && at.glee > 0.5;
    show(b.shut, closed);
    show(b.glee, glad);
    for (const e of b.eyes) {
      const w = 1 + at.wide * 0.6;
      if (closed || glad) show(e, false);
      else e.scale.set(w, w, 1);
    }
    b.brows.forEach((br, i) => {
      br.position.y = 0.375 + at.brow * 0.03 + at.wide * 0.03;
      // Frightened, the inner ends go up.
      br.rotation.z = (i ? 1 : -1) * at.worry * 0.6;
    });
    const open = clamp(at.mouth, 0, 1.3);
    const talking = open > 0.2;
    show(b.smile, !talking);
    if (talking) b.mouth.scale.set(1.1 - open * 0.25 + at.glee * 0.3, max(0.4, open) * (1 + ease((open - 1) / 0.3) * 0.5), 1);
    else show(b.mouth, false);
    b.smile.position.y = at.worry > 0.5 ? -0.006 : 0;
  }

  self.update(0);
  return self;
}
