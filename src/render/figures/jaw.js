/**
 * @file The wolf's mouth for a gulp. The mouth the fox has is painted and hardly opens, so a lower jaw hangs under
 * his snout with the dark of the throat behind it, and a lump goes down his neck when he swallows. Shut and
 * resting they have no size, and shutting they shrink with the mouth. Only a wolf that is made `with` them has them.
 */
import { ball, ease, merge } from './shapes.js';

/** Where the jaw turns, under the snout, and where the lump starts and ends; the shapes are built at twice those. */
const HINGE = [0, 0.522, 0.17];
const NECK = [0, 0.43, 0.15];
const DOWN = [0, -0.19, -0.12];
/** Seconds the lump takes to get down. */
const SWALLOW = 0.4;

export const JAW = {
  bones: [
    { name: 'jaw', parent: 'head', at: HINGE },
    { name: 'maw', parent: 'head', at: HINGE },
    { name: 'lump', parent: 'chest', at: NECK },
  ],
  parts: () => [
    ['jaw', merge([
      ball([0, 1.005, 0.51], [0.12, 0.05, 0.2], '#eef0ee'),
      ball([0, 1.037, 0.51], [0.1, 0.028, 0.18], '#7a2630'),
      ball([0, 1.05, 0.52], [0.062, 0.022, 0.13], '#ff8f86'),
    ])],
    ['maw', merge([ball([0, 1.02, 0.42], [0.1, 0.1, 0.13], '#5a1b24')])],
    ['lump', merge([ball([0, 0.86, 0.3], [0.23, 0.17, 0.23], '#8c99a8')])],
  ],
  move() {},
};

/**
 * @param {any} pip the fox who wears them
 * @returns what opens, swallows and says where the throat is; it does nothing for a wolf without a jaw.
 */
export function jaws(pip) {
  /** How wide, 0 to 1, how wide it is to be, and how much it is the great mouth of a gulp. */
  let gape = 0;
  let gaping = 0;
  let wide = 0;
  let great = 0;
  let down = 1;
  return {
    /** @param {boolean} on @param {boolean} [gulping] as wide as it goes, and larger than life */
    gape(on, gulping = false) {
      gaping = on ? 1 : 0;
      if (on) great = gulping ? 1 : 0;
    },
    swallow() {
      down = 0;
    },
    get open() {
      return gape;
    },
    /** Where the middle of the open mouth is, in the world. @param {Vector3} out */
    throat(out) {
      pip.group.updateMatrixWorld(true);
      return pip.bones.jaw.localToWorld(out.set(0, 0.02, 0.07));
    },
    /** Once a frame, after the fox has posed his bones. @param {number} dt @param {any} mouth the painted one */
    update(dt, mouth) {
      const { jaw, maw, lump, mouth: painted } = pip.bones;
      if (!jaw) return;
      // Opening takes a moment; shutting is a snap.
      gape += (gaping - gape) * Math.min(1, dt * (gaping ? 11 : 22));
      wide += (great * gaping - wide) * Math.min(1, dt * (gaping ? 11 : 22));
      // Jaw and throat grow and shrink with the mouth, and are gone before it is shut: never through his snout.
      const size = ease((gape - 0.12) / 0.5);
      const some = size > 0.01;
      jaw.scale.setScalar(some ? size * (1 + 0.8 * wide) : 0.0001);
      jaw.rotation.set((0.75 + 0.55 * wide) * gape, 0, 0);
      const round = some ? size * (1 + 0.6 * wide) : 0.0001;
      maw.scale.set(round, some ? size * gape * (1 + 1.1 * wide) : 0.0001, round);
      maw.userData.low ??= maw.position.y;
      maw.position.y = maw.userData.low - (0.025 + 0.03 * wide) * gape;
      if (some) painted.scale.setScalar(0.001);
      if (mouth) mouth.value.y = Math.max(mouth.value.y, gape);
      down = Math.min(1, down + dt / SWALLOW);
      lump.userData.at ??= lump.position.clone();
      // Done, it is a point in the middle of his chest.
      if (down < 1) lump.position.set(...DOWN).multiplyScalar(down).add(lump.userData.at);
      else lump.position.set(0, 0, 0);
      lump.scale.setScalar(down < 1 ? Math.sin(Math.min(1, down * 1.15) * Math.PI) * 0.45 + 0.6 : 0.0001);
    },
  };
}
