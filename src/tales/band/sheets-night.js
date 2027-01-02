/**
 * @file The direction of pages 9 to 12: the robbers behind their bush, the one who creeps back, what he
 * says he met, and the sleep at the end.
 */

import { BEAM, FIRE, MAT, STRAW } from './places/inside.js';
import { HIDERS } from './places/bush.js';
import { HILL, RIDGE, WINDOW } from './places/yard.js';
import { LANTERN } from './spots.js';

const ROBBERS = /** @type {const} */ (['big', 'thin', 'small']);
/** How deep they crouch behind the bush. */
export const CROUCH = -0.3;
/** Where each shadow falls on the wall of logs, and the one who throws it. */
export const WALL = Object.freeze({ z: -2.05, y: 0.5, x: [-1.5, -0.2, 1.15, 2.45] });

/** @param {import('./set.js').Toolbox} S */
export function sheetsNight(S) {
  const { donkey, dog, cat, cock, pip, big, thin, small, go, cast, items, fx, places, later, box, L, sound, cry, dim, cut, kept } = S;

  function crouched() {
    ROBBERS.forEach((who, i) => {
      go[who].put(HIDERS[i][0], HIDERS[i][1], 0, CROUCH);
      cast.actors[who].sit = true;
    });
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
    go.cock.put(BEAM[0], BEAM[2], 0.2, BEAM[1]);
    for (const one of [cat, dog, donkey, cock]) one.asleep = true;
  }

  /** The pumpkin with its light, set down somewhere. */
  function lantern(x, y, z, size = 0.72) {
    cast.drop(items.lantern, [x, y, z]);
    items.lantern.scale.setScalar(size);
    cast.face(kept.face);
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
        for (const who of ROBBERS) cast.actors[who].do('gasp');
      });
      later(L(2), () => {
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
        small.do('gasp');
        big.do('nod');
        thin.do('nod');
      });
    },

    // in the night | very quiet | two lights | the cat | she scratched | snap | bonk | cock-a-doodle | cried
    midnight() {
      asleep();
      // Really dark: only the embers, and then the cat's two eyes.
      places.inside.light(1, 0.12);
      dim(0.72);
      items.match.flame.visible = true;
      cast.carries([]);
      go.small.put(5, 0.6, -1.6);
      small.group.visible = false;
      box(0.1, 1.7, 7.6, 4, [0.3, 1.75, 5.4, 5.4]);
      later(L(0, 0.8), () => {
        small.group.visible = true;
        go.small.go([[3.5, 0.4], [2.3, 0.55], [0.7, 0.5]], -1.75, 0.8);
        sound('creak');
      });
      later(L(1), () => {
        small.want = { headP: 0.1, lean: 0.2 };
        const { object } = items.match;
        cast.hold('small', object);
        sound('soft');
      });
      later(L(2), () => {
        box(-1.5, 1, 5, 2.8, [-1.7, 1, 3.6, 3.6]);
        cat.asleep = false;
        cat.want = { lie: 1, lids: 0 };
        cast.gleamAt('cat');
      });
      later(L(3), () => {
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
          cast.drop(shade, [WALL.x[i], WALL.y, WALL.z + i * 0.002]);
          shade.scale.setScalar(0.2);
          cast.arc(shade.scale, { x: 1, y: 1, z: 1 }, 0.5, 0, undefined, true);
          sound('whoosh');
        });
      });
      later(L(12), () => {
        cock.group.visible = true;
        cock.asleep = false;
        cock.look([0, 1, 4]);
        box(0.2, 1.9, 7, 3.6, [0.3, 1.95, 5.8, 4.6]);
      });
      later(L(13), () => {
        cock.calling = 1;
        cock.do('flap');
        cry('crow');
        fx.wave([BEAM[0], BEAM[1] + 0.75, BEAM[2] + 0.5], 1.1);
      });
      later(L(13, 1.4), () => { cock.calling = 0; });
    },

    // never came back | and Bremen | never got there | too fine | all the spoons | a feast | said | we play |
    // the wolf sang | sleep well | and you | sleep well
    sleep() {
      const { yard } = places;
      yard.reset('night');
      yard.window.reset(true);
      yard.ate(true);
      yard.hill.visible = true;
      dim(0.35);
      cast.carries([]);
      cast.drop(items.stump, [LANTERN[0], 0, LANTERN[1]]);
      lantern(LANTERN[0], 0.46, LANTERN[1]);
      go.donkey.put(0.35, -0.35, 0.25);
      go.dog.put(1.95, -0.35, -0.4);
      go.cat.put(WINDOW.x - 0.55, -1.22, 0.3, WINDOW.low + 0.03);
      go.cock.put(RIDGE[0], RIDGE[2], 0.2, RIDGE[1]);
      go.pip.put(-3.4, 0.6, 0.6);
      cat.sit = true;
      box(1.1, 1.9, 9, 4.6, [0, 1.75, 5.6, 5.4]);
      // Nobody sits like a statue while it is told.
      const stirs = [
        [0.5, dog, 'scratch'], [1.3, cat, 'wash'], [2.1, cock, 'flap'], [3.6, dog, 'joy'], [4.6, cat, 'joy'], [5.6, donkey, 'yawn'],
        [7.6, dog, 'scratch'], [8.4, cock, 'flap'], [9.8, cat, 'wash'], [11.2, donkey, 'shake'], [12.4, dog, 'nod'],
      ];
      for (const [after, one, does] of /** @type {[number, any, string][]} */ (stirs)) later(L(0, after), () => one.do(does));
      for (let i = 0; i < 4; i += 1) later(L(0, 1 + i * 3.1), () => pip.hop(0.1));
      later(L(1), () => donkey.do('shake'));
      later(L(2), () => {
        donkey.do('nod');
        box(0, 1.5, 6, 3.4, [-0.1, 1.5, 4.6, 4.8]);
      });
      later(L(3), () => {
        donkey.do('joy');
        cat.do('joy');
      });
      later(L(4), () => {
        cast.drop(items.spoons, [-0.75, 1.8, 0.65]);
        cast.arc(items.spoons.position, { x: -0.95, y: 0, z: 0.75 }, 0.6, 0.3);
        pip.hop(0.14);
        pip.poke(1);
        box(-1.9, 1, 4, 2.5, [-1.9, 1.1, 3.4, 3.4]);
      });
      later(L(5), () => {
        pip.setPose(null);
        donkey.do('nod');
        box(0, 1.5, 6, 3.4, [0, 1.55, 4.8, 4.8]);
      });
      later(L(7), () => {
        donkey.do('joy');
        dog.do('joy');
        cock.do('flap');
      });
      // Only now the camera looks to the hill: a black shape against the moon, that walks up, sits and sings.
      later(L(8, -0.3), () => {
        const climb = { x: 0, y: HILL[1] - 0.85, z: 0 };
        cast.silhouette(true);
        go.wolf.put(HILL[0] + 1.2, HILL[2] - 0.7, -1.4, climb.y);
        go.wolf.go([[HILL[0] - 0.1, HILL[2]]], -1.4, 1);
        cast.arc(climb, { x: 0, y: HILL[1] - 0.05, z: 0 }, 1.5, 0, () => { go.wolf.me.y = climb.y; }, true);
      });
      later(L(8), () => {
        box(3.4, 2.5, 8.4, 4.4, [HILL[0] - 0.2, HILL[1] + 0.9, 3.6, 4]);
        pip.look([HILL[0], HILL[1] + 1, HILL[2]]);
      });
      later(L(8, 1.3), () => go.wolf.hold('stand'));
      later(L(8, 1.9), () => {
        // Nose straight up, mouth open.
        cast.actors.wolf.turned.headX = -0.75;
        cast.actors.wolf.gape(true);
        sound('howl');
        fx.note([HILL[0] - 1.15, HILL[1] + 1.65, HILL[2] + 0.4]);
      });
      later(L(8, 2.7), () => fx.note([HILL[0] - 1.45, HILL[1] + 1.9, HILL[2] + 0.4]));
      later(L(8, 3.5), () => fx.note([HILL[0] - 1.1, HILL[1] + 2.15, HILL[2] + 0.4]));
      later(L(9, 0.9), () => {
        cast.actors.wolf.turned.headX = 0;
        cast.actors.wolf.gape(false);
      });
      later(L(9), () => {
        box(0.8, 1.9, 7.4, 4.4, [0.5, 1.8, 6, 6]);
        pip.look(null);
        cat.do('yawn');
        donkey.do('yawn');
        dim(0.45);
      });
      later(L(9, 0.9), () => {
        dog.want = { lie: 1 };
        cat.sit = false;
        cat.want = { lie: 1 };
      });
      later(L(10), () => {
        donkey.want = { lie: 1 };
        cat.asleep = true;
        dog.asleep = true;
        pip.setPose('tired');
      });
      later(L(10, 1.1), () => { donkey.asleep = true; });
      later(L(11), () => {
        cock.asleep = true;
        yard.lit(false);
        dim(0.6);
        sound('soft');
      });
    },
  };
}
