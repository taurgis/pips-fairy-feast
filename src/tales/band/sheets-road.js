/**
 * @file The direction of pages 1 to 4: the donkey leaves the mill, meets the other three, they practise, and
 * they find a tree to sleep under. Cues are times in the story; those that come after a game wait for it.
 */

import { BRANCH, TWIG } from './places/tree.js';
import { POST, STONE } from './places/road.js';
import { BAND, CALLS, MEET, NIGHT, NOTE_COLOURS } from './spots.js';

/** How high each mouth is. */
const MOUTH = { donkey: 1.6, dog: 0.9, cat: 0.65, cock: 0.75 };
/** A tired donkey: head low, ears hanging. */
const TIRED = { neck: 0.55, headP: 0.25, earL: -0.9, earR: -0.9 };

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
      go.pip.put(-6, -0.4, 1.45);
      go.donkey.go([[MEET.donkey[0], MEET.donkey[1]]], MEET.donkey[2], 1.3);
      go.pip.go([[MEET.pip[0], MEET.pip[1]]], MEET.pip[2], 1.8);
      // On an upright screen nobody is ever cut in half by a look at who speaks.
      box(0, 1.15, 7.4, 3.2, [0, 1.15, 6.5, 4]);
      later(L(0, 1), () => {
        dog.do('nod');
        cat.look([-1.5, 1.2, 0.4]);
        cock.look([-1.5, 1.2, 0.4]);
      });
      later(L(1), () => {
        box(0, 1.05, 6.4, 3, [-0.05, 1.05, 6.4, 3.6]);
        dog.look([-1.5, 1.2, 0.4]);
        dog.do('sigh');
      });
      later(L(3), () => {
        box(0.25, 1.05, 6.4, 3, [0.05, 1.05, 6.4, 3.6]);
        cat.do('wash');
      });
      later(L(5), () => {
        box(0.5, 1.15, 6.4, 3, [0.1, 1.15, 6.4, 3.6]);
        cock.do('gasp');
      });
      later(L(5, 0.9), () => cock.do('flap'));
      later(L(7), () => {
        box(0.1, 1.15, 7, 3.2, [0, 1.15, 6.5, 4]);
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
      const { lute, drum } = items;
      cast.drop(lute.object, [BAND.lute[0], 0, BAND.lute[1]]);
      lute.object.scale.setScalar(0.82);
      lute.object.rotation.set(-0.1, 0.1, -0.1);
      cast.drop(drum.object, [BAND.drum[0], 0, BAND.drum[1]]);
      drum.object.scale.setScalar(0.55);
      box(-0.05, 1.4, 6.2, 3.2, [-0.05, 1.6, 6.4, 3.5]);
      const note = (x, y, z, i) => fx.note([x, y, z], NOTE_COLOURS[i % NOTE_COLOURS.length]);
      for (let i = 0; i < 4; i += 1) {
        later(L(1, i * 0.55), () => {
          donkey.do('strum');
          note(BAND.lute[0], 1.4, BAND.lute[1] + 0.2, i);
          sound(i % 2 ? 'lute2' : 'lute');
        });
        later(L(2, i * 0.5), () => {
          dog.do('drum');
          sound('drum');
          fx.wave([BAND.drum[0], 0.4, BAND.drum[1] + 0.3], 0.4);
          note(BAND.drum[0], 0.6, BAND.drum[1] + 0.2, i + 2);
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
        donkey.sit = false;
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
        const [to, deep, turn] = who === 'cat' ? [1.65, 0.3, -1.9] : who === 'cock' ? [1, 1.15, 3] : NIGHT[who];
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
      later(L(2), () => {
        cast.arc(cat.group.position, { x: BRANCH[0], y: BRANCH[1], z: BRANCH[2] }, 0.8, 0.55, (k) => {
          go.cat.carried(cat.group.position.x, cat.group.position.y, cat.group.position.z);
          if (k >= 1) {
            cat.sit = true;
            go.cat.put(BRANCH[0], BRANCH[2], -0.5, BRANCH[1]);
            fx.leaf(BRANCH, 0.2);
          }
        });
        // It comes round in the air, so that it does not flick round as it lands.
        go.cat.face(-0.5);
        sound('soft');
      });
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
