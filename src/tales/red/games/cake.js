/**
 * @file The cake in four: the knife waits along the first line and follows the finger. However crooked, four
 * pieces come of it; the wolf makes himself small for the smallest, and grandmother gives that one the
 * cherry. Then the others bite; his piece waits on the plate for the words that give it to him.
 */

import { InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, BoxGeometry, Vector3 } from 'three';
import { sparing } from '../../../render/figures/shapes.js';
import { RADIUS } from '../cake-props.js';
import { ease, spot } from './finger.js';

export const CAKE_AT = [1.35, 0.04, 1.6];
const SIZE = 1.5;
/** When after the second cut the pieces go: the cherry for the wolf, then the three bites. */
const SWAP = 0.9;
const BITES = [2.1, 2.5, 2.9];
const EATEN = 5.8;

/** @param {import('../set.js').Stage} stage */
export function cakeAct({ theatre, cast, sound }) {
  const { red, wolf, grandma, pip } = cast.actors;
  const { cake, knife } = cast.things;
  const centre = [CAKE_AT[0], CAKE_AT[1] + 0.3, CAKE_AT[2]];
  const cuts = [];
  let steps = 0;
  let after = -1;
  let bitten = 0;
  let done = false;
  let from = null;
  let used = false;
  let stroke = null;
  let slice = null;
  let hint = 0;
  let t = 0;
  /** Glints on the edge while it waits. */
  const line = new Mesh(new BoxGeometry(1, 0.012, 0.03), new MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.85 }));
  // Ten crumbs, drawn in one go.
  const crumbs = new InstancedMesh(new BoxGeometry(0.045, 0.045, 0.045), new MeshBasicMaterial({ color: '#e3ae6a' }), 10);
  crumbs.frustumCulled = false;
  crumbs.visible = false;
  const flying = Array.from({ length: 10 }, () => ({ at: new Vector3(), v: new Vector3(), life: 0 }));
  const where = new Matrix4();
  const drawCrumbs = () => {
    flying.forEach((one, i) => {
      const size = one.life > 0 ? 1 : 0;
      crumbs.setMatrixAt(i, where.makeScale(size, size, size).setPosition(one.at));
    });
    crumbs.instanceMatrix.needsUpdate = true;
    // The lightest quality goes without them: they are only for the look.
    crumbs.visible = !theatre.calm && !sparing() && flying.some((one) => one.life > 0);
  };
  cake.object.parent.add(line, crumbs);

  /** The angle round the cake of a stroke: down on the picture is nearer along the floor, which looks flattened. */
  const angleOf = (a, b) => Math.atan2(b.x - a.x, (b.y - a.y) * 2.4);

  function cut(angle) {
    if (cuts.length >= 2) return;
    let a = angle;
    if (cuts.length === 1) {
      // Kept clear of the first cut, so that there are never slivers.
      const off = (((a - cuts[0]) % Math.PI) + Math.PI) % Math.PI;
      if (off < 0.55) a = cuts[0] + 0.55;
      else if (off > Math.PI - 0.55) a = cuts[0] - 0.55;
    }
    cuts.push(a);
    hint = 0;
    slice = { t: 0, angle: a };
  }

  function part() {
    cake.cut(...cuts);
    cake.pieces.forEach((p) => {
      p.out = cuts.length === 2 ? 0.14 : 0.07;
    });
    grandma.do('cut');
    sound('cut');
    for (const [i, one] of flying.entries()) {
      const a = cuts.at(-1) + (i % 2 ? 0 : Math.PI);
      const r = ((i % 5) + 1) / 6 * RADIUS * SIZE;
      one.at.set(centre[0] + Math.sin(a) * r, centre[1] + 0.1, centre[2] + Math.cos(a) * r);
      one.v.set(Math.cos(a) * (i % 3 - 1) * 0.6, 1.3 + (i % 4) * 0.25, -Math.sin(a) * (i % 3 - 1) * 0.6);
      one.life = 0.7;
    }
    drawCrumbs();
    if (cuts.length === 2) {
      steps = 1;
      after = 0;
    }
  }

  const smallest = () => [0, 1, 2, 3].reduce((best, i) => (cake.size(i) < cake.size(best) - 1e-4 ? i : best), 0);
  /** Who eats which piece now: the smallest is the wolf's, and stays. */
  function eaters() {
    const rest = [0, 1, 2, 3].filter((i) => i !== smallest());
    return [[red, rest[0]], [grandma, rest[1]], [pip, rest[2]]];
  }

  return {
    get steps() {
      return steps;
    },
    get done() {
      return done;
    },
    start() {
      cast.cake(true);
      cake.object.position.set(...CAKE_AT);
      cake.object.scale.setScalar(SIZE);
      knife.visible = true;
      theatre.box(0.75, 1.25, 6.2, 3.9, [0.45, 1.15, 5.5, 3.7]);
      sound('pop');
      for (const person of [grandma, red]) person.look(centre);
      // "You cut it": she holds it out to the child.
      grandma.do('give');
      wolf.look(centre);
      pip.look(centre);
    },
    /** A stroke over the cake cuts once along the stroke; a tap cuts straight. Lift for the next cut. */
    touch(x, y, down) {
      if (cuts.length >= 2 || slice) return false;
      const c = spot(theatre, centre, RADIUS * SIZE);
      if (down) {
        from = { x, y };
        used = false;
        stroke = null;
      }
      if (!from || used) return !down && Boolean(from);
      stroke = { x, y };
      const far = Math.hypot(x - from.x, y - from.y);
      const dx = x - from.x;
      const dy = y - from.y;
      const long = dx * dx + dy * dy || 1;
      const k = Math.max(0, Math.min(1, ((c.x - from.x) * dx + (c.y - from.y) * dy) / long));
      const near = Math.hypot(from.x + dx * k - c.x, from.y + dy * k - c.y);
      if (far > c.r * 1.2 && near < c.r) {
        used = true;
        cut(angleOf(from, { x, y }));
      }
      return Math.hypot(x - c.x, y - c.y) < c.r * 2.4 || used;
    },
    lift() {
      if (from && !used && stroke) {
        const c = spot(theatre, centre, RADIUS * SIZE);
        if (Math.hypot(stroke.x - c.x, stroke.y - c.y) < c.r && Math.hypot(stroke.x - from.x, stroke.y - from.y) < c.r * 0.5) {
          cut(cuts.length ? cuts[0] + Math.PI / 2 : 0.15);
        }
      }
      from = null;
      stroke = null;
    },
    step() {
      cut(cuts.length ? cuts[0] + 1.7 : 0.2);
    },
    byItself() {
      this.step();
    },
    coach() {
      if (cuts.length >= 2 || slice) return null;
      const c = spot(theatre, centre, RADIUS * SIZE * 0.7);
      const dir = cuts.length === 0 ? [0, 1] : [1, 0];
      return {
        kind: 'drag',
        at: [{ ...c, x: c.x - dir[0] * c.r * 1.8, y: c.y - dir[1] * c.r * 1.2 }],
        to: { x: c.x + dir[0] * c.r * 1.8, y: c.y + dir[1] * c.r * 1.2 },
      };
    },
    help() {
      grandma.do('point', { lift: 1.0, out: 0.1 });
      sound('soft');
      hint = 1.4;
    },
    update(dt) {
      t += dt;
      hint = Math.max(0, hint - dt);
      for (const one of flying) {
        if (one.life <= 0) continue;
        one.life -= dt;
        one.v.y -= 6 * dt;
        one.at.addScaledVector(one.v, dt);
        if (one.at.y < 0.08) one.at.y = 0.08;
      }
      if (crumbs.visible) drawCrumbs();
      // The line along which the knife waits, and along which it glides.
      const wait = cuts.length === 0 ? 0.15 : cuts[0] + Math.PI / 2;
      const a = slice ? slice.angle : wait;
      const [sx, sz] = [Math.sin(a), Math.cos(a)];
      const r = RADIUS * SIZE;
      line.visible = cuts.length < 2 && !slice;
      line.position.set(centre[0], centre[1] + 0.16, centre[2]);
      line.rotation.y = a - Math.PI / 2;
      line.scale.x = r * 2 * (hint > 0 ? Math.abs(Math.sin(hint * 5)) + 0.2 : 1);
      line.material.opacity = 0.5 + Math.sin(t * 4) * 0.35;
      if (slice) {
        slice.t += dt / 0.55;
        const k = ease(slice.t);
        const along = -1.25 + 2.5 * k;
        knife.position.set(centre[0] + sx * r * along, centre[1] + 0.42 - Math.sin(k * Math.PI) * 0.34, centre[2] + sz * r * along);
        knife.rotation.set(0, a - Math.PI / 2, 0.08);
        if (slice.t >= 1) {
          slice = null;
          part();
        }
      } else if (cuts.length < 2) {
        // Ready, glinting over the first line; or under the finger.
        const lift = theatre.calm ? 0 : Math.sin(t * 2.6) * 0.04;
        if (from && stroke && !used) {
          const [x] = theatre.atDepth(stroke.x, stroke.y, centre[2]);
          knife.position.set(x, centre[1] + 0.45, centre[2] - 0.1);
          knife.rotation.set(0, a - Math.PI / 2, -0.15);
        } else {
          knife.position.set(centre[0] - sx * r * 1.15, centre[1] + 0.44 + lift, centre[2] - sz * r * 1.15);
          knife.rotation.set(0, a - Math.PI / 2, -0.25);
        }
      } else knife.visible = false;
      if (after < 0 || done) return;
      const was = after;
      after += dt;
      const who = eaters();
      if (was < 0.2 && after >= 0.2) {
        // He makes himself small for the smallest piece.
        wolf.feel('sulk');
        wolf.look([centre[0], 0.1, centre[2]]);
      }
      if (was < SWAP && after >= SWAP) {
        cake.cherry(smallest());
        grandma.do('give');
        sound('pop');
        wolf.feel('glad');
        wolf.look(grandma.group.position.toArray());
      }
      while (bitten < BITES.length && after >= BITES[bitten]) {
        const [person, i] = who[bitten];
        cast.eat(i, person);
        person.look?.(null);
        bitten += 1;
      }
      if (after >= EATEN) done = true;
    },
    stop() {
      line.removeFromParent();
      crumbs.removeFromParent();
      knife.visible = false;
    },
  };
}
