/**
 * @file The direction of pages 5 to 8: the light and the window, the plan, the tower that sings, and the
 * feast in the house that is theirs now.
 */

import { HOUSE, ROBBER_SIZE, ROBBERS as SEATS, RIDGE, TOWER, WINDOW } from './places/yard.js';
import { FIRE, MAT, STRAW } from './places/inside.js';
import { LIGHT, TWIG } from './places/tree.js';
import { CALLS, CARVE, LANTERN, WAIT } from './spots.js';

const ROBBERS = /** @type {const} */ (['big', 'thin', 'small']);
const FOUR = /** @type {const} */ (['donkey', 'dog', 'cat', 'cock']);
/** Where each ends behind the sill, donkey first: across, how high so that its head shows, and how deep. Who
 * jumps first goes farthest, so that nobody jumps over anybody. The donkey reaches a whole unit forward: he
 * stands that much farther in, or his nose comes through the wall on the way up. */
const INDOORS = [[0.08, 0.3, -1.2], [-0.68, 0.62, -0.85], [-1.32, 0.74, -0.45], [-1.84, 0.8, -0.85]];

/** @param {import('./set.js').Toolbox} S */
export function sheetsHouse(S) {
  const { donkey, dog, cat, cock, pip, big, thin, small, go, cast, items, fx, places, later, box, L, sound, cry, dim, cut, kept } = S;

  /** The three at their table, seen through the window. */
  function supper() {
    cast.robbers(ROBBER_SIZE);
    ROBBERS.forEach((who, i) => {
      go[who].put(SEATS[i][0], SEATS[i][1], 0, -0.15);
      cast.actors[who].sit = true;
    });
  }

  /** Off the tower, head first over the sill and down inside, and up again facing us: at the end their four heads
   *  stand side by side in the window. */
  function tumbles(i) {
    const who = FOUR[i];
    const actor = /** @type {any} */ (cast.actors[who]);
    actor.calling = 0;
    cast.stand(FOUR.slice(0, i));
    // Legs folded and head low, so that even the donkey fits through.
    Object.assign(actor, { riding: false, carrying: true, want: { lie: 0.7 } });
    const [x, lift, deep] = INDOORS[i];
    const z = HOUSE.z + deep;
    const at = actor.group.position;
    const carry = () => go[who].carried(at.x, at.y, at.z);
    go[who].face(Math.PI);
    cast.arc(at, { x, y: WINDOW.low + 0.12, z: HOUSE.z + 0.05 }, 0.55, 0.35, (k) => {
      carry();
      if (k < 1) return;
      // Through: now the head goes right down, and he is gone under the sill.
      actor.want = { lie: 1, neck: 1, headP: 0.5 };
      cast.arc(at, { x, y: -0.1, z }, 0.35, 0.25, (j) => {
        carry();
        if (j < 1) return;
        // Nobody sees them turn round: they are gone until they face us, down behind the sill. Never lower
        // than the floor: what is under it shows through the grass in front of the house.
        go[who].put(x, z);
        actor.group.visible = false;
        cast.arc(at, { x, y: 0, z }, 0.15, 0, (wait) => {
          if (wait < 1) return;
          actor.group.visible = true;
          cast.arc(at, { x, y: lift, z }, 0.35, 0.1, (up) => {
            carry();
            if (up < 1) return;
            go[who].put(x, z, 0, lift);
            Object.assign(actor, { carrying: false, want: {} });
            actor.do('joy');
            fx.bits([x, WINDOW.low + 0.1, HOUSE.z + 0.2], 6, 1.2);
          });
        });
      });
    });
  }

  /** The pumpkin on its stump, with the face the child cut. */
  function lantern([x, z]) {
    cast.drop(items.stump, [x, 0, z]);
    cast.drop(items.lantern, [x, 0.46, z]);
    items.lantern.scale.setScalar(0.72);
    cast.face(kept.face);
  }

  /** The tower as it stands before the window. */
  function tower() {
    go.donkey.put(TOWER.x, TOWER.z, TOWER.turn);
    cast.stand([...FOUR]);
    // Up there from the start: nobody is still finishing what it did on the ground.
    for (const one of [dog, cat]) one.settle();
    cast.stand([...FOUR]);
  }

  return {
    // I see a light | called the cock | a little house | looked in | what do you see | dog | a table | donkey |
    // three robbers
    window() {
      const { tree, yard } = places;
      tree.reset('night');
      tree.shine();
      cast.carries(['pumpkin']);
      dim(0.25);
      tree.weigh(1);
      go.cock.put(TWIG[0], TWIG[2], -1.25, TWIG[1] - 0.06);
      go.donkey.put(-1.45, 0.15, 1.2);
      go.dog.put(0.55, 0.25, -0.9);
      donkey.want = { lie: 1 };
      dog.want = { lie: 1 };
      box(-1.4, 2.1, 7.2, 4.4, [-1.6, 2.3, 4.6, 4.6]);
      later(L(0), () => {
        cock.look([LIGHT[0], LIGHT[1], LIGHT[2]]);
        cock.do('flap');
        sound('flap');
      });
      later(L(1), () => {
        donkey.want = {};
        dog.want = {};
        donkey.look([TWIG[0], TWIG[1], TWIG[2]]);
        dog.look([TWIG[0], TWIG[1], TWIG[2]]);
      });
      later(L(2), () => {
        cut('yard', [-0.1, 1.55, 7, 3.6], [-0.3, 1.5, 4.8, 4.4]);
        yard.reset('night');
        dim(0.35);
        supper();
        go.cock.put(-9, 0, 0);
        cock.group.visible = false;
        go.donkey.put(4.6, 0.6, -1.6);
        go.dog.put(5.9, 0.9, -1.6);
        donkey.look(null);
        dog.look(null);
        go.donkey.go([[2.6, 0.3], [1.15, -0.5]], 3.6, 1.2);
        go.dog.go([[3.4, 0.9], [2.35, 0.5]], -1.9, 1.4);
      });
      later(L(3, 0.6), () => {
        donkey.want = { headP: 0.15, neck: 0.2 };
        box(-0.6, 1.55, 4.4, 2.8, [-0.6, 1.55, 3, 3.4]);
      });
      later(L(4), () => {
        dog.look([0.5, 1.6, -0.8]);
        dog.do('nod');
        box(0.2, 1.3, 5, 3, [0.8, 1.35, 4, 3.8]);
      });
      later(L(6), () => {
        box(-0.05, 1.28, 4.6, 2.65, [-0.45, 1.5, 3, 2.8]);
        big.do('eat');
        thin.do('eat');
        small.do('eat');
      });
      later(L(8), () => {
        big.do('laugh');
        small.do('laugh');
        sound('giggle');
      });
    },

    // a plan | dog on donkey | cat on dog | cock on top | Pip rolled | two eyes
    plan() {
      places.yard.reset('night');
      dim(0.3);
      supper();
      cast.carries([]);
      go.donkey.put(TOWER.x, TOWER.z, TOWER.turn);
      for (const who of /** @type {const} */ (['dog', 'cat', 'cock', 'pip'])) go[who].put(WAIT[who][0], WAIT[who][1], WAIT[who][2]);
      dog.sit = true;
      cat.sit = true;
      box(-0.3, 1.5, 6.4, 3.6, [-0.75, 1.55, 6.4, 4.8]);
      later(L(0, 0.4), () => {
        donkey.do('nod');
        dog.do('nod');
        cat.do('nod');
        cock.do('flap');
      });
      later(L(5), () => {
        box(CARVE[0] - 0.7, 0.85, 3.8, 2.5, [CARVE[0] - 0.7, 1, 3.4, 3.1]);
        pip.hop(0.14);
        pip.poke(1);
        fx.spark([CARVE[0], 1, CARVE[1] + 0.4], 10);
        sound('chime');
      });
    },

    // one two three | counted | music | the four calls | through the window | a ghost | cried | away
    noise() {
      const { yard } = places;
      yard.reset('night');
      dim(0.3);
      supper();
      cast.carries([]);
      tower();
      lantern(LANTERN);
      go.pip.put(-3.15, 0.5, 1.2);
      box(0.1, 1.65, 6.4, 3.8, [0.15, 1.7, 4.4, 4.8]);
      for (let i = 0; i < 3; i += 1) later(L(0, i * 0.5), () => donkey.do('nod'));
      later(L(2), () => {
        dog.do('nod');
        cat.do('nod');
      });
      FOUR.forEach((who, i) => {
        later(L(3 + i), () => {
          const actor = /** @type {any} */ (cast.actors[who]);
          actor.calling = 1;
          cry(CALLS[who]);
          const p = actor.group.position;
          fx.wave([p.x, p.y + 0.9, p.z + 0.4], 0.8, -1);
          yard.shake(0.4 + i * 0.2);
        });
      });
      later(L(7), () => {
        yard.shake(0);
        yard.window.shatter();
        sound('glass');
        box(0.1, 1.5, 6.4, 3.4, [0.1, 1.5, 5.6, 4.6]);
        // One after another they jump from the tower through the window: the top one first.
        for (let i = 3; i >= 0; i -= 1) later(L(7, 1.3 + (3 - i) * 0.55), () => tumbles(i));
      });
      // The three do not wait to see who it is.
      later(L(7, 0.05), () => {
        yard.door();
        sound('creak');
        ROBBERS.forEach((who, i) => {
          const actor = cast.actors[who];
          actor.sit = false;
          go[who].me.y = 0;
          actor.do('gasp');
          // Who is nearest the door goes first, and nobody overtakes.
          later(L(7, 0.1 + (2 - i) * 0.32), () => go[who].go([[0.85, -2.75], [1.85, -2.1], [1.85, -1.3], [3.3, -1.3], [7.5, -0.9 + i * 0.95]], 1.6, 2.8));
        });
        cast.robbers(ROBBER_SIZE);
      });
      // With them while they run, Pip still in sight; then back to who sits in the window now.
      later(L(8, 0.2), () => box(0.3, 1.45, 8, 3.8, [0.4, 1.5, 6.6, 5]));
      later(L(10, 1.3), () => {
        box(-1.3, 1.4, 5.4, 3.2, [-1.6, 1.45, 4.9, 3.9]);
        pip.hop(0.14);
        pip.poke(1);
        FOUR.forEach((who, i) => later(L(10, 1.6 + i * 0.25), () => /** @type {any} */ (cast.actors[who]).do('joy')));
      });
    },

    // at the table | as if hungry | a place to sleep | cat by fire | dog by door | donkey in straw |
    // cock on the roof | light out
    feast() {
      const { inside, yard } = places;
      inside.reset();
      cast.carries([]);
      go.donkey.put(-0.75, -0.75, 1.25);
      go.dog.put(2.35, -0.35, -1.45);
      go.cat.put(0.2, 0.25, 2.8);
      go.cock.put(1.75, 0.3, -2.6);
      go.pip.put(-2.15, 0.55, 1.25);
      box(0.2, 1.15, 6.6, 3.4, [0.2, 1.15, 5.9, 4.4]);
      // As if they had not eaten for a week: one head after another, down and up, without a pause.
      for (let i = 0; i < 22; i += 1) {
        const who = FOUR[i % 4];
        later(L(0, 0.2 + i * 0.34), () => {
          /** @type {any} */ (cast.actors[who]).want = { headP: 0.6, neck: 0.55 };
          if (i % 3 === 0) sound('munch');
        });
        later(L(0, 0.52 + i * 0.34), () => {
          const actor = /** @type {any} */ (cast.actors[who]);
          actor.want = {};
          if (i % 5 === 0) actor.do('joy');
          else if (i % 5 === 3) actor.do('nod');
          fx.bits([actor.group.position.x * 0.5 + 0.55, 0.9, -0.5], 3, 0.9);
        });
      }
      for (let i = 0; i < 4; i += 1) later(L(0, 0.9 + i * 1.9), () => pip.hop(0.12));
      later(L(2), () => {
        donkey.do('yawn');
        sound('soft');
        box(0, 1.3, 7.6, 3.8, [0, 1.35, 5.8, 5]);
      });
      later(L(3), () => {
        go.cat.go([[-1.2, 0.35], [FIRE.x + 0.75, FIRE.z + 0.75]], -0.7, 1.6);
        // Pip moves up, and does not sit in front of the cat.
        go.pip.go([[-3.3, 0.7]], 1.2, 1.6);
        box(-1.9, 0.9, 4, 2.6, [-2, 0.9, 3, 3.2]);
      });
      later(L(4), () => {
        go.dog.go([[MAT[0], MAT[1]]], -0.6, 1.4);
        box(2.2, 0.9, 4, 2.6, [2.4, 0.9, 3, 3.2]);
      });
      later(L(4, 0.6), () => go.donkey.go([[STRAW[0] + 0.05, -0.35], [STRAW[0], STRAW[1]]], 0.9, 1.4));
      later(L(5), () => box(-1, 1, 4.6, 2.8, [-1.2, 1, 3.4, 3.4]));
      // He lies down in the straw before anybody looks away.
      later(L(5, 0.5), () => { donkey.want = { lie: 1 }; });
      later(L(5, 1), () => {
        cat.asleep = true;
        dog.asleep = true;
      });
      later(L(6, 0.6), () => {
        donkey.asleep = true;
        cut('yard', [0, 2.4, 7, 4.2], [0.9, 2.7, 4.6, 4.6]);
        yard.reset('night');
        yard.window.reset(true);
        dim(0.4);
        cast.stand([]);
        for (const who of [donkey, dog, cat, pip]) who.group.visible = false;
        go.cock.put(RIDGE[0] - 1.6, RIDGE[2] + 0.5, 0, 0);
        cock.do('flap');
        sound('flap');
        cast.arc(cock.group.position, { x: RIDGE[0], y: RIDGE[1], z: RIDGE[2] }, 1.2, 0.6, (k) => {
          go.cock.carried(cock.group.position.x, cock.group.position.y, cock.group.position.z);
          if (k >= 1) {
            go.cock.put(RIDGE[0], RIDGE[2], 0.2, RIDGE[1]);
            cock.asleep = true;
          }
        }, true);
      });
      later(L(7), () => {
        yard.lit(false);
        dim(0.6);
        sound('soft');
      });
      // Nobody who is not seen stays awake.
      later(L(7, 0.5), () => {
        inside.light(1, 0.1);
        go.cat.put(FIRE.x + 0.75, FIRE.z + 0.75, -0.7);
        go.dog.put(MAT[0], MAT[1], -0.6);
        go.donkey.put(STRAW[0], STRAW[1], 0.9);
        for (const who of [donkey, dog, cat]) who.group.visible = false;
      });
    },
  };
}
