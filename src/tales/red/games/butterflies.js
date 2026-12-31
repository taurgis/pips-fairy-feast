/**
 * @file Butterfly on a finger: the child holds still, a ring of petals opens under the finger, and a
 * butterfly circles closer and sits down. A finger that moves means one more round. The next one picks her
 * hood, the third Pip's nose, and he has to hold a sneeze.
 */

import { CircleGeometry, Group, Mesh, MeshBasicMaterial, Vector3 } from 'three';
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

function petals() {
  const group = new Group();
  const round = new CircleGeometry(1, 20);
  for (let i = 0; i < 7; i += 1) {
    const a = (i / 7) * Math.PI * 2;
    const petal = new Mesh(round, new MeshBasicMaterial({ color: i % 2 ? '#ffd3dd' : '#fff3c4', transparent: true, opacity: 0.85, depthWrite: false }));
    petal.scale.set(0.12, 0.07, 1);
    petal.position.set(Math.cos(a) * 0.23, Math.sin(a) * 0.23, 0);
    petal.rotation.z = a;
    petal.userData.a = a;
    group.add(petal);
  }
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
  let lifted = 9;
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
    pip.bones.mouth.getWorldPosition(head);
    return [head.x + 0.02, head.y + 0.12, head.z + 0.22];
  };

  function land() {
    trust = 0;
    ring.visible = false;
    sound(cur === 2 ? 'giggle' : 'soft');
    if (cur === 0) {
      const at = finger && !finger.auto ? () => (finger ? hand() : [HERE[0], HERE[1] + 0.3, HERE[2]]) : () => [HERE[0], HERE[1] + 0.25, HERE[2]];
      flutter.perch(0, at);
    } else if (cur === 1) {
      flutter.perch(1, onHood);
      steps = 1;
      red.look([0, 5, 2]);
      red.do('gasp');
    } else {
      flutter.perch(2, onNose);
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
      lifted = 0;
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
      lifted += dt;
      if (finger?.rests) {
        finger.rests = Math.max(0, finger.rests - dt);
        if (!finger.rests) finger = null;
      }
      // After a while the first one leaves a finger that is gone.
      if (cur === 1 && !finger && lifted > 0.6 && steps === 0) flutter.free(0);
      if (finger && cur < 3 && !finger.spent) {
        trust = Math.min(1, trust + dt / TRUST);
        const at = hand();
        flutter.near(cur, () => at, (1 - trust) * 0.9 + 0.05);
        ring.position.set(at[0], at[1] - 0.3, at[2] - 0.05);
        ring.visible = !finger.auto || true;
        ring.children.forEach((petal, i) => {
          const k = ease(trust * 1.6 - i * 0.08);
          petal.scale.set(0.001 + 0.13 * k, 0.001 + 0.075 * k, 1);
          petal.position.set(Math.cos(petal.userData.a) * 0.24 * k, Math.sin(petal.userData.a) * 0.24 * k, 0);
        });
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
