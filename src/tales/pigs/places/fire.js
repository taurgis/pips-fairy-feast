/**
 * @file The fire in the hearth: tongues of flame in three layers that lick and change shape, and their light
 * on the stone. All tongues are one picture.
 */

import {
  AdditiveBlending, BufferAttribute, BufferGeometry, CircleGeometry, Color, Mesh, MeshBasicMaterial,
} from 'three';

/** Each tongue: where it stands, how wide and high, its colour, and how far forward. */
const TONGUES = [
  [-0.17, 0.12, 0.36, '#f0702c', 0], [0.02, 0.17, 0.56, '#f0702c', 0], [0.18, 0.11, 0.32, '#f0702c', 0],
  [-0.09, 0.09, 0.3, '#ffa53a', 0.05], [0.08, 0.1, 0.38, '#ffa53a', 0.06],
  [-0.01, 0.075, 0.23, '#ffe27a', 0.1],
];
const SIDES = 9;
/** Rings from the foot to the tip: how high, and how wide there. */
const RINGS = [[0, 0.45], [0.12, 0.92], [0.26, 1], [0.45, 0.72], [0.64, 0.46], [0.82, 0.22], [1, 0]];

/** @param {number} x @param {number} z where the fire burns */
export function fire(x, z) {
  const count = TONGUES.length * RINGS.length * SIDES;
  const position = new BufferAttribute(new Float32Array(count * 3), 3);
  const colour = new BufferAttribute(new Float32Array(count * 3), 3);
  const index = [];
  const tone = new Color();
  TONGUES.forEach(([, , , hex], n) => {
    const base = n * RINGS.length * SIDES;
    for (let r = 0; r < RINGS.length; r += 1) {
      for (let s = 0; s < SIDES; s += 1) {
        const at = base + r * SIDES + s;
        tone.set(hex);
        colour.setXYZ(at, tone.r, tone.g, tone.b);
        if (r === RINGS.length - 1) continue;
        const next = base + r * SIDES + ((s + 1) % SIDES);
        index.push(at, next, at + SIDES, next, next + SIDES, at + SIDES);
      }
    }
  });
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', position);
  geometry.setAttribute('color', colour);
  geometry.setIndex(index);
  const flames = new Mesh(geometry, new MeshBasicMaterial({ vertexColors: true, toneMapped: false }));
  flames.frustumCulled = false;
  const light = { color: '#ffb35c', transparent: true, blending: AdditiveBlending, depthWrite: false };
  const glow = new Mesh(new CircleGeometry(0.55, 24), new MeshBasicMaterial({ ...light, opacity: 0.1 }));
  glow.position.set(x, 0.42, z + 0.42);
  // The light on the stone slab in front of the hearth.
  const floor = new Mesh(new CircleGeometry(0.62, 20), new MeshBasicMaterial({ ...light, opacity: 0.2 }));
  floor.rotation.x = -Math.PI / 2;
  floor.scale.y = 0.6;
  floor.position.set(x, 0.075, z + 0.22);
  /** 1 for a fire that burns, little for what glows on in it at night. */
  let strong = 1;

  /** @param {number} t @param {number} live 0 for a fire that stands still */
  const shape = (t, live) => {
    TONGUES.forEach(([dx, wide, high, , forward], n) => {
      // Each tongue rises and drops in a time of its own, and its tip waves.
      const up = 1 + (Math.sin(t * (7.3 + n * 1.3) + n * 2.1) * 0.18 + Math.sin(t * (17 + n) + n) * 0.09) * live;
      const lean = Math.sin(t * (4.1 + n * 0.7) + n * 1.7) * 0.07 * live;
      RINGS.forEach(([h, w], r) => {
        const wave = (Math.sin(t * 9.5 - h * 6 + n * 2.6) * 0.035 * live + lean) * h;
        for (let s = 0; s < SIDES; s += 1) {
          const a = (s / SIDES) * Math.PI * 2;
          position.setXYZ(n * RINGS.length * SIDES + r * SIDES + s, x + dx + wave + Math.cos(a) * wide * w, 0.1 + h * high * up * strong, z + forward + Math.sin(a) * wide * w * 0.5);
        }
      });
    });
    position.needsUpdate = true;
  };
  shape(0, 0);

  return {
    meshes: [flames, glow, floor],
    /** How high it burns: 1 as made, little for the glowing wood that is left. @param {number} high */
    bank(high) {
      strong = high;
      flames.material.color.setScalar(high < 0.2 ? 0.8 : 1);
    },
    /** @param {number} t @param {boolean} calm */
    update(t, calm) {
      // Embers breathe slowly; flames lick.
      shape(strong < 1 ? t * 0.2 : t, calm ? 0.15 : 1);
      const flicker = calm ? 0 : strong;
      glow.material.opacity = 0.09 * (0.35 + 0.65 * strong) + (Math.sin(t * 8) * 0.02 + Math.sin(t * 19) * 0.01) * flicker;
      floor.material.opacity = 0.18 * (0.35 + 0.65 * strong) + (Math.sin(t * 8) * 0.045 + Math.sin(t * 19) * 0.02) * flicker;
    },
  };
}
