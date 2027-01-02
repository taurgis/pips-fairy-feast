/**
 * @file The weathercock: the cock stands on the thinnest bough and turns with the finger, squeaking like
 * iron, and where he looks a beam of light goes along. Left sits an owl, who turns her head; right the moon
 * looks back; behind, far off, burns a little light.
 */

import { clamp, shows, spot, TAP, timers } from '../../../render/stage/kit.js';
import { LIGHT, MOON, OWL, TWIG } from '../places/tree.js';
import { lookBeam } from './beam.js';

const way = (to) => Math.atan2(to[0] - TWIG[0], to[2] - TWIG[2]);
/** Where he has to look, in turn: the owl, the moon, and the light far behind. */
const STOPS = [-1.45, 1.35, way(LIGHT)];
const SEEN = [OWL, MOON, LIGHT].map((p) => [...p]);
const NEAR = 0.4;
/** How far a tap pushes him round. */
const PUSH = 0.6;
/** The sentences read at the first two stops. */
const SAID = [[4, 5], [6, 7]];
const turnBetween = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));

/** @param {import('../set.js').Stage} stage */
export function weathercockAct({ theatre, cast, places, sound }) {
  const { cock, pip } = /** @type {any} */ (cast.actors);
  const { tree } = places;
  const clock = timers();
  const beam = lookBeam([[OWL[0], OWL[1] + 0.15, OWL[2], 0.55, 0.25], [MOON[0], MOON[1], MOON[2], 1.15]]);
  let angle = 0;
  let aim = 0;
  let found = 0;
  let after = -1;
  let finger = null;
  let squeak = 0;
  let said = null;
  let time = 0;

  const head = () => [TWIG[0], TWIG[1] + 0.4, TWIG[2]];

  function seen() {
    const i = found;
    found += 1;
    said = SAID[i] ?? said;
    if (i === 0) {
      tree.owl.turnRound();
      sound('hoot');
      cock.do('gasp');
    } else if (i === 1) {
      tree.moon.look(true);
      sound('soft');
      cock.do('nod');
    } else {
      after = 0;
      finger = null;
      aim = STOPS[2];
      tree.sparkle(true);
      cock.do('gasp');
      cock.do('flap');
      sound('chime');
      cast.fx.spark([LIGHT[0], LIGHT[1] + 0.1, LIGHT[2] + 0.3], 10);
      clock.later(0.4, () => cast.fx.spark([LIGHT[0], LIGHT[1] + 0.1, LIGHT[2] + 0.3], 8));
      pip.hop(0.14);
      pip.poke(1);
      pip.look([LIGHT[0], LIGHT[1], LIGHT[2]]);
    }
  }

  return {
    get steps() {
      return Math.min(2, found);
    },
    get done() {
      return after >= 2;
    },
    get say() {
      return said;
    },
    start() {
      theatre.scene.add(beam.object);
      theatre.box(-0.2, 2.15, 7.6, 4.9, [0.05, 2.3, 6.2, 4.8]);
      angle = cock.group.rotation.y;
      aim = angle;
    },
    /** @param {number} px @param {number} py @param {boolean} down */
    touch(px, py, down) {
      if (after >= 0) return false;
      if (down) {
        finger = { x: px, moved: 0 };
        return true;
      }
      if (!finger) return false;
      const { unit } = spot(theatre, head());
      aim += clamp((px - finger.x) / (unit * 0.9), -0.6, 0.6);
      finger.moved += Math.abs(px - finger.x);
      finger.x = px;
      return true;
    },
    lift() {
      // A tap, wherever it is, pushes him a bit further towards what he has not seen yet.
      if (finger && finger.moved < TAP && after < 0) aim += clamp(turnBetween(STOPS[Math.min(2, found)], aim), -PUSH, PUSH);
      finger = null;
    },
    step() {
      aim = STOPS[Math.min(2, found)];
    },
    byItself() {
      this.step();
    },
    coach() {
      if (after >= 0 || finger) return null;
      const at = spot(theatre, head(), 0.5);
      const side = found === 0 ? -1 : 1;
      return { kind: 'drag', at: [at], to: { x: at.x + side * at.unit * 1.4, y: at.y } };
    },
    help() {
      shows(pip, found === 0 ? [OWL[0], OWL[1], OWL[2]] : found === 1 ? [MOON[0], MOON[1], MOON[2]] : [LIGHT[0], LIGHT[1], LIGHT[2]], sound);
    },
    update(dt) {
      time += dt;
      clock.update(dt);
      if (after >= 0) after += dt;
      const turned = turnBetween(aim, angle);
      const by = turned * Math.min(1, dt * 7);
      angle += by;
      squeak -= dt;
      if (Math.abs(by) > 0.02 && squeak <= 0) {
        sound('creak');
        squeak = 0.35;
      }
      cock.group.rotation.y = angle;
      cast.go.cock.me.turn = angle;
      // He wobbles on one leg while it is dark all round.
      cock.group.rotation.z = theatre.calm || after >= 0 ? 0 : Math.sin(time * 2.4) * 0.07 + by * 0.6;
      // The light goes with his eyes. Once all is found it fades away.
      const eyes = [TWIG[0] + Math.sin(angle) * 0.3, TWIG[1] + 0.42 - tree.weigh(), TWIG[2] + Math.cos(angle) * 0.3];
      const near = STOPS.map((stop) => Math.max(0, 1 - Math.abs(turnBetween(angle, stop)) / 0.8));
      const much = (theatre.calm ? 1 : 0.94 + Math.sin(time * 5) * 0.06) * (after < 0 ? 1 : Math.max(0, 1 - after));
      beam.point(eyes, angle, near, SEEN, much, theatre.engine.camera.position);
      // Where the beam goes near the little light, it begins to twinkle.
      if (found === 2) tree.sparkle(Math.abs(turnBetween(angle, STOPS[2])) < 0.9);
      if (after < 0 && found < 3 && Math.abs(turnBetween(angle, STOPS[found])) < NEAR) seen();
    },
    stop() {
      clock.clear();
      theatre.scene.remove(beam.object);
      cock.group.rotation.z = 0;
      finger = null;
    },
  };
}
