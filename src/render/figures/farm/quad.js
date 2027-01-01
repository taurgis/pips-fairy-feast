/**
 * @file How an animal on four legs moves: the donkey, the dog and the cat of Bremen. It walks with its feet in
 * the order of the real one (hind left, front left, hind right, front right) or trots on opposite pairs, each
 * foot staying where it lands; it sits, lies down, kicks, raises a paw and calls. Here are only the joints and
 * the springs; the shapes are in the file of each animal, its gestures in quad-gestures.js.
 */

import { Euler, Vector3 } from 'three';
import { show } from '../bake.js';
import { gallop, two } from '../pig-legs.js';
import { clamp, ease } from '../shapes.js';
import { QUAD_GESTURES } from './quad-gestures.js';

const { sin, cos, PI, max, min, atan2, hypot, floor } = Math;
const frac = (v) => v - floor(v);

/** Beats a second, damping and rest. */
const SPRINGS = {
  sit: [1.8, 0.95], lie: [1.1, 1], tall: [4, 0.5], crouch: [3.5, 0.7], pitch: [2.6, 0.75], roll: [2.4, 0.7],
  neck: [2.6, 0.7], neckY: [2.4, 0.75], headP: [3.2, 0.62], headY: [3, 0.65], headR: [2.6, 0.55],
  earL: [3.4, 0.4], earR: [3.4, 0.4], tail: [2.6, 0.55], tailY: [2.4, 0.6], wag: [5, 0.9], mouth: [10, 0.75],
  lids: [10, 1], glee: [8, 1], brow: [6, 0.7], wide: [7, 0.7], tongue: [6, 0.8], kick: [6, 0.62], paw: [4, 0.75],
  scratch: [3.4, 0.8], arch: [3.4, 0.6], puff: [4, 0.6],
};
const NAMES = Object.keys(SPRINGS);
const STEP = 1 / 120;
/** A face turns no further than this from the child. */
const FRONT = 1;

/**
 * @typedef {Object} Measures
 * @property {number} scale how big it is in the world
 * @property {number[]} rest where the middle of the body stands
 * @property {number[]} hip from the middle, the hind hip on the left
 * @property {number[]} shoulder the same for the front
 * @property {number[]} hind lengths of the two pieces of a hind leg
 * @property {number[]} fore the same in front
 * @property {number} sole how high the foot joint stands
 * @property {number} stride how far it goes in one round of the four feet
 * @property {number} [trot] the speed share above which it trots
 * @property {number} lift how high a foot comes off the ground
 * @property {number} neckRest how far the neck leans forward
 * @property {number} tailRest how the tail hangs, and how much each further piece bends
 * @property {number} [tailBend] how much each further piece of the tail bends
 * @property {number} nod how much the head nods with each step
 * @property {number} sitPitch how far it tips back to sit
 * @property {number} lieDrop how far it comes down to lie
 * @property {number} sleepNeck how low its neck goes in sleep
 * @property {number} sleepHead how its head rests in sleep
 * @property {number} [curl] how far its tail comes round when it sleeps
 * @property {{ neck?: number, head?: number }} [call] how its head goes when it calls, up and back
 * @property {number[]} shadow half its width and length on the ground
 */

/**
 * @param {any} b the bones, named as in the files of the animals
 * @param {Measures} m
 * @param {(want: Record<string, number>, t: number, still: boolean) => void} [habit] what it does by itself
 */
export function moveQuad(b, m, habit) {
  const at = {};
  const speed = {};
  const want = {};
  for (const n of NAMES) {
    at[n] = SPRINGS[n][2] ?? 0;
    speed[n] = 0;
  }
  const s0 = m.scale;
  let t = 1.7 + s0 * 7.3;
  let act = null;
  let since = 0;
  let talk = 0;
  let level = 0;
  let voice = 0;
  let blink = 2.2;
  let flick = 1.4;
  let side = 1;
  let goal = null;
  let far = 0;
  let paced = 0;
  let came = 0;
  let gait = 0;
  let turned = 0;
  let hop = 0;
  let rise = 0;
  const contacts = [];
  const v = new Vector3();
  const euler = new Euler();
  const bodyAt = new Vector3();
  const joint = new Vector3();

  const self = {
    ...b,
    measures: m,
    /** What a tale or a game asks for, on top of what it does itself. */
    want: {},
    /** How loud it calls, 0 to 1: a game holds it, the story sets it for a moment. */
    calling: 0,
    asleep: false,
    sit: false,
    calm: false,
    /** It stands on a back: the feet keep closer together. */
    riding: false,
    say(s) {
      talk = s;
    },
    loud(value) {
      level = value;
    },
    do(name, more) {
      act = { name, more, long: QUAD_GESTURES[name].long };
      since = 0;
      QUAD_GESTURES[name].start?.(self, more);
    },
    get doing() {
      return act?.name ?? null;
    },
    stop() {
      act = null;
    },
    hop(h = 0.14) {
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
      goal = null;
      contacts.length = 0;
      turned = self.group.rotation.y;
      ask();
      for (const n of NAMES) at[n] = want[n];
      self.update(0);
    },
    /** A point of the body, in the world: where somebody stands on its back. @param {number[]} p in its own numbers */
    onBack(p) {
      self.group.updateWorldMatrix(true, true);
      return self.torso.localToWorld(v.set(p[0], p[1], p[2])).toArray();
    },
    update(dt) {
      t += dt;
      since += dt;
      talk = max(0, talk - dt);
      if (act && since > act.long) act = null;
      ask();
      moved(dt);
      const h = min(dt, 0.05);
      for (let i = 0; i < Math.ceil(h / STEP); i += 1) step(min(STEP, h - i * STEP));
      if (hop > 0) {
        rise -= 5.2 * dt;
        hop = max(0, hop + rise * dt);
        if (hop === 0) {
          speed.crouch += 1.4;
          speed.earL += 5;
          speed.earR += 5;
        }
      }
      voice = level;
      level *= Math.exp(-dt * 9);
      blink -= dt;
      if (blink < -0.12) blink = 1.6 + frac(t * 0.37) * 3;
      flick -= dt;
      if (flick < -0.2) {
        flick = 1.6 + frac(t * 0.61) * 2.6;
        side = frac(t * 3.3) > 0.5 ? 1 : -1;
      }
      pose();
    },
  };

  function ask() {
    const live = self.calm ? 0 : 1;
    for (const n of NAMES) want[n] = SPRINGS[n][2] ?? 0;
    want.sit = self.sit ? 1 : 0;
    want.lie = self.asleep ? 1 : 0;
    if (self.asleep) {
      want.lids = 1;
      want.tailY = m.curl ?? 0;
      want.neck = m.sleepNeck;
      want.headP = m.sleepHead;
      want.earL = m.droop ? -0.9 : -0.25;
      want.earR = want.earL;
    }
    Object.assign(want, self.want);
    if (!self.asleep && live) {
      // Nobody is a statue: it breathes, shifts its weight, flicks an ear and swishes its tail.
      want.headY += sin(t * 0.7 + s0 * 3) * 0.12;
      want.headR += sin(t * 0.53) * 0.04;
      want.tailY += sin(t * 1.9 + s0) * 0.16;
      want.earL += sin(t * 2.3) * 0.05;
      if (flick < 0) want[side > 0 ? 'earL' : 'earR'] += 0.5;
      if (habit && !act && talk <= 0 && gait < 0.1 && self.calling <= 0) habit(want, t, true);
    }
    look();
    if (talk > 0 && !self.asleep) {
      const loud = level > 0.01 || voice > 0.01 ? voice : 0.5 + 0.5 * sin(t * 12);
      want.mouth = max(want.mouth, 0.15 + loud * 0.85);
      want.headP += -0.06 * loud * live;
      want.earL += 0.1 * loud * live;
      want.earR += 0.1 * loud * live;
    }
    if (act) QUAD_GESTURES[act.name].move(want, since, self, act.more);
    if (self.calling > 0) {
      // The head goes up and forward and the ears back: the whole body makes the sound.
      const k = self.calling;
      want.neck += m.call?.neck ?? -0.25;
      want.headP += (m.call?.head ?? -0.5) * k;
      want.mouth = max(want.mouth, 0.5 + 0.5 * k);
      want.earL -= 0.5 * k;
      want.earR -= 0.5 * k;
      want.tail += 0.3 * k;
      want.puff += k * (0.6 + 0.4 * sin(t * 9) * live);
      want.glee += k > 0.6 ? 1 : 0;
    }
    if (gait > 0.3 && m.trot !== undefined) want.tail += 0.35;
    if (!live) {
      want.wag = 0;
      want.tongue = min(want.tongue, 1);
    }
  }

  function look() {
    if (!goal || self.asleep) return;
    self.group.getWorldPosition(v);
    const off = atan2(goal[0] - v.x, goal[2] - v.z) - self.group.rotation.y;
    const yaw = atan2(sin(off), cos(off));
    want.headY += clamp(yaw, -FRONT, FRONT) * 0.65;
    want.neckY += clamp(yaw, -FRONT, FRONT) * 0.35;
    want.headP += clamp(-atan2(goal[1] - v.y - 0.75 * s0, max(0.4, hypot(goal[0] - v.x, goal[2] - v.z))), -0.5, 0.45);
  }

  /** How far it went since the last picture, and how much it turned: a turn takes little steps too. */
  function moved(dt) {
    const d = far - paced;
    paced = far;
    if (Math.abs(d) < 0.5) came += d / s0;
    const turn = self.group.rotation.y;
    if (dt > 0) {
      const spin = atan2(sin(turn - turned), cos(turn - turned));
      if (Math.abs(spin) < 1) came += Math.abs(spin) * 0.16;
      speed.roll += clamp(spin / dt, -6, 6) * 0.004;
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
    const breathe = sin(t * (self.asleep ? 1.5 : 2.4)) * live;
    const sit = clamp(at.sit, 0, 1);
    const lie = clamp(at.lie, 0, 1);
    const walking = gait;
    const trotting = m.trot !== undefined && walking > m.trot;
    const phase = came / m.stride;
    const bounce = sin(phase * PI * 4) * walking * live * (trotting ? 0.035 : 0.012);
    const pitch = at.pitch + sit * m.sitPitch + at.kick * 0.4 - at.scratch * 0.1 + at.paw * -0.04;
    // It pitches about its shoulders when it sits, and about its front feet when it kicks.
    const pivot = sit > at.kick ? m.shoulder : [0, m.shoulder[1], m.shoulder[2]];
    euler.set(pitch, 0, at.roll, 'YXZ');
    joint.set(0, pivot[1], pivot[2]).applyEuler(euler);
    bodyAt.set(m.rest[0], m.rest[1] + bounce + at.tall * 0.12 - at.crouch * 0.12 - lie * m.lieDrop + hop, m.rest[2]);
    b.body.position.set(bodyAt.x, bodyAt.y + pivot[1] - joint.y, bodyAt.z + pivot[2] - joint.z);
    b.body.rotation.copy(euler);
    // Breathing swells the chest; calling draws the belly in and the chest out.
    b.torso.scale.set(1 + breathe * 0.012 + at.puff * 0.04, 1 + breathe * 0.016 + at.puff * 0.05, 1 - at.puff * 0.02);
    b.hump.scale.setScalar(max(0.001, at.arch));

    const nod = walking * live * sin(phase * PI * 4 + 0.6) * m.nod;
    const neck = m.neckRest + at.neck + nod + sit * 0.05;
    b.neck.rotation.set(neck - pitch * 0.5, at.neckY, 0);
    b.head.rotation.set(at.headP - (neck + pitch * 0.5) + (self.asleep ? breathe * 0.015 : 0), at.headY, at.headR, 'YXZ');
    b.jaw.rotation.x = clamp(at.mouth, 0, 1) * 0.55;
    b.ears.forEach((e, i) => {
      const s = i ? -1 : 1;
      const k = i ? at.earR : at.earL;
      // A long ear that is let go hangs out to the side.
      const down = m.droop ? Math.max(0, -k) : 0;
      e.rotation.set(-(k + down * 0.7) * 0.7 - Math.abs(bounce) * 3, 0, -s * ((k + down) * 0.25 + down * (m.droop ?? 0)));
    });
    const wag = sin(t * 13) * clamp(at.wag, 0, 1) * live;
    b.tail.forEach((piece, i) => {
      // Each piece follows the one before a moment later: the tail moves as one curve.
      const after = sin(t * 2.6 - i * 0.9) * 0.06 * live;
      piece.rotation.set((i ? m.tailBend ?? 0 : m.tailRest - pitch * 0.5) + at.tail * (i ? 0.22 : 0.9) + after * (i ? 0.6 : 0), (i ? 0 : at.tailY) + at.tailY * 0.18 + wag * (i ? 0.3 : 0.55) + after, 0);
    });
    face();
    legs(phase, walking, trotting, lie, sit, hop);
    b.spot.scale.set(m.shadow[0] * (1 + lie * 0.25) * (1 - min(0.4, hop)), 1, m.shadow[1] * (1 - min(0.4, hop)));
    b.spot.position.z = -sit * 0.08;
    show(b.spot, self.group.position.y < 0.25);
  }

  function face() {
    const shut = at.lids > 0.6 || blink < 0;
    const glad = at.glee > 0.5 && !shut;
    for (const e of b.eyes) e.scale.setScalar(shut || glad ? 0.00001 : 1 + at.wide * 0.25);
    show(b.shut, shut);
    show(b.glee, glad);
    // Brows come only when they tell something, and their inner ends go up: no animal here is ever cross.
    const told = Math.abs(at.brow) > 0.2 || at.wide > 0.3;
    b.brows.forEach((brow, i) => {
      show(brow, told);
      brow.position.y = brow.userData.y + at.brow * 0.02 + at.wide * 0.02;
      brow.rotation.z = (i ? 1 : -1) * Math.abs(at.brow) * 0.3;
    });
    if (b.tongue) {
      const out = clamp(at.tongue, 0, 1);
      show(b.tongue, out > 0.05);
      b.tongue.scale.set(1, 1, 0.4 + out * 0.8 + (live() ? sin(t * 11) * 0.06 * out : 0));
      b.tongue.rotation.x = out * 0.35 + at.wag * sin(t * 13) * 0.08;
    }
  }
  const live = () => !self.calm;

  /** The four legs, each reaching from its hip to where its foot is. */
  function legs(phase, walking, trotting, lie, sit, up) {
    // Order of the legs: hind left, hind right, front left, front right.
    const offsets = trotting ? [0, 0.5, 0.5, 0] : [0, 0.5, 0.25, 0.75];
    const down = trotting ? 0.5 : 0.66;
    const reach = m.stride * down * 0.5;
    const near = self.riding ? 0.62 : 1;
    b.legs.forEach((leg, i) => {
      const front = i > 1;
      const s = i % 2 ? -1 : 1;
      const [x, y, z] = front ? m.shoulder : m.hip;
      const [a, c] = front ? m.fore : m.hind;
      joint.set(x * s, y, z).applyEuler(b.body.rotation).add(b.body.position);
      const k = gallop(phase, { land: offsets[i], down, from: reach, to: -reach, lift: m.lift * (trotting ? 1.4 : 1) }, walking, (contacts[i] ??= {}), came);
      const footZ = (z + (front ? 0.02 : -0.02)) * near + m.rest[2] + k.z;
      const footY = m.sole + k.y + up * 0.7;
      const [ux, uz, lx] = two(a, c, max(0.05, joint.y - footY), footZ - joint.z, front ? -1 : 1, (x * s * near - joint.x) * 0.9);
      let joints = [ux, uz, lx, -ux - lx + k.toe * (front ? 0.9 : 0.6) + k.y * 2.5];
      // Sitting: the hind legs fold with the knee forward and the front legs stand straight.
      if (!front && sit > 0) joints = mix(joints, [-1.45, -s * 0.25, 2.35, -0.9], ease(sit));
      if (lie > 0) joints = mix(joints, front ? [-1.5, -s * 0.12, -0.05, 1.5] : [-1.4, -s * 0.5, 2.6, -1.2], ease(lie));
      if (!front && at.kick > 0) joints = mix(joints, [1.35 + s * 0.12, -s * 0.1, 0.05, -0.4], at.kick);
      if (i === 2 && at.paw > 0) joints = mix(joints, [-1.3, 0.1, -0.35 + sin(t * 7) * 0.08 * (live() ? 1 : 0), 0.4], ease(clamp(at.paw, 0, 1)));
      // Scratching behind the ear with the hind foot.
      if (i === 1 && at.scratch > 0) joints = mix(joints, [-2.35 + sin(t * 26) * 0.22 * (live() ? 1 : 0), -0.75, 1.5, -0.5], ease(clamp(at.scratch, 0, 1)));
      leg.upper.position.copy(joint);
      leg.upper.rotation.set(joints[0], 0, joints[1]);
      leg.lower.rotation.x = joints[2];
      leg.foot.rotation.x = joints[3];
    });
  }

  self.update(0);
  return self;
}

const mix = (from, to, k) => from.map((v, i) => v + (to[i] - v) * k);
