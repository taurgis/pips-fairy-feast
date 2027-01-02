/** @file The direction of page 12: the house that they never left, everybody to sleep, and far off the wolf. */

import { lantern } from './night.js';
import { HILL, RIDGE, WINDOW } from './places/yard.js';
import { LANTERN } from './spots.js';

/** Pip's place, and where his spoons come to lie beside him. */
const PIP = Object.freeze([-3.4, 0.6]);
const SPOONS = Object.freeze([-2.75, 0.05, 1.05]);
/** In the open door, and at the window with his head inside. */
const DOORWAY = Object.freeze([1.85, -1.25]);
const AT_WINDOW = Object.freeze([0.65, -0.72, -2.3]);
/** The wolf is a third as large here: far off, small and black against the moon. */
const FAR = 0.6;

/** @param {import('./set.js').Toolbox} S */
export function sheetsSleep(S) {
  const { donkey, dog, cat, cock, pip, go, cast, items, fx, places, later, box, L, sound, dim, kept } = S;
  /** Out of the donkey's mouth and down on the grass beside Pip, lying flat. */
  function setDown() {
    const { spoons } = items;
    const from = spoons.position.clone();
    spoons.getWorldPosition(from);
    cast.drop(spoons, from.toArray());
    spoons.scale.setScalar(1);
    cast.arc(spoons.position, { x: SPOONS[0], y: SPOONS[1], z: SPOONS[2] }, 0.55, 0.35);
    cast.arc(spoons.rotation, { x: -Math.PI / 2, y: 0, z: 0.5 }, 0.55, 0, (k) => {
      if (k < 1) return;
      cast.drop(items.spoonShade, [SPOONS[0] + 0.05, 0, SPOONS[2] - 0.1]);
      pip.hop(0.14);
      pip.poke(1);
      sound('chime');
    });
  }

  return {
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
      lantern(cast, kept.face, [LANTERN[0], 0.46, LANTERN[1]]);
      go.donkey.put(0.35, -0.35, 0.25);
      go.dog.put(1.95, -0.35, -0.4);
      go.cat.put(WINDOW.x - 0.55, -1.22, 0.3, WINDOW.low + 0.03);
      go.cock.put(RIDGE[0], RIDGE[2], 0.2, RIDGE[1]);
      go.pip.put(PIP[0], PIP[1], 0.6);
      cat.sit = true;
      box(1.1, 1.9, 9, 4.6, [-0.4, 1.75, 6.8, 5.4]);
      // Nobody sits like a statue while it is told.
      const stirs = [
        [0.5, dog, 'scratch'], [1.3, cat, 'wash'], [2.1, cock, 'flap'], [3.6, dog, 'joy'], [4.6, cat, 'joy'], [5.6, donkey, 'yawn'],
        [7.6, dog, 'scratch'], [8.4, cock, 'flap'], [9.8, cat, 'wash'], [12.4, cat, 'joy'],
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
      // The donkey brings them, across the grass, in his mouth.
      later(L(4, -0.4), () => {
        donkey.head.add(items.spoons);
        items.spoons.position.set(0, -0.1, 0.34);
        items.spoons.rotation.set(0, 0, Math.PI / 2);
        items.spoons.scale.setScalar(0.8);
        items.spoons.visible = true;
        go.donkey.go([[-0.8, 0.35], [-1.75, 0.8]], -1.5, 1);
        box(-1.9, 1.1, 4.4, 2.8, [-2, 1.2, 3.6, 3.6]);
        pip.look([-2, 0.9, 0.8]);
      });
      later(L(5, -0.5), () => {
        donkey.do('nod');
        setDown();
        pip.look(null);
      });
      later(L(5, 0.4), () => box(0, 1.5, 6, 3.4, [-0.4, 1.55, 6.4, 4.8]));
      // Home to the window he goes, and the dog to the door, which stands open.
      later(L(6), () => {
        yard.door(true);
        yard.bed(true);
        sound('creak');
        go.donkey.go([[-0.6, 0.35], [AT_WINDOW[0], AT_WINDOW[1]]], AT_WINDOW[2], 0.8);
      });
      later(L(7), () => {
        go.dog.go([[DOORWAY[0] + 0.1, -0.8], [DOORWAY[0], DOORWAY[1]]], 0.15, 0.8);
        dog.do('joy');
        cock.do('flap');
      });
      // Only now the camera looks to the hill: a black shape against the moon, that walks up, sits and sings.
      later(L(8, -0.3), () => {
        const climb = { x: 0, y: HILL[1] - 0.45, z: 0 };
        cast.actors.wolf.group.scale.setScalar(FAR);
        cast.silhouette(true);
        go.wolf.put(HILL[0] + 0.7, HILL[2], -1.4, climb.y);
        go.wolf.go([[HILL[0], HILL[2]]], -1.4, 0.5);
        cast.arc(climb, { x: 0, y: HILL[1], z: 0 }, 1.5, 0, () => { go.wolf.me.y = climb.y; }, true);
      });
      later(L(8), () => {
        box(3.6, 2.4, 6.4, 3.6, [HILL[0] - 1.4, 2.3, 4.4, 4.8]);
        pip.look([HILL[0], HILL[1] + 0.5, HILL[2]]);
      });
      later(L(8, 1.3), () => go.wolf.hold('stand'));
      later(L(8, 1.9), () => {
        // Nose straight up, mouth open.
        cast.actors.wolf.turned.headX = -0.75;
        cast.actors.wolf.gape(true);
        sound('howl');
        fx.note([HILL[0] - 0.5, HILL[1] + 0.75, HILL[2] + 0.4]);
      });
      later(L(8, 2.7), () => fx.note([HILL[0] - 0.75, HILL[1] + 0.95, HILL[2] + 0.4]));
      later(L(8, 3.5), () => fx.note([HILL[0] - 0.45, HILL[1] + 1.2, HILL[2] + 0.4]));
      // "Sleep well." He turns round and curls up before the moon.
      later(L(9, -0.3), () => {
        cast.actors.wolf.turned.headX = 0;
        cast.actors.wolf.gape(false);
        go.wolf.hold(null);
        go.wolf.face(1.4);
      });
      later(L(9, 0.6), () => {
        // He sits, and his tiredness lays him down, his nose by his tail.
        cast.actors.wolf.doze(true);
        go.wolf.hold('stand');
        cast.actors.wolf.setPose('tired');
      });
      later(L(10, -0.2), () => {
        box(0.6, 1.8, 7.4, 4.2, [0.3, 1.75, 8.4, 6]);
        pip.look(null);
        cat.do('yawn');
        cat.sit = false;
        cat.want = { lie: 1 };
        dog.want = { lie: 1 };
        dim(0.45);
      });
      later(L(10, 0.5), () => {
        cat.asleep = true;
        dog.asleep = true;
        pip.setPose('tired');
      });
      // A donkey sleeps on his feet: at the window, his head hanging low and in profile, eyes shut.
      later(L(10, 1.1), () => {
        donkey.want = { lie: 0, headY: 0.75 };
        donkey.asleep = true;
      });
      later(L(11), () => {
        cock.asleep = true;
        yard.lit(false);
        dim(0.6);
        sound('soft');
      });
    },
  };
}
