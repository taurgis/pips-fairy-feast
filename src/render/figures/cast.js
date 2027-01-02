/**
 * @file Six people of the tales with a body of one piece: the trial that docs/research/figures.md is about. The
 * colours and what each of them wears are those of the tales; only how they are made is new.
 */

import { knitted, stitched } from './wear.js';
import { beard, on } from './face.js';
import { dome, loft } from './loft.js';
import { person } from './person.js';
import { ball, flat, solid } from './shapes.js';

const { sin, cos, PI } = Math;

export const redHood = () => person({
  height: 1, dress: '#fff1da', cape: '#d8262f', hood: '#e02d35', hair: '#7b4a2b', braids: true, shoes: '#8a2b2b', socks: '#f4e6d2',
  build: 'child', cuff: '#fff1da', belt: '#d8262f', tie: '#d8262f', face: { iris: '#6b3d1f', lash: 0.3 },
  manner: { out: 0.1, quick: 1.05, stride: 0.8 },
});

export const mother = () => person({
  height: 1.32, dress: '#3f8f8a', apron: '#fff6e4', hair: '#7b4a2b', bun: true, build: 'woman', style: 'parted', collar: '#fff6e4', cuff: '#fff6e4',
  headSize: 0.92, chin: 0.045, face: { size: 0.9, iris: '#3f6b4f', lash: 0.7, jaw: -0.02 }, cut: { hem: -0.22, wide: 0.37 },
  manner: { out: 0.06, quick: 0.95, stride: 0.68 },
});

/** @param {{ cap?: any[] }} [more] a nightcap that she can have on or not */
export const grandmother = ({ cap } = {}) => person({
  cap,
  height: 1.16, dress: '#cfc4e8', apron: '#fbf6ff', hair: '#e4e6ea', bun: true, glasses: true, gown: true, shawl: '#9a6fb0', shoes: '#d77a94',
  build: 'old', style: 'parted', headSize: 0.96, chin: 0.05, face: { size: 0.86, iris: '#4f6f8a', old: true, brow: '#c9ccd2', jaw: 0.04 }, cut: { hem: -0.34, wide: 0.37 },
  manner: { quick: 0.78, stride: 0.56, stoop: 0.09, out: 0.06 },
});

export function father() {
  const hair = '#5d3a20';
  return person({
    height: 1.42, skin: '#f3cba6', dress: '#8a5a3a', short: true, socks: '#4d5a66', shoes: '#3f2b1d', hair,
    build: 'man', style: 'short', collar: '#e9d3b0', belt: '#3f2b1d', headSize: 0.88, chin: 0.05, bigger: 1.18,
    face: { size: 0.82, iris: '#4a3520', jaw: 0.1, thick: 1.5, nose: 1.35, brow: hair },
    cut: { hem: 0.04 },
    wear: { head: [...beard(hair), ...knitted('#b4472f', '#8f3524', '#fff1d8')] },
    manner: { quick: 0.88, stride: 0.84, out: 0.1 },
  });
}

export function hans() {
  const coat = '#4f8a55';
  return person({
    height: 0.98, dress: coat, short: true, socks: '#7b6248', shoes: '#5a3a2a', hair: '#b5652f', build: 'child', style: 'tousled',
    collar: '#f6ead2', belt: '#8a5a32', cuff: '#3c6b41', face: { iris: '#4b7a3a', jaw: 0.03 },
    manner: { quick: 1.1, stride: 0.82, out: 0.08 },
    also: ({ skirt, legs, fall }) => {
      for (const s of [1, -1]) skirt.add(solid([fall.over('#3c6b41', { from: 0.28, to: 0.8, a: s * 0.72, b: 0.3, around: 6, thick: 0.02 })]));
      legs[0].thigh.add(stitched([0, -0.25, 0.082], 0.085, '#b9825a'));
      return {};
    },
  });
}

/** She in her gown for the ball: ochre, with leaves that shine, over a paler one. */
export function belle() {
  const [gold, pale, hair] = ['#d99c2e', '#f6e2ae', '#4a2a1e'];
  const shine = ['#ffe58a', '#f7cf52', '#c8d86a'];
  return Object.assign(person({
    height: 1.16, dress: gold, hair, shoes: '#d5edf2', gown: true, build: 'woman', style: 'parted', bun: true, puff: 1, belt: '#7f9a3f',
    headSize: 0.95, chin: 0.035, face: { size: 0.94, iris: '#5d4a1f', lash: 0.9, jaw: -0.04 },
    cut: { top: 0.36, hem: -0.43, wide: 0.56, bell: 1.05, n: 13, fold: 0.045 },
    manner: { quick: 0.9, stride: 0.6, out: 0.3 },
    wear: {
      head: Array.from({ length: 11 }, (_, i) => {
        const a = -1.45 + (i / 10) * 2.9;
        return flat(on(a, 0.98 - Math.abs(a) * 0.12, 0.075), [0.036, 0.066, 0.016], shine[i % 3], [-0.5, a, i % 2 ? 0.8 : -0.8]);
      }),
      torso: [loft([{ y: 0.768, rx: 0.1, rz: 0.098 }, { y: 0.772, rx: 0.14, rz: 0.125 }, { y: 0.735, rx: 0.185, rz: 0.15 }, { y: 0.715, rx: 0.175, rz: 0.135 }], pale, { around: 20, steps: 1, least: 11, fold: (a) => 1 + 0.03 * cos(a * 9) })],
    },
    also: ({ skirt, torso, fall }) => {
      // The gown stands open in front over a paler one, and leaves run along its edge and its hem.
      skirt.add(solid([fall.over(pale, { from: 0.03, to: 0.985, b: 0.52, off: 0.01, around: 9, edge: (k) => 0.3 + 0.7 * k })]));
      const leaves = [];
      const lay = (a, k, size, tip, i) => leaves.push(flat(fall.at(a, k, 0.027), [size * 0.5, size, 0.008], shine[i % 3], [-0.45, a, tip]));
      for (let i = 0; i < 9; i += 1) for (const s of [1, -1]) {
        const k = 0.14 + i * 0.1;
        lay(s * 0.52 * (0.34 + 0.7 * k), k, 0.045 + 0.022 * k, s * (i % 2 ? 0.2 : 1.1), i);
      }
      for (let i = 0; i < 22; i += 1) lay(0.72 + (i / 21) * (2 * PI - 1.44), 0.9 + 0.035 * sin(i * 2.1), 0.064, i % 2 ? 0.9 : -0.9, i);
      skirt.add(solid([], leaves));
      torso.add(solid([], [dome([0, 0.72, 0.15], [0.026, 0.03, 0.02], '#ff9d7a', { corners: 9 }), ball([0, 0.72, 0.135], [0.036, 0.04, 0.02], shine[0])]));
      return {};
    },
  }), { trails: true });
}
