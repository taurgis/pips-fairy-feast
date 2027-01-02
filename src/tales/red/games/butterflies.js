/**
 * @file Butterfly on a finger: the child holds still, a ring of petals opens under the finger, and a
 * butterfly circles closer and sits down. A finger that moves means one more round. The next one picks her
 * hood, the third Pip's nose, and he has to hold a sneeze.
 */

import { Vector3 } from 'three';
import { ball, solid } from '../../../render/figures/shapes.js';
import { ease, spot } from './finger.js';

/** The depth at which a finger holds still, and how long it takes a butterfly to trust it. */
const DEPTH = 1.5;
const TRUST = 1.5;
/** A finger that moves further than this in pixels has moved. */
const STILL = 16;
/** How long a finger that only tapped is taken to rest there still. */
const RESTS = 1.8;
/** Where the hand shows to hold. */
const HERE = [0.15, 1.45, DEPTH];
/** From his mouth to just on top of the tip of his nose. */
const NOSE = new Vector3(0, 0.055, 0.17);

/** The ring that shows where the finger holds: rimmed petals, pale against the grass. */
function petals() {
  const group = solid(
    [0, 1, 2, 3, 4, 5, 6].map((i) => {
      const a = (i / 7) * Math.PI * 2;
      return ball([Math.cos(a) * 0.34, Math.sin(a) * 0.34, 0], [0.15, 0.085, 0.02], i % 2 ? '#ffc2d2' : '#fffbe8', null, [0, 0, a]);
    }),
  );
  group.visible = false;
  return group;
}

/** @param {import('../set.js').Stage} stage */
export function butterfliesAct({ theatre, cast, places, sound }) {
  const { red, pip } = cast.actors;
  const { flutter } = cast.things;
  const ring = petals();
  places.glade.group.add(ring);
  let cur = 0;
  let steps = 0;
  let trust = 0;
  /** The finger, where it first held still and where it is now; or the story's own finger. */
  let finger = null;
  let after = -1;
  let t = 0;
  const head = new Vector3();

  const hand = () => {
    if (finger?.auto) return [HERE[0], HERE[1] + 0.25, HERE[2]];
    const [x, y, z] = theatre.atDepth(finger.x, finger.y, DEPTH);
    // A little above the finger, so that the finger does not hide it.
    return [x, y + 0.3, z];
  };
  const onHood = () => {
    red.head.getWorldPosition(head);
    return [head.x + 0.05, head.y + 0.88, head.z + 0.1];
  };
  const onNose = () => {
    // The tip of his nose, so that both his eyes stay to be seen.
    // From the bone above his mouth: the mouth itself is scaled to nothing while it is shut.
    const { mouth } = pip.bones;
    mouth.parent.localToWorld(head.copy(mouth.position).add(NOSE));
    return [head.x, head.y, head.z];
  };

  function land() {
    trust = 0;
    ring.visible = false;
    sound(cur === 2 ? 'giggle' : 'soft');
    if (cur === 0) {
      // A flower opens under the finger, and it stays there when the finger is gone.
      const [x, y, z] = finger ? hand() : [HERE[0], HERE[1] + 0.25, HERE[2]];
      const at = [x, Math.max(0.7, Math.min(2, y)), z];
      places.glade.bloom(at);
      flutter.perch(0, () => [at[0], at[1] + 0.04, at[2] + 0.08]);
    } else if (cur === 1) {
      flutter.perch(1, onHood);
      steps = 1;
      red.look([0, 5, 2]);
      red.do('gasp');
    } else {
      flutter.perch(2, onNose, 0.5);
      steps = 2;
      // Cross-eyed at it, holding very still.
      pip.look(onNose());
      pip.setPose('think');
      after = 0;
    }
    cur += 1;
    if (finger) finger.spent = true;
    if (finger?.auto) finger = null;
  }

  function still() {
    if (cur < 3 && (!finger || finger.auto)) finger = { x: 0, y: 0, auto: true, spent: false };
  }

  return {
    get steps() {
      return steps;
    },
    get done() {
      return after >= 1.6;
    },
    start() {
      flutter.show(true);
      pip.setPose(null);
      theatre.box(0.15, 1.6, 5.6, 3.5, [0.25, 1.65, 4.3, 3.5]);
    },
    /** @param {number} x @param {number} y @param {boolean} down */
    touch(x, y, down) {
      if (cur >= 3) return false;
      if (down || !finger || finger.auto) {
        // Tapping again and again is not moving: what the last tap built up stays.
        if (!finger?.rests) trust = 0;
        finger = { x, y, ax: x, ay: y, spent: false, rests: 0 };
        return true;
      }
      finger.x = x;
      finger.y = y;
      if (Math.hypot(x - finger.ax, y - finger.ay) > STILL) {
        // It moved: one more round.
        finger.ax = x;
        finger.ay = y;
        finger.spent = false;
        trust = 0;
      }
      return true;
    },
    lift() {
      // A tap leaves the finger's place there for a moment, so that the butterfly can still find it.
      if (finger && !finger.spent && !finger.auto) finger.rests = RESTS;
      else {
        finger = null;
        trust = 0;
      }
    },
    step: still,
    byItself: still,
    coach() {
      if (cur >= 3 || finger) return null;
      return { kind: 'hold', at: [spot(theatre, HERE, 0.5)] };
    },
    help() {
      pip.look(HERE);
      pip.setPose('think');
      sound('soft');
    },
    update(dt) {
      t += dt;
      if (finger?.rests) {
        finger.rests = Math.max(0, finger.rests - dt);
        if (!finger.rests) finger = null;
      }
      if (finger && cur < 3 && !finger.spent) {
        trust = Math.min(1, trust + dt / TRUST);
        const at = hand();
        flutter.near(cur, () => at, (1 - trust) * 0.9 + 0.05);
        ring.position.set(at[0], at[1] - 0.3, at[2] - 0.05);
        ring.visible = true;
        ring.scale.setScalar(0.25 + 0.75 * ease(trust * 1.5));
        ring.rotation.z = theatre.calm ? 0 : t * 0.4;
        if (trust >= 1) land();
      } else {
        ring.visible = false;
        if (cur < 3 && !flutter.sitting(cur)) flutter.free(cur);
      }
      if (after >= 0) after += dt;
    },
    stop() {
      ring.removeFromParent();
    },
  };
}
