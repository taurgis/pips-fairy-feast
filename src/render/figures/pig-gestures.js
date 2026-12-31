/**
 * @file What a pig says with its body. A gesture asks at every moment where the body wants to be, and the
 * springs of pig-move.js bring it there, as with people (gestures.js). `up?x` lifts an arm forward,
 * `up?z` sideways, `el?` bends it.
 */

import { during, ease } from './shapes.js';

const { sin, max, PI } = Math;
const from = (t, a, b) => ease((t - a) / (b - a));

/** Both arms the same: `x` forward, `z` out to the side, `el` bent. */
function arms(W, x, z, el) {
  W.upLx += x;
  W.upRx += x;
  W.upLz += z;
  W.upRz += z;
  W.elL += el;
  W.elR += el;
}

export const PIG_GESTURES = {
  /** Hello, from the elbow. */
  wave: {
    long: 2.2,
    move(W, t) {
      const up = during(t, 0.08, 0.35, 1.7, 2.1);
      const w = sin((t - 0.3) * 11) * during(t, 0.35, 0.5, 1.6, 1.8);
      W.upRz += 2.1 * up + 0.2 * w;
      W.elR += 0.4 * up + 0.35 * w;
      W.headR += -0.12 * up;
      W.earL += -0.15 * up;
      W.earR += -0.15 * up;
      W.glee = during(t, 0.4, 0.5, 1.5, 1.7);
      W.mouth = max(W.mouth, 0.5 * during(t, 0.2, 0.35, 1.2, 1.5));
    },
  },
  nod: {
    long: 1.1,
    move(W, t) {
      const k = during(t, 0, 0.1, 0.8, 1.1);
      W.headP += (0.22 * sin(t * 13) + 0.04) * k;
      W.earL += 0.1 * sin(t * 13 - 1) * k;
      W.earR += 0.1 * sin(t * 13 - 1) * k;
    },
  },
  /** No! The head shakes, the ears flap with it, and one foot stamps. */
  no: {
    long: 1.5,
    move(W, t, me) {
      const k = during(t, 0, 0.12, 1.2, 1.5);
      const s = sin(t * 14);
      W.headY += 0.45 * s * k;
      W.earL += 0.35 * sin(t * 14 - 1.2) * k;
      W.earR += -0.35 * sin(t * 14 - 1.2) * k;
      W.headP += -0.08 * k;
      W.roll += 0.06 * s * k;
      W.upLz += 0.45 * k;
      W.upRz += 0.45 * k;
      W.elL += 0.9 * k;
      W.elR += 0.9 * k;
      W.brow -= 0.6 * k;
      W.stamp = max(W.stamp, during(t, 0.15, 0.3, 0.36, 0.44) + during(t, 0.55, 0.7, 0.76, 0.84));
      if (t > 0.3 && !me.said) me.said = true;
    },
  },
  /**
   * Frightened: it stiffens, ears flat and back, tail straight, then leaps. A real pig freezes a moment
   * and squeals before it runs.
   */
  squeal: {
    long: 1.3,
    move(W, t, me) {
      const stiff = during(t, 0, 0.1, 0.9, 1.3);
      W.earL += 1.0 * stiff;
      W.earR += 1.0 * stiff;
      W.curl -= stiff;
      W.wide = max(W.wide, stiff);
      W.worry += stiff;
      W.mouth = max(W.mouth, during(t, 0.1, 0.18, 0.7, 0.9));
      W.headP += -0.2 * during(t, 0.08, 0.18, 0.6, 0.9);
      W.hipY += -0.05 * during(t, 0.1, 0.2, 0.22, 0.3);
      W.tall += 0.06 * during(t, 0.26, 0.34, 0.55, 0.7);
      arms(W, 0.5 * stiff, 1.0 * during(t, 0.24, 0.34, 0.8, 1.2), 0.6 * stiff);
      if (t > 0.3 && !me.leapt) {
        me.leapt = true;
        me.hop(0.14);
      }
      if (t < 0.1) me.leapt = false;
    },
  },
  /** Down through the knees with the arms back, looking where the jump goes. */
  crouch: {
    long: 0.45,
    move(W, t) {
      const k = during(t, 0, 0.22, 0.3, 0.45);
      W.hipY -= 0.09 * k;
      W.pitch += 0.3 * k;
      W.headP -= 0.45 * k;
      arms(W, -0.4 * k, 0.15 * k, 0.3 * k);
    },
  },
  /** Joy: two little hops with the arms up, the tail going round. */
  cheer: {
    long: 1.9,
    move(W, t, me) {
      const k = during(t, 0.05, 0.25, 1.5, 1.85);
      arms(W, 0.3 * k, 2.0 * k, 0.4 * k);
      W.glee = max(W.glee, k);
      W.mouth = max(W.mouth, 0.8 * k);
      W.wag = max(W.wag, k);
      const hop = from(t, 0.1, 0.2);
      if (hop > 0.5 && !me.one) {
        me.one = true;
        me.hop(0.12);
      }
      if (t > 0.85 && !me.two) {
        me.two = true;
        me.hop(0.1);
      }
      if (t < 0.08) {
        me.one = false;
        me.two = false;
      }
    },
  },
  /** The snout to the ground, sniffing and pushing. */
  root: {
    long: 2.4,
    move(W, t) {
      const k = during(t, 0, 0.45, 1.9, 2.4);
      W.pitch += 0.85 * k;
      W.hipY += -0.05 * k;
      W.headP += 0.15 * k + 0.12 * sin(t * 7) * k;
      W.snout += k;
      arms(W, 0.55 * k, 0, 0.3 * k);
    },
  },
  /** Bends to put something down low in front of it, as a stone on a wall. */
  lay: {
    long: 1.2,
    move(W, t) {
      const k = during(t, 0, 0.35, 0.7, 1.2);
      W.pitch += 0.55 * k;
      W.hipY += -0.06 * k;
      W.headP += -0.25 * k;
      arms(W, 1.25 * k, -0.05 * k, -0.15 * k);
    },
  },
  /** Both arms out, leaning on what it pushes. */
  push: {
    long: 3,
    move(W, t) {
      const k = during(t, 0, 0.3, 2.6, 3);
      W.pitch += 0.4 * k;
      W.headP += -0.2 * k;
      arms(W, 1.45 * k, -0.15 * k, 0.25 * k + 0.12 * sin(t * 6) * k);
      W.worry += 0.4 * k;
    },
  },
  point: {
    long: 1.8,
    move(W, t, me, more) {
      const k = during(t, 0, 0.3, 1.3, 1.8);
      const lift = more?.lift ?? 1.45;
      W.upRx += lift * k;
      W.upRz += (more?.out ?? 0.2) * k;
      W.elR += -0.2 * k;
    },
  },
  /** Held up to be seen, such as what it has chosen. */
  show: {
    long: 1.9,
    move(W, t) {
      const k = during(t, 0, 0.3, 1.4, 1.9);
      W.upRx += 1.1 * k;
      W.upRz += 0.35 * k;
      W.elR += -0.6 * k;
      W.headR += 0.1 * k;
      W.glee = max(W.glee, during(t, 0.4, 0.55, 1.2, 1.4));
      W.mouth = max(W.mouth, 0.3 * k);
    },
  },
  laugh: {
    long: 1.6,
    move(W, t) {
      const k = during(t, 0, 0.15, 1.2, 1.6);
      const s = sin(t * 13);
      W.glee = max(W.glee, k);
      W.mouth = max(W.mouth, (0.6 + 0.3 * s) * k);
      W.tall += 0.035 * s * k;
      W.headP += -0.12 * k;
      arms(W, 0.5 * k, -0.1 * k, 1.2 * k);
    },
  },
  /** Trembling, with the arms drawn in. */
  shiver: {
    long: 2.2,
    move(W, t) {
      const k = during(t, 0, 0.2, 1.8, 2.2);
      W.roll += 0.05 * sin(t * 34) * k;
      W.headY += 0.05 * sin(t * 37) * k;
      W.earL += 0.7 * k;
      W.earR += 0.7 * k;
      W.curl -= 0.7 * k;
      W.worry += k;
      arms(W, 0.9 * k, -0.25 * k, 1.5 * k);
    },
  },
  /** Head on one side, one ear up: what was that? */
  listen: {
    long: 2,
    move(W, t) {
      const k = during(t, 0, 0.35, 1.6, 2);
      W.headR += 0.28 * k;
      W.earL += -0.45 * k;
      W.earR += 0.15 * k;
      W.wide = max(W.wide, 0.4 * k);
    },
  },
  /** Proud of what it made: chest out, chin up, arms a little wide. */
  proud: {
    long: 2,
    move(W, t) {
      const k = during(t, 0, 0.35, 1.5, 2);
      W.pitch += -0.1 * k;
      W.tall += 0.04 * k;
      W.headP += -0.18 * k;
      arms(W, -0.25 * k, 0.55 * k, 1.1 * k);
      W.glee = max(W.glee, k);
      W.wag = max(W.wag, k);
    },
  },
  /** A wipe over the brow after work. */
  wipe: {
    long: 1.8,
    move(W, t) {
      const k = during(t, 0, 0.3, 1.3, 1.8);
      W.upRx += 2.3 * k;
      W.upRz += 0.2 * k + 0.25 * sin(t * 8) * k;
      W.elR += 1.5 * k;
      W.headP += 0.12 * k;
      W.lids = max(W.lids, k);
    },
  },
  /** A big yawn: the head back and the mouth wide open. */
  yawn: {
    long: 2.6,
    move(W, t) {
      const k = during(t, 0, 0.8, 1.6, 2.6);
      W.headP += -0.35 * k;
      W.mouth = max(W.mouth, 1.2 * k);
      W.lids = max(W.lids, k);
      W.earL += 0.4 * k;
      W.earR += 0.4 * k;
      W.tall += 0.04 * sin(PI * from(t, 0, 2.6));
    },
  },
};
