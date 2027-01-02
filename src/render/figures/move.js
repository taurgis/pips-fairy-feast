/**
 * @file How people move. Every joint hangs on a spring, as with Pip: what a gesture asks, the body
 * catches up with part after part. Eyes go first, then the head, then the trunk. Feet stand still on the
 * ground until they take a step, and the knees follow from that. Cape, braids and basket swing after.
 */
import { Vector3 } from 'three';
import { perform } from './carry.js';
import { GESTURES } from './gestures.js';
import { show } from './bake.js';
import { stir } from './idle.js';
import { makeFeet, step } from './feet.js';
import { pose } from './pose.js';
import { clamp } from './shapes.js';

const { sin, cos, PI, abs, max, min, atan2, hypot, sqrt, floor } = Math;
/** Beats a second, damping (1 does not overshoot) and rest. */
const SPRINGS = {
  hipX: [2.4, 0.7],
  // A long skirt: how far it is held up, and how far it flies out in a turn.
  hem: [2.6, 0.8], flare: [2.2, 0.8],
  hipY: [4.4, 0.5],
  pitch: [2.9, 0.6],
  roll: [2.6, 0.55],
  twist: [2.7, 0.6],
  tall: [5, 0.32],
  headP: [3.2, 0.52],
  headY: [3, 0.6],
  headR: [2.7, 0.5],
  upLx: [2.9, 0.55],
  upLz: [2.9, 0.5, 0.16],
  elL: [3.4, 0.5, 0.28],
  twL: [3, 0.7],
  upRx: [2.9, 0.55],
  upRz: [2.9, 0.5, 0.16],
  elR: [3.4, 0.5, 0.28],
  twR: [3, 0.7],
  brow: [6, 0.7], worry: [5, 0.8],
  wide: [7, 0.55],
  glee: [8, 1],
  lids: [12, 1],
  mouth: [11, 0.75],
  gazeX: [13, 1], gazeY: [13, 1],
  lift: [4.5, 0.75], flop: [4.5, 0.8], // one foot up behind; and down on the seat of his trousers
};
const NAMES = Object.keys(SPRINGS);
const STEP = 1 / 120;
/** A face turns no further than this from the child. */
const FRONT = 0.88;

export function move(b) {
  const { quick = 1, stride = 0.6, stoop = 0, out = 0, hang = 0 } = b.manner; // `hang`: out of a skirt, standing
  const s0 = b.height;
  const at = {};
  const speed = {};
  const want = {};
  for (const n of NAMES) {
    at[n] = SPRINGS[n][2] ?? 0;
    speed[n] = 0;
  }
  const swing = b.loose.map(() => ({ x: 0, z: 0, vx: 0, vz: 0 }));
  const cape = { x: 0, z: 0, vx: 0, vz: 0 };
  const load = { x: 0, z: 0, vx: 0, vz: 0 };
  let t = 3.7 * s0;
  let talk = 0;
  let level = 0;
  let voice = 0;
  let beat = 0;
  let side = 1;
  let blink = 2;
  let act = null;
  let since = 0;
  let shift = 0;
  let shiftIn = 1;
  let fidget = floor(Math.random() * 4);
  let fidgetIn = 0.4 + Math.random();
  let fidgeted = 0;
  let glance = [0, 0];
  let glanceIn = 2;
  let hop = 0;
  let rise = 0;
  let goal = null;
  const was = new Vector3(NaN);
  let turned = 0;
  const v = new Vector3();
  let sx = 0;
  let sz = 0;
  let sy = 0;
  /** How far was walked, for where each foot stands, and for a step on the spot when turning. */
  let far = 0;
  let gait = 0;
  const feet = makeFeet(b.legs.map((l) => l.thigh.position.x));
  const stood = { x: NaN, z: NaN };

  const self = {
    ...b,
    want: {},
    hand: b.arms[0].hand,
    asleep: false,
    sit: false,
    curl: 0, // how far her knees are drawn up while she sits: 1 is curled up in bed
    seated: 0, // how far down on a seat she is by now
    down: 0, // how far down in bed she is by now
    /** How far her hips are down so that the standing foot reaches the ground. */
    low: 0,
    calm: false,
    longer: 1, // longer strides, for somebody who runs
    /** How far her hood has slid over her eyes, 0 to 1; and whether she wears it. */
    over: 0,
    bare: false,
    /** 1: flat on her back, head away from who looks. */
    lying: 0,
    /** Talks for `s` seconds; `loud` says how loud, from 0 to 1. */
    say(s) {
      talk = s;
    },
    loud(v2) {
      level = v2;
    },
    /** A gesture of gestures.js. */
    do(name, more) {
      act = { name, more, long: GESTURES[name].long };
      since = 0;
    },
    get doing() {
      return act?.name ?? null;
    },
    stop() {
      act = null;
    },
    hop(h = 0.16) {
      if (hop <= 0 && !self.calm && !self.sit) {
        rise = sqrt(2 * 5.2 * h);
        hop = 0.0001;
      }
    },
    hopNow: () => self.do('jump'),
    wave: () => self.do('wave'),
    /** In the air for longer than a hop, carried: the feet go with the body. */
    flying: false,
    /** Looks at a point of the world, or at nothing in particular. */
    look(p) {
      goal = p && new Vector3(...p);
    },
    /** Walking: `dist` is the way gone, `k` how much of a walk it is, 0 to 1. */
    walk(dist, k) {
      far = dist;
      gait = k;
    },
    /** In place at once: on a new page. */
    settle() {
      for (const n of NAMES) {
        at[n] = SPRINGS[n][2] ?? 0;
        speed[n] = 0;
      }
      was.set(NaN, 0, 0);
      act = null;
      goal = null;
      talk = 0;
      hop = 0;
      rise = 0;
      gait = 0;
      slid = self.over;
      seated = self.sit ? 1 : 0;
      self.seated = seated;
      stood.x = NaN;
      self.low = 0;
      self.down = self.lying;
      for (const foot of feet) foot.x = NaN;
      for (const o of [...swing, cape, load]) o.x = o.z = o.vx = o.vz = 0;
      self.update(0);
    },
    update(dt) {
      let left = min(dt, 0.1);
      if (left <= 0) {
        advance(0);
        draw(0);
        return;
      }
      while (left > 1e-5) {
        const d = min(STEP, left);
        advance(d);
        left -= d;
      }
      draw(Math.min(dt, 0.1));
    },
  };

  function advance(dt) {
    t += dt;
    seated += ((self.sit ? 1 : 0) - seated) * min(1, dt * 6);
    self.seated = seated;
    self.down += (self.lying - self.down) * min(1, dt * 4);
    slid += (self.over - slid) * min(1, dt * 7);
    since += dt;
    talk = max(0, talk - dt);
    shiftIn -= dt;
    glanceIn -= dt;
    blink -= dt;
    const live = self.calm ? 0 : 1;
    const W = want;
    const wide = out + (self.sit || gait > 0.1 ? 0 : hang); // arms clear of wide clothes
    for (const n of NAMES) W[n] = (SPRINGS[n][2] ?? 0) + (n === 'upLz' || n === 'upRz' ? wide : 0);
    W.pitch += stoop;
    W.headP -= stoop * 0.8;
    // Life: weight from one leg to the other, and now and then a look elsewhere.
    if (shiftIn < 0) {
      shift = shift > 0 ? -1 : 1;
      shiftIn = 2.6 + Math.random() * 3;
    }
    if (glanceIn < 0) {
      glance = Math.random() < 0.45 ? [0, 0] : [(Math.random() - 0.5) * 0.7, (Math.random() - 0.5) * 0.2];
      glanceIn = 1.2 + Math.random() * 2.6;
    }
    if (!self.sit && !self.asleep && gait < 0.1) {
      W.hipX += 0.022 * shift * live;
      W.roll += -0.03 * shift * live;
      W.headR += 0.035 * shift * live;
    }
    // And something small with a hand or the head, now one thing and then another: nobody is a statue.
    fidgetIn -= dt * quick;
    if (fidgetIn < 0) {
      fidget = (fidget + 1 + floor(Math.random() * 2)) % 4;
      fidgetIn = 1.1 + Math.random() * 0.7;
      fidgeted = 0;
    }
    fidgeted += dt;
    if (!act && !self.asleep && gait < 0.1) stir(W, fidget, fidgeted, live);
    // Looking: eyes first, the head after them, and the trunk a little.
    let yaw = 0;
    let up = 0;
    if (goal) {
      b.group.updateWorldMatrix(true, false);
      b.group.worldToLocal(v.copy(goal));
      yaw = clamp(atan2(v.x, max(0.05, v.z)), -1.5, 1.5);
      up = clamp(atan2(v.y - 1.6, hypot(v.x, v.z)), -0.62, 0.5);
    } else if (!self.asleep) {
      yaw = glance[0] * live;
      up = glance[1] * live;
    }
    W.gazeX = clamp((yaw - at.headY - at.twist) * 2, -1, 1);
    W.gazeY = clamp((up + at.headP) * 2, -1, 1);
    W.headY += yaw * 0.62;
    W.twist += yaw * 0.24;
    W.headP += -up * 0.42;
    // Talking: the head stresses words and the hands tell along.
    voice += ((talk > 0 ? level : 0) - voice) * min(1, dt * 16);
    if (talk > 0) {
      beat -= dt;
      if (beat < 0 && level > 0.55) {
        beat = 0.75 + Math.random() * 0.5;
        side = -side;
        speed.headP += 1.1 * live;
        speed[side > 0 ? 'elL' : 'elR'] += 3.4 * live;
        speed.brow += 5 * live;
      }
      W.headR += sin(t * 2.3) * 0.07 * live;
      W.headY += sin(t * 1.7) * 0.07 * live;
      W.pitch += 0.035;
      W.brow += 0.4;
      if (!act) {
        const a = side > 0 ? 'L' : 'R';
        W[`up${a}x`] += 0.38;
        W[`el${a}`] += 1.05;
        W[`up${a}z`] += 0.14;
      }
    }
    W.mouth = voice;
    if (self.asleep) {
      W.headP += 0.2;
      W.headR += 0.3;
      W.lids = 1;
      W.elL = 0.7;
      W.elR = 0.7;
      W.upLx = 0.25;
      W.upRx = 0.25;
    }
    if (self.sit && !self.asleep) {
      W.elL += 0.6;
      W.elR += 0.6;
      W.upLx += 0.35;
      W.upRx += 0.35;
    }
    // Walking: arms against the legs, hips over the leg that stands.
    const f = far / (stride * self.longer * s0);
    const g = gait * (self.sit ? 0 : 1);
    if (g > 0) {
      const sw = sin(2 * PI * f);
      const full = self.held ? 0.35 : 1;
      W.upLx += -sw * 0.55 * g * full;
      W.upRx += sw * 0.55 * g;
      W.elL += (0.25 + 0.25 * max(0, -sw)) * g * full;
      W.elR += (0.25 + 0.25 * max(0, sw)) * g;
      W.twist += sw * 0.13 * g;
      W.headY += -sw * 0.1 * g;
      W.roll += cos(2 * PI * f) * 0.045 * g;
      W.headR += -cos(2 * PI * f) * 0.03 * g;
      W.pitch += 0.07 * g;
      // A little low while she walks, so that the feet fore and aft both reach the ground.
      W.hipY += (-0.048 + abs(sin(2 * PI * f)) * 0.022) * g;
    }
    // A gesture goes over it all.
    if (act && perform(act, W, since, self)) act = null;
    for (const [n, x] of Object.entries(self.want)) W[n] = (W[n] ?? 0) + x;
    // Theatre: who talks to another keeps the face half to the child.
    const facing = atan2(sin(b.group.rotation.y), cos(b.group.rotation.y));
    if (abs(facing) < 1.9 && !act?.name?.startsWith('twirl')) {
      const all = facing + W.headY + W.twist;
      W.headY += clamp(clamp(all, -FRONT, FRONT) - all, -0.95, 0.95);
    }
    // A hop is a real fall: down first, then off, and it gives on landing.
    if (hop > 0) {
      rise -= 5.2 * dt;
      hop += rise * dt;
      W.upLz += 0.5;
      W.upRz += 0.5;
      if (hop <= 0) {
        hop = 0;
        speed.hipY -= 1.5 * live;
        speed.tall -= 1.6 * live;
        rise = 0;
        self.onLand?.();
      }
    }
    if (dt > 0)
      for (const n of NAMES) {
        const [w0, d] = SPRINGS[n];
        const w = w0 * 2 * PI * (n === 'mouth' || n === 'lids' || n.startsWith('gaze') ? 1 : quick);
        speed[n] += (w * w * (W[n] - at[n]) - 2 * d * w * speed[n]) * dt;
        at[n] += speed[n] * dt;
      }
    else for (const n of NAMES) at[n] = W[n];
    // What hangs loose runs behind what the body does.
    const p = b.group.position;
    const ry = b.group.rotation.y;
    if (dt > 0 && !Number.isNaN(was.x)) {
      const dx = (p.x - was.x) / dt;
      const dz = (p.z - was.z) / dt;
      const dy = (hop > 0 ? rise : 0) + speed.hipY;
      const c = cos(ry);
      const n = sin(ry);
      let spin = ry - turned;
      spin = ((spin + PI * 3) % (2 * PI)) - PI;
      spin = spin / dt + speed.twist * 0.7;
      sx += (dx * c - dz * n - sx) * min(1, dt * 14);
      sz += (dx * n + dz * c + speed.pitch * 0.3 - sz) * min(1, dt * 14);
      sy += (dy - sy) * min(1, dt * 20);
      const pull = (o, wx, wz, hz, damp) => {
        const w = hz * 2 * PI;
        o.vx += (w * w * (wx - o.x) - 2 * damp * w * o.vx) * dt;
        o.vz += (w * w * (wz - o.z) - 2 * damp * w * o.vz) * dt;
        o.x += o.vx * dt;
        o.z += o.vz * dt;
      };
      const lim = (q, m) => clamp(q, -m, m) * live;
      pull(
        cape,
        lim(sz * 0.24 - min(0, sy) * 0.22 + abs(spin) * 0.03, 0.5),
        lim(-sx * 0.12 + spin * 0.05, 0.3),
        1.7,
        0.32,
      );
      swing.forEach((o, i) => {
        const l = b.loose[i].long;
        pull(
          o,
          lim((sz * 0.3 + speed.headP * 0.12 - sy * 0.12) * l - (l > 0 ? at.headP + at.pitch : 0) * 0.6, 0.7),
          lim((-sx * 0.25 + spin * 0.07 + speed.headY * 0.1) * l - (l > 0 ? at.headR + at.roll : 0) * 0.7, 0.6),
          l > 0 ? 1.9 : 3.4,
          0.2,
        );
      });
      pull(load, lim(sz * 0.12 + speed.upLx * 0.04, 0.28), lim(-sx * 0.14 + spin * 0.04, 0.3), 1.5, 0.22);
    }
    was.copy(p);
    turned = ry;
    if (blink < -0.13) blink = 1.6 + Math.random() * 3.2;
  }
  /** Once a picture: the feet go by how far she got in all of it. @param {number} dt */
  function draw(dt) {
    const p = b.group.position;
    const loose = self.flying || self.seated > 0.5 || self.lying > 0.5 || self.down > 0.5 || hop > 0;
    const size = b.group.scale.y; // Drawn smaller or larger than she was made, her steps go with it.
    step(feet, { at: p, turn: b.group.rotation.y, size, far, gait, stride: stride * self.longer, loose, was: stood }, dt);
    Object.assign(stood, { x: p.x, z: p.z });
    pose(b, self, { at, t, hop, cape, swing, load, sz, blink, s0: size, feet });
    if (!b.hood) return;
    show(b.hood, !self.bare);
    if (self.bare) return;
    const y = (b.hood.userData.y ??= b.hood.position.y);
    const z = (b.hood.userData.z ??= b.hood.position.z);
    b.hood.position.set(0, y - slid * 0.07, z + slid * 0.11);
    b.hood.rotation.x = slid * 0.42;
  }
  let slid = 0;
  let seated = 0;
  self.settle();
  return self;
}
