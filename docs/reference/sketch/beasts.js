/** @file Figuren die de Roodkapje-proef nog niet had: een biggetje en een beer (één bouwer), en nieuwe mensen. */
import { Group } from 'three';
import { at, ball, clamp, ease, flat, loop, rod, shadow, solid } from './make.js';
import { person } from './people.js';

const INK = '#1d3b40';
const { sin, abs, max, exp } = Math;

/** Een dik rechtopstaand dier. Het hopt, knikt, kijkt en zwaait; een vol geraamte komt pas in het spel zelf. */
export function beast({ kind = 'pig', skin = '#f7a9b4', snout = '#ef8b9b', cloth = '#3f8f8a', scale = 1 }) {
  const group = new Group(); const body = new Group(); group.add(body);
  const pig = kind === 'pig';
  body.add(solid([
    ball([0, 0.52, 0], [0.4, 0.42, 0.36], skin), ball([0, 0.42, 0.01], [0.42, 0.33, 0.375], cloth, (v, u) => { if (u.y > 0.35) v.y = 0.35 * 0.33; }),
    ...[1, -1].flatMap((s) => [ball([0.17 * s, 0.1, 0.05], [0.13, 0.12, 0.17], pig ? '#a85b66' : skin), rod([0.17 * s, 0.68, 0.27], 0.035, 0.34, cloth, { rot: [-0.5, 0, 0.1 * s] }), ball([0.17 * s, 0.56, 0.355], 0.04, '#ffd24d')]),
    ...(pig ? [loop([0, 0.5, -0.4], 0.075, 0.028, skin)] : [ball([0, 0.42, -0.38], 0.1, skin)]),
  ]));
  const arms = [1, -1].map((s) => { const a = at(solid([ball([0, -0.14, 0], [0.1, 0.2, 0.1], skin), ball([0, -0.32, 0.01], [0.085, 0.07, 0.085], pig ? '#a85b66' : skin)]), 0.35 * s, 0.7, 0.04); a.rotation.z = 0.35 * s; body.add(a); return a; });
  const head = at(new Group(), 0, 0.88, 0.02); body.add(head);
  const ears = [1, -1].map((s) => pig
    ? ball([0.24 * s, 0.6, 0.06], [0.13, 0.17, 0.06], skin, (v, u) => { v.x *= 1 - max(0, u.y) * 0.7; v.z += max(0, u.y) * 0.16; }, [0.2, 0, -0.45 * s])
    : ball([0.27 * s, 0.58, -0.02], [0.12, 0.12, 0.07], skin));
  const nose = pig
    ? [ball([0, 0.24, 0.37], [0.15, 0.115, 0.1], snout, (v, u) => { if (u.z > 0.3) v.z = 0.045; })]
    : [ball([0, 0.2, 0.33], [0.17, 0.13, 0.13], snout), ball([0, 0.27, 0.445], [0.06, 0.045, 0.035], INK)];
  const plain = pig ? [1, -1].map((s) => flat([0.052 * s, 0.245, 0.424], [0.02, 0.034, 0.012], '#8c3f4f')) : [];
  for (const s of [1, -1]) plain.push(flat([s * 0.26, 0.2, 0.29], [0.065, 0.04, 0.018], pig ? '#f0808f' : '#d98a62', [0, s * 0.7, 0]));
  head.add(solid([ball([0, 0.3, 0], [0.4, 0.37, 0.36], skin), ...ears, ...nose], plain));
  const eyes = [1, -1].map((s) => { const e = at(solid([], [flat([0, 0, 0], [0.043, 0.058, 0.03], INK, [0, s * 0.34, 0]), flat([0.014, 0.022, 0.026], [0.015, 0.017, 0.009], '#ffffff')]), s * 0.16, 0.38, 0.31); head.add(e); return e; });
  const mouth = at(solid([], [flat([0, 0, 0], [0.055, 0.045, 0.02], '#7a2d2d')]), 0, pig ? 0.085 : 0.045, 0.335); head.add(mouth);
  group.add(shadow(0.45, 0.38)); group.scale.setScalar(scale);
  let t = scale * 7; let up = 0; let v = 0; let squash = 0; let talk = 0; let wave = 0; let blink = 1.5; let wide = 0; let yaw = 0; let goal = 0; let nod = 0;
  return {
    group, head, calm: false,
    hop(h = 0.25) { if (up <= 0) { v = Math.sqrt(2 * 7 * h); up = 0.0001; } }, say(s) { talk = s; }, wave(s = 2) { wave = s; }, gasp() { wide = 1.4; }, face(a) { goal = a; }, nod() { nod = 1; },
    update(dt) {
      t += dt; talk = max(0, talk - dt); wave = max(0, wave - dt); wide = max(0, wide - dt); nod = max(0, nod - dt); blink -= dt; if (blink < -0.12) blink = 1.8 + (t % 1) * 3;
      if (up > 0) { v -= 7 * dt; up += v * dt; if (up <= 0) { up = 0; squash = 1; } } squash *= exp(-dt * 7);
      const live = this.calm ? 0 : 1; const b = sin(t * 2.4) * 0.012 * live; const q = squash * 0.16 * live;
      body.position.y = up; body.scale.set(1 + q, 1 - q + b, 1 + q); body.rotation.z = sin(t * 1.3) * 0.02 * live;
      yaw += (goal - yaw) * (1 - exp(-dt * 6)); head.rotation.set(sin(t * 1.1) * 0.03 * live + sin(nod * 14) * 0.16 * nod, yaw + sin(t * 0.7) * 0.06 * live, sin(t * 0.9) * 0.04 * live);
      arms.forEach((a, i) => { const s = i ? -1 : 1; const lift = (up > 0 ? 1.3 : 0) + (wave > 0 && i ? 2.1 + sin(t * 13) * 0.3 : 0); a.rotation.z += (0.35 * s + s * lift - a.rotation.z) * (1 - exp(-dt * 12)); a.rotation.x = -0.15 - (talk > 0 ? abs(sin(t * 4 + i)) * 0.5 : 0) - (wide > 0 ? 1.1 : 0); });
      const e = blink < 0 ? 0.12 : 1; for (const y of eyes) y.scale.set(wide > 0 ? 1.3 : 1, (wide > 0 ? 1.35 : 1) * e, 1);
      const open = talk > 0 ? 0.3 + abs(sin(t * 11)) * 0.7 : wide > 0 ? 1 : 0; mouth.visible = open > 0; mouth.scale.set(1, max(0.2, open), 1);
    },
  };
}
export const big = (cloth, scale = 1) => beast({ cloth, scale });
export const beer = (scale = 1, cloth = '#e2a43b') => beast({ kind: 'bear', skin: '#a86f45', snout: '#e2bb8c', cloth, scale });

export const goudlokje = () => person({ height: 1, dress: '#6fb7dd', apron: '#fff6e4', hair: '#f0bd3f', braids: true, shoes: '#35607a', manner: { quick: 1.15 } });
export const assepoester = () => person({ height: 1.2, dress: '#b9a3ea', apron: '#d9ccf7', hair: '#c9803e', bun: true, shoes: '#dff3fb', manner: { quick: 1 } });
export const jan = () => person({ height: 1.02, dress: '#5a9c4d', hair: '#7a4a26', shoes: '#6b3f2a', shawl: '#8b5e3e', manner: { quick: 1.2 } });
export function bakster() {
  const p = person({ height: 1.12, dress: '#7a5aa6', apron: '#ffe6ef', hair: '#e4e6ea', bun: false, glasses: true, shoes: '#5a3a2a', manner: { quick: 0.85, stoop: 0.08 } });
  const hat = solid([rod([0, 0.72, -0.04], 0.56, 0.05, '#523a7a'), rod([0, 1.0, -0.06], 0.3, 0.56, '#5f458a', { top: 0.04 }), loop([0, 0.78, -0.05], 0.29, 0.035, '#ff9fb8', { rot: [Math.PI / 2, 0, 0] })]);
  hat.rotation.x = -0.12; p.head.add(hat); return p;
}
export { at, clamp, ease };
