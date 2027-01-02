/**
 * @file The three butterflies of the glade. They go about by themselves, circle a place that holds still, and
 * perch on a finger, a hood or a nose with their wings slowly opening and shutting, as real ones do.
 */

import { KINDS, makeButterfly, paintButterfly } from 'pips-engine/world/life/butterfly.js';
import { drawing } from 'pips-engine/world/life/drawing.js';

/** A yellow one, a red one and a white one: told apart by shape of wing marks as well as colour. */
const OF = [1, 0, 2];
/** Where each goes about by itself, above and beside the heads: the middle of its round and how wide. */
const HOMES = [[-2.1, 2.55, 1.3, 0.6], [1.35, 2.55, 1.1, 0.5], [0.2, 2.65, 1.5, 0.8]];
/** The red one with a lighter underside that keeps its marks, or folded it is one dark blot. */
const KIND = OF.map((kind) => (kind === 1 ? { ...KINDS[kind], under: '#dd8a5c', opens: false } : KINDS[kind]));
const SIZE = 1.25;

const ease = (k) => {
  const c = Math.max(0, Math.min(1, k));
  return c * c * (3 - 2 * c);
};

export function flutter() {
  const drawn = drawing((marks) => KIND.map((kind) => makeButterfly(marks, kind)));
  drawn.mesh.visible = false;
  const all = OF.map((_, i) => ({
    at: [HOMES[i][0], HOMES[i][1], HOMES[i][2]],
    /** 'free', 'near' (circling what holds still), 'perch' or 'away'. */
    how: 'free',
    on: null,
    round: 1,
    blend: 1,
    from: [0, 0, 0],
    last: 0,
    face: 1,
    /** How large it is drawn, and how large it means to be: small on a nose. */
    size: 1,
    to: 1,
  }));
  let t = 0;

  const go = (one, how, on) => {
    one.how = how;
    one.on = on;
    one.from = [...one.at];
    one.blend = 0;
    one.to = 1;
  };

  function place(one, i, dt, calm) {
    const [hx, hy, hz, r] = HOMES[i];
    let want;
    if (one.how === 'perch') want = one.on();
    else if (one.how === 'near') {
      const [x, y, z] = one.on();
      const a = t * 2.4 + i * 2;
      want = [x + Math.cos(a) * one.round * 0.9, y + 0.15 + Math.sin(a * 1.6) * one.round * 0.3, z + Math.sin(a) * one.round * 0.25];
    } else if (one.how === 'away') want = [hx * 3.4 + (i - 1) * 2, 5.4 + i * 0.5, hz - 2];
    else {
      const a = calm ? i * 2 : t * (0.6 + i * 0.11) + i * 2.3;
      want = [hx + Math.sin(a) * r, hy + Math.sin(a * 2.3) * 0.3, hz + Math.cos(a * 1.4) * 0.3];
    }
    one.blend = Math.min(1, one.blend + dt / (one.how === 'away' ? 2.4 : 1.1));
    const k = ease(one.blend);
    // In flight it bounces on every beat.
    const flying = one.how !== 'perch' || one.blend < 1;
    const hop = flying && !calm ? Math.abs(Math.sin(t * 7 + i)) * 0.09 * (one.how === 'perch' ? 1 - k : 1) : 0;
    const before = one.at[0];
    for (let c = 0; c < 3; c += 1) one.at[c] = one.from[c] + (want[c] - one.from[c]) * k;
    one.at[1] += hop;
    if (Math.abs(one.at[0] - before) > 0.002) one.face = one.at[0] > before ? 1 : -1;
  }

  return {
    object: drawn.mesh,
    /** Whether they are in the picture. */
    show(on) {
      drawn.mesh.visible = on;
      if (!on) all.forEach((one, i) => Object.assign(one, { how: 'free', on: null, blend: 1, size: 1, to: 1, from: [...HOMES[i]], at: HOMES[i].slice(0, 3) }));
    },
    get shown() {
      return drawn.mesh.visible;
    },
    /** Circles this place, closer and closer: `round` 1 wide, 0 on it. */
    near(i, on, round) {
      const one = all[i];
      if (one.how !== 'near') go(one, 'near', on);
      one.on = on;
      one.round = Math.max(0.05, round);
    },
    /** Sits down on it. */
    perch(i, on, size = 1) {
      if (all[i].how !== 'perch') go(all[i], 'perch', on);
      all[i].on = on;
      all[i].to = size;
    },
    free(i) {
      if (all[i].how !== 'free') go(all[i], 'free', null);
    },
    /** All three fly up and away. */
    scatter() {
      all.forEach((one) => go(one, 'away', null));
    },
    /** Where one is now. */
    at: (i) => all[i].at,
    sitting: (i) => all[i].how === 'perch' && all[i].blend >= 1,
    update(dt, calm) {
      if (!drawn.mesh.visible) return;
      t += dt;
      let recoloured = false;
      all.forEach((one, i) => {
        place(one, i, dt, calm);
        const sits = one.how === 'perch' && one.blend >= 1;
        const flap = calm ? 0.5 : Math.sin(t * 28 + i * 2) * 0.75;
        // Sitting, it opens its wings now and then, slowly.
        const bask = sits ? Math.max(0, Math.sin(t * 1.7 + i)) : 0;
        one.size += (one.to - one.size) * Math.min(1, dt * 3);
        recoloured = paintButterfly(drawn, drawn.parts[i], {
          at: /** @type {[number, number, number]} */ ([one.at[0], one.at[1] + (sits ? 0.04 : 0), one.at[2]]),
          size: KINDS[OF[i]].size * SIZE * 0.75 * one.size,
          angle: sits ? 0.2 + (1 - bask) * 0.8 : 0.55 + flap,
          shut: sits ? 1 - Math.min(1, bask * 1.5) : 0,
          facing: one.face,
          tilt: sits ? 0 : -one.face * 0.3,
        }) || recoloured;
      });
      drawn.done(recoloured);
    },
  };
}
