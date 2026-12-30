/** @file Kleine hulpjes om vormen van pips-engine tot een ding te maken. */
import { Group, Mesh, MeshBasicMaterial, CircleGeometry } from 'three';
import { actorInk, plainMaterial } from 'pips-engine/look/materials.js';
import { blob, box, cyl, merge, ring, soft, tube } from 'pips-engine/look/geo.js';

export { blob, box, cyl, merge, ring, soft, tube };
const BIG = [22, 15]; const MID = [14, 10]; const SMALL = [10, 8];
export const ball = (c, r, colour, shape = null, rot = null, seg) => blob({ c, r: typeof r === 'number' ? [r, r, r] : r, seg: seg ?? (Math.max(...[r].flat()) > 0.3 ? BIG : Math.max(...[r].flat()) > 0.1 ? MID : SMALL), shape, rot }, typeof colour === 'string' ? soft(colour) : colour);
export const flat = (c, r, colour, rot = null) => blob({ c, r, seg: SMALL, rot }, colour);
export const block = (c, size, colour, radius = 0.05, rot = null) => box({ c, size, radius, rot, detail: { box: 2 } }, soft(colour));
export const rod = (c, r, len, colour, more = {}) => cyl({ c, r, len, sides: 14, ...more }, soft(colour));
export const loop = (c, radius, thick, colour, more = {}) => ring({ c, radius, tube: thick, seg: [6, 22], ...more }, soft(colour));
export const rope = (path, r, colour, steps = 10) => tube({ path, steps, sides: 8, radius: typeof r === 'function' ? r : () => r, color: (t, a, out) => out.set(colour).multiplyScalar(0.82 + 0.18 * Math.sin(a)) });

/** `inked` krijgt een inktlijn, `plain` niet. */
export function solid(inked, plain = []) {
  const group = new Group();
  if (inked.length) {
    const g = merge(inked);
    group.add(new Mesh(g, plainMaterial), new Mesh(g, actorInk));
  }
  if (plain.length) group.add(new Mesh(merge(plain), plainMaterial));
  return group;
}
export const at = (object, x, y, z) => { object.position.set(x, y, z); return object; };
const shade = new MeshBasicMaterial({ color: '#17323a', transparent: true, opacity: 0.2, depthWrite: false });
/** Een zachte vlek op de grond onder een figuur. */
export function shadow(rx, rz = rx) {
  const m = new Mesh(new CircleGeometry(1, 28), shade);
  m.rotation.x = -Math.PI / 2; m.scale.set(rx, rz, 1); m.position.y = 0.025; m.renderOrder = 1;
  return m;
}
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const ease = (k) => { const t = clamp(k); return t * t * (3 - 2 * t); };
export const during = (t, a, b, c, d) => ease((t - a) / (b - a)) * (1 - ease((t - c) / (d - c)));

