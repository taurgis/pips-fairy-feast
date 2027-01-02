/**
 * @file Round and round! A finger draws the merry-go-round along: it follows with its weight and runs on, the
 * barrel organ plays as fast as it turns, either way, and at full speed the pigs hang flat behind their paws.
 * After five turns, or twenty seconds, it runs out by itself, and they climb off and do not walk straight.
 * Left alone, Pip gives it a push.
 */

import { InstancedMesh, MeshBasicMaterial, Object3D } from 'three';
import { starShape } from '../../render/stage/particles.js';

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const TAU = Math.PI * 2;
/** The fastest it goes, and the fastest for who likes it calm. */
const MOST = 4.2;
const CALM = 2;
/** So far round, all in all, and the ride is over. */
const ENOUGH = TAU * 5;
/** Seconds that a ride lasts at most, and that it waits for a finger before Pip pushes. */
const LONGEST = 20;
const PATIENCE = 6;
/** A note of the organ for so much turning. */
const BEAT = 1.1;
const WHO = /** @type {const} */ (['p1', 'p2', 'p3']);

/**
 * Where each pig has its arms to have a trotter round each rope: at rest and hanging flat, worked out for the
 * length of its arms. In turn: upLx, upLz, elL, upRx, upRz, elR, reach.
 */
const HOLDS = [
  [[2.15, 1.63, 0.76, 2.45, 1.41, 1.05, 0.58], [2.67, 1.08, 0.34, 2.24, 1.33, 0.47, 0.2]],
  [[2.25, 1.55, 0.94, 2.56, 1.21, 0.93, 0.33], [2.39, 1.39, 0.58, 2.14, 1.35, 0.49, 0.02]],
  [[2.6, 1.21, 0.81, 2.94, 0.11, 1.06, 0.22], [2.62, 1.2, 1.12, 2.24, 1.56, 0.49, 0.1]],
];
const ARMS = /** @type {const} */ (['upLx', 'upLz', 'elL', 'upRx', 'upRz', 'elR', 'reach']);

/**
 * How a pig sits in its seat, and what the speed does to it.
 * @param {number} i which pig @param {number} out how far the seats are out @param {number} flat 0 to 1
 */
export function riding(i, out, flat) {
  const fast = clamp(out / 0.8, 0, 1);
  const [sits, hangs] = HOLDS[i];
  return {
    ...Object.fromEntries(ARMS.map((name, n) => [name, sits[n] + (hangs[n] - sits[n]) * flat])),
    // The faster, the further its legs stream out behind.
    trail: fast,
    earL: fast * 1.1,
    earR: fast * 1.1,
    curl: 1 - fast * 0.8,
    glee: flat > 0.6 ? 1 : 0,
    mouth: fast * 0.9,
  };
}

/** @param {import('./set.js').Stage} stage */
export function rideAct({ theatre, cast, places, sound }) {
  const { fair } = places;
  const { go } = cast;
  const [px, pz] = fair.pole;
  /** 'ride', 'stopping', 'settling' or 'off'. */
  let phase = 'ride';
  let phi = 0;
  let speed = 0;
  let out = 0;
  let flat = 0;
  let turned = 0;
  let lasted = 0;
  /** Seconds since the last stroke or push. */
  let alone = 0;
  let beat = 0;
  let note = 0;
  let time = 0;
  let finger = null;
  /** How far the finger has drawn it since the last step of time. */
  let drawn = 0;
  /** How long the finger has not moved. */
  let rest = 0;
  let off = 0;
  let said = false;
  let soon = [];
  const later = (wait, run) => soon.push({ wait, run });
  /** Who has stars going round. */
  let dizzy = [];
  // Three for each pig, drawn at once; `star` is where the next of them goes.
  const stars = new InstancedMesh(starShape(0.13), new MeshBasicMaterial({ color: '#ffd23f', vertexColors: true, toneMapped: false }), 9);
  stars.frustumCulled = false;
  stars.count = 0;
  cast.scene.add(stars);
  const star = new Object3D();

  const push = (by) => {
    if (phase !== 'ride') return;
    alone = 0;
    const most = theatre.calm ? CALM : MOST;
    speed = clamp(speed + by * (speed < 0 ? -1 : 1), -most, most);
    sound('boing');
  };

  /** The angle of a finger round the pole, as it lies on the meadow. */
  const around = (x, y) => {
    const c = theatre.onScreen(px, 1.2, pz);
    return { a: Math.atan2((y - c.y) * 2.2, x - c.x), near: clamp(Math.hypot(x - c.x, (y - c.y) * 2.2) / (c.unit * 0.9), 0, 1), unit: c.unit };
  };

  /**
   * As one pushes a heavy wheel: every stroke adds to what it has, a stroke the other way brakes it and turns
   * it round, and a finger that rests holds it.
   */
  function shove(dt) {
    const most = theatre.calm ? CALM : MOST;
    if (Math.abs(drawn) > 0.004) {
      rest = 0;
      alone = 0;
      const against = speed && Math.sign(drawn) !== Math.sign(speed);
      speed = clamp(speed + drawn * (against ? 3.4 : 2.7), -most, most);
    } else {
      rest += dt;
      if (rest > 0.25) speed *= Math.exp(-dt * 3);
    }
    drawn = 0;
  }

  function play(dt) {
    beat += Math.abs(speed) * dt;
    if (Math.abs(speed) < 0.35 || beat < BEAT) return;
    beat = 0;
    note += Math.sign(speed);
    sound(`tune${((note % 8) + 8) % 8}`);
  }

  /** Off their seats and down to the grass: dizzy, two of them into each other and one into the post. */
  function climbOff() {
    phase = 'off';
    const riders = [...fair.riders];
    fair.leave(cast.scene);
    // Who comes down where goes by where the seat stands now.
    const byX = riders.map((actor, i) => ({ actor, who: WHO[i] })).sort((a, b) => a.actor.group.position.x - b.actor.group.position.x);
    const front = byX.reduce((best, one) => (one.actor.group.position.z > best.actor.group.position.z ? one : best));
    const [left, right] = byX.filter((one) => one !== front);
    const comes = (one, [x, z], long) => {
      const { who, actor } = one;
      const at = actor.group.position;
      go[who].put(at.x, at.z, Math.atan2(x - px, z - pz), at.y);
      Object.assign(cast.actors[who], { want: {}, sit: false, seat: 0.3 });
      cast.actors[who].spot.visible = true;
      cast.arc(go[who].me, { x, y: 0, z }, long, 0.35);
      later(long + 0.15, () => {
        dizzy.push(cast.actors[who]);
        sound('boing');
      });
    };
    comes(front, [-0.1, 1.45], 0.5);
    comes(right, [2.0, -0.1], 0.6);
    comes(left, [-1.6, -0.2], 0.7);

    /** A bump: a thud, and a step back. */
    const bump = (one, back, turn) => {
      const p = cast.actors[one.who];
      sound('thud');
      p.hop(0.12);
      later(0.4, () => go[one.who].go([back], turn, 0.7));
    };
    later(0.95, () => {
      // Not one of them walks straight.
      go[front.who].go([[0.15, 1.75], [0.5, 1.4]], Math.PI / 2, 0.7);
      go[right.who].go([[2.1, 0.9], [1.45, 1.4]], -Math.PI / 2, 0.8);
      go[left.who].go([[-1.3, -0.75], [-0.6, -0.65]], Math.PI / 2, 0.6);
    });
    later(2.6, () => {
      bump(front, [0.2, 1.45], 0.5);
      bump(right, [1.75, 1.35], -0.5);
    });
    later(2.9, () => bump(left, [-1.15, -0.3], 0.3));
    later(3.9, () => {
      dizzy = [];
      for (const actor of riders) cast.actors[WHO[riders.indexOf(actor)]].want = {};
      cast.party([0.6, 1.6, 0.8]);
      sound('oink');
    });
  }

  /** Stars go round the head of who is dizzy, and it sways on its feet. */
  function sway() {
    stars.count = dizzy.length * 3;
    for (let i = 0; i < stars.count; i += 1) {
      const pig = dizzy[Math.floor(i / 3)];
      const at = pig.group.position;
      const a = (theatre.calm ? 0 : time * 4) + (i % 3) * (TAU / 3);
      // A tilted ring close above the ears; each star turns as it goes, its face to us.
      star.position.set(at.x + Math.cos(a) * 0.3, at.y + pig.height * 1.4 + Math.sin(a) * 0.1, at.z + Math.sin(a) * 0.3);
      star.rotation.z = theatre.calm ? 0 : Math.sin(time * 3 + i);
      star.updateMatrix();
      stars.setMatrixAt(i, star.matrix);
    }
    stars.instanceMatrix.needsUpdate = true;
    if (theatre.calm) return;
    for (const [i, pig] of dizzy.entries()) pig.want = { roll: Math.sin(time * 5 + i * 2) * 0.3, headR: Math.sin(time * 3.4 + i) * 0.4, lids: 0.55, mouth: 0.45 };
  }

  return {
    // The barrel organ is the music here: the tune of the tale is not there.
    tune: true,
    // One when it goes round, so that the story says so, and two when they are off it.
    get steps() {
      if (phase === 'off' && off > 4.3) return 2;
      return said ? 1 : 0;
    },
    get done() {
      return phase === 'off' && off > 4.3;
    },
    start() {
      fair.drive(true);
      // In close on the merry-go-round: who stands beside it can do without being seen for a moment.
      theatre.box(0.3, 1.75, 6.2, 3.6, [0.3, 1.95, 5.2, 3.5]);
      sound('oink');
    },
    /** @param {number} x @param {number} y @param {boolean} down */
    touch(x, y, down) {
      if (phase !== 'ride') return false;
      if (down) {
        finger = { ...around(x, y), x0: x, y0: y, x, y };
        rest = 0;
        sound('soft');
        return true;
      }
      if (!finger) return false;
      const now = around(x, y);
      const turn = ((now.a - finger.a + Math.PI * 3) % TAU) - Math.PI;
      // Round the pole the finger draws it by the angle; close to the pole, simply left and right.
      drawn += -turn * now.near + ((x - finger.x) / (now.unit * 1.5)) * (1 - now.near);
      Object.assign(finger, { a: now.a, x, y });
      return true;
    },
    lift() {
      if (!finger) return;
      const long = Math.hypot(finger.x - finger.x0, finger.y - finger.y0);
      // A tap is a little push; a stroke keeps at least a walking pace.
      if (long < 16) push(0.8);
      else if (Math.abs(speed) < 1.2) speed = 1.2 * (Math.sign(speed + drawn) || 1);
      finger = null;
    },
    step() {
      push(1.5);
    },
    byItself() {
      push(1.5);
    },
    coach() {
      if (phase !== 'ride' || finger) return null;
      // A bow round the front of it, left to right.
      const [from, via, to] = [-1.15, 0, 1.15].map((a) => theatre.onScreen(px + Math.sin(a) * 1.7, 0.7, pz + Math.cos(a) * 1.7));
      return { kind: 'drag', at: [{ x: from.x, y: from.y, r: Math.max(34, from.unit * 0.3) }], to: { x: to.x, y: to.y }, via: { x: via.x, y: via.y } };
    },
    help() {
      sound('oink');
    },
    update(dt) {
      time += dt;
      for (const one of soon) one.wait -= dt;
      const due = soon.filter((one) => one.wait <= 0);
      soon = soon.filter((one) => one.wait > 0);
      for (const one of due) one.run();
      if (phase === 'off') {
        off += dt;
        sway();
        fair.mill.turn(phi, 0.02, 0, time);
        return;
      }
      if (finger) shove(dt);
      else speed *= Math.exp(-dt * (phase === 'ride' ? 0.22 : 0.9));
      if (phase === 'ride') {
        turned += Math.abs(speed) * dt;
        lasted += dt;
        alone += dt;
        if (alone > PATIENCE) {
          push(1.8);
          cast.actors.pip.setPose('point');
          later(1, () => cast.actors.pip.setPose(null));
        }
        if (Math.abs(speed) > 2 || turned > ENOUGH / 2 || lasted > LONGEST / 2) said = true;
        if (turned > ENOUGH || lasted > LONGEST) {
          phase = 'stopping';
          finger = null;
        }
      } else if (phase === 'stopping' && Math.abs(speed) < 0.5) {
        phase = 'settling';
      }
      if (phase === 'settling') {
        // On to where one seat hangs in front and the other two at the sides.
        const third = TAU / 3;
        const to = Math.ceil((phi - 0.001) / third) * third;
        speed = Math.min(0.5, Math.max(0.12, (to - phi) * 1.5));
        if (to - phi < 0.02) {
          phi = to;
          speed = 0;
          if (out < 0.06) climbOff();
        }
      }
      phi += speed * dt;
      const target = theatre.calm ? Math.min(0.35, speed * speed * 0.05) : Math.min(0.95, speed * speed * 0.075);
      out += (target - out) * Math.min(1, dt * 2.5);
      flat = theatre.calm ? 0 : clamp((out - 0.52) / 0.26, 0, 1);
      play(dt);
      if (phase !== 'off') {
        for (const [i] of fair.riders.entries()) cast.actors[WHO[i]].want = riding(i, out, flat);
        fair.mill.turn(phi, out, flat, time * 3);
      }
    },
    stop() {
      stars.removeFromParent();
      fair.drive(false);
    },
  };
}
