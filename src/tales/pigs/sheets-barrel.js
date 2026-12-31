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
      later(L(10, -0.3), () => box(0, 1.4, 6.6, 3.8, [-0.05, 1.35, 5.9, 3.4]));
      later(L(11, -0.5), () => {
        barrel.parts.peeks.visible = false;
        for (const [i, [who, [fx, fz, x, z, turn]]] of Object.entries(after).entries()) {
          later(i * 0.3, () => {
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
        pip.hop(0.2);
        sound('yip');
      });
      later(L(14, -0.6), () => {
        go.wolf.put(5.2, 0.2, -1.57);
        go.wolf.go([[2.65, 0.25]], -0.9, 2.4);
        pigs.forEach((p) => p.look([2.65, 1.2, 0.25]));
      });
      later(L(14, 0.4), () => {
        wolf.setPose('point');
        sound('growl');
        cast.dust(2.65, 0.45, 0.9);
      });
    },
  };
}
