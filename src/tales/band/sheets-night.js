/**
 * @file The direction of pages 9 to 11: the robbers behind their bush, the one who creeps back, and what he
 * says he met.
 */

import { onTheRoof } from './night.js';
import { FIRE, MAT, STRAW } from './places/inside.js';
import { HIDERS } from './places/bush.js';
import { RIDGE } from './places/yard.js';
import { SCARED } from './spots.js';

const ROBBERS = /** @type {const} */ (['big', 'thin', 'small']);
/** How deep they crouch behind the bush. */
export const CROUCH = -0.3;
/** How much less deep the small one crouches, so that his mouth is seen. */
const PEEPS = 0.2;
/**
 * Where each shadow falls on the wall of logs: across, how high it stands, how large it is, and whether it
 * is turned round. The witch is by the fire, the man with the tongs beside the door, the giant above the
 * straw and the last one up by the beam. The tongs point away from the giant.
 */
export const WALL = Object.freeze({
  // Just in front of the hearth, whose stones would else cut the witch in pieces.
  z: -1.97,
  at: Object.freeze([[-2.15, 0.2, 0.72, 1], [2.1, 0.08, 0.78, -1], [-0.45, 0.08, 0.72, 1], [0.85, 1.95, 0.5, 1]]),
});

/** @param {import('./set.js').Toolbox} S */
export function sheetsNight(S) {
  const { donkey, dog, cat, cock, big, thin, small, go, cast, items, fx, places, later, box, L, sound, cry, dim, cut, calm } = S;

  function crouched() {
    ROBBERS.forEach((who, i) => {
      go[who].put(HIDERS[i][0], HIDERS[i][1], 0, who === 'small' ? CROUCH + PEEPS : CROUCH);
      cast.actors[who].sit = true;
    });
  }

  /** From head to toe: wide eyes, a small mouth, and hats and heads that quiver, quickly and small. */
  function shivers(on) {
    for (const who of ROBBERS) cast.actors[who].want = on ? SCARED : {};
    let n = 0;
    cast.posed(on ? () => {
      if (calm()) return;
      n += 1;
      ROBBERS.forEach((who, i) => {
        const at = cast.actors[who].group.position;
        at.x += Math.sin(n * 2.3 + i * 2) * 0.014;
        at.y += Math.sin(n * 3.1 + i) * 0.008;
      });
    } : null);
  }

  /** Everybody asleep in the dark house. */
  function asleep() {
    const { inside } = places;
    inside.reset();
    inside.ate(2);
    inside.light(0.9, 0.22);
    dim(0.6);
    go.cat.put(FIRE.x + 0.65, FIRE.z + 0.8, 0.35);
    go.dog.put(MAT[0], MAT[1], -0.9);
    go.donkey.put(STRAW[0], STRAW[1], 0.75);
    // The cock is not in here: he sleeps on the roof.
    cock.group.visible = false;
    // Lying already in the first picture.
    for (const one of [cat, dog, donkey]) {
      one.asleep = true;
      one.want = { lie: 1 };
      one.settle();
    }
  }

  return {
    // behind a bush | shivered | you go | no you | no you | straws | the shortest
    bush() {
      places.bush.reset();
      cast.carries([]);
      dim(0.25);
      crouched();
      box(0.1, 1.3, 6.4, 3.2, [0.1, 1.35, 4.4, 4.2]);
      later(L(0, 0.6), () => sound('rattle'));
      later(L(1), () => {
        places.bush.shiver(1);
        shivers(true);
        for (const who of ROBBERS) cast.actors[who].do('gasp');
      });
      later(L(2), () => {
        shivers(false);
        big.look([HIDERS[2][0], 1.3, HIDERS[2][1]]);
        big.do('point');
        box(-0.9, 1.4, 4, 2.6, [-1.15, 1.45, 3, 3.2]);
      });
      later(L(3), () => {
        thin.look([HIDERS[0][0], 1.4, HIDERS[0][1]]);
        thin.do('point');
        box(0, 1.5, 4, 2.6, [0, 1.55, 3.7, 3.2]);
      });
      later(L(4), () => {
        small.look([HIDERS[1][0], 1.6, HIDERS[1][1]]);
        small.do('shake');
        box(0.9, 1.2, 4, 2.6, [0.9, 1.25, 3.2, 3.2]);
      });
      later(L(5), () => {
        for (const who of ROBBERS) cast.actors[who].look(null);
        box(0.05, 1.35, 5.4, 3, [0.05, 1.4, 4.2, 3.8]);
      });
      later(L(6), () => {
        // On top of how he holds the short straw, which the game left him with.
        small.want = { ...small.want, ...SCARED };
        small.do('gasp');
        big.do('nod');
        thin.do('nod');
      });
    },

    // in the night | very quiet | two lights | the cat | she scratched | snap | bonk | cock-a-doodle | cried
    midnight() {
      asleep();
      // Dark: only the embers, and then the cat's two eyes.
      places.inside.light(1, 0.12);
      dim(0.72);
      items.match.flame.visible = true;
      cast.carries([]);
      go.small.put(3.05, -2.4, -0.3);
      small.group.visible = false;
      box(0.1, 1.5, 7.2, 3.6, [0.3, 1.55, 5.4, 4.8]);
      // The door opens a little, the moon falls in, and round its edge comes first the red hat.
      later(L(0, 0.2), () => {
        places.inside.door(0.75);
        sound('creak');
      });
      later(L(0, 0.6), () => {
        small.group.visible = true;
        small.want = { lean: -0.25, headY: -0.5 };
      });
      later(L(0, 1.1), () => {
        small.want = { pitch: 0.16 };
        go.small.go([[3.05, -1.7], [3.45, -0.8], [2.7, 0.35], [0.7, 0.5]], -1.75, 1.3);
      });
      later(L(1), () => {
        small.want = { headP: 0.1, lean: 0.2 };
        const { object } = items.match;
        cast.hold('small', object);
        sound('soft');
      });
      later(L(2), () => {
        box(-1.5, 1, 5, 2.8, [-1.7, 1, 3.6, 3.6]);
        // Nothing of the cat but two little lights.
        cat.asleep = false;
        cat.want = { lie: 1, lids: 0 };
        cast.gleamAt('cat');
        cast.silhouette(true, 'cat');
        places.inside.light(1, 0);
        dim(1.25);
      });
      later(L(3), () => {
        cast.silhouette(false, 'cat');
        places.inside.light(0.8, 0.35);
        dim(0.55);
        box(-2.15, 0.75, 2.4, 1.6, [-2.15, 0.75, 1.9, 2]);
        sound('miaow');
      });
    },

    // a witch | panted | long nails | tongs | a giant | on the roof | then the shadows' six | and on the roof
    // | cock-a-doodle
    witch() {
      places.bush.reset();
      cast.carries([]);
      dim(0.25);
      crouched();
      places.bush.shiver(0.5);
      go.small.put(5.5, 0.6, -1.5);
      small.sit = false;
      go.small.go([[3.2, 0.5], [2.1, 0.1]], -1.35, 2.6);
      box(0.4, 1.35, 6.4, 3.2, [0.5, 1.35, 5.2, 4.4]);
      later(L(0), () => {
        small.do('gasp');
        big.look([2.1, 1.4, 0.1]);
        thin.look([2.1, 1.4, 0.1]);
      });
      later(L(2, -0.15), () => {
        cut('inside', [0.4, 1.75, 6.2, 3.4], [0.45, 1.8, 5.4, 4.2]);
        asleep();
        // Nothing on the wall but the shadows to come.
        places.inside.bare();
        for (const who of ROBBERS) cast.actors[who].group.visible = false;
        for (const one of [cat, dog, donkey, cock]) one.group.visible = false;
        items.match.object.visible = false;
      });
      [L(2), L(3), L(4), L(5)].forEach((when, i) => {
        later(when, () => {
          const shade = items.shadows[i];
          const [x, y, size, way] = WALL.at[i];
          cast.drop(shade, [x, y, WALL.z + i * 0.002]);
          shade.scale.set(0.2 * way, 0.2, 1);
          cast.arc(shade.scale, { x: size * way, y: size, z: 1 }, 0.5, 0, undefined, true);
          sound('whoosh');
        });
      });
      // "And the one on the roof?" Out of doors, where the cock has been all along.
      later(L(12, -0.2), () => {
        cut('yard', [0.2, 2.1, 5.8, 3.8], [0.7, 2.3, 4, 4.8]);
        onTheRoof({ cast, places, kept: S.kept });
        dim(0.3);
        cock.asleep = false;
        cock.look([0, 1, 4]);
      });
      later(L(13), () => {
        cock.calling = 1;
        cock.do('flap');
        cry('crow');
        fx.wave([RIDGE[0], RIDGE[1] + 0.75, RIDGE[2] + 0.5], 1.4);
      });
      later(L(13, 1.4), () => { cock.calling = 0; });
    },
  };
}
