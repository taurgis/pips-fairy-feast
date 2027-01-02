/**
 * @file The direction of pages 5 to 8: the light and the window, the plan and the tower that sings. The
 * feast of page 8 is in sheets-feast.js.
 */

import { HOUSE, ROBBER_SIZE, ROBBERS as SEATS, TOWER, WINDOW } from './places/yard.js';
import { BRANCH, LIGHT, TWIG } from './places/tree.js';
import { sheetsFeast } from './sheets-feast.js';
import { CALLS, CARVE, LANTERN, NIGHT, PUMPKIN_AT, SCARED, WAIT } from './spots.js';

const ROBBERS = /** @type {const} */ (['big', 'thin', 'small']);
const FOUR = /** @type {const} */ (['donkey', 'dog', 'cat', 'cock']);
/** Where each ends behind the sill, donkey first: across, how high so that its head shows, and how deep. Who
 * jumps first goes farthest, so that nobody jumps over anybody. The donkey reaches a whole unit forward: he
 * stands that much farther in, or his nose comes through the wall on the way up. */
const INDOORS = [[0.08, 0.3, -1.2], [-0.68, 0.62, -0.85], [-1.32, 0.74, -0.45], [-1.84, 0.8, -0.85]];

/** How high over the straight way each goes, donkey first: who is on top clears those still below. */
const LEAPS = [0.35, 0.8, 0.75, 0.85];
/** When each leaves the tower, donkey first: close on each other, and the donkey when the room is empty. */
const LAUNCH = [1.35, 0.8, 0.5, 0.2];
/** How far each robber shifts toward the others at every call. The thin one sits behind, and stays. */
const HUDDLE = [0.025, 0, -0.04];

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
    Object.assign(actor, { riding: false, carrying: true });
    const [x, lift, deep] = INDOORS[i];
    const z = HOUSE.z + deep;
    const at = actor.group.position;
    const carry = () => go[who].carried(at.x, at.y, at.z);
    go[who].face(Math.PI);
    // He pushes off, and folds his legs once he is clear of whoever was under him.
    if (i) at.y += 0.12;
    cast.arc(at, { x, y: WINDOW.low + 0.12, z: HOUSE.z + 0.05 }, 0.55, LEAPS[i], (k) => {
      carry();
      if (k > 0.35) actor.want = { lie: 0.7 };
      if (k < 1) return;
      // Through: now the head goes right down, and he is gone under the sill.
      actor.want = { lie: 1, neck: 1, headP: 0.5 };
      // The three small ones drop just behind the sill, out of the way of who is still leaving the room.
      cast.arc(at, { x, y: -0.1, z: i ? HOUSE.z - 0.3 : z }, 0.35, 0.25, (j) => {
        carry();
        if (j < 1) return;
        // Nobody sees them turn round: they are gone until they face us, down behind the sill. Never lower
        // than the floor: what is under it shows through the grass in front of the house.
        go[who].put(x, z);
        actor.group.visible = false;
        cast.arc(at, { x, y: 0, z }, i ? 0.6 : 0.35, 0, (wait) => {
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

  /** At every call they sit closer together, and stare. */
  function huddle() {
    ROBBERS.forEach((who, i) => {
      const actor = /** @type {any} */ (cast.actors[who]);
      actor.want = { ...SCARED };
      actor.do('gasp');
      const at = actor.group.position;
      cast.arc(at, { x: at.x + HUDDLE[i], y: at.y, z: at.z }, 0.25, 0.08, () => go[who].carried(at.x, at.y, at.z));
    });
  }

  /** Up from the table and straight out of the door, before anybody lands behind it; nose to tail, and they
   *  stop on the grass to look back. */
  function flee() {
    const { yard } = places;
    yard.door();
    sound('creak');
    // The one by the door first: he goes farthest, so that nobody has to pass another.
    [[2, 3.7, 1.9], [1, 2.75, 1.5], [0, 1.7, 0.85]].forEach(([n, x, z], i) => {
      const who = ROBBERS[n];
      const actor = cast.actors[who];
      actor.sit = false;
      go[who].me.y = 0;
      later(L(7, 0.6 + i * 0.12), () => go[who].go([[0.85, -2.9], [1.85, -2.2], [1.85, -0.9], [x, z]], -1, 4.6));
    });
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
      // As the last page left them: nobody has moved since they closed their eyes.
      go.cock.put(TWIG[0], TWIG[2], -1.25, TWIG[1] - 0.06);
      go.donkey.put(...NIGHT.donkey);
      go.dog.put(...NIGHT.dog);
      go.cat.put(BRANCH[0], BRANCH[2], -0.5, BRANCH[1]);
      cat.sit = true;
      go.pip.put(...NIGHT.pip);
      donkey.want = { lie: 1 };
      dog.want = { lie: 1 };
      for (const one of [donkey, dog, cat]) one.settle();
      box(-0.7, 2.1, 7.2, 4.4, [-0.6, 2.3, 6.4, 4.6]);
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
        // The other three came along: they wait on the grass to the left.
        go.cat.put(-1.85, 1.05, 2.7);
        cat.sit = true;
        cat.settle();
        cock.group.visible = true;
        go.cock.put(-1.05, 1.3, 2.9);
        go.pip.put(-2.65, 0.55, 2.3);
      });
      later(L(3, 0.6), () => {
        donkey.want = { headP: 0.15, neck: 0.2 };
        box(-0.35, 1.45, 5.9, 3.3, [0.75, 1.5, 3.8, 3.8]);
      });
      later(L(4), () => {
        dog.look([0.5, 1.6, -0.8]);
        dog.do('nod');
        box(-0.25, 1.35, 6, 3.4, [1.15, 1.35, 4, 3.8]);
      });
      later(L(6), () => {
        box(-0.45, 1.35, 5.4, 3.1, [-0.45, 1.5, 3, 2.8]);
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
      // The pumpkin he carried all the way lies beside him, and the stump for it stands ready.
      cast.drop(items.stump, [CARVE[0], 0, CARVE[1]]);
      cast.drop(items.lantern, [PUMPKIN_AT[0], 0, PUMPKIN_AT[1]]);
      items.lantern.scale.setScalar(0.72);
      items.lantern.rotation.set(0, 0, 0);
      cast.face(null);
      box(-0.6, 1.5, 7, 3.6, [-1, 1.55, 6.4, 4.8]);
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
      go.pip.put(-3.4, 0.8, 1.2);
      box(-0.1, 1.65, 6.4, 3.8, [-0.75, 1.7, 6.8, 4.8]);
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
          huddle();
        });
      });
      // The tower leans to the window and the top one leaps first; the glass breaks when he reaches it.
      later(L(7), () => {
        donkey.want = { pitch: 0.2 };
        go.donkey.go([[0.75, -0.8]], -1.9, 2.2);
        for (let i = 3; i >= 0; i -= 1) later(L(7, LAUNCH[i]), () => tumbles(i));
      });
      later(L(7, 0.6), () => {
        yard.shake(0);
        yard.window.shatter();
        sound('glass');
        box(0.1, 1.5, 6.4, 3.4, [0.1, 1.5, 5.6, 4.6]);
        flee();
      });
      // Out in the open they see the window full of eyes.
      later(L(8), () => {
        ROBBERS.forEach((who) => {
          go[who].face(-0.7);
          cast.actors[who].do('panic');
        });
      });
      later(L(7, 1.9), () => box(0.55, 1.45, 8.9, 3.8, [-0.1, 1.5, 7.8, 5.2]));
      // And away into the wood; who is farthest goes first.
      later(L(10), () => {
        [[2, 10.6], [1, 9.2], [0, 7.8]].forEach(([n, x], i) => later(L(10, i * 0.2), () => {
          go[ROBBERS[n]].go([[5, 2.3], [x, 2.3]], 1.6, 3);
        }));
      });
      later(L(10, 1.3), () => {
        box(-1.3, 1.4, 5.4, 3.2, [-1.6, 1.45, 4.9, 3.9]);
        pip.hop(0.14);
        pip.poke(1);
        FOUR.forEach((who, i) => later(L(10, 1.6 + i * 0.25), () => /** @type {any} */ (cast.actors[who]).do('joy')));
      });
    },

    ...sheetsFeast(S, lantern),
  };
}
