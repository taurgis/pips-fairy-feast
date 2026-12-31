/**
 * @file What a bear says with its body. A gesture asks at every moment where the body wants to be, and the
 * springs of bear-move.js bring it there. `up?x` lifts an arm forward, `up?z` sideways, `el?` bends it,
 * `snout` wrinkles the nose.
 */

import { during } from './shapes.js';

const { sin, max } = Math;

/** Both arms the same: `x` forward, `z` out to the side, `el` bent. */
function arms(W, x, z, el) {
  W.upLx += x;
  W.upRx += x;
  W.upLz += z;
  W.upRz += z;
  W.elL += el;
  W.elR += el;
}

export const BEAR_GESTURES = {
  /** A big slow wave from the shoulder. */
  wave: {
    long: 2.4,
    move(W, t) {
      const up = during(t, 0.1, 0.5, 1.8, 2.3);
      const w = sin((t - 0.45) * 8) * during(t, 0.45, 0.65, 1.7, 1.95);
      W.upRz += 2.15 * up + 0.2 * w;
      W.elR += 0.5 * up + 0.35 * w;
      W.headR += -0.12 * up;
      W.roll += 0.05 * up;
      W.glee = max(W.glee, during(t, 0.5, 0.65, 1.6, 1.85));
      W.mouth = max(W.mouth, 0.35 * during(t, 0.2, 0.4, 1.4, 1.7));
    },
  },
  nod: {
    long: 1.3,
    move(W, t) {
      const k = during(t, 0, 0.15, 1.0, 1.3);
      W.headP += (0.2 * sin(t * 10) + 0.05) * k;
      W.earL += 0.1 * sin(t * 10 - 1) * k;
      W.earR += 0.1 * sin(t * 10 - 1) * k;
    },
  },
  /** No: the head swings heavily from side to side. */
  no: {
    long: 1.8,
    move(W, t) {
      const k = during(t, 0, 0.2, 1.45, 1.8);
      const s = sin(t * 9);
      W.headY += 0.5 * s * k;
      W.headR += 0.08 * sin(t * 9 - 1) * k;
      W.earL += 0.3 * sin(t * 9 - 1.4) * k;
      W.earR += -0.3 * sin(t * 9 - 1.4) * k;
      W.roll += 0.04 * s * k;
      W.brow -= 0.35 * k;
    },
  },
  /** Surprised: it rises, paws up to its chin, ears back, eyes wide. */
  startle: {
    long: 2,
    move(W, t, me) {
      const k = during(t, 0.04, 0.2, 1.5, 2);
      arms(W, 1.0 * k, 0.45 * k, 1.9 * k);
      W.wide = max(W.wide, k);
      W.brow += 0.9 * k;
      W.earL += 0.5 * k;
      W.earR += 0.5 * k;
      W.headP += -0.14 * k;
      W.tall += 0.07 * during(t, 0.16, 0.3, 0.7, 1.1);
      W.hipY += -0.05 * during(t, 0, 0.08, 0.1, 0.18);
      W.mouth = max(W.mouth, 0.85 * during(t, 0.12, 0.24, 1.0, 1.4));
      if (t > 0.18 && !me.leapt) {
        me.leapt = true;
        me.hop(0.05);
      }
      if (t < 0.1) me.leapt = false;
    },
  },
  /** A low rumble: the chin comes down and the head forward, the brows too. Grumbling, never growling. */
  rumble: {
    long: 2,
    move(W, t) {
      const k = during(t, 0, 0.3, 1.6, 2);
      W.headP += 0.2 * k + 0.05 * sin(t * 7) * k;
      W.pitch += 0.12 * k;
      W.brow -= 0.8 * k;
      W.mouth = max(W.mouth, (0.45 + 0.2 * sin(t * 13)) * k);
      arms(W, 0.1 * k, 0.4 * k, 0.9 * k);
    },
  },
  /** Muttering to itself, one paw at its chin. */
  mumble: {
    long: 2.2,
    move(W, t) {
      const k = during(t, 0, 0.4, 1.7, 2.2);
      W.upRx += 0.95 * k;
      W.upRz += -0.12 * k;
      W.elR += 1.85 * k;
      W.headR += 0.16 * k;
      W.headP += 0.08 * k;
      W.mouth = max(W.mouth, (0.3 + 0.2 * sin(t * 15)) * k);
    },
  },
  /** A small high cry: up on its toes with the paws shaking. */
  squeak: {
    long: 1.5,
    move(W, t) {
      const k = during(t, 0, 0.15, 1.1, 1.5);
      arms(W, 1.2 * k, 0.25 * k + 0.14 * sin(t * 24) * k, 1.6 * k);
      W.tall += 0.08 * k;
      W.headP += -0.22 * k;
      W.mouth = max(W.mouth, 1.0 * k);
      W.wide = max(W.wide, 0.7 * k);
    },
  },
  /** Both paws held out, open and empty. */
  empty: {
    long: 2.4,
    move(W, t) {
      const k = during(t, 0, 0.4, 1.9, 2.4);
      arms(W, 0.75 * k, 0.5 * k, 0.75 * k);
      W.headR += 0.14 * k;
      W.brow += 0.6 * k;
      W.worry += 0.5 * k;
    },
  },
  /** Scratches behind its ear: what now? */
  scratch: {
    long: 2,
    move(W, t) {
      const k = during(t, 0, 0.35, 1.5, 2);
      W.upRx += 2.1 * k;
      W.upRz += 0.55 * k;
      W.elR += (1.7 + 0.25 * sin(t * 22)) * k;
      W.headR += 0.24 * k;
      W.earR += 0.25 * sin(t * 22) * k;
    },
  },
  point: {
    long: 2,
    move(W, t, me, more) {
      const k = during(t, 0, 0.35, 1.5, 2);
      W.upRx += (more?.lift ?? 1.4) * k;
      W.upRz += (more?.out ?? 0.3) * k;
      W.elR += -0.15 * k;
    },
  },
  /** The nose up, sniffing this way and that. */
  sniff: {
    long: 2,
    move(W, t) {
      const k = during(t, 0, 0.35, 1.6, 2);
      W.headP += -0.3 * k;
      W.headY += 0.2 * sin(t * 4) * k;
      W.snout += k;
      W.lids = max(W.lids, during(t, 0.6, 0.8, 1.3, 1.5) * 0.7);
    },
  },
  /** Looks down into what it holds. */
  peer: {
    long: 1.8,
    move(W, t) {
      const k = during(t, 0, 0.4, 1.3, 1.8);
      W.headP += 0.45 * k;
      W.pitch += 0.12 * k;
      W.brow += 0.4 * k;
    },
  },
  cheer: {
    long: 2,
    move(W, t, me) {
      const k = during(t, 0.05, 0.3, 1.5, 1.95);
      arms(W, 0.3 * k, 1.95 * k, 0.4 * k);
      W.glee = max(W.glee, k);
      W.mouth = max(W.mouth, 0.75 * k);
      W.roll += 0.07 * sin(t * 8) * k;
      if (t > 0.3 && !me.one) {
        me.one = true;
        me.hop(0.08);
      }
      if (t < 0.1) me.one = false;
    },
  },
  laugh: {
    long: 1.8,
    move(W, t) {
      const k = during(t, 0, 0.2, 1.4, 1.8);
      const s = sin(t * 11);
      W.glee = max(W.glee, k);
      W.mouth = max(W.mouth, (0.55 + 0.3 * s) * k);
      W.tall += 0.035 * s * k;
      W.headP += -0.14 * k;
      arms(W, 0.45 * k, -0.1 * k, 1.2 * k);
    },
  },
  /** Too hot: a paw flaps before the mouth. */
  fan: {
    long: 1.8,
    move(W, t) {
      const k = during(t, 0, 0.2, 1.4, 1.8);
      W.upRx += 1.25 * k;
      W.upRz += 0.05 * k + 0.22 * sin(t * 19) * k;
      W.elR += 1.6 * k;
      W.mouth = max(W.mouth, 0.9 * k);
      W.wide = max(W.wide, 0.8 * k);
      W.tall += 0.04 * k;
    },
  },
  yawn: {
    long: 2.8,
    move(W, t) {
      const k = during(t, 0, 0.9, 1.8, 2.8);
      W.headP += -0.32 * k;
      W.mouth = max(W.mouth, 1.3 * k);
      W.lids = max(W.lids, k);
      W.earL += 0.35 * k;
      W.earR += 0.35 * k;
      W.upRx += 1.3 * k;
      W.elR += 1.9 * k;
    },
  },
  /** A wooden spoon round and round in the pot, from the shoulder. */
  stir: {
    long: 3,
    move(W, t) {
      const k = during(t, 0, 0.4, 2.5, 3);
      W.upRx += (0.95 + 0.18 * sin(t * 5)) * k;
      W.upRz += 0.18 * sin(t * 5 + 1.57) * k;
      W.elR += 0.6 * k;
      W.pitch += 0.14 * k;
      W.headP += 0.2 * k;
      W.roll += 0.03 * sin(t * 5) * k;
    },
  },
};
