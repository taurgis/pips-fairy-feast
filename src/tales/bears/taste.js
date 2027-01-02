/**
 * @file Taste the porridge: bring the hopping spoon to a bowl. Too hot, and her cheeks go round and steam
 * comes from her ears. Too cold, and her teeth chatter. Just right, and she melts into the small chair. The
 * small bowl chosen first is blown on and kept for last.
 */

import { Quaternion, Vector3 } from 'three';
import { clamp, far, onHead, ring } from './kit.js';
import { BOWLS } from './places/home.js';
import { SEAT } from './things.js';

const REST = Object.freeze([0.3, 0.98, 0.3]);
/** Which sentence each bowl gets. */
const LINE = Object.freeze({ b1: 1, b2: 2, b3: 3 });
const WHO = /** @type {const} */ (['b1', 'b2', 'b3']);
/** The way the handle of the spoon runs from its bowl, and how long it is at its own size. */
const HANDLE = new Vector3(0.8, 0.68, 0).normalize();
const LONG = 0.44;
/** How large the spoon is when nobody holds it, and how far it must turn to lie flat. */
const SIZE = 1.1;
const TILT = Math.atan2(HANDLE.y, HANDLE.x);
const EMPTY = Object.freeze({ upLz: 0.3, upRz: 0.3 });
/** Her right hand up to her chin, round the handle. */
const FEEDS = Object.freeze({ upLz: 0.3, upRz: 0.05, upRx: 1.1, elR: 2 });

/** @param {import('./set.js').Stage} stage */
export function tasteAct({ theatre, cast, sound }) {
  const { goud, pip } = cast.actors;
  const { go, things, fx } = cast;
  const { spoon } = things;
  /** Over a bowl, where it stands on this page. */
  const above = (who) => {
    const p = things.bowls[who].position;
    return [p.x, p.y + 0.26, p.z];
  };
  /** Where the spoon lies when all is eaten: flat on the table before the small bowl. */
  const laid = () => [things.bowls.b3.position.x - 0.28, 0.785, things.bowls.b3.position.z + 0.2];
  const tasted = new Set();
  /** The bite on its way: which bowl, how far it is and what she does with it. */
  let bite = null;
  let held = null;
  let done = false;
  let time = 0;
  let puff = 0;
  let say = null;
  /** How much the spoon is in her hand, 0 to 1. */
  let hand = 0;
  const grip = new Vector3();
  const way = new Vector3();
  const turned = new Quaternion();
  const still = new Quaternion();

  /**
   * Once it is with her she holds it by the handle: the handle points down into her hand, and the spoon is
   * a small one, so that it does not hide her face.
   */
  function hold(dt) {
    const phase = bite?.phase;
    const near = (phase === 'eat' && bite.t > 0.1) || (phase === 'b1' && bite.t < 0.35) || (phase === 'b2' && bite.t < 1.15) || (phase === 'b3' && bite.t < 0.35);
    goud.want = near || (phase === 'dip' && bite.t > 0.15) ? { ...FEEDS } : { ...EMPTY };
    hand += ((near ? 1 : 0) - hand) * Math.min(1, dt * 9);
    let size = SIZE;
    if (hand > 0.01) {
      goud.group.updateWorldMatrix(true, true);
      goud.arms[1].hand.getWorldPosition(grip);
      way.copy(grip).sub(spoon.position);
      size += (clamp(way.length() / LONG, 0.55, 0.85) - size) * hand;
      turned.setFromUnitVectors(HANDLE, way.normalize());
      spoon.quaternion.copy(still).slerp(turned, hand);
    } else if (phase === 'b3') spoon.rotation.set(0, 0, -TILT * clamp((bite.t - 0.4) / 0.3));
    else spoon.rotation.set(0, 0, spoon.rotation.z);
    spoon.scale.setScalar(size);
  }

  const next = () => WHO.find((who) => !tasted.has(who)) ?? 'b3';
  const mouth = () => onHead(goud, [0.04, 0.2, 0.46]);
  const chair = () => things.chairs.b3.position;

  function taste(who) {
    if (done || bite || tasted.has(who)) {
      if (tasted.has(who) && !bite) goud.do('shake');
      return;
    }
    held = null;
    bite = { who, t: 0, phase: 'dip', from: [spoon.position.x, spoon.position.y, spoon.position.z] };
    goud.look(above(who));
  }

  /** What she does when the spoon is in her mouth. */
  function react() {
    const { who } = bite;
    if (who === 'b3' && tasted.size < 2) {
      // The small one is kept for last: she blows on it.
      bite.phase = 'blow';
      sound('puff');
      return;
    }
    tasted.add(who);
    say = [LINE[who], LINE[who]];
    bite.phase = who;
    if (who === 'b1') {
      goud.do('gasp');
      sound('puff');
      things.cheeks.visible = true;
    } else if (who === 'b2') {
      sound('chatter');
    } else {
      sound('giggle');
      const c = chair();
      // Round the end of the table and round the chair, not through them, and up on it from the front.
      go.goud.go([[c.x, -1.25], [c.x + 0.52, -0.85], [c.x + 0.5, 0], [c.x, c.z + 0.62]], 0, 2.4);
    }
  }

  function move(from, to, k, up) {
    const e = k * k * (3 - 2 * k);
    spoon.position.set(from[0] + (to[0] - from[0]) * e, from[1] + (to[1] - from[1]) * e + Math.sin(Math.PI * e) * up, from[2] + (to[2] - from[2]) * e);
  }

  function chew(dt) {
    const b = bite;
    b.t += dt;
    if (b.phase === 'dip') {
      move(b.from, above(b.who), clamp(b.t / 0.35), 0.25);
      if (b.t > 0.45) {
        sound('soft');
        things.bowls[b.who].userData.left(0.8);
        Object.assign(b, { t: 0, phase: b.who === 'b3' && tasted.size < 2 ? 'keep' : 'eat' });
      }
    } else if (b.phase === 'keep') react();
    else if (b.phase === 'eat') {
      move(above(b.who), mouth(), clamp(b.t / 0.45), 0.15);
      if (b.t > 0.5) {
        b.t = 0;
        react();
      }
    } else if (b.phase === 'b1') {
      // Steam from her ears.
      move(mouth(), REST, clamp((b.t - 0.3) / 0.4), 0.3);
      puff -= dt;
      if (puff <= 0 && b.t < 1.5) {
        puff = 0.12;
        for (const s of [-1, 1]) fx.steam(onHead(goud, [s * 0.45, 0.4, 0]), 1.2, [s * 0.55, 0.3, 0]);
      }
      if (b.t > 1.7) end();
    } else if (b.phase === 'b2') {
      // The spoon sticks to her tongue while her teeth chatter.
      if (b.t < 1.1) {
        const m = mouth();
        spoon.position.set(m[0], m[1], m[2]);
        if (!theatre.calm) go.goud.me.turn += Math.sin(time * 48) * 0.035;
      } else move(mouth(), REST, clamp((b.t - 1.1) / 0.4), 0.3);
      if (b.t > 1.6) end();
    } else if (b.phase === 'blow') {
      move(above(b.who), REST, clamp((b.t - 0.7) / 0.4), 0.2);
      puff -= dt;
      if (puff <= 0 && b.t < 0.7) {
        puff = 0.16;
        fx.steam(mouth(), 0.6, [(things.bowls.b3.position.x - goud.group.position.x) * 0.5, -0.3, 0.5]);
      }
      if (b.t > 1.2) end();
    } else {
      // Nothing is left: the spoon is laid on the table, flat and clean.
      move(mouth(), laid(), clamp((b.t - 0.3) / 0.4), 0.3);
      if (b.t > 0.4) spoon.userData.food.visible = false;
      const c = chair();
      if (!go.goud.going && b.hop === undefined) {
        b.hop = b.t;
        go.goud.face(0);
        cast.arc(goud.group.position, { x: c.x, y: SEAT.b3 - 0.26, z: c.z + 0.18 }, 0.4, 0.35, () => {
          const p = goud.group.position;
          go.goud.carried(p.x, p.y, p.z);
        });
        sound('creak');
      }
      if (b.sat === undefined && b.t > b.hop + 0.42) {
        b.sat = b.t;
        cast.seat(c.x, c.z + 0.18, SEAT.b3, 0, 0, 'hang');
        goud.do('laugh');
        fx.stars([c.x, 1.3, c.z + 0.2], 10);
      }
      // Not over before she sits.
      if (b.t > b.sat + 1) end();
    }
  }

  function end() {
    bite = null;
    goud.look(null);
    things.cheeks.visible = false;
    if (tasted.size === 3) done = true;
  }

  return {
    get steps() {
      return tasted.size;
    },
    get done() {
      return done;
    },
    get say() {
      return say;
    },
    start() {
      spoon.visible = true;
      spoon.scale.setScalar(SIZE);
      spoon.userData.food.visible = true;
      spoon.position.set(REST[0], REST[1], REST[2]);
      things.icicle.visible = true;
      // Over the front of the rim, outside the bowl.
      things.icicle.position.set(BOWLS.b2[0] + 0.1, BOWLS.b2[1] + 0.15, BOWLS.b2[2] + 0.21);
      theatre.box(-0.45, 1.2, 4.7, 2.75, [-0.15, 1.2, 4.5, 2.95]);
      pip.look(above('b2'));
    },
    touch(px, py, first) {
      if (done || bite) return false;
      if (first) {
        if (far(theatre, [spoon.position.x, spoon.position.y + 0.15, spoon.position.z], px, py) < 70) held = { px, py, moved: false };
        else {
          const who = WHO.reduce((a, b) => (far(theatre, above(a), px, py) < far(theatre, above(b), px, py) ? a : b));
          if (far(theatre, above(who), px, py) > 90) return false;
          taste(who);
        }
        return true;
      }
      if (!held) return false;
      if (Math.hypot(px - held.px, py - held.py) > 8) held.moved = true;
      const p = theatre.atDepth(px, py, 0);
      spoon.position.set(p[0], clamp(p[1], 0.85, 2.2), 0);
      return true;
    },
    lift() {
      if (!held) return;
      const at = theatre.onScreen(spoon.position.x, spoon.position.y, spoon.position.z);
      const who = WHO.reduce((a, b) => (far(theatre, above(a), at.x, at.y) < far(theatre, above(b), at.x, at.y) ? a : b));
      const { moved } = held;
      held = null;
      // A tap on the spoon alone takes it to the next bowl.
      if (!moved) taste(next());
      else if (far(theatre, above(who), at.x, at.y) < 90) taste(who);
    },
    step: () => taste(next()),
    byItself: () => taste(next()),
    help() {
      goud.look([spoon.position.x, spoon.position.y, spoon.position.z]);
      sound('soft');
    },
    coach() {
      if (done || bite || held) return null;
      const goal = theatre.onScreen(...above(next()));
      return { kind: 'drag', at: [ring(theatre, [REST[0] + 0.1, REST[1] + 0.12, REST[2]], 0.35), ...WHO.filter((w) => !tasted.has(w)).map((w) => ring(theatre, above(w), 0.25))], to: { x: goal.x, y: goal.y } };
    },
    update(dt) {
      time += dt;
      if (bite) chew(dt);
      // Only while a bite is on its way, or the last one is being let go of.
      if (bite || hand > 0.01) hold(dt);
      else if (!held && !done) {
        // It hops, to be taken.
        const k = theatre.calm ? 0 : Math.abs(Math.sin(time * 3.2));
        spoon.position.set(REST[0], REST[1] + k * 0.14, REST[2]);
        spoon.rotation.set(0, 0, theatre.calm ? 0 : Math.sin(time * 3.2) * 0.14);
      } else if (held) spoon.rotation.set(0, 0, 0);
      if (things.cheeks.visible) {
        const k = 1 + (theatre.calm ? 0 : Math.sin(time * 14) * 0.08);
        things.cheeks.children.forEach((cheek, i) => {
          const at = onHead(goud, [(i ? -1 : 1) * 0.25, 0.24, 0.29]);
          cheek.position.set(at[0], at[1], at[2]);
          cheek.scale.setScalar(k * goud.group.scale.x);
        });
      }
    },
    stop() {
      spoon.visible = false;
      spoon.scale.setScalar(1);
      spoon.userData.food.visible = true;
      spoon.rotation.set(0, 0, 0);
      goud.want = { ...EMPTY };
      things.icicle.visible = false;
      things.cheeks.visible = false;
    },
  };
}
