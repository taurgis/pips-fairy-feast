/**
 * @file The direction of pages 1 to 7: the porridge and the walk, Goldilocks in the wood, at the window and at
 * the door, and in the house with the bowls, the chairs and the beds. Cues are times in the story; those that
 * come after a game wait for its sentences.
 */

import { BEARIES } from './cast.js';
import { drink } from './drink.js';
import { BEDS, BOWLS, CHAIRS, ROOM } from './places/home.js';
import { DOOR, WINDOW } from './places/front.js';
import { HUT, LANE } from './places/path.js';
import { SEAT } from './things.js';

/** Where the bears stand behind their table, and where Pip sits in the kitchen. */
export const AT_TABLE = Object.freeze({ b1: [-2.5, -1.2], b2: [-1.2, -1.2], b3: [0.05, -1.1] });
/** Where the small chair stands while she tastes. */
const TASTE_SEAT = Object.freeze([0.36, -0.42]);
/** The small bowl stands at the end of the table on that page, within her reach. */
const TASTE_BOWL = -0.16;
/** The kitchen around the table, and the wide picture of the whole room. */
export const KITCHEN = Object.freeze([-1.1, 1.3, 5.6, 3]);
export const KITCHEN_TALL = Object.freeze([-1.05, 1.3, 4, 3.1]);
/** Where the chairs stand while they are still at breakfast: back against the wall. */
const CHAIRS_BACK = Object.freeze({ b1: [0.95, 0, -1.33], b2: [1.95, 0, -1.4], b3: [2.8, 0, -1.42] });
export const UPSTAIRS = Object.freeze([-0.1, ROOM.up + 1.05, 7.4, 3]);
export const UPSTAIRS_TALL = Object.freeze([0.1, ROOM.up + 1.05, 5.4, 3.4]);

/** How the chairs stand on the page where she tries them: the smallest one she can rock stands square. */
const TURN = Object.freeze({ b1: 0.5, b2: 0.5, b3: 0 });

/** @param {import('./set.js').Toolbox} S */
export function sheets(S) {
  const { pip, goud, b1, b2, b3, cast, things, go, later, box, cut, L, places, sound } = S;
  const bears = { b1, b2, b3 };
  const { home, front } = places;

  /** The three of them behind the table, their porridge hot before them. */
  function atTable(full = 1) {
    for (const who of BEARIES) go[who].put(...AT_TABLE[who], 0);
    cast.set(full);
  }

  return {
    // three bears | made porridge | au | too hot | said the small one | walk first | said the large one
    porridge() {
      atTable();
      cast.seats();
      // Pushed back to the wall, so that the way to the door is free in front of them.
      BEARIES.forEach((who) => things.chairs[who].position.set(...CHAIRS_BACK[who]));
      cast.steams(...BEARIES);
      box(...KITCHEN, [...KITCHEN_TALL]);
      BEARIES.forEach((who, i) => later(L(0, 1.2 + i * 0.85), () => {
        bears[who].hop(0.16);
        bears[who].do(who === 'b1' ? 'wave' : who === 'b2' ? 'nod' : 'cheer');
        sound(who === 'b1' ? 'grunt' : 'soft');
      }));
      later(L(1, -0.1), () => {
        for (const who of BEARIES) bears[who].look([BOWLS[who][0], BOWLS[who][1], BOWLS[who][2]]);
        b2.do('sniff');
      });
      // The small one tries a spoonful: too hot.
      later(L(2, -0.7), () => {
        things.spoon.visible = true;
        things.spoon.position.set(BOWLS.b3[0], BOWLS.b3[1] + 0.18, BOWLS.b3[2]);
        cast.arc(things.spoon.position, { x: AT_TABLE.b3[0], y: 1.2, z: -0.65 }, 0.6, 0);
      });
      later(L(2, -0.1), () => {
        // Back into the bowl with it.
        cast.arc(things.spoon.position, { x: BOWLS.b3[0], y: BOWLS.b3[1] + 0.12, z: BOWLS.b3[2] }, 0.3, 0.25);
        b3.hop(0.22);
        b3.do('fan');
        sound('squeak');
        cast.fx.steam([AT_TABLE.b3[0], 1.35, -0.8], 1.6);
      });
      later(L(3), () => [b1, b2].forEach((b) => b.look([AT_TABLE.b3[0], 1, AT_TABLE.b3[1]])));
      later(L(5, -0.2), () => {
        b1.look(null);
        b1.do('point');
        box(0.6, 1.4, 7.8, 3.4, [1.3, 1.35, 4.4, 3.4]);
      });
      later(L(5, -0.6), () => {
        home.door(1);
        sound('door');
      });
      // Out in front of the chairs, one behind the other: the small one first.
      later(L(5, -0.3), () => {
        for (const who of BEARIES) bears[who].look(null);
        go.b3.go([[0.45, -0.15], [3.85, -0.15], [3.8, -1.6], [3.75, -4.4]], 3.14, 1.9);
      });
      later(L(5, 0.4), () => go.b2.go([[0.1, -1.2], [0.5, -0.1], [3.85, -0.1], [3.8, -1.6], [3.75, -3.4]], 3.14, 1.9));
      later(L(5, 2.2), () => go.b1.go([[0, -1.25], [0.5, -0.1], [3.85, -0.1], [3.8, -1.6], [3.75, -2.5]], 3.14, 2));
      // The last one pulls the door shut behind them.
      later(L(5, 6.4), () => {
        home.door(0);
        sound('door');
      });
    },

    // Pip met her | hungry, tired feet | look, a house
    meet() {
      go.goud.put(-3.6, LANE, 1.57);
      go.pip.put(4.4, LANE + 0.15, -1.57);
      box(0, 1.05, 6.6, 3, [-0.1, 1.05, 3.8, 3.2]);
      places.path.hut(true);
      later(L(0, -0.3), () => {
        go.goud.go([[-0.85, LANE]], 1.1, 0.95);
        go.pip.go([[0.65, LANE + 0.1]], -1.2, 1.6);
      });
      later(L(0, 1.6), () => {
        pip.look([-0.85, 1.1, LANE]);
        goud.look([0.65, 0.6, LANE]);
        sound('yip');
      });
      later(L(1), () => {
        goud.do('yawn');
        goud.want = { ...goud.want, pitch: 0.2 };
      });
      // Her feet are tired: she lifts one and then the other.
      later(L(1, 1.3), () => {
        goud.hop(0.05);
        sound('soft');
      });
      // There is the house: her arm out at it, both heads to it, and then they go that way.
      later(L(2, -0.5), () => {
        // Her left arm is the one on the side of the house, seen from the front.
        go.goud.face(0.5);
        goud.want = { upLz: 2.1, upRz: 0.3, upLx: 0.2, brow: 0.6, mouth: 0.3 };
        goud.look([HUT[0], 1, HUT[1]]);
        pip.look([HUT[0], 1, HUT[1]]);
        box(0.7, 1.15, 7, 3.2, [0.6, 1.2, 4.2, 3.5]);
      });
      later(L(2, 0.6), () => goud.hop(0.18));
      // Pip turns first, and then both set off.
      later(L(2, 1.2), () => go.pip.face(1.6));
      later(L(2, 2), () => {
        goud.want = { upLz: 0.3, upRz: 0.3 };
        go.goud.go([[1.7, 0.3]], 1.4, 1);
        go.pip.go([[2.7, 0.5]], 1.6, 1);
      });
    },

    // through the window | through the keyhole | three bowls | three chairs | porridge | whose | asked Pip
    peek() {
      // Close by the window already, so that she stands at it while it is said.
      go.goud.put(0.35, -0.2, 2.3);
      go.pip.put(2.25, 0.55, -1.2);
      cast.sit('pip');
      box(0.3, 1.4, 6.4, 3.4, [0.75, 1.35, 4.3, 3.6]);
      later(0.05, () => go.goud.go([[WINDOW[0] - 0.45, -0.78]], 1.85, 1.7));
      // On tiptoe, her hands on the sill and her face at the glass.
      later(L(0, 0.35), () => {
        // Along the glass, so that her face is seen from the side.
        goud.look([WINDOW[0] + 1.2, 1.35, -0.9]);
        goud.want = { upLz: 0.25, upRz: 0.25, upLx: 1.25, upRx: 1.25, elL: 0.35, elR: 0.35, hipY: 0.05, pitch: 0.12 };
        sound('soft');
      });
      later(L(1, 0.05), () => {
        goud.want = { upLz: 0.3, upRz: 0.3 };
        go.goud.go([[0.4, -0.5], [DOOR.keyhole[0] + 0.12, -0.6]], 3.3, 1.8);
      });
      later(L(1, 1.1), () => {
        goud.want = { ...goud.want, pitch: 0.55 };
        goud.look([DOOR.keyhole[0], DOOR.keyhole[1], -2]);
      });
      // She tells what she saw, and the hole goes to it.
      later(L(3, -0.3), () => cast.veil.look([1.9, 0.7, -0.5], 1.55));
      later(L(4, -0.3), () => cast.veil.look([-1.25, 0.95, -0.35], 1.25));
      // After the game: back before the door.
      later(L(5, -0.5), () => {
        cast.veil.hide();
        cut('front', [0.4, 1.95, 6, 4.3], [0.2, 1.9, 4, 4.4]);
        cast.stash();
        cast.rise();
        go.goud.put(DOOR.keyhole[0] + 0.1, -0.55, -0.6);
        go.pip.put(1.3, 0.35, -1);
        cast.sit('pip');
        // Up straight again after the peeping.
        goud.want = {};
        goud.look([1.3, 0.6, 0.35]);
        pip.look([DOOR.keyhole[0], 1.2, -0.6]);
        front.door(0, true);
      });
      later(L(5, 0.1), () => pip.hop(0.1));
    },

    // nothing stirred | then I go in | said she | would you | asked Pip
    knock() {
      go.goud.put(DOOR.x - 0.4, -0.8, 1.85);
      // Far to the left: between the camera and neither the door nor the window.
      go.pip.put(-2.2, 0.75, 1.8);
      cast.sit('pip');
      pip.look([DOOR.x, 1.3, -1]);
      goud.look([DOOR.x, 1.2, -2]);
      box(0.1, 1.95, 5.8, 4.3, [-0.75, 1.9, 5.5, 4.4]);
      // She peeps in round the door and sniffs, before she says that she will go in.
      later(L(0, -0.3), () => {
        go.goud.face(2.7);
        goud.look([DOOR.x, 0.9, -2.5]);
        goud.want = { pitch: 0.3, headP: -0.14 };
      });
      later(L(0, 0.9), () => {
        goud.want = {};
        goud.do('smell');
        sound('sniff');
      });
      later(L(1, -0.5), () => go.goud.face(1.85));
      later(L(1, -0.3), () => {
        goud.look([-2.45, 0.7, 0.8]);
        goud.do('nod');
      });
      later(L(3, -0.2), () => {
        pip.look([DOOR.x - 0.4, 1.1, -0.8]);
        pip.poke(1);
        sound('yip');
      });
      later(L(3, 0.7), () => goud.look([DOOR.x, 1.2, -3]));
      later(L(4, 0.2), () => go.goud.go([[DOOR.x + 0.05, -0.85], [DOOR.x, -1.55]], 3.14, 0.9));
      later(L(4, 2), () => {
        goud.group.visible = false;
        pip.look([DOOR.x, 0.8, -1.5]);
        // Turned half to us while he looks after her.
        go.pip.face(0.75);
      });
    },

    // three bowls | too hot | too cold | just right | all up
    taste() {
      cast.set(1);
      cast.seats();
      // The small chair waits at the end of the table, where she sits down when it is just right: the big ones
      // stand a little farther along, clear of it.
      things.chairs.b1.position.x += 0.8;
      things.chairs.b2.position.x += 0.65;
      things.chairs.b3.position.set(TASTE_SEAT[0], 0, TASTE_SEAT[1]);
      cast.steams('b1');
      go.goud.put(-1.55, -1.12, 0.15);
      // Pip a little to the side of the small chair, so that he does not sit in front of her on it.
      go.pip.put(1.6, 0.7, -1.05);
      cast.sit('pip');
      pip.look([-1.25, 1, -0.4]);
      box(-0.5, 1.2, 4.7, 2.75, [-0.2, 1.2, 4.5, 2.95]);
      later(L(0), () => goud.do('gasp'));
      // She takes the bowl in her hands, drinks it empty, and shows us what is left on her lip.
      things.bowls.b3.position.x = TASTE_BOWL;
      later(L(4, -0.2), () => drink(S, [TASTE_SEAT[0], TASTE_SEAT[1] + 0.18], SEAT.b3));
    },

    // three chairs | too hard | too soft | just right | crack | in pieces | oh | said she | oh | said Pip
    chair() {
      cast.set(0.5);
      things.bowls.b3.userData.left(0);
      cast.seats();
      go.goud.put(-0.1, 0.35, 0.9);
      go.pip.put(3.85, 0.75, -1.6);
      cast.sit('pip');
      box(1.6, 1.05, 4.8, 2.8, [2.15, 1.05, 4.6, 3]);
      // The big ones stand turned a little, so that she is seen from the side on them.
      things.chairs.b1.rotation.y = TURN.b1;
      things.chairs.b2.rotation.y = TURN.b2;
      /** A spot `far` before the chair of `who`. */
      const before = (who, far) => [CHAIRS[who][0] + Math.sin(TURN[who]) * far, CHAIRS[who][1] + Math.cos(TURN[who]) * far];
      /** A hop: the walker is told where she is all the way, or she would snap back. */
      const hop = (x, y, z, long, up) => cast.arc(goud.group.position, { x, y, z }, long, up, () => {
        const p = goud.group.position;
        go.goud.carried(p.x, p.y, p.z);
      });
      /** How far before each chair she stands, clear of it with her frock. */
      const clear = { b1: 0.8, b2: 0.75, b3: 0.62 };
      /** How far forward on the seat she sits, so that her boots are over the edge and not in it. */
      const edge = { b1: 0.23, b2: 0.2, b3: 0.18 };
      let on = null;
      /** The soft seat sags as far as `deep` under her. */
      const soft = (deep) => {
        const { seat, h } = things.chairs.b2.userData;
        seat.position.y = h - deep;
        seat.scale.y = deep ? 0.6 : 1;
      };
      /** She climbs onto the chair of `who`: off the last one, over there, round, and up. */
      const climb = (who, when) => {
        later(when, () => {
          const last = on;
          on = who;
          if (last) {
            if (last === 'b2') soft(0);
            cast.rise();
            const [x, z] = before(last, clear[last]);
            hop(x, 0, z, 0.3, 0.2);
          }
          later(when + (last ? 0.31 : 0), () => go.goud.go([before(who, clear[who])], TURN[who], 2.2));
          pip.look([CHAIRS[who][0], SEAT[who] + 0.4, CHAIRS[who][1]]);
        });
        later(when + 1.15, () => {
          const [x, z] = before(who, edge[who]);
          go.goud.face(TURN[who]);
          hop(x, SEAT[who] - 0.26, z, 0.4, 0.4);
          sound('creak');
        });
        later(when + 1.57, () => {
          const [x, z] = before(who, edge[who]);
          cast.seat(x, z, SEAT[who], 0, TURN[who], who === 'b3' ? 'hang' : 'out');
        });
      };
      climb('b1', L(1, -2.1));
      later(L(1, 0.2), () => {
        goud.do('shake');
        sound('grunt');
      });
      climb('b2', L(2, -1.4));
      later(L(2, 0.2), () => {
        // So soft that she sinks into it.
        const [x, z] = before('b2', edge.b2);
        soft(0.1);
        cast.seat(x, z, SEAT.b2 - 0.1, 0, TURN.b2);
        goud.do('gasp');
        sound('puff');
      });
      climb('b3', L(3, -1.15));
      later(L(3, 0.3), () => {
        goud.do('laugh');
        sound('giggle');
      });
      later(L(6, -0.4), () => {
        goud.do('gasp');
        goud.look([CHAIRS.b3[0], 0.2, 1]);
      });
      // Sorry now, and it stays on her face.
      later(L(7, 0.2), () => {
        goud.want = { upLz: 0.3, upRz: 0.3, worry: 1, brow: 0.35, mouth: 0.22, headP: 0.12 };
        pip.look([CHAIRS.b3[0] - 0.5, 0.05, 0.4]);
      });
      later(L(8, -0.3), () => sound('yip'));
    },

    // three beds | too high | too low | just right | the blanket to her nose | asleep
    bed() {
      goud.group.visible = false;
      goud.group.rotation.set(0, 0, 0);
      goud.spot.visible = true;
      const { up } = ROOM;
      go.goud.put(-4, 0.2, 1.57, up);
      go.pip.put(3.35, 0.45, -1.3, up);
      cast.sit('pip');
      /** On a telephone the picture goes along with her, from bed to bed. */
      const follow = (x) => box(0.05, up + 1.05, 7.7, 3, [x, up + 1.05, 5.4, 3.4]);
      follow(-1);
      const near = 0.05;
      later(0.2, () => go.goud.go([[BEDS.b1.x, 0.3]], 0, 1.3));
      later(L(1, -0.4), () => {
        goud.hop(0.3);
        sound('boing');
      });
      later(L(1, 0.2), () => cast.arc(goud.group.position, { x: BEDS.b1.x, y: up + BEDS.b1.high - 0.34, z: -0.1 }, 0.5, 0.5));
      later(L(1, 0.75), () => {
        cast.seat(BEDS.b1.x, -0.1, BEDS.b1.high, up);
        goud.do('shake');
      });
      later(L(2, -0.9), () => {
        follow(0);
        cast.rise();
        go.goud.go([[BEDS.b2.x - 0.3, near + 0.35], [BEDS.b2.x, -0.05]], 0, 1.7);
      });
      /** A little hop from where she stands into the bed of `who`. */
      const into = (who, z, when) => later(when, () => cast.arc(goud.group.position, { x: BEDS[who].x, y: up + BEDS[who].high - 0.34, z }, 0.45, 0.45));
      into('b2', -0.15, L(2, -0.05));
      later(L(2, 0.4), () => {
        cast.seat(BEDS.b2.x, -0.15, BEDS.b2.high, up);
        sound('thud');
        cast.fx.dust(BEDS.b2.x, 0, 0.7, up);
      });
      later(L(3, -0.9), () => {
        follow(1.2);
        cast.rise();
        go.goud.go([[BEDS.b3.x - 0.5, 0.45], [BEDS.b3.x, 0.1]], 0, 1.7);
      });
      into('b3', -0.2, L(3, 0.05));
      later(L(3, 0.5), () => {
        cast.seat(BEDS.b3.x, -0.2, BEDS.b3.high, up);
        goud.do('laugh');
        sound('boing');
      });
      later(L(4, -0.5), () => {
        cast.rise();
        cast.lieDown('b3');
        box(1.6, up + 0.85, 4.4, 2.3, [2.25, up + 0.85, 3.6, 2.4]);
        sound('straw');
      });
      // When she lies, the quilt comes up over her from the foot.
      later(L(4, 0.15), () => {
        if (cast.calm()) home.quilt('b3', 1);
        else cast.arc({ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 0 }, 0.8, 0.0001, (k) => home.quilt('b3', k));
      });
      later(L(5, -0.2), () => {
        goud.asleep = true;
        pip.look(null);
        sound('snore');
      });
    },
  };
}
