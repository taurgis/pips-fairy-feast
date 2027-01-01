/**
 * @file What a man does who meets something in the dark: scratched, bitten, kicked, and running for it. Part of
 * the gestures of gestures.js.
 */
import { during } from './shapes.js';

const { sin, max } = Math;

export const FRIGHTS = {
  /** Scratched on the nose: both hands to the face, and the head shakes behind them. */
  ouch: {
    long: 1.5,
    move(W, t) {
      const k = during(t, 0, 0.1, 1, 1.4);
      W.upLx += 1.5 * k;
      W.upRx += 1.5 * k;
      W.elL += 2.1 * k;
      W.elR += 2.1 * k;
      W.pitch += 0.12 * k;
      W.headY += 0.22 * sin(t * 14) * during(t, 0.3, 0.4, 0.9, 1.2);
      W.lids = k;
      W.worry += k;
      W.mouth = max(W.mouth, 0.9 * during(t, 0, 0.06, 0.5, 0.9));
    },
  },
  /** Something has him by the trousers: hands to his seat, and one foot off the ground. */
  hopfoot: {
    long: 1.5,
    move(W, t) {
      const k = during(t, 0, 0.1, 1.1, 1.4);
      W.lift = during(t, 0, 0.12, 0.85, 1.1);
      W.upLx += -0.7 * k;
      W.upRx += -0.7 * k;
      W.elL += 0.9 * k;
      W.elR += 0.9 * k;
      W.pitch += -0.16 * k;
      W.headP += -0.12 * k;
      W.wide = k;
      W.brow += k;
      W.mouth = max(W.mouth, k);
    },
  },
  /** Arms going like sails while he is in the air. */
  flail: {
    long: 1.1,
    move(W, t) {
      const k = during(t, 0, 0.1, 0.75, 1);
      W.upLz += (1.7 + 0.4 * sin(t * 17)) * k;
      W.upRz += (1.7 - 0.4 * sin(t * 17)) * k;
      W.upLx += 0.5 * k;
      W.upRx += 0.5 * k;
      W.wide = 1.1 * k;
      W.brow += k;
      W.mouth = max(W.mouth, k);
    },
  },
  /** Seeing stars: the head goes round. */
  dizzy: {
    long: 1.5,
    move(W, t) {
      const k = during(t, 0, 0.15, 1.1, 1.45);
      W.headR += 0.3 * sin(t * 8) * k;
      W.headP += 0.16 * sin(t * 8 + 1.57) * k;
      W.roll += 0.07 * sin(t * 8) * k;
      W.lids = 0.45 * k;
      W.mouth = max(W.mouth, 0.35 * k);
    },
  },
  /** Help! Both arms in the air, and waving. */
  panic: {
    long: 4,
    move(W, t) {
      const k = during(t, 0, 0.15, 3.6, 4);
      W.upLx += (2.5 + 0.35 * sin(t * 13)) * k;
      W.upRx += (2.5 - 0.35 * sin(t * 13)) * k;
      W.upLz += 0.45 * k;
      W.upRz += 0.45 * k;
      W.elL += 0.4 * k;
      W.elR += 0.4 * k;
      W.wide = k;
      W.brow += k;
      W.mouth = max(W.mouth, 0.85 * k);
    },
  },
};
