/**
 * @file A piece of the house: pull, and it breaks off. First the loose corner of the roof, then a shutter,
 * then the knob of the door, a toffee that draws long threads and flings them back. Each has its own crunch,
 * and each goes to somebody with an empty mouth.
 */

import { CylinderGeometry, Euler, Mesh, MeshBasicMaterial, Quaternion, Vector3 } from 'three';
import { bite, jawsAt } from '../../../render/figures/bite.js';
import { clamp, spot, TAP, timers, shows } from '../../../render/stage/kit.js';

/** How far a finger has to pull, in units, before a piece breaks off. */
const PULL = 0.75;
/** How long the threads of toffee hang on, in seconds. */
const FLING = 0.65;
const WHO = ['gretel', 'hans', 'pip'];
const CRUNCH = ['snap', 'crunch', 'toffee'];
const UP = new Vector3(0, 1, 0);
/** The knob of toffee, which is Pip's, in his mouth: how far under his jaws and ahead of them. */
const KNOB = /** @type {[number, number]} */ ([0.08, 0.035]);
/** Both hands before the belly, turned in to what they hold. */
export const HOLD = Object.freeze({ upLx: 0.75, upRx: 0.75, elL: 0.85, elR: 0.85, twL: 0.45, twR: 0.45 });

/** @param {import('../set.js').Stage} stage */
export function breakAct({ theatre, cast, places, sound }) {
  const { hans, gretel, pip } = cast.actors;
  const { fx } = cast;
  const { sweet } = places;
  const clock = timers();
  const pieces = [sweet.house.tile, sweet.house.shutter, sweet.house.knob];
  /** Where each sits, in the world. */
  const homes = pieces.map((piece) => {
    piece.parent.updateMatrixWorld(true);
    return piece.getWorldPosition(new Vector3());
  });
  const threads = [-0.05, 0, 0.05].map(() => {
    const one = new Mesh(new CylinderGeometry(0.032, 0.032, 1, 6), new MeshBasicMaterial({ color: '#e59a2c', toneMapped: false }));
    one.visible = false;
    cast.scene.add(one);
    return one;
  });
  let got = 0;
  let held = null;
  let after = -1;
  let time = 0;
  let taps = 0;
  /** A tug by itself, 0 to 1 and then it breaks. */
  let auto = -1;
  let fling = 0;

  const at = (i) => homes[i].toArray();

  /** Stretches the threads of toffee from the door to the knob. */
  function draw(to, thin = 1) {
    threads.forEach((one, i) => {
      const from = homes[2].clone().add(new Vector3((i - 1) * 0.07, (i % 2) * 0.05, -0.04));
      const way = to.clone().sub(from);
      const long = way.length();
      one.visible = long > 0.05;
      one.position.copy(from).addScaledVector(way, 0.5);
      one.scale.set(thin / (1 + long * 0.4), Math.max(0.001, long), thin / (1 + long * 0.4));
      one.quaternion.setFromUnitVectors(UP, way.normalize());
    });
  }

  /** The piece comes away a little with the hand, stretching first. @param {number[]} by */
  function give(k, by) {
    const i = got;
    const piece = pieces[i];
    // Toffee gives further than biscuit does.
    const much = i === 2 ? 1.1 : 0.55;
    piece.position.set(homes[i].x + by[0] * k * much, homes[i].y + by[1] * k * much, homes[i].z + 0.2 * k);
    if (i === 2) draw(piece.position);
    else piece.rotation.z += Math.sin(time * 40) * 0.012 * k;
  }

  function take() {
    if (got < 3 && pieces[got].parent !== cast.scene) cast.scene.attach(pieces[got]);
  }

  function breaks() {
    if (got >= 3) return;
    take();
    const i = got;
    const piece = pieces[i];
    const who = WHO[i];
    got += 1;
    held = null;
    auto = -1;
    taps = 0;
    sound(CRUNCH[i]);
    fx.crumbs(piece.position.toArray(), i === 2 ? 4 : 12);
    if (i === 2) {
      // The threads go along with it a while, thinner and thinner.
      fling = FLING;
      sound('boing');
    }
    const person = cast.actors[who];
    const p = person.group.position;
    // Before the belly, clear of the body: where both hands are.
    const ahead = person.group.rotation.y;
    const to = who === 'pip' ? jawsAt(pip, new Vector3(), ...KNOB) : { x: p.x + Math.sin(ahead) * 0.32, y: 0.78, z: p.z + Math.cos(ahead) * 0.32 };
    // The hands go out for it while it comes.
    if (who !== 'pip') person.want = { ...HOLD };
    const from = piece.quaternion.clone();
    const still = new Quaternion().setFromEuler(new Euler(i === 0 ? 0.75 : 0, ahead, 0, 'YXZ'));
    // Small enough to hold: the shutter is as tall as he is.
    const size = i === 1 ? 0.36 : 0.55;
    cast.arc(piece.position, to, 0.7, 0.8, (k) => {
      piece.quaternion.slerpQuaternions(from, still, k);
      piece.scale.setScalar(piece.userData.size * (1 - k * (1 - size)));
      if (k < 1) return;
      sound('munch');
      fx.crumbs([to.x, to.y, to.z], 4);
      if (who === 'pip') {
        bite(pip, piece, ...KNOB);
        pip.setPose('cheer');
        clock.later(1, () => pip.setPose(null));
      } else {
        // Face to us again, both hands to it, and a bite out of it.
        person.look(null);
        person.want = { ...HOLD, headP: 0.2 };
        clock.later(0.35, () => {
          person.want = { ...person.want, headP: 0.38, mouth: 0.9 };
          sound('munch');
        });
        clock.later(0.75, () => {
          person.want = { ...person.want, headP: 0.1, mouth: 0.35 };
          cast.cheeks(who);
          if (who === 'hans') {
            sweet.house.bite.visible = false;
            fx.crumbs([to.x, to.y + 0.1, to.z], 5);
          }
        });
      }
    }, false);
    if (got === 3) {
      after = 0;
      clock.later(1.5, () => {
        for (const one of [hans, gretel]) one.want = { ...one.want, mouth: 0.3 };
      });
    }
  }

  return {
    get steps() {
      return got >= 3 ? 1 : 0;
    },
    get done() {
      return after >= 2.4;
    },
    start() {
      // The sweets from before are eaten.
      for (const { piece } of Object.values(sweet.house.morsels)) piece.visible = false;
      hans.want = {};
      gretel.want = {};
      pieces.forEach((piece) => {
        piece.userData.size = piece.getWorldScale(new Vector3()).x;
      });
      theatre.box(0.55, 1.85, 5.8, 3.9, [0.45, 1.9, 6.4, 5.6]);
      for (const who of [hans, gretel]) who.look(at(0));
      pip.look(at(0));
    },
    /** @param {number} px @param {number} py @param {boolean} down */
    touch(px, py, down) {
      if (got >= 3) return false;
      // While a tug is on its way a tap does not start it over.
      if (auto >= 0) return true;
      if (down) {
        const { unit } = spot(theatre, at(got));
        // Anywhere on the house will do.
        const near = theatre.nearest([{ what: 'piece', at: at(got), r: 1.2, run() {} }, { what: 'house', at: [0, 1.6, 0.6], r: 2.6, run() {} }], px, py);
        if (!near) return false;
        take();
        held = { x: px, y: py, unit, far: 0, moved: false };
        sound('creak');
        return true;
      }
      if (!held) return false;
      const dx = (px - held.x) / held.unit;
      const dy = (held.y - py) / held.unit;
      held.far = Math.hypot(dx, dy);
      if (held.far * held.unit > TAP) held.moved = true;
      const k = clamp(held.far / PULL);
      give(k, [dx, dy]);
      if (k >= 1) breaks();
      return true;
    },
    lift() {
      if (!held) return;
      const tap = !held.moved;
      held = null;
      if (tap) {
        // A tap is a tug, and the second tug is as good as a pull.
        taps += 1;
        if (taps >= 2) auto = 0;
        else {
          auto = -1;
          sound('boing');
          fx.crumbs(at(got), 3);
        }
        return;
      }
      // It springs back.
      give(0, [0, 0]);
      sound('boing');
      for (const one of threads) one.visible = false;
    },
    step() {
      if (got < 3 && auto < 0) {
        take();
        auto = 0;
      }
    },
    byItself() {
      this.step();
    },
    coach() {
      if (got >= 3 || held || auto >= 0) return null;
      const from = spot(theatre, at(got), 0.45);
      const to = theatre.onScreen(homes[got].x + (got === 2 ? -0.35 : 0.7), homes[got].y - (got === 2 ? 1 : 0.8), homes[got].z + 0.3);
      return { kind: 'drag', at: [from], to: { x: to.x, y: to.y } };
    },
    help() {
      shows(pip, at(Math.min(2, got)), sound);
      fx.crumbs(at(Math.min(2, got)), 4);
    },
    update(dt) {
      time += dt;
      clock.update(dt);
      if (after >= 0) after += dt;
      if (fling > 0) {
        fling = Math.max(0, fling - dt);
        const k = fling / FLING;
        draw(pieces[2].position.clone(), k);
        if (!fling) for (const one of threads) one.visible = false;
      }
      if (got >= 3) return;
      const piece = pieces[got];
      if (auto >= 0) {
        take();
        auto += dt;
        give(clamp(auto / 0.55), got === 2 ? [-0.25, -0.6] : [0.7, -0.6]);
        if (auto >= 0.6) breaks();
        return;
      }
      // The next piece asks: it hangs and rocks.
      if (!held && piece.parent !== cast.scene && !theatre.calm) piece.rotation.z = (piece.userData.turn ??= piece.rotation.z) + Math.sin(time * 4.5) * 0.09 * (time % 2 < 1.2 ? 1 : 0.2);
    },
    stop() {
      clock.clear();
      held = null;
      hans.want = {};
      gretel.want = {};
      for (const one of threads) cast.scene.remove(one);
      sweet.reset('day');
    },
  };
}
