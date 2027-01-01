/**
 * @file The white duck that carries them over the water. It swims as a duck does: the body rides low and
 * steady, the feet paddle one after the other under water, a wake trails behind, and the tail wags when it
 * is pleased. Ashore it waddles, and to get dry it rears up, beats its wings and shakes all over.
 */

import { Group } from 'three';
import { bake, show } from '../../render/figures/bake.js';
import { ball, clamp, during, ease, flat, rope, shadow, solid } from '../../render/figures/shapes.js';

const WHITE = '#fbfaf4';
const WING = '#eceee8';
const ORANGE = '#f29a2e';
const INK = '#1d3b40';

const { sin, cos, PI, max, abs } = Math;

function shape() {
  const root = new Group();
  const body = new Group();
  root.add(body);
  body.add(
    solid([
      ball(
        [0, 0.3, -0.04],
        [0.33, 0.3, 0.58],
        WHITE,
        (v, u) => {
          // Full at the breast, drawn out and up at the back.
          if (u.z < -0.3) v.y += (-0.3 - u.z) * 0.12;
          v.x *= 1 - max(0, -u.z - 0.4) * 0.35;
        },
        null,
        [30, 20],
      ),
      ball([0, 0.34, 0.3], [0.27, 0.29, 0.28], WHITE, null, null, [28, 18]),
    ]),
  );
  const tail = new Group();
  tail.position.set(0, 0.44, -0.52);
  tail.add(
    solid([
      ball([0, 0.04, -0.07], [0.15, 0.08, 0.17], WHITE, null, [0.5, 0, 0]),
      // The curl on a drake's tail.
      rope([[0, 0.08, -0.14], [0, 0.2, -0.22], [0, 0.25, -0.17], [0, 0.21, -0.12]], (t) => 0.045 - 0.03 * t, WHITE, 10),
    ]),
  );
  body.add(tail);
  const neck = new Group();
  neck.position.set(0, 0.42, 0.4);
  // A long neck in one bend, thick at the breast.
  neck.add(solid([rope([[0, -0.04, -0.04], [0, 0.14, 0.09], [0, 0.3, 0.075], [0, 0.46, 0.085]], (t) => 0.17 - 0.06 * t, WHITE, 16)]));
  body.add(neck);
  const head = new Group();
  head.position.set(0, 0.47, 0.09);
  head.add(
    solid(
      [ball([0, 0.05, 0.02], [0.19, 0.17, 0.2], WHITE)],
      [-1, 1].flatMap((s) => [
        flat([s * 0.128, 0.1, 0.155], [0.035, 0.045, 0.025], INK, [0, s * 0.6, 0]),
        flat([s * 0.14, 0.118, 0.176], [0.012, 0.013, 0.008], '#ffffff'),
        flat([s * 0.155, 0.015, 0.14], [0.045, 0.028, 0.012], '#f8b5a8', [0, s * 0.85, 0]),
      ]),
    ),
  );
  neck.add(head);
  const bill = new Group();
  bill.position.set(0, 0.04, 0.19);
  bill.add(
    solid(
      [ball([0, 0.012, 0.1], [0.11, 0.043, 0.15], ORANGE)],
      [-1, 1].map((s) => flat([s * 0.03, 0.05, 0.13], [0.01, 0.006, 0.018], '#b86a18')),
    ),
  );
  head.add(bill);
  const jaw = new Group();
  jaw.position.set(0, 0.012, 0.19);
  jaw.add(solid([ball([0, -0.022, 0.08], [0.082, 0.028, 0.11], '#e0861f')]));
  head.add(jaw);
  const wings = [-1, 1].map((s) => {
    const wing = new Group();
    wing.position.set(s * 0.27, 0.4, 0.12);
    // Folded flat along her side, with the tips of the long feathers crossing at the back.
    wing.add(
      solid([
        ball([s * 0.02, -0.07, -0.19], [0.07, 0.16, 0.32], WING, null, [-0.12, s * -0.08, 0]),
        ball([s * -0.04, -0.04, -0.47], [0.045, 0.07, 0.17], WING, null, [0.22, s * -0.3, 0]),
      ]),
    );
    body.add(wing);
    return wing;
  });
  const feet = [-1, 1].map((s) => {
    const foot = new Group();
    foot.position.set(s * 0.15, 0.18, -0.06);
    foot.add(
      solid([
        ball([0, -0.09, 0], [0.04, 0.11, 0.04], ORANGE),
        ball([0, -0.175, 0.09], [0.11, 0.022, 0.13], ORANGE, (v, u) => {
          // Three toes with skin between them.
          if (u.z > 0.4) v.z *= 1 - 0.16 * max(0, sin(u.x * 7));
          if (u.z < 0) v.x *= 1 + u.z * 0.75;
        }),
      ]),
    );
    body.add(foot);
    return foot;
  });
  return { root, parts: { body, tail, neck, head, bill, jaw, wings, feet } };
}

/**
 * A child astride her back: a leg hanging on each side. Call it after the child has moved.
 * @param {{ legs: { thigh: any, shin: any, foot: any, s: number }[] }} child
 * @param {number} [k] how far the legs have come round her, from as they stand (0) to astride (1)
 */
export function astride(child, k = 1) {
  const to = (from, end) => from + (end - from) * k;
  for (const { thigh, shin, foot, s } of child.legs) {
    thigh.rotation.set(to(thigh.rotation.x, -0.45), to(thigh.rotation.y, 0), to(thigh.rotation.z, s * 1.2));
    shin.rotation.x = to(shin.rotation.x, 0.25);
    foot.rotation.x = to(foot.rotation.x, 0.1);
  }
}

export function duck(size = 1.25) {
  const made = shape();
  const tree = bake(made.root);
  const b = tree.bone;
  const p = made.parts;
  const bones = {
    body: b(p.body),
    tail: b(p.tail),
    neck: b(p.neck),
    head: b(p.head),
    jaw: b(p.jaw),
    wings: p.wings.map(b),
    feet: p.feet.map(b),
  };
  const group = new Group();
  const inner = new Group();
  inner.scale.setScalar(size);
  inner.add(tree.object);
  const spot = shadow(0.42, 0.6);
  inner.add(spot);
  group.add(inner);

  let t = 0;
  let wag = 0;
  let quack = 0;
  let shake = 0;
  let stride = 0;
  let goal = null;
  let turnY = 0;
  let pitchHead = 0;
  return {
    group,
    size,
    /** Where a child sits: on its back. */
    /** How high the top of its back is now, and how far behind its middle a child sits. */
    get back() {
      return group.position.y + (bones.body.position.y + 0.58) * size;
    },
    seat: -0.1 * size,
    swimming: false,
    /** How fast it goes, for the feet and the wake. */
    speed: 0,
    wag(s = 1.2) {
      wag = s;
    },
    quack(s = 0.7) {
      quack = s;
    },
    /** Rears up, beats its wings and shakes itself dry. */
    shake() {
      shake = 2;
    },
    get shaking() {
      return shake > 0;
    },
    /** Turns its head to a point of the world. @param {number[] | null} at */
    look(at) {
      goal = at;
    },
    update(dt, calm) {
      t += dt;
      wag = max(0, wag - dt);
      quack = max(0, quack - dt);
      shake = max(0, shake - dt);
      const live = calm ? 0 : 1;
      const swim = this.swimming;
      const v = this.speed;
      stride += dt * (v > 0.05 ? 2 + v * 3.2 : 0);
      const going = clamp(v, 0, 1);
      // In the water the body rides low and the legs are under it; ashore it stands on them.
      const ride = swim ? -0.17 : 0.11;
      const k = 2 - shake;
      const rear = shake > 0 ? during(k, 0, 0.35, 1.3, 1.8) * live : 0;
      const rattle = shake > 0 ? during(k, 0.9, 1.1, 1.7, 2) * live : 0;
      const waddle = swim ? 0 : going * live;
      bones.body.position.y = ride + (swim ? sin(t * 2.1) * 0.016 + sin(stride * PI * 2) * 0.008 * going : abs(sin(stride * PI)) * 0.05 * waddle) * live + rear * 0.1;
      bones.body.rotation.x = -rear * 0.65 + (swim ? sin(t * 2.1 + 1) * 0.02 * live : 0);
      bones.body.rotation.z = sin(stride * PI) * 0.13 * waddle + sin(t * 34) * 0.14 * rattle;
      bones.body.rotation.y = sin(t * 29) * 0.09 * rattle;
      spot.visible = !swim;
      // Feet: back with the web spread, forward folded, one after the other.
      bones.feet.forEach((foot, i) => {
        const at = stride * (swim ? 2 : 1) * PI + i * PI;
        const push = sin(at);
        foot.rotation.x = push * (swim ? 0.75 : 0.5) * going;
        foot.position.y = foot.userData.y ??= foot.position.y;
        if (!swim) foot.position.y += max(0, cos(at)) * 0.07 * going;
        foot.scale.x = swim && cos(at) > 0 ? 0.55 : 1;
      });
      const wags = wag > 0 ? sin(t * 19) * 0.55 * live : 0;
      bones.tail.rotation.y = wags + sin(t * 26) * 0.5 * rattle;
      // Wings beat wide while it rears; folded else.
      bones.wings.forEach((wing, i) => {
        const s = i ? 1 : -1;
        const beat = rear * (0.75 + sin(t * 17) * 0.65);
        wing.rotation.z = s * beat * 1.5;
        wing.rotation.x = -beat * 0.35;
      });
      // The head: to what it looks at, else straight ahead with a small nod while it paddles.
      let wantY = 0;
      let wantX = 0;
      if (goal) {
        const dx = goal[0] - group.position.x;
        const dz = goal[2] - group.position.z;
        const c = cos(group.rotation.y);
        const s = sin(group.rotation.y);
        wantY = clamp(Math.atan2(dx * c - dz * s, dx * s + dz * c), -1.35, 1.35);
        wantX = clamp((0.9 * size - (goal[1] ?? 0)) * 0.2, -0.3, 0.4);
      }
      turnY += (wantY - turnY) * clamp(dt * 6);
      pitchHead += (wantX - pitchHead) * clamp(dt * 6);
      bones.neck.rotation.y = turnY * 0.4;
      bones.head.rotation.y = turnY * 0.6 + sin(t * 31) * 0.3 * rattle;
      bones.head.rotation.x = pitchHead + sin(t * 1.3) * 0.04 * live - rear * 0.3;
      bones.neck.rotation.x = sin(stride * PI * 2) * 0.05 * going * live - rear * 0.15 + (swim ? 0 : sin(stride * PI * 2) * 0.12 * waddle);
      bones.jaw.rotation.x = quack > 0 ? abs(sin(t * 15)) * 0.5 * ease(quack * 5) : 0;
      show(bones.jaw, true);
    },
  };
}
