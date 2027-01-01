/**
 * @file How the small beasts go. A mouse scurries with its paws in two diagonal pairs, in short runs with a
 * stop to smell between them; a horse walks one leg after another (hind, front, other hind, other front) and
 * trots in diagonal pairs, with a moment in the air (docs/research.md). A foot on the ground goes back as fast
 * as the body goes on, so it stays where it is. Each beast can also sit up, sleep, and look somewhere.
 */

const { sin, cos, abs, min, max, hypot, atan2, acos, PI } = Math;

/** Where in its stride each leg lifts: front left, front right, hind left, hind right. */
const WALK = [0.25, 0.75, 0, 0.5];
const TROT = [0.5, 0, 0, 0.5];
const clamp = (v, a, b) => max(a, min(b, v));
/** Toward `to` at `rate` a second, whatever the step. */
const toward = (now, to, rate, dt) => now + (to - now) * min(1, dt * rate);
const turned = (a) => atan2(sin(a), cos(a));

/** Two bones that reach for a point `x` ahead and `y` below their joint; `bend` 1: the middle goes forward. */
function reach(leg, x, y, bend) {
  const d = clamp(hypot(x, y), abs(leg.a - leg.b) + 0.001, leg.a + leg.b - 0.001);
  const lean = atan2(x, y);
  const alpha = acos(clamp((leg.a ** 2 + d * d - leg.b ** 2) / (2 * leg.a * d), -1, 1));
  const gamma = acos(clamp((leg.a ** 2 + leg.b ** 2 - d * d) / (2 * leg.a * leg.b), -1, 1));
  leg.top.rotation.x = -(lean + bend * alpha);
  leg.knee.rotation.x = bend * (PI - gamma);
  leg.end.rotation.x = -(leg.top.rotation.x + leg.knee.rotation.x);
}

/**
 * @typedef {Object} Kind
 * @property {number} stride the way of one round of the legs, at a walk
 * @property {number} lift how high a foot comes
 * @property {boolean} trots whether it goes over into a trot when it hurries
 * @property {number} fast the speed at which it trots
 * @property {number} turn how quickly it turns about
 * @property {number} knees how high it lifts its knees when it shows off
 */

const KINDS = {
  mouse: { stride: 0.17, lift: 0.032, trots: false, fast: 0, turn: 8, knees: 0.06 },
  horse: { stride: 0.62, lift: 0.075, trots: true, fast: 1.5, turn: 4.5, knees: 0.17 },
  dog: { stride: 0.3, lift: 0.045, trots: true, fast: 0.9, turn: 5, knees: 0.08 },
};

/**
 * One beast on its way. `body` is one of `beasts().all`.
 * @param {any} body @param {keyof typeof KINDS} kind @param {number} seed
 */
export function beast(body, kind, seed = 0) {
  const k = KINDS[kind];
  const { root, spot, size } = body;
  const at = { x: 0, z: 0, y: 0, turn: 0 };
  const pose = { sit: 0, sleep: 0, up: 0, lookY: 0, lookX: 0, prance: 0, trot: 0, go: 0 };
  const want = { sit: 0, sleep: 0, up: 0, lookY: 0, lookX: 0, prance: 0 };
  let path = null;
  let phase = seed * 0.17;
  let clock = seed * 3.1;
  let speed = 0;
  let face = 0;
  let follow = null;
  let calm = false;

  function place(x, z, turn = at.turn) {
    Object.assign(at, { x, z, turn });
    face = turn;
    path = null;
    follow = null;
    speed = 0;
    pose.go = 0;
    draw(0);
  }

  /** On toward the next point of the way, at its speed; it slows on the last stretch. */
  function travel(dt) {
    let target = null;
    let pace = 0;
    if (follow) {
      const to = follow();
      target = [to[0], to[1]];
      pace = to[2] ?? 0;
    } else if (path) {
      [target, pace] = [path.points[0], path.speed];
    }
    if (!target) {
      speed = toward(speed, 0, 9, dt);
      return 0;
    }
    const dx = target[0] - at.x;
    const dz = target[1] - at.z;
    const far = hypot(dx, dz);
    const last = follow || path.points.length === 1;
    if (far < (follow ? 0.012 : 0.03)) {
      if (follow) {
        speed = toward(speed, 0, 9, dt);
        return 0;
      }
      path.points.shift();
      if (!path.points.length) {
        const { done, facing } = path;
        path = null;
        if (facing !== null) face = facing;
        done?.();
      }
      return 0;
    }
    face = atan2(dx, dz);
    // Turn first, then go: nobody runs sideways.
    const off = abs(turned(face - at.turn));
    const wanted = (last ? min(pace, far * 6 + 0.06) : pace) * (off > 1.3 ? 0.15 : 1);
    speed = toward(speed, wanted, 6, dt);
    const step = min(far, speed * dt);
    at.x += (dx / far) * step;
    at.z += (dz / far) * step;
    return step;
  }

  function draw() {
    const { hips, neck, head, ears, tails, feather, legs, hipY } = body;
    const resting = 1 - pose.go;
    const t = calm ? 0 : clock;
    const trot = pose.trot;
    const lifting = (k.lift + (k.knees - k.lift) * pose.prance) * min(1, pose.go * 2.5);
    const duty = 0.62 - 0.17 * trot;
    const long = k.stride * duty * (1 + 0.15 * trot);
    const bob = pose.go * (abs(sin((phase + 0.12) * PI * 2)) * (trot * 0.03 + 0.008)) * (kind === 'mouse' ? 0.4 : 1);
    const breathe = sin(t * 2.6 + seed) * 0.004;
    const up = pose.up;
    const sit = max(pose.sit, pose.sleep);
    root.position.set(at.x, at.y, at.z);
    root.rotation.y = at.turn;
    spot.position.set(at.x, 0.012, at.z);
    spot.rotation.y = at.turn;
    // Sitting up on its hind legs, or lying down flat.
    hips.position.y = hipY - sit * hipY * (kind === 'mouse' ? 0.25 : 0.52) + bob + breathe;
    hips.rotation.x = -up * (kind === 'mouse' ? 1.15 : 0.8) - (pose.sit - pose.sleep > 0 ? (pose.sit - pose.sleep) * 0.35 : 0);
    legs.forEach((leg, i) => {
      const front = i < 2;
      const offset = WALK[i] + (TROT[i] - WALK[i]) * trot;
      const p = (phase + offset) % 1;
      let x;
      let y = 0;
      if (p < 1 - duty) {
        // In the air: forward, over an arc.
        const u = p / (1 - duty);
        x = -long / 2 + long * (u * u * (3 - 2 * u));
        y = sin(u * PI) * lifting;
      } else {
        x = long / 2 - long * ((p - (1 - duty)) / duty);
      }
      x *= pose.go;
      const own = leg.a + leg.b - 0.008;
      const down = own * (1 - sit * (front ? 0.45 : 0.62)) - y - (pose.sleep ? 0.01 : 0);
      if (front && up > 0.05) {
        // Paws held before the chest, and one of them going.
        leg.top.rotation.x = -0.9 * up + hips.rotation.x * 0;
        leg.knee.rotation.x = -1.2 * up;
        leg.end.rotation.x = 0.4 * up;
        return;
      }
      reach(leg, x + sit * own * (front ? 0.35 : 0.5), max(0.02, down + bob * 0.6), front ? 1 : -1);
    });
    if (neck) neck.rotation.x = pose.sleep * 0.75 - up * 0.2 + pose.go * (1 - trot) * sin((phase * 2 + 0.2) * PI * 2) * 0.07 + resting * sin(t * 0.9 + seed * 2) * 0.05 + pose.lookX * 0.4;
    // A resting mouse smells: short quick nods.
    const sniff = kind === 'mouse' && resting > 0.5 && sin(t * 0.8 + seed * 5) > 0.35 ? sin(t * 22) * 0.07 : 0;
    head.rotation.set(
      up * 0.9 + pose.lookX * (neck ? 0.6 : 1) + sniff + pose.sleep * (neck ? 0.2 : 0.45) + resting * sin(t * 1.3 + seed) * 0.04,
      pose.lookY + resting * sin(t * 0.47 + seed * 4) * 0.22 * (1 - pose.sleep),
      pose.sleep * 0.16,
    );
    ears.forEach((ear, i) => {
      const s = i ? 1 : -1;
      const flick = max(0, sin(t * 1.9 + seed * 7 + i * 2) - 0.93) * 6;
      ear.rotation.set(pose.go * trot * 0.25 - pose.sleep * 0.4, s * flick * 0.4, s * (flick * 0.2 + pose.sleep * 0.35));
    });
    tails.forEach((piece, i) => {
      piece.rotation.y = sin(t * (kind === 'dog' ? 6 : 2.2) + seed - i * 0.9) * (0.16 + i * 0.05) * (1 + pose.go) * (1 - pose.sleep * 0.8) + pose.sleep * 0.75;
      // The first piece hangs, the end curls up again.
      piece.rotation.x = (i === 0 ? -0.75 : 0.3) * (1 - pose.sleep) + up * 0.55 * (i === 0 ? 1.4 : 0.3) + (kind === 'dog' && i === 0 ? 1.3 : 0) + sin(t * 3 + seed - i) * 0.04;
    });
    if (feather) feather.rotation.x = -pose.go * 0.35 + sin(phase * PI * 4) * 0.12 * pose.go + sin(t * 1.7 + seed) * 0.05;
  }

  return {
    at,
    body,
    get busy() {
      return Boolean(path);
    },
    get speed() {
      return speed;
    },
    place,
    /**
     * @param {number[] | number[][]} points one `[x, z]` or several
     * @param {{ turn?: number | null, speed?: number, done?: () => void }} [how]
     */
    go(points, { turn = null, speed: pace = kind === 'horse' ? 1.1 : 0.8, done } = {}) {
      const list = Array.isArray(points[0]) ? points : [points];
      follow = null;
      path = { points: list.map((p) => [...p]), facing: turn, speed: pace, done };
    },
    /** Goes along with something else: `where` gives `[x, z, speed]` each step. @param {(() => number[]) | null} where */
    follow(where) {
      follow = where;
      path = null;
    },
    /** Turns about on the spot. @param {number} turn */
    face(turn) {
      face = turn;
    },
    /** `up` on its hind legs, `sit`, `sleep`, `prance` knees high; `lookX` nose down, `lookY` to the side. */
    set(more) {
      Object.assign(want, more);
    },
    setCalm(value) {
      calm = value;
    },
    update(dt) {
      clock += dt;
      const was = at.turn;
      const moved = travel(dt);
      const off = turned(face - at.turn);
      at.turn += off * min(1, dt * k.turn);
      // Turning on the spot takes little steps too.
      const way = moved + abs(turned(at.turn - was)) * 0.07 * size;
      pose.trot = toward(pose.trot, k.trots && speed > k.fast ? 1 : 0, 5, dt);
      phase = (phase + way / (k.stride * size * (1 + 0.35 * pose.trot))) % 1;
      const busy = way > dt * 0.02 || pose.prance > 0.5;
      pose.go = toward(pose.go, busy ? 1 : 0, busy ? 10 : 7, dt);
      // Marching on the spot when it shows off.
      if (pose.prance > 0.5 && way < dt * 0.05) phase = (phase + dt * 1.5) % 1;
      for (const key of Object.keys(want)) pose[key] = toward(pose[key], want[key], key === 'sleep' ? 3 : 6, dt);
      draw();
    },
  };
}
