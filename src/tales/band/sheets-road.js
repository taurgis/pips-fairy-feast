/**
 * @file The direction of pages 1 to 4: the donkey leaves the mill, meets the other three, they practise, and
 * they find a tree to sleep under. Cues are times in the story; those that come after a game wait for it.
 */

import { bite } from '../../render/figures/bite.js';
import { BRANCH, TWIG } from './places/tree.js';
import { POST, STONE } from './places/road.js';
import { beatPaw, DRUM_NOTES, DRUM_SKIN, instruments, LUTE_NOTES, strumPaw } from './players.js';
import { BAND, CALLS, MEET, NIGHT, NOTE_COLOURS, TREE_NEST } from './spots.js';

/** How high each mouth is. */
const MOUTH = { donkey: 1.6, dog: 0.9, cat: 0.65, cock: 0.75 };
/** A tired donkey: head low, ears hanging. */
const TIRED = { neck: 0.55, headP: 0.25, earL: -0.9, earR: -0.9 };

/** Where the cat gathers herself for her branch, and the way she faces it. */
const LEAP = { x: 2.05, z: -0.25, turn: -2.16 };

/** @param {import('./set.js').Toolbox} S */
export function sheetsRoad(S) {
  const { donkey, dog, cat, cock, pip, go, cast, items, fx, places, later, box, L, sound, cry, dim } = S;

  /** One of them calls from this moment: the mouth, the sound and a ring. @param {'donkey'|'dog'|'cat'|'cock'} who */
  function call(who, when, long = 1.1, out = sound) {
    const actor = /** @type {any} */ (cast.actors[who]);
    later(when, () => {
      actor.calling = 1;
      out(CALLS[who]);
      const p = actor.group.position;
      fx.wave([p.x, p.y + MOUTH[who], p.z + 0.35], who === 'donkey' ? 0.9 : 0.55, Math.sign(Math.sin(actor.group.rotation.y)));
    });
    later(when + long, () => { actor.calling = 0; });
  }

  /** The cat on her stone and the cock on his post. */
  function sitters() {
    go.cat.put(STONE.x, STONE.z, -0.7, STONE.top);
    go.cock.put(POST.x, POST.z, -0.7, POST.top);
    cat.sit = true;
  }

  /** The cat looks up, crouches, and leaps: forepaws first onto her branch, the hind legs after. */
  function creep() {
    cat.look([BRANCH[0], BRANCH[1], BRANCH[2]]);
    cat.want = { crouch: 1, neck: -0.2, headP: -0.45, tail: -0.4 };
    later(L(2, 0.5), () => {
      cat.look(null);
      cat.want = { pitch: -0.8, kick: 0.8, paw: 1, paw2: 1, tail: 0.5 };
      sound('soft');
      cast.arc(cat.group.position, { x: BRANCH[0], y: BRANCH[1], z: BRANCH[2] }, 0.6, 0.4, (k) => {
        go.cat.carried(cat.group.position.x, cat.group.position.y, cat.group.position.z);
        // Near the top she comes level and reaches down for the bough.
        if (k > 0.55) cat.want = { pitch: 0.15, kick: 0.25, paw: 1, paw2: 1 };
        if (k < 1) return;
        go.cat.put(BRANCH[0], BRANCH[2], LEAP.turn, BRANCH[1]);
        cat.want = {};
        cat.sit = true;
        go.cat.face(-0.5);
        fx.leaf(BRANCH, 0.2);
      });
    });
  }

  return {
    // once | carried sacks | but old | then to Bremen | said | town musician | I come too | said Pip
    donkey() {
      places.road.reset();
      cast.carries(['pumpkin']);
      go.donkey.put(-2.3, 0.2, 0.75);
      donkey.want = { ...TIRED };
      go.pip.put(5, 1.15, -1.5);
      pip.group.visible = false;
      box(-2.2, 1.35, 6, 3.4, [-2.2, 1.25, 3.4, 4.2]);
      later(L(0, 0.5), () => donkey.do('sigh'));
      later(L(1), () => donkey.look([-3.2, 0.5, -1.3]));
      later(L(2, 0.2), () => {
        donkey.look(null);
        donkey.do('shake');
      });
      later(L(3), () => {
        donkey.want = {};
        donkey.do('joy');
        sound(CALLS.donkey);
      });
      later(L(4), () => {
        go.donkey.go([[-0.9, 0.55]], 1.35, 0.7);
        box(-0.8, 1.3, 6, 3.4, [-0.9, 1.25, 3.6, 4.2]);
      });
      later(L(5), () => donkey.do('nod'));
      later(L(5, 0.6), () => {
        pip.group.visible = true;
        go.pip.go([[2.6, 1.1], [1.15, 0.95]], -1.4, 2);
        box(-0.15, 1.2, 5.4, 3.2, [-0.1, 1.15, 3.8, 4.2]);
      });
      later(L(6, 0.15), () => {
        pip.hop(0.2);
        pip.setPose('cheer');
        sound('yip');
        donkey.look([0.85, 0.6, 0.85]);
      });
      later(L(7, 0.9), () => {
        pip.setPose(null);
        donkey.do('nod');
      });
    },

    // by the road | too old to hunt | dog | for mice | cat | soup tomorrow | cock | come to Bremen | donkey |
    // better than soup | then the four calls
    road() {
      places.road.reset();
      cast.carries(['pumpkin']);
      sitters();
      go.dog.put(MEET.dog[0], MEET.dog[1], MEET.dog[2]);
      dog.sit = true;
      go.donkey.put(-4.6, 0.5, 1.5);
      go.pip.put(-6, 0.95, 1.45);
      go.donkey.go([[MEET.donkey[0], MEET.donkey[1]]], MEET.donkey[2], 1.3);
      go.pip.go([[MEET.pip[0], MEET.pip[1]]], MEET.pip[2], 1.8);
      // On an upright screen nobody is ever cut in half by a look at who speaks.
      box(0, 1.15, 7.4, 3.2, [-0.15, 1.8, 6.5, 4]);
      later(L(0, 1), () => {
        dog.do('nod');
        cat.look([-1.5, 1.2, 0.4]);
        cock.look([-1.5, 1.2, 0.4]);
      });
      later(L(1), () => {
        box(0, 1.05, 6.4, 3, [-0.2, 1.75, 6.5, 3.6]);
        dog.look([-1.5, 1.2, 0.4]);
        dog.do('sigh');
      });
      later(L(3), () => {
        box(0.25, 1.05, 6.4, 3, [-0.1, 1.75, 6.5, 3.6]);
        cat.do('wash');
      });
      later(L(5), () => {
        box(0.5, 1.15, 6.4, 3, [-0.05, 1.8, 6.5, 3.6]);
        cock.do('gasp');
      });
      later(L(5, 0.9), () => cock.do('flap'));
      later(L(7), () => {
        box(0.1, 1.15, 7, 3.2, [-0.15, 1.8, 6.5, 4]);
        donkey.do('nod');
        for (const one of [dog, cat, cock]) one.look([-1.5, 1.5, 0.5]);
      });
      later(L(9), () => {
        dog.sit = false;
        dog.do('joy');
        cock.do('flap');
      });
      for (const [i, who] of /** @type {const} */ (['donkey', 'dog', 'cat', 'cock']).entries()) call(who, L(10 + i), 1.1, cry);
    },

    // practised | the lute | the drum | sang along | dreadful | but lovely | once more | cried
    practise() {
      // Further on the way: the mill is left behind.
      places.road.reset(true);
      cast.carries(['pumpkin']);
      sitters();
      for (const who of /** @type {const} */ (['donkey', 'dog', 'pip'])) go[who].put(BAND[who][0], BAND[who][1], BAND[who][2]);
      donkey.sit = true;
      dog.sit = true;
      cast.earplugs(true);
      instruments(cast);
      // Each player has a paw at the ready: one before the strings, both over the drum.
      donkey.want = { paw: strumPaw(-1) };
      dog.want = { paw: beatPaw(-1), paw2: beatPaw(-1) };
      for (const one of [donkey, dog]) one.settle();
      // Pip has brought a flower for the players, and the birds live in the tree behind them.
      bite(pip, items.flower, 0, 0.02);
      items.flower.position.x = 0.12;
      items.flower.visible = true;
      cast.drop(items.flock.object, TREE_NEST);
      items.flock.object.scale.setScalar(1.35);
      box(-0.05, 1.4, 6.2, 3.2, [-0.05, 2.1, 6.4, 3.5]);
      const note = (at, i) => fx.note(at, NOTE_COLOURS[i % NOTE_COLOURS.length]);
      for (let i = 0; i < 4; i += 1) {
        later(L(1, i * 0.55), () => {
          donkey.want = { paw: strumPaw(0.2), headP: 0.12 };
          note(LUTE_NOTES, i);
          sound(i % 2 ? 'lute2' : 'lute');
        });
        later(L(1, i * 0.55 + 0.2), () => { donkey.want = { paw: strumPaw(-1) }; });
        later(L(2, i * 0.5), () => {
          dog.want = { paw: i % 2 ? beatPaw(-1) : beatPaw(0.13), paw2: i % 2 ? beatPaw(0.13) : beatPaw(-1), wag: 0.9, headP: 0.1 };
        });
        later(L(2, i * 0.5 + 0.16), () => {
          dog.want = { paw: beatPaw(-1), paw2: beatPaw(-1), wag: 0.9 };
          sound('drum');
          fx.wave([DRUM_SKIN[0], DRUM_SKIN[1] + 0.05, DRUM_SKIN[2] + 0.2], 0.4);
          note(DRUM_NOTES, i + 2);
        });
      }
      call('cat', L(3), 1.4);
      call('cock', L(3, 0.8), 1.2);
      later(L(4, 0.2), () => pip.setPose('shake'));
      later(L(5), () => {
        pip.setPose(null);
        donkey.do('joy');
        dog.do('joy');
        cat.do('joy');
        cock.do('joy');
      });
      later(L(6), () => {
        donkey.hop(0.14);
        sound(CALLS.donkey);
      });
    },

    // Bremen far | lay down | the cat | the cock flew up | looked left | nothing | right | nothing
    night() {
      const { tree } = places;
      tree.reset('dawn');
      cast.carries(['pumpkin']);
      // Who goes farthest leads, each on its own line, so that nobody has to pass another.
      const order = /** @type {const} */ ([['pip', 1.75], ['cat', 0.35], ['cock', 1.15], ['dog', 0.3], ['donkey', 0.2]]);
      order.forEach(([who, z], i) => {
        const x = -3 - i * 1.25;
        go[who].put(x, z, 1.5);
        const [to, deep, turn] = who === 'cat' ? [LEAP.x, LEAP.z, LEAP.turn] : who === 'cock' ? [1, 1.15, 3] : NIGHT[who];
        go[who].go([[x / 2, z], [to - 0.7, z], [to, deep]], turn, 1.5);
      });
      box(0, 1.8, 6.6, 4.8, [0.15, 1.75, 5.9, 5.4]);
      later(L(0, 0.9), () => {
        tree.dusk();
        dim(0.3);
        sound('wind');
      });
      later(L(1, 0.4), () => {
        donkey.want = { lie: 1 };
        donkey.do('yawn');
        dog.want = { lie: 1 };
      });
      later(L(2), creep);
      later(L(3), () => {
        cock.do('flap');
        sound('flap');
        cast.arc(cock.group.position, { x: TWIG[0], y: TWIG[1] - 0.06, z: TWIG[2] }, 1.5, 0.5, (k) => {
          go.cock.carried(cock.group.position.x, cock.group.position.y, cock.group.position.z);
          if (k >= 1) {
            tree.weigh(1);
            go.cock.put(TWIG[0], TWIG[2], 0, TWIG[1] - 0.06);
            fx.leaf(TWIG, -0.2);
          }
        }, true);
        go.cock.face(0);
        box(0, 2.1, 6.4, 4.6, [0, 2.3, 5.6, 4.4]);
      });
    },
  };
}
