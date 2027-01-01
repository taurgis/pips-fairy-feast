/**
 * @file What the donkey, the dog and the cat do when the story or a game asks it. Each gesture adds to what
 * the springs of quad.js go to; `since` is how long it has been busy with it.
 */

import { during } from '../shapes.js';

const { sin, PI } = Math;
/** Up fast, held, and down again over the length of the gesture. */
const hold = (since, long, up = 0.25, off = 0.3) => during(since, 0, up, long - off, long);

/** @type {Record<string, { long: number, start?(self: any, more?: any): void, move(want: Record<string, number>, since: number, self: any, more?: any): void }>} */
export const QUAD_GESTURES = {
  nod: { long: 1.1, move: (w, s) => { w.headP += sin(s * 11) * 0.22 * hold(s, 1.1); } },
  shake: { long: 1.3, move: (w, s) => { w.headY += sin(s * 12) * 0.35 * hold(s, 1.3); } },
  sigh: {
    long: 2.4,
    move: (w, s) => {
      const k = hold(s, 2.4, 0.7, 0.6);
      w.neck += 0.4 * k;
      w.headP += 0.35 * k;
      w.earL -= 0.6 * k;
      w.earR -= 0.6 * k;
      w.lids += k > 0.7 ? 1 : 0;
      w.crouch += 0.25 * k;
    },
  },
  gasp: {
    long: 1.4,
    start: (self) => self.hop(0.1),
    move: (w, s) => {
      const k = hold(s, 1.4, 0.1, 0.4);
      w.wide += k;
      w.earL += 0.7 * k;
      w.earR += 0.7 * k;
      w.neck -= 0.25 * k;
      w.tail += 0.7 * k;
      w.brow += k;
      w.mouth += 0.5 * k;
    },
  },
  joy: {
    long: 1.8,
    start: (self) => self.hop(0.16),
    move: (w, s) => {
      const k = hold(s, 1.8, 0.15, 0.3);
      w.glee += k > 0.5 ? 1 : 0;
      w.wag += k;
      w.tail += 0.5 * k;
      w.headP -= 0.18 * k;
      w.earL += 0.4 * k;
      w.earR += 0.4 * k;
      w.mouth += 0.35 * k;
    },
  },
  /** Down on the front legs, as a dog that bows: also the bow of a musician. */
  bow: {
    long: 2,
    move: (w, s) => {
      const k = hold(s, 2, 0.5, 0.5);
      w.pitch += 0.28 * k;
      w.neck += 0.45 * k;
      w.headP += 0.15 * k;
      w.glee += k > 0.6 ? 1 : 0;
    },
  },
  paw: { long: 1.8, move: (w, s) => { w.paw += hold(s, 1.8, 0.3, 0.4); w.headR += 0.12 * hold(s, 1.8); } },
  scratch: {
    long: 2.2,
    move: (w, s) => {
      const k = hold(s, 2.2, 0.35, 0.4);
      w.scratch += k;
      w.sit += k;
      w.headR += 0.4 * k;
      w.headP += 0.15 * k;
      w.glee += k > 0.7 ? 1 : 0;
    },
  },
  /** The cat licks its paw and wipes it over its ear. */
  wash: {
    long: 3,
    move: (w, s) => {
      const k = hold(s, 3, 0.35, 0.4);
      const over = during(s, 1.4, 1.7, 2.4, 2.7);
      w.sit += k;
      w.paw += k * (0.85 + 0.15 * sin(s * 8));
      w.headP += k * (0.45 - over * 0.2 + sin(s * 8) * 0.12 * (1 - over));
      w.headR += k * (0.25 + over * 0.2);
      w.headY += 0.25 * k;
      w.tongue += (1 - over) * k * (sin(s * 8) > 0 ? 1 : 0);
      w.lids += k > 0.5 ? 1 : 0;
    },
  },
  /** Back up, fur up, mouth open. */
  hiss: {
    long: 1.4,
    start: (self) => self.hop(0.08),
    move: (w, s) => {
      const k = hold(s, 1.4, 0.15, 0.4);
      w.arch += k;
      w.tail += 1.4 * k;
      w.earL -= 0.8 * k;
      w.earR -= 0.8 * k;
      w.mouth += k;
      w.tall += 0.6 * k;
      w.brow -= k;
    },
  },
  snap: {
    long: 1,
    move: (w, s) => {
      w.neck += 0.5 * during(s, 0.1, 0.25, 0.4, 0.8);
      w.mouth += during(s, 0, 0.12, 0.25, 0.3) + during(s, 0.36, 0.42, 0.5, 0.6) * 0.3;
      w.pitch += 0.12 * during(s, 0.1, 0.25, 0.4, 0.7);
      w.earL -= 0.6 * during(s, 0, 0.15, 0.6, 0.9);
      w.earR -= 0.6 * during(s, 0, 0.15, 0.6, 0.9);
    },
  },
  /** Head down, then the hind legs fly out behind. */
  kick: {
    long: 1.5,
    move: (w, s) => {
      w.crouch += 0.6 * during(s, 0, 0.25, 0.3, 0.4);
      const out = during(s, 0.3, 0.42, 0.62, 0.9);
      w.kick += out;
      w.neck += 0.5 * out + 0.25 * during(s, 0, 0.3, 0.9, 1.3);
      w.earL -= out;
      w.earR -= out;
      w.tail += out;
      w.headY += 0.35 * during(s, 0.8, 1, 1.3, 1.5);
    },
  },
  yawn: {
    long: 2.4,
    move: (w, s) => {
      const k = hold(s, 2.4, 0.8, 0.7);
      w.mouth += k;
      w.lids += k > 0.6 ? 1 : 0;
      w.headP -= 0.4 * k;
      w.tongue += k > 0.5 ? 0.6 : 0;
      w.earL -= 0.4 * k;
      w.earR -= 0.4 * k;
    },
  },
  /** On a drum: one front paw and then the other, and the tail goes along. */
  drum: {
    long: 0.56,
    move: (w, s) => {
      w.paw += 0.75 * during(s, 0, 0.1, 0.14, 0.28);
      w.paw2 += 0.75 * during(s, 0.24, 0.34, 0.38, 0.54);
      w.wag += 0.9;
      w.headP += 0.1 * sin(s * PI * 4);
    },
  },
  /** Playing an instrument: a front paw goes down again and again. */
  strum: {
    long: 0.5,
    move: (w, s) => {
      w.paw += 0.7 * during(s, 0, 0.12, 0.2, 0.5);
      w.headP += 0.12 * sin(s * PI * 2);
    },
  },
};
