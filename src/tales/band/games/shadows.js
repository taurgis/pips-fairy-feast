/**
 * @file Only a shadow: four enormous shadows on the wall, and a pumpkin lantern that shines on nothing yet.
 * Where its light falls, a shadow shrinks to the one who throws it: the witch washes herself, the man with
 * the tongs scratches behind his ear, the giant has a flower in his mouth, and the last is Pip.
 */

import { clamp, spot, TAP, timers, shows } from '../../../render/stage/kit.js';
import { WALL } from '../sheets-night.js';
import { glow } from '../things.js';

/** The lamp stands well in front, so that it hides nobody. */
const LANTERN_Z = 0.85;
const STAND_Z = -0.25;
/** Who throws each shadow, which sentences that frees, and how it stands there. */
const CAST = [
  { who: 'cat', say: [6, 7], turn: 0.2, does: 'wash', sound: 'miaow' },
  { who: 'dog', say: [8, 9], turn: -0.25, does: 'scratch', sound: 'woof' },
  { who: 'donkey', say: [10, 11], turn: 0.4, does: 'nod', sound: 'bray' },
  { who: 'pip', say: null, turn: -0.15, does: null, sound: 'yip' },
];
const NEAR = 0.42;
const DWELL = 0.35;

/** @param {import('../set.js').Stage} stage */
export function shadowsAct({ theatre, cast, places, sound, dim, kept }) {
  const { actors, items, go, fx } = cast;
  const { donkey, pip } = /** @type {any} */ (actors);
  const clock = timers();
  const found = [false, false, false, false];
  const light = glow([1, 0.72, 0.28], 0.5);
  let x = 0.3;
  let aim = 0.3;
  let on = 0;
  /** Where the finger came down, and how far it went. @type {{ x: number, y: number, moved: number } | null} */
  let finger = null;
  /** A tap sent the light to a shadow: it goes there first. */
  let sent = false;
  let said = null;
  let after = -1;
  let time = 0;

  const count = () => found.filter(Boolean).length;
  const next = () => found.indexOf(false);
  let last = /** @type {[number, number]} */ ([0, 0]);
  const shadowAt = (i) => [WALL.x[i], WALL.y + 0.9, WALL.z];

  /** Where along the wall a point of the screen is, on the wall or down by the lantern. */
  function under(px, py) {
    const [at] = theatre.atDepth(px, py, py < spot(theatre, [x, 0.9, LANTERN_Z]).y ? WALL.z : LANTERN_Z);
    return clamp(at, WALL.x[0] - 0.2, WALL.x[3] + 0.2);
  }

  function reveal(i) {
    found[i] = true;
    sent = false;
    const { who, say, turn, does } = CAST[i];
    if (say) said = say;
    sound('whoosh');
    const shade = items.shadows[i];
    cast.arc(shade.scale, { x: 0.12, y: 0.12, z: 1 }, 0.5, 0, (k) => {
      if (k < 1) return;
      shade.visible = false;
      appear(who, i, turn, does);
    }, true);
  }

  function appear(who, i, turn, does) {
    const one = /** @type {any} */ (actors[who]);
    go[who].put(WALL.x[i], STAND_Z, turn);
    fx.spark([WALL.x[i], 0.8, STAND_Z + 0.4], 10);
    sound(CAST[i].sound);
    if (who === 'pip') {
      one.setPose('think');
      one.hop(0.12);
    } else {
      // They slept through the telling; in the light they are awake.
      Object.assign(one, { asleep: false, sit: who !== 'donkey', want: {} });
      clock.later(0.35, () => one.do(does));
    }
    if (who === 'donkey') {
      cast.drop(items.flower, [0, 0, 0]);
      donkey.head.add(items.flower);
      items.flower.position.set(0.06, -0.06, 0.34);
      items.flower.rotation.set(0.2, 0, 1.2);
    }
    if (count() === 4) all();
  }

  /** The lamp goes up, and there they all are. */
  function all() {
    after = 0;
    clock.later(0.6, () => {
      places.inside.light(0.35, 0.6);
      dim(0.2);
      sound('chime');
      pip.hop(0.14);
      pip.poke(1);
      for (const who of ['cat', 'dog', 'donkey']) /** @type {any} */ (actors[who]).do('joy');
    });
  }

  return {
    get steps() {
      return Math.min(3, CAST.filter((c, i) => c.say && found[i]).length);
    },
    get done() {
      return after >= 2.6;
    },
    get say() {
      return said;
    },
    start() {
      places.inside.bare();
      theatre.box(0.45, 1.45, 6, 3.3, [0.45, 1.5, 5.4, 4.2]);
      cast.drop(items.lantern, [x, 0, LANTERN_Z]);
      items.lantern.scale.setScalar(0.62);
      cast.face(kept.face);
      items.shadows.forEach((shade, i) => {
        if (shade.visible) return;
        cast.drop(shade, [WALL.x[i], WALL.y, WALL.z + i * 0.002]);
      });
      cast.scene.add(light);
      light.scale.set(0.95, 1.35, 1);
    },
    /** @param {number} px @param {number} py @param {boolean} down */
    touch(px, py, down) {
      if (after >= 0 || count() === 4) return false;
      if (down) finger = { x: px, y: py, moved: 0 };
      if (!finger) return false;
      finger.moved = Math.max(finger.moved, Math.hypot(px - finger.x, py - finger.y));
      last = [px, py];
      if (finger.moved < TAP) return true;
      // Dragged: the light goes where the finger is.
      sent = false;
      aim = under(px, py);
      return true;
    },
    lift() {
      // Tapped: the light goes to the shadow nearest to it, and no second tap calls it back on the way.
      if (finger && finger.moved < TAP && !sent && count() < 4) {
        const at = under(...last);
        const i = [0, 1, 2, 3].filter((n) => !found[n]).sort((a, b) => Math.abs(WALL.x[a] - at) - Math.abs(WALL.x[b] - at))[0];
        aim = WALL.x[i];
        sent = true;
      }
      finger = null;
    },
    step() {
      const i = next();
      if (i >= 0) aim = WALL.x[i];
    },
    byItself() {
      this.step();
    },
    coach() {
      const i = next();
      if (after >= 0 || i < 0 || finger) return null;
      const from = spot(theatre, [x, 0.25, LANTERN_Z], 0.4);
      const to = theatre.onScreen(WALL.x[i], 0.25, LANTERN_Z);
      return { kind: 'drag', at: [from], to: { x: to.x, y: to.y } };
    },
    help() {
      const i = next();
      if (i >= 0) shows(pip, shadowAt(i), sound);
    },
    update(dt) {
      time += dt;
      clock.update(dt);
      if (after >= 0) after += dt;
      x += (aim - x) * Math.min(1, dt * (finger ? 12 : 3));
      items.lantern.position.x = x;
      items.lantern.rotation.z = theatre.calm ? 0 : clamp((x - aim) * 0.25, -0.12, 0.12);
      light.position.set(x, 1.45, WALL.z + 0.02);
      light.material.opacity = 0.5 + (theatre.calm ? 0 : Math.sin(time * 9) * 0.03 + Math.sin(time * 23) * 0.02);
      light.visible = after < 0;
      const over = found.findIndex((done, i) => !done && Math.abs(x - WALL.x[i]) < NEAR);
      on = over >= 0 && count() < 4 ? on + dt : 0;
      if (on >= DWELL) {
        on = 0;
        reveal(over);
      }
    },
    stop() {
      clock.clear();
      cast.scene.remove(light);
      finger = null;
    },
  };
}
