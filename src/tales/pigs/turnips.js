/**
 * @file Pull up the turnips. The finger takes the leaves and draws them up: they stretch along and slip back
 * a little. The small one is out at once, the next one at the second pull. The big one does not give, until
 * first one pig pulls too, then another behind, then the third, then Pip at the end of the row.
 */

import { HELPERS, LINE } from './spots.js';

/** How far a finger has to go up, in units of the world, for all of the pull. */
const REACH = 0.55;
/** More than this of the pull counts as a pull. */
const ENOUGH = 0.6;
/** Held this long at the top, it counts again. */
const STRAIN = 1.1;
/** Seconds Pip takes over a pull when he does it for the child. */
const AUTO = 1.1;
/** A finger that moved less than this, in CSS pixels, only tapped. */
const TAP = 14;
/** Seconds of the tug that a tap gives. */
const TUG = 0.4;
/** How many pulls each of the two small ones needs. */
const NEEDS = [1, 2];
/** Where the two small ones come to lie. */
const LIE = [[-1.5, 1.5, 1.35], [-0.7, 1.95, 1.3]];
const FLY = 0.7;
const BIG_FLY = 1.1;
/** Seconds that one that is not yet to be had shakes and sinks back. */
const TEASE = 0.9;
/** The first has both hands round the stalks; the next ones their arms round the middle of the one before. */
const STALKS = { upLx: 1.85, upRx: 1.85, upLz: -0.2, upRz: -0.2, elL: 0.15, elR: 0.15 };
const WAIST = { upLx: 1.25, upRx: 1.25, upLz: 0.1, upRz: 0.1, elL: 0.85, elR: 0.85 };

const clamp = (v) => Math.min(1, Math.max(0, v));

/** @param {import('./set.js').Stage} stage */
export function pullAct({ theatre, cast, places, sound }) {
  const { turnips } = places.field;
  const { actors, go } = cast;
  const { pip } = actors;
  /** How many are out of the ground. */
  let out = 0;
  /** Pulls on the one that is still in. */
  let pulls = 0;
  /** How many have taken hold of the big one. */
  let joined = 0;
  let finger = null;
  let wanted = 0;
  let shown = 0;
  let strain = 0;
  let auto = 0;
  let hint = 0;
  let time = 0;
  /** Who has yet to topple, and when after the big one gave way. */
  let falls = [];
  /** Since the big one left the ground, or -1. */
  let flown = -1;
  let busy = 0;
  const arrived = new Set();
  /** One that was pulled before its turn, and for how long it has been shaking. */
  let tease = null;

  const now = () => turnips[out];
  /** Where the leaves of the one that asks are. */
  const top = () => {
    const one = now();
    return [one.object.position.x, one.object.position.y + one.r * 0.8 + 0.3 + one.r * 0.4, one.z];
  };

  function frame() {
    // On an upright screen too the three pigs that wait are in the picture, beside the turnips.
    if (out < 2) theatre.box(0.15, 0.85, 7.1, 3.1, [0.5, 0.85, 5.2, 3.1]);
    else theatre.box(0.7, 1.05, 7.4, 3.4, [1.5, 1.05, 4.7, 3.3]);
    const at = top();
    for (const who of HELPERS) actors[who].look(at);
  }

  /** The next one of the row steps up and takes hold. */
  function join() {
    const who = HELPERS[joined];
    joined += 1;
    const [x, z] = LINE.at[joined - 1];
    if (who === 'pip') cast.sit('pip', false);
    else {
      actors[who].stop();
      // Trowel and stick are put by: both hands are for pulling.
      actors[who].emptyHands = true;
    }
    go[who].go([[x, z]], LINE.turn, 1.5);
    sound(who === 'pip' ? 'yip' : 'oink');
  }

  /** It lets go of the earth. */
  function pop() {
    const one = now();
    const from = one.object.position;
    const big = out === 2;
    sound('pop');
    cast.dust(one.x, one.z + 0.15, big ? 2.2 : 0.7 + one.r);
    if (!big) {
      const [x, z, lie] = LIE[out];
      cast.arc(from, { x, y: one.r * 0.75, z }, FLY, 0.8 + out * 0.25, (k) => {
        one.object.rotation.z = lie * k;
      });
      pip.hop(0.12);
      for (const who of HELPERS) if (who !== 'pip') actors[who].hop(0.07);
    } else {
      flown = 0;
      // Over all their heads, into Pip's lap.
      const [x, z] = LINE.back[3];
      // A little into the grass, as something that heavy would: his chin stays clear of it.
      const end = one.r * 0.7;
      const low = from.y;
      cast.arc(from, { x: x - 0.5, y: end, z: z + 0.65 }, BIG_FLY, 0, (k) => {
        // Straight up first, so that it clears the nearest head.
        from.y = low + (end - low) * k + 2.1 * Math.sqrt(Math.sin(Math.PI * k));
        // It comes down on its side across his legs, the leaves in the grass beside him.
        one.object.rotation.z = -1.9 * k;
        one.leaves.rotation.z = 0;
      });
      theatre.box(1.6, 1.3, 6.2, 3.6, [2.05, 1.15, 4.9, 3.4]);
      // Pip is pulled off his feet, back, and looks round at what is coming.
      go.pip.hold(null);
      go.pip.leap(x, z, 0, -0.15, 0.25, 0.45);
      for (const [i, who] of HELPERS.entries()) {
        if (who === 'pip') continue;
        const p = actors[who];
        const [bx, bz] = LINE.back[i];
        // Like dominoes from the far end: a step back first, then down, so that no trotter hits the one before.
        const start = 0.36 + (2 - i) * 0.16;
        falls.push({
          at: start,
          run() {
            // A hop back without turning round.
            cast.arc(go[who].me, { x: bx, y: 0, z: bz }, 0.4, 0.18);
          },
        }, {
          at: start + 0.36,
          run() {
            p.want = { tip: 0.6, headP: 0.45, upLx: -0.6, upRx: -0.6, upLz: 1.4, upRz: 1.4, mouth: 0.7, wide: 1 };
            p.seat = 0.16;
            p.sit = true;
            cast.dust(bx, bz + 0.15, 0.6);
            sound('thud');
          },
        });
      }
    }
    out += 1;
    pulls = 0;
    shown = 0;
    wanted = 0;
    finger = null;
    busy = big ? 0 : FLY;
  }

  /** One pull is done. */
  function pulled() {
    if (flown >= 0 || busy > 0 || out >= turnips.length) return;
    strain = 0;
    if (out < 2) {
      pulls += 1;
      if (pulls >= NEEDS[out]) pop();
      else {
        sound('creak');
        cast.dust(now().x, now().z + 0.2, 0.5);
        pip.hop(0.05);
      }
      return;
    }
    // The big one: one more takes hold, and with all four it has to come.
    if (joined < HELPERS.length) {
      join();
      cast.dust(now().x, now().z + 0.4, 0.6);
    } else if (arrived.size === HELPERS.length) pop();
    else sound('creak');
  }

  /** How the big one's row stands and leans, the harder the more. */
  function row() {
    for (const [i, who] of HELPERS.entries()) {
      if (i >= joined) continue;
      if (go[who].going) continue;
      if (!arrived.has(who)) {
        arrived.add(who);
        if (who === 'pip') cast.sit('pip');
        else sound('grunt');
      }
      if (who === 'pip') {
        go.pip.hold('gather', 0.45 + 0.4 * shown);
      } else {
        actors[who].want = {
          // The first leans back less: his head would meet the chest behind him.
          pitch: i === 0 ? -0.08 - 0.18 * shown : -0.14 - 0.26 * shown,
          ...(i === 0 ? STALKS : WAIST),
          worry: shown,
          lids: 0.45 * shown,
          mouth: 0.15 + 0.3 * shown,
        };
      }
    }
  }

  /** One that is not yet to be had: it shakes, comes up a finger's breadth and sinks back, and the pigs say no. */
  function teased(one) {
    tease = { one, t: 0 };
    sound('creak');
    for (const who of HELPERS) {
      if (who === 'pip' || arrived.has(who)) continue;
      actors[who].look(top());
      actors[who].do('no');
    }
  }

  function shake(dt) {
    const { one } = tease;
    tease.t += dt;
    const k = Math.min(1, tease.t / TEASE);
    const up = Math.sin(Math.PI * k);
    one.object.position.y = one.deep + 0.09 * up;
    one.leaves.scale.y = 1 + 0.35 * up;
    one.leaves.rotation.z = Math.sin(tease.t * 28) * 0.22 * (1 - k);
    if (k < 1) return;
    sound('thud');
    cast.dust(one.x, one.z + 0.2, 0.6);
    one.object.position.y = one.deep;
    one.leaves.rotation.z = 0;
    one.leaves.scale.y = 1;
    tease = null;
    for (const who of HELPERS) if (who !== 'pip') actors[who].look(top());
  }

  return {
    get steps() {
      return out;
    },
    get done() {
      return flown >= BIG_FLY + 0.9;
    },
    start() {
      frame();
    },
    /** @param {number} px @param {number} py @param {boolean} down */
    touch(px, py, down) {
      if (flown >= 0 || busy > 0) return false;
      if (down) {
        const one = now();
        const later = turnips.slice(out + 1).map((other) => ({ what: 'later', other, at: [other.object.position.x, other.r + 0.25, other.z], r: 1.1, run() {} }));
        const hit = theatre.nearest([{ what: 'turnip', at: top(), r: 1.1, run() {} }, { what: 'root', at: [one.x, 0.1, one.z], r: 1.1, run() {} }, ...later], px, py);
        if (!hit) return false;
        if (hit.what === 'later') {
          if (!tease) teased(hit.other);
          return true;
        }
        const on = theatre.onScreen(...top());
        finger = { x: px, y: py, at: px, reach: on.unit * REACH, moved: false };
        wanted = 0.12;
        sound('creak');
        return true;
      }
      if (!finger) return false;
      // A finger that pulls takes over from a tug that is under way.
      if (Math.hypot(px - finger.x, py - finger.y) > TAP) {
        finger.moved = true;
        auto = 0;
      }
      wanted = clamp((finger.y - py) / finger.reach + 0.12);
      finger.at = px;
      return true;
    },
    lift() {
      if (!finger) return;
      const enough = wanted >= ENOUGH;
      const tap = !finger.moved;
      finger = null;
      wanted = 0;
      if (enough) pulled();
      // A tap is a quick tug of its own, so that nobody has to manage a long stroke.
      else if (tap) auto = auto > 0 ? auto : TUG;
      else sound('boing');
    },
    step() {
      if (auto <= 0 && !finger) auto = AUTO;
    },
    byItself() {
      this.step();
    },
    coach() {
      if (flown >= 0 || busy > 0 || finger || auto > 0) return null;
      const on = theatre.onScreen(...top());
      return { kind: 'drag', at: [{ x: on.x, y: on.y, r: Math.max(34, on.unit * (0.3 + now().r * 0.4)) }], to: { x: on.x, y: on.y - Math.max(70, on.unit * 0.8) } };
    },
    help() {
      hint = 1.4;
      pip.poke(1);
      sound('soft');
    },
    update(dt) {
      time += dt;
      hint = Math.max(0, hint - dt);
      if (tease) shake(dt);
      if (busy > 0) {
        busy -= dt;
        if (busy <= 0) frame();
      }
      if (auto > 0) {
        auto -= dt;
        wanted = 1;
        if (auto <= 0) {
          wanted = 0;
          pulled();
        }
      }
      // It gives way, and slips back a little again and again.
      const slip = wanted > 0.3 ? 0.14 * Math.max(0, Math.sin(time * 7)) : 0;
      shown += (Math.max(0, wanted - slip) - shown) * (1 - Math.exp(-dt * 14));
      if (finger && wanted >= ENOUGH) {
        strain += dt;
        if (strain >= STRAIN) pulled();
      } else strain = 0;

      if (flown >= 0) {
        flown += dt;
        for (const one of falls) if (one.at <= flown) one.run();
        falls = falls.filter((one) => one.at > flown);
        if (flown >= BIG_FLY && flown - dt < BIG_FLY) {
          sound('thud');
          // Down he goes on his bottom, his head free above it.
          cast.sit('pip');
          pip.setPose('oops');
          cast.dust(LINE.back[3][0] - 0.5, LINE.back[3][1] + 1, 1.1);
          cast.party([LINE.back[3][0], 1.9, LINE.back[3][1]]);
        }
        // Surprised first, then proud.
        if (flown >= BIG_FLY + 0.7 && flown - dt < BIG_FLY + 0.7) {
          pip.setPose(null);
          sound('yip');
        }
        return;
      }
      if (out >= turnips.length || busy > 0) return;
      const one = now();
      // What asks moves as the hand has to: it strains upward.
      const asks = shown < 0.05 ? Math.max(0, Math.sin(time * 3)) * 0.035 + (hint > 0 ? Math.abs(Math.sin(hint * 7)) * 0.12 : 0) : 0;
      const give = out === 2 ? 0.2 + joined * 0.06 : 0.45;
      one.object.position.y = one.deep + shown * one.r * give + asks;
      one.leaves.scale.y = 1 + shown * 0.45 + asks * 2;
      one.leaves.scale.x = 1 - shown * 0.15;
      // Towards whoever holds them: the row, and else the finger.
      const pull = finger ? Math.max(-1, Math.min(1, (finger.at - finger.x) / finger.reach)) : 0;
      one.leaves.rotation.z = out === 2 && arrived.size ? -1.25 - 0.1 * shown : -pull * 0.55 - shown * 0.08;
      row();
    },
    stop() {
      finger = null;
    },
  };
}
