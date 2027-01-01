/**
 * @file From here to there: getting going, along a line, and slowing down. Nobody slides: Pip and the wolf
 * trot on their four legs and people take steps, exactly as far as they get.
 */
import { CatmullRomCurve3, InstancedMesh, Object3D, Vector3 } from 'three';
import { clamp, ease } from '../figures/shapes.js';

const { PI, atan2, max, min, sqrt, exp, abs, sin } = Math;
const near = (from, to) => {
  const d = (to - from) % (2 * PI);
  return ((d + 3 * PI) % (2 * PI)) - PI;
};

/**
 * Gives a figure legs. `fox`: a fox or wolf, moved by `act`; with `stands` he stays on his four legs where he stops.
 * `turning`: how fast it can come round; four legs need longer for it than two.
 */
export function walker(actor, { fox = false, speed = 1.2, stands = false, turning = 6.5 } = {}) {
  const me = { x: 0, y: 0, z: 0, turn: 0 };
  /** What a fox is held in where he is, such as sitting. @type {{ how: string, k: number } | null} */
  let held = null;
  let far = 0;
  let v = 0;
  let k = 0;
  let way = null;
  let face = null;
  let spin = null;
  let leap = null;
  const p = new Vector3();
  const d = new Vector3();
  const place = () => {
    if (fox) {
      // Asked to sit while he is still on his way, he sits down when he has got there.
      if (held && !way && !leap) actor.act(held.how, held.k, { ...me, far: 0 });
      else if (!leap) actor.act(k > 0.02 || stands ? 'go' : 'stand', k, { ...me, far });
    } else {
      actor.group.position.set(me.x, me.y, me.z);
      actor.group.rotation.set(0, me.turn, 0);
      actor.walk(far, k);
    }
  };
  return {
    me,
    /**
     * Holds a fox in one act, or lets him go again. He is still told where he is: told nothing, he would snap
     * to another turn.
     * @param {string | null} how `stand` sits @param {number} [part]
     */
    hold(how, part = 0) {
      held = how ? { how, k: part } : null;
    },
    get going() {
      return Boolean(way);
    },
    /** Carried to a place by somebody else, such as through a hop: the way ends here. */
    carried(x, y, z) {
      Object.assign(me, { x, y, z });
      way = null;
      v = 0;
    },
    put(x, z, turn = 0, y = 0) {
      Object.assign(me, { x, y, z, turn });
      v = 0;
      k = 0;
      way = null;
      face = null;
      spin = null;
      leap = null;
      actor.group.visible = true;
      place();
    },
    /** Walk past the points, then turn to `turn`. */
    go(points, turn, s = speed) {
      const all = [[me.x, me.z], ...points].map(([x, z]) => new Vector3(x, 0, z));
      const curve = new CatmullRomCurve3(all, false, 'centripetal');
      const long = curve.getLength();
      // Already there: only turn.
      // Who has to go half a pace and can, goes sideways or backward and does not turn round for it.
      const aside = Boolean(actor.sidesteps && !actor.four && !actor.rush && long < 0.55);
      way = long > 0.01 ? { curve, long, done: 0, turn, s: aside ? Math.min(s, 0.6) : s, aside } : null;
      face = way ? null : turn;
    },
    face(turn) {
      face = turn;
    },
    /** Goes on along the same way at another speed. */
    pace(s) {
      if (way) way.s = s;
    },
    spin(long = 1.15, times = 1) {
      spin = { t: 0, long, from: me.turn, by: times * 2 * PI };
    },
    /** A real leap to a place: down, off, and landing. */
    leap(x, z, y, turn, up = 0.9, long = 0.72) {
      way = null;
      leap = { t: -0.34, long, from: { ...me }, to: { x, y, z, turn }, up };
    },
    update(dt, calm) {
      if (dt <= 0) {
        place();
        return;
      }
      if (spin) {
        spin.t += dt;
        me.turn = spin.from + spin.by * ease(spin.t / spin.long);
        if (spin.t >= spin.long) {
          me.turn = spin.from;
          spin = null;
        }
      }
      if (leap) {
        leap.t += dt;
        const e = clamp(leap.t / leap.long);
        const { from, to } = leap;
        const aim = atan2(to.x - from.x, to.z - from.z);
        me.turn = from.turn + near(from.turn, aim) * ease((leap.t + 0.34) / 0.3);
        if (leap.t > 0) {
          me.x = from.x + (to.x - from.x) * e;
          me.z = from.z + (to.z - from.z) * e;
          me.y = from.y + (to.y - from.y) * e + (calm ? 0.2 : 1) * leap.up * 4 * e * (1 - e);
        }
        actor.act(leap.t < 0 ? 'gather' : 'leap', leap.t < 0 ? clamp((leap.t + 0.34) / 0.3) : e, { ...me, far });
        if (e >= 1) {
          Object.assign(me, { x: to.x, y: to.y, z: to.z });
          face = to.turn;
          leap = null;
          actor.onLand?.();
        }
        return;
      }
      if (way) {
        way.curve.getPointAt(clamp(way.done / way.long), p);
        way.curve.getTangentAt(clamp((way.done + 0.12) / way.long), d);
        const off = way.aside ? 0 : near(me.turn, atan2(d.x, d.z));
        me.turn += clamp(off * (1 - exp(-dt * 8)), -dt * turning, dt * turning);
        // Turn first, then go; and slow down in time.
        const most = min(way.s, sqrt(2 * 2.6 * max(0, way.long - way.done)) + 0.05) * (abs(off) > 0.9 ? 0.15 : 1);
        v += clamp(most - v, -dt * 6, dt * 3.4);
        way.done = min(way.long, way.done + v * dt);
        far += v * dt;
        way.curve.getPointAt(clamp(way.done / way.long), p);
        me.x = p.x;
        me.z = p.z;
        if (way.long - way.done < 0.004) {
          face = way.turn;
          way = null;
          v = 0;
        }
      } else v = 0;
      // How much of a walk it is: quickly on, and at the end still within one step.
      k += clamp((way ? min(1, 0.35 + (v / way.s) * 1.2) * min(1, v * 9) : 0) - k, -dt * 4.5, dt * 7);
      if (face !== null && face !== undefined && !way) {
        const off = near(me.turn, face);
        me.turn += clamp(off * (1 - exp(-dt * 6)), -dt * min(4.2, turning), dt * min(4.2, turning));
        if (abs(off) < 0.004) {
          me.turn = face;
          face = null;
        }
      }
      place();
    },
  };
}

/** Puffs of dust at a landing: one picture drawn as often as needed, so that a cloud is one draw. */
export function puffs(scene, make) {
  const one = make();
  const mesh = new InstancedMesh(one.geometry, one.material, 14);
  mesh.count = 0;
  mesh.frustumCulled = false;
  mesh.visible = false;
  scene.add(mesh);
  const at = new Object3D();
  const all = Array.from({ length: 14 }, () => ({ t: 1 }));
  let next = 0;
  /** Puts those that still hang in the air at the front of the list the picture draws. */
  function draw() {
    let n = 0;
    for (const q of all) {
      if (q.t >= 1) continue;
      const e = 1 - (1 - q.t) ** 2;
      at.position.set(q.x + q.dx * e * 0.42 * q.spread, q.y + 0.05 + e * 0.16 * q.spread, q.z + 0.1 + q.dz * e * 0.3 * q.spread);
      at.scale.setScalar(q.size * 0.1 * sin(PI * min(1, 0.25 + q.t * 0.75)));
      at.updateMatrix();
      mesh.setMatrixAt(n, at.matrix);
      n += 1;
    }
    mesh.count = n;
    mesh.visible = n > 0;
    mesh.instanceMatrix.needsUpdate = true;
  }
  return {
    /** `spread`: how far they fly apart, `size` how big they are. */
    at(x, z, n = 5, size = 1, y = 0, spread = size) {
      for (let i = 0; i < n; i++) {
        const q = all[next++ % all.length];
        const a = (i / n) * 2 * PI + 0.4;
        Object.assign(q, {
          t: 0,
          x,
          y,
          z,
          dx: sin(a),
          dz: sin(a + PI / 2) * 0.6,
          size: size * (0.8 + (i % 3) * 0.2),
          spread: spread * (0.8 + (i % 3) * 0.2),
          long: size > 2 ? 1 : 0.55,
        });
      }
      draw();
    },
    clear() {
      for (const q of all) q.t = 1;
      draw();
    },
    update(dt) {
      if (mesh.count === 0) return;
      for (const q of all) if (q.t < 1) q.t = min(1, q.t + dt / q.long);
      draw();
    },
  };
}
