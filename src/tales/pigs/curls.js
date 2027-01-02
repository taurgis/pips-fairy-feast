/** @file A curl of wind: a long soft stroke that rolls up at its front, narrow where it left. It goes along +x. */

import { BufferGeometry, Float32BufferAttribute } from 'three';

/** The way of the stroke: a gentle wave that ends in a turn and a half. */
function way() {
  const points = [];
  for (let i = 0; i <= 14; i += 1) {
    const k = i / 14;
    points.push([k * 0.5 - 0.3, Math.sin(k * Math.PI * 1.4) * 0.05]);
  }
  const [x0, y0] = points[points.length - 1];
  const r = 0.085;
  for (let i = 1; i <= 18; i += 1) {
    const a = -Math.PI / 2 + (i / 18) * Math.PI * 1.7;
    const s = r * (1 - (i / 18) * 0.55);
    points.push([x0 + Math.cos(a) * s, y0 + r + Math.sin(a) * s]);
  }
  return points;
}

export function curl() {
  const points = way();
  const last = points.length - 1;
  const at = [];
  const order = [];
  points.forEach(([x, y], i) => {
    const [ax, ay] = points[Math.max(0, i - 1)];
    const [bx, by] = points[Math.min(last, i + 1)];
    const long = Math.hypot(bx - ax, by - ay) || 1;
    // Thin at both ends, widest where it begins to turn.
    const wide = 0.006 + 0.024 * Math.sin(Math.min(1, i / last + 0.08) * Math.PI);
    const nx = (-(by - ay) / long) * wide;
    const ny = ((bx - ax) / long) * wide;
    at.push(x + nx, y + ny, 0, x - nx, y - ny, 0);
    if (i < last) order.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  });
  const shape = new BufferGeometry();
  shape.setAttribute('position', new Float32BufferAttribute(at, 3));
  shape.setIndex(order);
  return shape;
}
