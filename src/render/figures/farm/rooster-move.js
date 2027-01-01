/**
 * @file How the cock of Bremen moves: he sets one foot after the other, keeps his head still while his body
 * passes under it and then darts it forward, looks about in little quick turns, and crows with his whole body.
 * His shapes are in rooster.js.
 */

import { Vector3 } from 'three';
import { show } from '../bake.js';
import { gallop, two } from '../pig-legs.js';
import { clamp } from '../shapes.js';

const { sin, cos, PI, max, min, atan2, floor } = Math;
const frac = (v) => v - floor(v);

/** Beats a second, damping and rest. */
const SPRINGS = {
  sit: [2, 0.9], tall: [3, 0.6], pitch: [2.8, 0.7], crouch: [3.5, 0.7], neck: [3, 0.6], neckY: [2.6, 0.7],
  headP: [3.6, 0.6], headY: [3.4, 0.62], headR: [2.8, 0.55], beak: [12, 0.75], wingL: [3.8, 0.55],
  wingR: [3.8, 0.55], tail: [2.4, 0.45], lids: [10, 1], glee: [8, 1], puff: [3.5, 0.6], perch: [2.4, 0.85], comb: [4, 0.4],
};
const NAMES = Object.keys(SPRINGS);
const STEP = 1 / 120;

/** What he can be asked to do besides crowing. */
const GESTURES = {
  nod: { long: 0.9, move: (w, t) => (w.headP += sin((t / 0.45) * PI * 2) ** 2 * 0.45) },
  shake: { long: 1.2, move: (w, t) => (w.headY += sin(t * 14) * 0.6 * (1 - t / 1.2)) },
  flap: {
    long: 1.1,
    move(w, t) {
      const beat = max(0, sin(t * 26)) * (t < 0.9 ? 1 : 0);
      w.wingL += 0.25 + beat;
      w.wingR += 0.25 + beat;
      w.tall += 0.4;
    },
  },
  joy: {
    long: 1.4,
    start: (self) => self.hop(0.22),
    move(w, t) {
      const beat = max(0, sin(t * 22));
      w.wingL += 0.3 + beat * 0.8;
      w.wingR += 0.3 + beat * 0.8;
      w.glee += 1;
      w.headP -= 0.15;
    },
  },
  bow: {
    long: 1.6,
    move(w, t) {
      const k = sin(min(1, t / 1.6) * PI);
      w.pitch += k * 0.55;
      w.headP += k * 0.3;
      w.wingL += k * 0.4;
    },
  },
  gasp: { long: 1, move: (w, t) => (t < 0.7 ? ((w.tall += 1), (w.comb += 1), (w.wingL += 0.35), (w.wingR += 0.35), (w.beak = 0.6)) : 0) },
  /** One stroke on his chest, for the rehearsal. */
  strum: { long: 0.5, move: (w, t) => ((w.wingR += sin(min(1, t / 0.5) * PI) * 0.7), (w.headP += 0.15)) },
};

export function moveBird(group, b, spot) {
  const at = {};
  const speed = {};
  const want = {};
  for (const n of NAMES) {
    at[n] = 0;
    speed[n] = 0;
  }
  let t = 3.1;
  let act = null;
  let since = 0;
  let talk = 0;
  let level = 0;
  let voice = 0;
  let blink = 1.8;
  let goal = null;
  let far = 0;
  let paced = 0;
  let came = 0;
  let gait = 0;
  let hop = 0;
  let rise = 0;
  let turned = 0;
  /** How far the head has stayed behind the body while it walks. */
  let held = 0;
  const contacts = [];
  const joint = new Vector3();
  const v = new Vector3();

  const self = {
    group,
    height: 1,
    body: b.body,
    head: b.head,
    ears: [],
    legs: b.legs.map((l) => l.upper),
    want: {},
    calling: 0,
    asleep: false,
    sit: false,
    calm: false,
    riding: false,
    say(s) {
      talk = s;
    },
    loud(value) {
      level = value;
    },
    do(name, more) {
      act = { name, more, long: GESTURES[name].long };
      since = 0;
      GESTURES[name].start?.(self, more);
    },
    get doing() {
      return act?.name ?? null;
    },
    stop() {
      act = null;
    },
    hop(h = 0.16) {
      if (hop <= 0 && !self.calm && !self.asleep) {
        rise = Math.sqrt(2 * 5.2 * h);
        hop = 0.0001;
      }
    },
    look(point) {
      goal = point;
    },
    walk(f, k) {
      far = f;
      gait = self.calm ? k * 0.5 : k;
    },
    settle() {
      for (const n of NAMES) speed[n] = 0;
      act = null;
      hop = 0;
      gait = 0;
      far = 0;
      paced = 0;
      came = 0;
      talk = 0;
      level = 0;
      held = 0;
      goal = null;
      contacts.length = 0;
      turned = group.rotation.y;
      ask();
      for (const n of NAMES) at[n] = want[n];
      self.update(0);
    },
    /** Where his beak is, in the world. */
    beak() {
      group.updateWorldMatrix(true, true);
      return b.beakUp.localToWorld(v.set(0, 0, 0.07)).toArray();
    },
    update(dt) {
      t += dt;
      since += dt;
      talk = max(0, talk - dt);
      if (act && since > act.long) act = null;
      moved(dt);
      ask();
      const h = min(dt, 0.05);
      for (let i = 0; i < Math.ceil(h / STEP); i += 1) step(min(STEP, h - i * STEP));
      if (hop > 0) {
        rise -= 5.2 * dt;
        hop = max(0, hop + rise * dt);
        if (hop === 0) speed.crouch += 1.2;
      }
      voice = level;
      level *= Math.exp(-dt * 9);
      blink -= dt;
      if (blink < -0.11) blink = 1.2 + frac(t * 0.41) * 2.4;
      pose();
    },
  };

  function moved(dt) {
    const d = far - paced;
    paced = far;
    if (Math.abs(d) < 0.5) {
      came += d;
      // The head waits where it is and then darts forward, once a step.
      held += d;
      if (held > 0.075 || gait < 0.05) held -= held * min(1, dt * 16);
    }
    const turn = group.rotation.y;
    if (dt > 0) {
      const spin = atan2(sin(turn - turned), cos(turn - turned));
      if (Math.abs(spin) < 1) came += Math.abs(spin) * 0.07;
      turned = turn;
    }
  }

  function ask() {
    const live = self.calm ? 0 : 1;
    for (const n of NAMES) want[n] = 0;
    want.sit = self.sit || self.asleep ? 1 : 0;
    if (self.asleep) {
      want.lids = 1;
      want.neck = -0.35;
      want.headP = 0.5;
      want.headY = 0.35;
    }
    Object.assign(want, self.want);
    if (!self.asleep && live) {
      // A bird looks about in little quick turns, and holds still in between.
      const look = floor(t / 1.05);
      want.headY += (frac(look * 0.618) - 0.5) * 0.7;
      want.neckY += (frac(look * 0.618) - 0.5) * 0.45;
      want.neck += frac(look * 0.397) < 0.4 ? 0.16 : 0;
      want.headR += (frac(look * 0.397) - 0.5) * 0.25;
      want.tail += sin(t * 2.1) * 0.04;
    }
    if (goal && !self.asleep) {
      group.getWorldPosition(v);
      const off = atan2(goal[0] - v.x, goal[2] - v.z) - group.rotation.y;
      const yaw = clamp(atan2(sin(off), cos(off)), -1, 1);
      want.headY += yaw * 0.6;
      want.neckY += yaw * 0.35;
    }
    if (talk > 0 && !self.asleep) {
      const loud = level > 0.01 || voice > 0.01 ? voice : 0.5 + 0.5 * sin(t * 13);
      want.beak = max(want.beak, 0.15 + loud * 0.85);
      want.headP -= 0.1 * loud * live;
    }
    if (act) GESTURES[act.name].move(want, since, self, act.more);
    if (self.calling > 0) {
      // Kukeleku: he rises on his legs, flaps once, and stretches up and forward with his beak wide open.
      const k = self.calling;
      want.tall += k;
      want.neck += 0.1 - 0.35 * k;
      want.headP -= 0.75 * k;
      want.beak = max(want.beak, k);
      want.puff += k;
      want.wingL += 0.28 * k;
      want.wingR += 0.28 * k;
      want.tail += 0.22 * k;
      want.pitch -= 0.22 * k;
      want.glee += k > 0.6 ? 1 : 0;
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
    const breathe = sin(t * (self.asleep ? 1.6 : 3)) * live;
    const sit = clamp(at.sit, 0, 1);
    const phase = came / 0.3;
    const sway = sin(phase * PI * 2) * gait * live;
    const y = 0.31 + at.tall * 0.05 - at.crouch * 0.09 - sit * 0.15 + hop + Math.abs(cos(phase * PI * 2)) * gait * live * 0.012;
    b.body.position.set(sway * 0.018, y, 0);
    b.body.rotation.set(at.pitch + gait * 0.06 - at.tall * 0.1, sway * 0.07, sway * 0.05);
    b.torso.scale.set(1 + breathe * 0.015 + at.puff * 0.07, 1 + breathe * 0.02 + at.puff * 0.08, 1 + at.puff * 0.02);
    const neck = at.neck - at.tall * 0.12 + sit * -0.15;
    b.neck.rotation.set(neck - at.pitch * 0.4, at.neckY, 0);
    b.neck.position.set(0, 0.08 + at.tall * 0.025 - sit * 0.03, 0.12 - clamp(held, 0, 0.09));
    b.head.rotation.set(at.headP - neck - at.pitch * 0.5 + (self.asleep ? breathe * 0.03 : 0), at.headY, at.headR, 'YXZ');
    b.beakUp.rotation.x = -clamp(at.beak, 0, 1) * 0.38;
    b.beakLow.rotation.x = clamp(at.beak, 0, 1) * 0.85;
    b.wings.forEach((w, i) => {
      const s = i ? -1 : 1;
      const k = max(0, i ? at.wingR : at.wingL);
      w.rotation.set(-k * 0.25, -s * k * 0.35, s * k * 1.5);
    });
    b.tail.rotation.set(-at.tail * 0.6 + sit * -0.1, sway * -0.12, 0);
    b.comb.scale.set(1, 1 + at.comb * 0.8, 1);
    const closed = at.lids > 0.6 || blink < 0;
    const glad = at.glee > 0.5 && !closed;
    for (const e of b.eyes) e.scale.setScalar(closed || glad ? 0.00001 : 1);
    show(b.shut, closed);
    show(b.glee, glad);
    legs(phase, sit);
    const small = 1 - min(0.45, hop);
    spot.scale.set(0.19 * small, 1, 0.26 * small);
    show(spot, group.position.y < 0.25);
  }

  function legs(phase, sit) {
    b.legs.forEach((leg, i) => {
      const s = leg.s;
      joint.set(s * 0.065, -0.075, -0.01).applyEuler(b.body.rotation).add(b.body.position);
      const k = gallop(phase, { land: i * 0.5, down: 0.6, from: 0.09, to: -0.09, lift: 0.07 }, gait, (contacts[i] ??= {}), came);
      // On one leg: the other is drawn up under his feathers.
      const up = i === 1 ? clamp(at.perch, 0, 1) : 0;
      const footY = 0.022 + k.y + hop * 0.75 + up * 0.11;
      const footZ = k.z + 0.01 - sit * 0.02;
      // His "knee" is an ankle: it points backwards.
      const [ux, uz, lx] = two(0.1, 0.1, max(0.03, joint.y - footY), footZ - joint.z, 1, s * 0.065 - joint.x);
      leg.upper.position.copy(joint);
      leg.upper.rotation.set(ux, 0, uz);
      leg.lower.rotation.x = lx;
      leg.foot.rotation.x = -ux - lx + k.toe * 0.8 + k.y * 4 + up * 0.9;
      show(leg.foot, sit < 0.7);
      show(leg.lower, sit < 0.7);
    });
  }

  self.update(0);
  return self;
}
