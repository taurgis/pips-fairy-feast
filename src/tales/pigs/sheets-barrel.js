/**
 * @file The direction of page 10: up on the hill they see the wolf coming and tumble into the barrel. After
 * the ride they come out at their own door, with the wrong things on their heads, and the wolf is angry.
 * See sheets.js.
 */

import { bend, NEAR, WOLF_AT } from './places/hill.js';
import { HALF, middle } from './roller.js';

/** @param {import('./set.js').Toolbox} S */
export function barrelSheets(S) {
  const { pip, wolf, p1, p2, p3, cast, go, things, later, box, slant, L, places, sound } = S;
  const pigs = [p1, p2, p3];
  const barrel = things.roller;
  const top = [0, 2 * HALF + 0.1, NEAR];
  /** Where each stands on the hill, and where after the ride. */
  const before = { p1: [-1.35, 1.35, 0.5], p2: [1.2, 1.1, -0.5], p3: [-1.5, 0.15, 0.9], pip: [1.65, 1.9, -0.6] };
  // Out of both ends, over the front and from behind it: `[from x, from z, to x, to z, turn]`.
  const after = { p1: [-2.25, 0.8, -2.5, 1.0, 0.5], p2: [-1.15, 1.75, -1.2, 2.0, -0.1], p3: [0, 0.75, 0.25, 0.85, -0.5], pip: [0.7, 1.7, 0.95, 1.85, -0.7] };

  /** Up and over the rim, and gone. */
  const dive = (who) => {
    const { me } = go[who];
    const at = { x: me.x, y: 0, z: me.z };
    cast.actors[who].look(null);
    cast.arc(at, { x: top[0], y: top[1], z: top[2] }, 0.55, 0.9, (k) => {
      go[who].put(at.x, at.z, me.turn, at.y);
      if (k >= 1) cast.actors[who].group.visible = false;
    });
    sound('boing');
  };

  return {
    // on the hill | the wolf! | quick | said | rumble | down it rolled | help | cried | ran | bonk | at the door | no monster | they cried | us | angry
    barrel() {
      slant(0.24);
      places.hill.at(0);
      barrel.visible = true;
      barrel.position.set(0, middle(0), NEAR);
      box(0, 1.15, 5.4, 3.8, [0, 1.1, 4.6, 3.4]);
      for (const [who, [x, z, turn]] of Object.entries(before)) go[who].put(x, z, turn);
      cast.sit('pip');
      // Far down the road, and coming up.
      const far = [bend(WOLF_AT) + 0.2, NEAR - WOLF_AT];
      go.wolf.put(far[0], far[1] - 3, 0);
      const coming = [far[0], 1.2, far[1]];
      later(L(0, 0.4), () => {
        pigs.forEach((p) => p.look(coming));
        pip.look(coming);
      });
      later(L(1, -0.4), () => {
        go.wolf.go([far], 0, 1.6);
        sound('growl');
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
        for (const [i, [who, [fx, fz, x, z, turn]]] of Object.entries(after).entries()) {
          later(i * 0.4, () => {
            const at = { x: fx, y: 0.55, z: fz };
            go[who].put(at.x, at.z, turn, at.y);
            cast.worn[who].visible = true;
            cast.arc(at, { x, y: 0, z }, 0.55, 0.45, () => go[who].put(at.x, at.z, turn, at.y));
            sound('pop');
          });
        }
      });
      later(L(12, 0.2), () => pigs.forEach((p) => p.do('laugh')));
      later(L(13, -0.1), () => {
        p3.do('cheer');
        const { me } = go.pip;
        go.pip.leap(me.x, me.z, me.y, me.turn, 0.22, 0.45);
        sound('yip');
      });
      later(L(14, -0.6), () => {
        go.wolf.put(5.2, 0.2, -1.57);
        go.wolf.go([[3.1, 0.1]], -0.8, 2.4);
        box(0.45, 1.4, 6.8, 3.8, [0.5, 1.35, 6.4, 3.4]);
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
