/**
 * @file How a pig moves, after real ones: it walks with short quick steps, freezes and squeals when it is
 * frightened and runs off on all four with a bounding gallop, its tail straight and its ears flat; glad, it
 * curls its tail and wags it; idle, its snout twitches and an ear flicks. It sleeps on its side with its
 * legs stretched out. Sources: docs/research.md. Every joint hangs on a spring, as with Pip.
 */

import { Vector3 } from 'three';
import { show } from './bake.js';
import { PIG_GESTURES } from './pig-gestures.js';
import { idling } from './pig-idle.js';
import { showFace } from './pig-face.js';
import { legs, legsFour, PIG } from './pig-legs.js';
import { steps } from './pig-steps.js';
import { clamp, ease } from './shapes.js';

const { sin, cos, PI, max, min, atan2, hypot, sqrt, floor } = Math;

/** Beats a second, damping (1 does not overshoot) and rest. */
const SPRINGS = {
  four: [1.9, 0.85],
  lie: [1.2, 1],
  sit: [2, 0.9],
  /** Fallen on its bottom, trotters in the air: how far it has tipped back. */
  tip: [3.6, 0.5],
  hipY: [4.2, 0.55],
  hipX: [1.3, 0.8],
  /** Hanging, the trotters paddle for a hold and the arms are longer; on a swing the legs stream behind. */
  kick: [3, 0.9],
  reach: [3.2, 0.95],
  trail: [2.4, 0.8],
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
  const waits = idling(b.temper, s0 * 3.7 % 1);
  const ground = steps(b);
  /** Where each hind trotter is, from under its hip. */
  let feet = b.legs.map(() => ({ x: 0, z: 0, y: 0 }));
  /** Sinking before a jump. */
  let crouch = 0;
  let hop = 0;
  let rise = 0;
  let goal = null;
  /** How far was walked, where the gallop is in its stride, and how much of a walk it is. */
  let far = 0;
  let paced = 0;
  let phase = 0;
  let gait = 0;
  let turned = 0;
  const v = new Vector3();

  const self = {
    ...b,
    want: {},
    hand: b.arms[1]?.hand,
    /** It has put down what it carries: it climbs. */
    emptyHands: false,
    /** It puts its trotters where it likes, so half a pace goes without turning round (walk.js). */
    sidesteps: true,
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
    /** Comes down from somewhere: into the knees, the ears after. */
    land,
    /** Sinks first, then off. */
    hop(h = 0.14) {
      if (hop <= 0 && crouch <= 0 && !self.calm && !self.sit && !self.asleep) {
        rise = sqrt(2 * 5.2 * h);
        crouch = 0.11;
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
      crouch = 0;
      gait = 0;
      far = 0;
      paced = 0;
      talk = 0;
      level = 0;
      goal = null;
      turned = b.group.rotation.y;
      ask(0);
      for (const n of NAMES) at[n] = want[n];
      self.update(0);
    },
    update(dt) {
      t += dt;
      since += dt;
      talk = max(0, talk - dt);
      if (act && since > act.long) act = null;
      ask(dt);
      moved(dt);
      const h = min(dt, 0.05);
      for (let i = 0; i < Math.ceil(h / STEP); i++) step(min(STEP, h - i * STEP));
      jump(dt);
      // On two trotters each stays put until it steps; in every other way of standing they go with the pig.
      const flat = Math.abs(b.group.rotation.x) + Math.abs(b.group.rotation.z) < 0.01;
      feet = ground.update(dt, flat && b.group.position.y < 0.05 && at.four < 0.5 && at.lie < 0.3 && at.sit < 0.3 && hop <= 0, at.hipX);
      voice = level;
      level *= Math.exp(-dt * 9);
      blink -= dt;
      if (blink < -0.11) blink = 1.4 + frac(t * 0.37) * 3;
      pose();
    },
  };

  /** Down, off, and into the knees again, the ears coming after. */
  function jump(dt) {
    if (crouch > 0) {
      crouch -= dt;
      if (crouch <= 0) hop = 0.0001;
    }
    if (hop <= 0) return;
    rise -= 5.2 * dt;
    hop = max(0, hop + rise * dt);
    if (hop === 0) land();
  }

  function land() {
    speed.hipY -= 1.3;
    speed.tall -= 1.4;
    speed.earL += 5;
    speed.earR += 5;
  }

  /** What it wants now: how it rests, and what the gesture, the look and the talking add. */
  function ask(dt) {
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
    // Its arms are free for a habit of its own when nothing else asks them.
    if (!self.asleep && live && !self.four) waits.update(want, dt, !act && talk <= 0 && !b.items.stick && !b.items.trowel && gait < 0.1);
    look();
    if (crouch > 0) {
      want.hipY -= 0.07;
      want.tall -= 0.07;
    } else if (hop > 0) {
      want.tall += 0.05;
      want.earL += 0.3;
      want.earR += 0.3;
    }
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

  /** How far it went since the last picture, and how fast it turns: the ears follow late. */
  function moved(dt) {
    const d = far - paced;
    paced = far;
    // The gallop goes on as far as it got, never back to another place in its stride. Short steps are many,
    // so that a trotter on the ground does not slide while it gets going.
    if (Math.abs(d) < 0.5) phase += d / s0 / (0.34 + clamp(at.four, 0, 1) * 0.9) / max(0.45, gait);
    const turn = b.group.rotation.y;
    if (dt > 0) {
      const spin = atan2(sin(turn - turned), cos(turn - turned)) / dt;
      speed.roll += clamp(spin, -6, 6) * 0.012;
      turned = turn;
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
    const walking = gait;
    const scale = s0;
    // Upright it bobs with each step and waddles over the foot that stays; the arms swing against the feet.
    const lifted = max(0, ...feet.map((f) => f.y)) / 0.06;
    const waddle = feet.length ? (feet[1].y - feet[0].y) / 0.06 : 0;
    const bounce = lifted * up * live;
    const swung = feet.length ? clamp((feet[1].z - feet[0].z) * 2.6, -0.5, 0.5) * live : 0;
    // All four off the ground, around the start of each stride; and the back rocks a little with it.
    const flight = max(0, cos(phase * PI * 2)) * walking * four * live;
    // Going down on all four, or getting up, it goes through its knees.
    const dip = sin(PI * four) * 0.05;
    const rock = sin(phase * PI * 2) * walking * four * live;
    const hipStand = PIG.hip + at.hipY + 0.012 * bounce - 0.02;
    const hipFour = 0.38 + at.hipY * 0.3 + 0.09 * flight;
    const hipLie = 0.27;
    let hipY = hipStand * up + hipFour * four - dip;
    hipY += (hipLie - hipY) * lie;
    hipY += (self.seat / scale - hipY) * sit;
    const pitch = at.pitch * up + (1.5 + at.pitch * 0.25 - rock * 0.1) * ease((four - 0.15) / 0.85);
    const roll = at.roll + waddle * 0.06 * up * live;

    b.body.position.set(at.hipX * up + lie * 0.24, hipY + hop, 0);
    b.body.rotation.set(-at.tip, 0, lie * 1.45);
    const tall = 1 + at.tall;
    const thin = 1 / sqrt(max(0.5, tall));
    b.torso.scale.set(thin * (1 + breathe * 0.02), tall * (1 + breathe * 0.022), thin * (1 + breathe * 0.035));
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
      e.rotation.set(-k * 0.95 - bounce * 0.16, 0, s * (k * 0.35 + bounce * 0.16));
    });
    const wag = sin(t * 14) * clamp(at.wag, 0, 1) * live;
    b.tail.forEach((piece, i) => {
      const curl = at.curl;
      // Curled it winds round on itself; straight it hangs out behind, a little down.
      piece.rotation.set(curl * 1.12 + (i ? 0 : -0.35 - pitch * 0.35 * four), curl * 0.3 + (i ? 0 : wag * 0.8), 0);
      if (!i) piece.rotation.x += (1 - clamp(curl, 0, 1)) * -0.25;
    });
    legs(b, { four, lie, sit, phase, came: paced / s0, walking, hipY, hop, stamp: at.stamp, live, feet, kick: at.kick * live, trail: at.trail, t });
    arms(up, lie, swung);
    legsFour(b, { four, phase, came: paced / s0, walking, hipY, hop, pitch, reach: at.reach });
    showFace(b, at, blink);
    held(four, lie);
    b.spot.scale.set(0.36 * (1 + four * 0.2 + lie * 0.5) * (1 - min(0.4, hop)), 0.34 * (1 + four * 0.5) * (1 - min(0.4, hop)), 1);
    b.spot.position.z = four * 0.18;
    // High up on a branch no shadow floats under it.
    if (b.group.position.y > 0.3) b.spot.scale.setScalar(0.0001);
    b.spot.position.x = -lie * 0.08;
  }

  /** The arms upright; on all four they go over into front legs (pig-legs.js). */
  function arms(up, lie, swung) {
    b.arms.forEach(({ upper, fore, s }) => {
      const a = s > 0 ? 'L' : 'R';
      const swing = s * swung;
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
      show(item, !self.emptyHands && lie < 0.4 && four < 0.4);
    }
    if (b.items.straw) show(b.items.straw, lie < 0.4);
  }

  self.update(0);
  return self;
}
