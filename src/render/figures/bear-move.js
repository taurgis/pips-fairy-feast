/**
 * @file How a bear moves, after real ones: slow and heavy. On all four the head hangs low and swings, the
 * shoulders roll, and the soles go flat on the ground; it stands up on its hind legs to look, and at home it
 * sits. Every joint hangs on a spring, as with Pip, and the large ones are slower than the small one. A paw on
 * the ground stays where it is (bear-legs.js, pig-steps.js). Sources: docs/research.md.
 */

import { Vector3 } from 'three';
import { show } from './bake.js';
import { BEAR_GESTURES } from './bear-gestures.js';
import { BEAR, frontLegs, hindLegs, STRIDE } from './bear-legs.js';
import { bearIdle, TEMPO } from './bear-idle.js';
import { steps } from './pig-steps.js';
import { clamp, ease } from './shapes.js';

const { sin, cos, PI, max, min, atan2, hypot, sqrt, floor } = Math;

/** Beats a second, damping (1 does not overshoot) and rest. */
const SPRINGS = {
  four: [1.2, 0.9],
  lie: [1, 1],
  sit: [1.5, 0.95],
  hipY: [3.4, 0.6],
  hipX: [1, 0.85],
  pitch: [2.2, 0.7],
  roll: [2, 0.65],
  tall: [4, 0.45],
  headP: [2.6, 0.62],
  headY: [2.4, 0.66],
  headR: [2.2, 0.6],
  earL: [3.6, 0.32],
  earR: [3.6, 0.32],
  snout: [5, 0.9],
  upLx: [2.4, 0.62],
  upLz: [2.4, 0.6, 0.22],
  elL: [2.8, 0.6, 0.22],
  upRx: [2.4, 0.62],
  upRz: [2.4, 0.6, 0.22],
  elR: [2.8, 0.6, 0.22],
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
/** A heavy step takes longer, the larger the bear the more. */
const HEAVY = { slow: 1.9, neat: 1.65, quick: 1.35 };

/** The eyes that close or laugh, the brows, and a mouth or a smile. */
function face(b, at, blink) {
  const closed = at.lids > 0.55 || (blink < 0 && at.glee < 0.5);
  const glad = !closed && at.glee > 0.5;
  show(b.shut, closed);
  show(b.glee, glad);
  for (const e of b.eyes) {
    const w = 1 + at.wide * 0.55;
    if (closed || glad) show(e, false);
    else e.scale.set(w, w, 1);
  }
  b.brows.forEach((br, i) => {
    br.position.y = 0.33 + at.brow * 0.028 + at.wide * 0.024;
    // At rest the inner ends stand a little higher: nobody here is cross.
    br.rotation.z = (i ? 1 : -1) * (at.worry * 0.5 + 0.14);
  });
  const open = clamp(at.mouth, 0, 1.3);
  const talking = open > 0.18;
  show(b.smile, !talking);
  if (talking) b.mouth.scale.set(1.05 - open * 0.2 + at.glee * 0.25, max(0.4, open) * (1 + ease((open - 1) / 0.3) * 0.5), 1);
  else show(b.mouth, false);
}

/** The half-bones turn part of the way with the joint below them, so that a bend keeps its round (bear-body.js). */
function halfway(b) {
  const half = (bone, of) => bone.quaternion.identity().slerp(of.quaternion, 0.5);
  // The waist goes further, or the rump of a bear on all four would stick out behind.
  b.waist.quaternion.identity().slerp(b.torso.quaternion, 0.72);
  for (const { upper, fore, yoke, elbow } of b.arms) {
    half(yoke, upper);
    half(elbow, fore);
  }
  for (const { thigh, shin, haunch, knee } of b.legs) {
    half(haunch, thigh);
    half(knee, shin);
  }
}

/** @param {any} b the bones and measures of bear.js */
export function moveBear(b) {
  const s0 = b.height;
  const quick = TEMPO[b.temper];
  const at = {};
  const speed = {};
  const want = {};
  for (const n of NAMES) {
    at[n] = SPRINGS[n][2] ?? 0;
    speed[n] = 0;
  }
  let t = 1.3 + s0 * 4.3;
  let talk = 0;
  let level = 0;
  let voice = 0;
  let blink = 2.2;
  let act = null;
  let since = 0;
  let hop = 0;
  let rise = 0;
  let goal = null;
  let far = 0;
  let gait = 0;
  let turned = 0;
  const waits = bearIdle(b.temper, s0);
  const ground = steps(b, BEAR.hipX, HEAVY[b.temper]);
  let feet = b.legs.map(() => ({ x: 0, z: 0, y: 0 }));
  const v = new Vector3();

  const self = {
    ...b,
    want: {},
    hand: b.arms[1]?.hand,
    /** It goes forward and turns; it does not step sideways (walk.js). */
    sidesteps: false,
    /** On all four: in the wood. */
    four: false,
    asleep: false,
    sit: false,
    /** How high what it sits on is, in the world; near the floor the legs stick out before it. */
    seat: 0.42,
    /** Its paws are at work holding something: no habits with them. */
    holds: false,
    calm: false,
    say(s) {
      talk = s;
    },
    loud(value) {
      level = value;
    },
    /** A gesture of bear-gestures.js. */
    do(name, more) {
      act = { name, more, long: BEAR_GESTURES[name].long };
      since = 0;
    },
    get doing() {
      return act?.name ?? null;
    },
    stop() {
      act = null;
    },
    hop(h = 0.1) {
      if (hop <= 0 && !self.calm && !self.sit && !self.asleep) {
        rise = sqrt(2 * 5.2 * h);
        hop = 0.0001;
      }
    },
    land,
    look(point) {
      goal = point;
    },
    walk(f, k) {
      far = f;
      gait = self.calm ? k * 0.45 : k;
    },
    /** At once where it has to be. */
    settle() {
      for (const name of NAMES) speed[name] = 0;
      act = null;
      hop = 0;
      gait = 0;
      far = 0;
      talk = 0;
      level = 0;
      goal = null;
      turned = b.group.rotation.y;
      ask(0);
      for (const name of NAMES) at[name] = want[name];
      self.update(0);
    },
    update(dt) {
      t += dt;
      since += dt;
      talk = max(0, talk - dt);
      if (act && since > act.long) act = null;
      ask(dt);
      spun(dt);
      const h = min(dt, 0.05);
      for (let i = 0; i < Math.ceil(h / STEP); i += 1) step(min(STEP, h - i * STEP));
      fall(dt);
      const level_ = Math.abs(b.group.rotation.x) + Math.abs(b.group.rotation.z) < 0.01;
      feet = ground.update(dt, level_ && at.four < 0.5 && at.lie < 0.3 && at.sit < 0.3 && hop <= 0, b.body.position.x);
      voice = level;
      level *= Math.exp(-dt * 9);
      blink -= dt;
      if (blink < -0.14) blink = 2 + frac(t * 0.41) * 3;
      pose();
    },
  };

  function fall(dt) {
    if (hop <= 0) return;
    rise -= 5.2 * dt;
    hop = max(0, hop + rise * dt);
    if (hop === 0) land();
  }

  function land() {
    speed.hipY -= 1;
    speed.tall -= 1.1;
    speed.earL += 4;
    speed.earR += 4;
  }

  function ask(dt) {
    const live = self.calm ? 0 : 1;
    for (const name of NAMES) want[name] = SPRINGS[name][2] ?? 0;
    want.four = self.four ? 1 : 0;
    want.lie = self.asleep ? 1 : 0;
    want.sit = self.sit ? 1 : 0;
    if (self.asleep) {
      want.lids = 1;
      want.earL = 0.45;
      want.earR = 0.45;
      // Curled up: the back round, the head tucked, the paws by its cheek.
      want.headR = -0.3;
      want.headP = 0.3;
      want.pitch = 0.42;
      want.elL = 2;
      want.elR = 1.7;
      want.upLx = 1;
      want.upRx = 1.25;
    }
    if (self.sit) {
      want.elL = 0.6;
      want.elR = 0.6;
      want.upLx = 0.35;
      want.upRx = 0.35;
      want.upLz = 0.18;
      want.upRz = 0.18;
    }
    if (live && !want.lie) {
      const free = !act && talk <= 0 && !self.holds && !self.four && !self.sit && gait < 0.1;
      waits.update(want, dt, { stands: !self.sit && !self.four, free });
    }
    Object.assign(want, self.want);
    look();
    if (hop > 0) {
      want.tall += 0.05;
      want.earL += 0.3;
      want.earR += 0.3;
    }
    if (talk > 0 && !self.asleep) {
      const loud = level > 0.01 || voice > 0.01 ? voice : 0.5 + 0.5 * sin(t * 10);
      want.mouth = max(want.mouth, 0.2 + loud * 0.85);
      want.headP += -0.08 * loud * live;
      want.headR += sin(t * 2.1) * 0.05 * live;
      want.earL += -0.1 * loud * live;
      want.earR += -0.1 * loud * live;
      // Who talks and has its paws free tells along with one of them.
      if (!act && !self.holds && !self.four && !self.sit && gait < 0.1) {
        want.upRx += 0.45 + 0.15 * sin(t * 3.1);
        want.elR += 0.8;
        want.upRz += 0.12;
      }
    }
    if (act) BEAR_GESTURES[act.name].move(want, since, self, act.more);
    if (!live) want.snout = 0;
  }

  function look() {
    if (!goal || self.asleep) return;
    b.group.getWorldPosition(v);
    const dx = goal[0] - v.x;
    const dz = goal[2] - v.z;
    const off = atan2(dx, dz) - b.group.rotation.y;
    const yaw = atan2(sin(off), cos(off));
    want.headY += clamp(yaw, -FRONT, FRONT);
    want.headP += clamp(-atan2(goal[1] - v.y - 0.8 * s0, max(0.4, hypot(dx, dz))), -0.45, 0.45);
  }

  /** Turning, the body leans into it. */
  function spun(dt) {
    const turn = b.group.rotation.y;
    if (dt > 0) {
      const spin = atan2(sin(turn - turned), cos(turn - turned)) / dt;
      speed.roll += clamp(spin, -5, 5) * 0.008;
      turned = turn;
    }
  }

  function step(h) {
    for (const name of NAMES) {
      const [f, z] = SPRINGS[name];
      const w = 2 * PI * f * (name === 'mouth' || name === 'lids' || name === 'four' || name === 'sit' || name === 'lie' ? 1 : quick);
      speed[name] += (w * w * (want[name] - at[name]) - 2 * z * w * speed[name]) * h;
      at[name] += speed[name] * h;
    }
  }

  function pose() {
    const live = self.calm ? 0 : 1;
    const breathe = sin(t * (self.asleep ? 1.4 : 2.1) * quick) * live;
    const four = clamp(at.four, 0, 1);
    const lie = clamp(at.lie, 0, 1);
    const sit = clamp(at.sit, 0, 1);
    const up = 1 - four;
    const came = far / s0;
    const phase = came / STRIDE;
    const onFour = gait * four * live;
    // Upright it bobs with each step and waddles over the foot that stays.
    const lifted = max(0, ...feet.map((f) => f.y)) / 0.06;
    const waddle = feet.length ? (feet[1].y - feet[0].y) / 0.06 : 0;
    const swung = feet.length ? clamp((feet[1].z - feet[0].z) * 2.2, -0.45, 0.45) * live : 0;
    // On all four the whole weight rolls from one side to the other, once a stride, and dips twice.
    const sway = sin(phase * PI * 2 + 0.6) * onFour;
    const dip = sin(phase * PI * 4) * onFour;
    const down = sin(PI * four) * 0.05;
    // Walking, the knees give: so the legs reach far enough for a paw on the ground to stay where it is.
    const hipStand = BEAR.hip + at.hipY + 0.012 * lifted * up * live - 0.012 - 0.03 * gait * up;
    const hipFour = 0.365 + at.hipY * 0.3 + 0.012 * dip;
    let hipY = hipStand * up + hipFour * four - down;
    hipY += (0.3 - hipY) * lie;
    const onFloor = clamp((0.2 - self.seat) / 0.12);
    hipY += ((self.seat / s0) + 0.075 - hipY) * sit;
    const pitch = at.pitch * up + (1.34 + at.pitch * 0.25 - dip * 0.02) * ease((four - 0.15) / 0.85);
    const roll = at.roll + waddle * 0.15 * up * live + sway * 0.09;

    b.body.position.set(at.hipX * up + waddle * 0.045 * up * live + sway * 0.04 + lie * 0.2, hipY + hop, 0);
    // Upright, hips and shoulders turn against each other.
    b.body.rotation.set(0, sway * 0.06 + swung * 0.3 * up, lie * 1.45);
    const tall = 1 + at.tall;
    const thin = 1 / sqrt(max(0.5, tall));
    b.torso.scale.set(thin * (1 + breathe * 0.012), tall * (1 + breathe * 0.012), thin * (1 + breathe * 0.026));
    b.torso.rotation.set(pitch, -swung * 0.55 * up, roll, 'YXZ');
    // The head: on all four it hangs forward and low, stays level with the ground and swings from side to side.
    // The large one holds it a little higher, or his chin drags below his paws when he comes towards us.
    b.head.position.set(BEAR.head[0], BEAR.head[1] + four * 0.07, BEAR.head[2] + four * (self.temper === 'slow' ? 0.13 : 0.23));
    b.head.rotation.set(
      at.headP - pitch * 0.93 + four * 0.18 + 0.05 * lifted * up * live + dip * 0.045 + (self.asleep ? breathe * 0.02 : 0),
      at.headY - sway * 0.3,
      at.headR - roll * 0.6,
      'YXZ',
    );
    const wiggle = sin(t * 15) * clamp(at.snout, 0, 1) * live;
    b.snout.rotation.set(wiggle * 0.09, wiggle * 0.1, 0);
    b.snout.scale.set(1 + wiggle * 0.035, 1 - wiggle * 0.045, 1);
    b.ears.forEach((e, i) => {
      const s = i ? -1 : 1;
      const k = i ? at.earR : at.earL;
      e.rotation.set(-k * 0.8 - dip * 0.08, 0, s * k * 0.3);
    });
    hindLegs(b, { four, lie, sit, floor: onFloor, phase, came, walking: gait, hipY, hop, stamp: at.stamp, live, feet, t });
    b.arms.forEach(({ upper, fore, s }) => {
      const a = s > 0 ? 'L' : 'R';
      const swing = s * swung * 0.8;
      upper.rotation.set(-at[`up${a}x`] - swing * up - lie * 0.7, 0, s * at[`up${a}z`] * (1 - lie * 0.7), 'XZY');
      fore.rotation.set(-max(0.02, at[`el${a}`]), 0, 0);
    });
    frontLegs(b, { four, phase, came, walking: gait, hipY, hop, pitch, live });
    halfway(b);
    face(b, at, blink);
    b.spot.scale.set(0.44 * (1 + four * 0.1 + lie * 0.4) * (1 - min(0.4, hop)), 0.4 * (1 + four * 0.6) * (1 - min(0.4, hop)), 1);
    b.spot.position.z = four * 0.2;
    // Up on a chair or in bed no shadow floats under it.
    if (b.group.position.y > 0.25) b.spot.scale.setScalar(0.0001);
    b.spot.position.x = -lie * 0.1;
  }

  self.update(0);
  return self;
}
