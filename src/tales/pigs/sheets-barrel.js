/**
 * @file The direction of page 10: up on the hill they see the wolf coming and tumble into the barrel. After
 * the ride they come out at their own door, with the wrong things on their heads, and the wolf is angry.
 * See sheets.js.
 */

import { ease } from '../../render/figures/shapes.js';
import { bend, NEAR, WOLF_AT } from './places/hill.js';
import { HALF, middle } from './roller.js';

/** Seconds to sink for a jump, to fly it, and to crawl out again. */
const DUCK = 0.2;
const FLY = 0.55;
const OUT = 0.66;

/** @param {import('./set.js').Toolbox} S */
export function barrelSheets(S) {
  const { pip, wolf, p1, p2, p3, cast, go, things, later, box, slant, L, places, sound } = S;
  const pigs = [p1, p2, p3];
  const barrel = things.roller;
  const top = [0, 2 * HALF + 0.1, NEAR];
  /** Where each stands on the hill, and where after the ride. */
  const before = { p1: [-1.35, 1.35, 0.5], p2: [1.2, 1.1, -0.5], p3: [-1.5, 0.15, 0.9], pip: [1.65, 1.9, -0.6] };
  // Out of both ends, over the front and from behind it: `[from x, from z, to x, to z, turn]`.
  const after = { p1: [-2.25, 0.8, -2.5, 1.0, 0.5], p2: [-1.15, 1.5, -1.2, 1.7, -0.1], p3: [0, 0.75, 0.25, 0.85, -0.5], pip: [0.7, 1.7, 0.95, 1.85, -0.7] };

  /** A movement of `long` seconds, `step` told how far it is. */
  const during = (long, step) => cast.arc({ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 0 }, long, 0, step);
  const between = (from, to, k) => from + (to - from) * k;

  /** Stands somebody at a place, leant over by `lean`, with the legs of a jump. */
  const hang = (who, x, z, turn, y, lean, part, h = 0) => {
    if (who === 'pip') go.pip.hold(part === null ? null : 'leap', part ?? 0);
    go[who].put(x, z, turn, y);
    // With calm motion nobody goes head over heels.
    cast.lean(who, cast.calm() ? 0 : lean, h);
  };
  /** What a pig does with itself meanwhile; Pip has his legs from the leap. */
  const limbs = (who, want) => {
    if (who !== 'pip') cast.actors[who].want = want;
  };
  /** What a pig holds would stick out through the wood: it is put away for the jump. */
  const hold = (who, on) => {
    if (who !== 'pip') cast.actors[who].emptyHands = !on;
  };

  /** It lands in the barrel, and that gives way a little under it. */
  const jolt = () => during(0.3, (k) => {
    barrel.position.y = middle(0) - Math.sin(Math.min(1, k * 2) * Math.PI) * 0.06;
    barrel.rotation.z = Math.sin(k * 20) * 0.05 * (1 - k);
  });

  /** Down on its knees, off, and head first over the rim, the hind legs last. */
  const dive = (who) => {
    const { me } = go[who];
    const from = { x: me.x, z: me.z };
    const turn = Math.atan2(top[0] - from.x, top[2] - from.z);
    cast.actors[who].look(null);
    hold(who, false);
    during(DUCK + FLY, (k) => {
      const t = k * (DUCK + FLY);
      if (t < DUCK) {
        limbs(who, { hipY: -0.1, tall: -0.09, upLx: -0.5, upRx: -0.5 });
        if (who === 'pip') go.pip.hold('gather', t / DUCK);
        go[who].put(from.x, from.z, turn);
        return;
      }
      const e = (t - DUCK) / FLY;
      limbs(who, { upLx: 2.7, upRx: 2.7, tall: 0.09, trail: 1 });
      // It is the middle that flies over the rim and in; head and hind legs turn round that.
      const h = who === 'pip' ? 0.55 : 0.42;
      const mid = between(h, top[1] - 0.3, e) + 4 * e * (1 - e) * 0.9;
      // Over the opening well before the end, so that the last of the way is straight down.
      // (Pip is long in the nose, so he goes a little past the middle.)
      const across = Math.min(1, e * 1.35) * (who === 'pip' ? 1.05 : 1);
      hang(who, between(from.x, top[0], across), between(from.z, top[2], across), turn, mid - h, 2.9 * ease((e - 0.2) / 0.65), e, h);
      if (k < 1) return;
      cast.actors[who].group.visible = false;
      cast.actors[who].group.rotation.x = 0;
      limbs(who, {});
      if (who === 'pip') go.pip.hold(null);
      jolt();
    });
    sound('boing');
  };

  /** Out at an end, front paws first, onto the grass, and up. */
  const crawl = (who, [fx, fz, x, z, turn]) => {
    const aim = Math.atan2(x - fx, z - fz);
    cast.worn[who].visible = true;
    during(OUT, (k) => {
      const e = ease(k);
      limbs(who, { upLx: 2.6 * (1 - e), upRx: 2.6 * (1 - e), trail: 1 - e });
      // Pip's long nose would dig into the grass: he comes out higher and less head down.
      const long = who === 'pip';
      const y = 0.45 * (1 - e * e) + 4 * k * (1 - k) * (long ? 0.42 : 0.14);
      hang(who, between(fx, x, e), between(fz, z, e), aim, y, (long ? 0.9 : 1.5) * (1 - e), k < 1 ? 0.5 + k / 2 : null);
      if (k < 1) return;
      limbs(who, {});
      hold(who, true);
      go[who].face(turn);
      cast.actors[who].land?.();
    });
    sound('pop');
  };

  return {
    // on the hill | the wolf! | quick | said | rumble | down it rolled | help | cried | ran | bonk | at the door | no monster | they cried | us | angry
    barrel() {
      slant(0.24);
      places.hill.at(0);
      barrel.visible = true;
      barrel.position.set(0, middle(0), NEAR);
      const whole = () => box(0, 1.15, 5.4, 3.8, [0, 1.1, 4.6, 3.4]);
      whole();
      for (const [who, [x, z, turn]] of Object.entries(before)) go[who].put(x, z, turn);
      cast.sit('pip');
      // Far down the road, and coming up.
      const spot = (d) => [bend(d) + 0.2, -d];
      places.hill.take(wolf);
      go.wolf.put(...spot(WOLF_AT + 4.5), 0);
      const coming = [bend(WOLF_AT) + 0.2, 1.2, NEAR - WOLF_AT];
      later(L(0, 0.4), () => {
        pigs.forEach((p) => p.look(coming));
        pip.look(coming);
      });
      // A look at him from close by, as he comes round the bend.
      later(L(1, -0.4), () => {
        box(1.5, 3.1, 2.2, 1, [1.5, 3.1, 1.2, 1]);
        go.wolf.go([spot(WOLF_AT)], 0, 2.4);
        sound('growl');
      });
      later(L(2, -0.5), () => {
        whole();
        p1.do('shiver');
      });
      later(L(2, -0.2), () => {
        p1.do('squeal');
        sound('oink');
      });
      // One after the other into the barrel, and it goes over on its side.
      for (const [i, who] of ['p1', 'p2', 'p3'].entries()) later(L(2, 0.25 + i * 0.3), () => dive(who));
      later(L(2, 1.15), () => {
        cast.sit('pip', false);
        dive('pip');
      });
      later(L(3, 0.45), () => {
        barrel.parts.peeks.visible = true;
        sound('creak');
        cast.arc({ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 0 }, 0.5, 0, (k) => {
          barrel.position.y = middle(k);
          barrel.parts.set(k, 0, 0);
        });
      });
      // By now the ride is over, and the barrel lies before the door.
      later(L(10, -0.3), () => box(0.1, 1.4, 6.8, 3.8, [0.1, 1.35, 6.2, 3.4]));
      // It lies there quivering, and something pops out at both ends.
      const quiver = (power) => {
        sound('creak');
        cast.arc({ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 0 }, 0.45, 0, (k) => {
          barrel.rotation.z = Math.sin(k * 26) * power * (1 - k);
          barrel.parts.peeks.scale.setScalar(1 + Math.sin(k * Math.PI) * power * 3);
        });
      };
      later(L(9, 0.2), () => quiver(0.07));
      later(L(9, 1), () => {
        quiver(0.1);
        sound('oink');
      });
      later(L(10, 0.3), () => {
        quiver(0.14);
        sound('giggle');
      });
      // And out they tumble, one after the other.
      later(L(10, 0.9), () => {
        barrel.parts.peeks.visible = false;
      });
      // (A cue counts from the start of the page, also one set from inside another.)
      for (const [i, [who, way]] of Object.entries(after).entries()) later(L(10, 0.9) + i * 0.72, () => crawl(who, way));
      // The wolf comes to see what it was: low, a step at a time, his nose first.
      later(L(10, 2.8), () => {
        box(0.5, 1.4, 7.4, 4, [0.6, 1.35, 6.8, 3.6]);
        wolf.feel('sniff', true);
        go.wolf.put(5.6, 0.2, -1.57);
        go.wolf.go([[3.75, 0.15]], -1.45, 0.75);
        wolf.look([0, 0.6, NEAR]);
      });
      // So it was the little pigs.
      later(L(13, 0.1), () => {
        wolf.feel('startled');
        wolf.look([p1.group.position.x, 1, p1.group.position.z]);
      });
      later(L(12, 0.2), () => pigs.forEach((p) => p.do('laugh')));
      later(L(13, -0.1), () => {
        p3.do('cheer');
        const { me } = go.pip;
        go.pip.leap(me.x, me.z, me.y, me.turn, 0.22, 0.45);
        sound('yip');
      });
      later(L(14, -0.6), () => {
        go.wolf.go([[3.1, 0.1]], -0.8, 2.4);
        box(0.45, 1.4, 6.8, 3.8, [0.5, 1.35, 6.4, 3.4]);
        wolf.feel('calm');
        pigs.forEach((p) => p.look([3.1, 1.2, 0.1]));
      });
      // Red in the face, ears flat, and stamping.
      later(L(14, 0.3), () => {
        wolf.flush(true);
        wolf.feel('angry');
        wolf.look([0, 1.2, 4]);
        sound('growl');
      });
      // One front paw, up slowly and down hard, four times, with a toss of his head.
      for (let i = 0; i < 4; i += 1) {
        const at = 0.6 + i * 0.7;
        later(L(14, at), () => cast.arc({ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 0 }, 0.5, 0, (k) => {
          wolf.turned.stamp = k < 0.75 ? Math.sin((k / 0.75) * (Math.PI / 2)) : Math.max(0, 1 - (k - 0.75) / 0.14);
        }));
        later(L(14, at + 0.45), () => {
          sound('stomp');
          const { x, z } = wolf.group.position;
          cast.dust(x - 0.35, z + 0.45, 0.8);
          cast.tricks.honk();
          if (i % 2 === 0) for (const s of [-0.3, 0.3]) cast.fx.puff([x - 0.5 + s, 2.2, z + 0.2]);
        });
      }
    },
  };
}
