/**
 * @file Only a shadow: four enormous shadows on the wall, and a pumpkin lantern that shines on nothing yet.
 * In its light a shadow grows sharp, shrinks to the floor and turns into the one who throws it, who steps
 * forward: the witch washes herself, the man with the tongs scratches behind his ear, the giant has a flower
 * in his mouth, and the last is Pip. A new shadow answers when the last one's sentences have been read.
 */

import { clamp, spot, TAP, timers, shows } from '../../../render/stage/kit.js';
import { WALL } from '../sheets-night.js';
import { glow } from '../things.js';

/** The lamp stands well in front, so that it hides nobody. */
const LANTERN_Z = 0.85;
const STAND_Z = -0.25;
/** Where the animal comes out of its shadow. */
const WALL_Z = -1.6;
/** Where each shadow hangs, across. */
const AT = WALL.at.map(([x]) => x);
/** How long the next one waits: the two sentences of a find take this long to read. */
const READING = 2.9;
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
  // Beside the witch, where the story begins.
  let x = AT[0] + 0.6;
  let aim = x;
  /** Until when a new shadow waits. */
  let ready = 0;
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
  const shadowAt = (i) => [AT[i], WALL.at[i][1] + 0.8, WALL.z];

  /** Where along the wall a point of the screen is, on the wall or down by the lantern. */
  function under(px, py) {
    const [at] = theatre.atDepth(px, py, py < spot(theatre, [x, 0.9, LANTERN_Z]).y ? WALL.z : LANTERN_Z);
    return clamp(at, Math.min(...AT) - 0.2, Math.max(...AT) + 0.2);
  }

  function reveal(i) {
    found[i] = true;
    sent = false;
    ready = time + READING;
    const { who, say, turn, does } = CAST[i];
    if (say) said = say;
    sound('whoosh');
    const shade = items.shadows[i];
    // Down to the floor it draws itself, small.
    cast.arc(shade.position, { x: AT[i], y: 0.05, z: shade.position.z }, 0.6, 0, undefined, true);
    cast.arc(shade.scale, { x: 0.14 * WALL.at[i][3], y: 0.14, z: 1 }, 0.6, 0, (k) => {
      if (k < 1) return;
      shade.visible = false;
      appear(who, i, turn, does);
    }, true);
  }

  /** Still dark it steps out of the corner by the wall, and in the light it is who it is. */
  function appear(who, i, turn, does) {
    const one = /** @type {any} */ (actors[who]);
    go[who].put(AT[i], WALL_Z, turn);
    // They slept through the telling; in the light they are awake.
    if (who !== 'pip') Object.assign(one, { asleep: false, sit: false, want: {} });
    one.group.visible = true;
    if (who === 'donkey') {
      cast.drop(items.flower, [0, 0, 0]);
      donkey.head.add(items.flower);
      items.flower.position.set(0.06, -0.06, 0.34);
      items.flower.rotation.set(0.2, 0, 1.2);
    }
    cast.silhouette(true, who);
    go[who].go([[AT[i], STAND_Z]], turn, 1.1);
    clock.later(0.6, () => {
      cast.silhouette(false, who);
      fx.puff(AT[i], 0, STAND_Z);
      sound(CAST[i].sound);
    });
    clock.later(1.5, () => {
      if (who === 'pip') {
        one.setPose('think');
        one.hop(0.12);
      } else {
        one.sit = who !== 'donkey';
        one.do(does);
      }
      if (count() === 4) all();
    });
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
      theatre.box(0.35, 1.5, 6.6, 3.6, [0.35, 1.6, 5.8, 4.6]);
      cast.drop(items.lantern, [x, 0, LANTERN_Z]);
      items.lantern.scale.setScalar(0.62);
      cast.face(kept.face);
      items.shadows.forEach((shade, i) => {
        if (shade.visible) return;
        const [at, y, size, way] = WALL.at[i];
        cast.drop(shade, [at, y, WALL.z + i * 0.002]);
        shade.scale.set(size * way, size, 1);
      });
      cast.scene.add(light);
      // Drawn before the shadows: the camera would put it in front of them, and wash them out.
      light.renderOrder = -1;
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
        const i = [0, 1, 2, 3].filter((n) => !found[n]).sort((a, b) => Math.abs(AT[a] - at) - Math.abs(AT[b] - at))[0];
        aim = AT[i];
        sent = true;
      }
      finger = null;
    },
    step() {
      const i = next();
      if (i >= 0) aim = AT[i];
    },
    byItself() {
      this.step();
    },
    coach() {
      const i = next();
      if (after >= 0 || i < 0 || finger || time < ready) return null;
      const from = spot(theatre, [x, 0.25, LANTERN_Z], 0.4);
      const to = theatre.onScreen(AT[i], 0.25, LANTERN_Z);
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
      // Afterwards the pumpkin is wanted out of doors.
      if (after < 0) {
        x += (aim - x) * Math.min(1, dt * (finger ? 12 : 3));
        items.lantern.position.x = x;
        items.lantern.rotation.z = theatre.calm ? 0 : clamp((x - aim) * 0.25, -0.12, 0.12);
      }
      // Behind the shadows, so that the one in the light stands out darker and sharper.
      light.position.set(x, 1.45, WALL.z - 0.03);
      light.material.opacity = 0.55 + (theatre.calm ? 0 : Math.sin(time * 9) * 0.03 + Math.sin(time * 23) * 0.02);
      light.visible = after < 0;
      const over = found.findIndex((done, i) => !done && Math.abs(x - AT[i]) < NEAR);
      items.shadows.forEach((shade, i) => {
        /** @type {any} */ (shade).material.opacity = i === over ? 0.97 : 0.8;
      });
      on = over >= 0 && count() < 4 && time >= ready ? on + dt : 0;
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
