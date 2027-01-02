/**
 * @file The direction of pages 5 to 8: the wolf at the house of stone, down its chimney and out again, wet
 * in the grass, and the night. See sheets.js.
 */

import { BEDS, DOWN, ROOF, ROOM } from './places/house.js';
import { HOUSE } from './places/yard.js';
import { DOOR, LOOSE, WINDOW } from './spots.js';

/** How large the wolf is up on the roof, far back. */
const ON_ROOF = 1.1;
/** The way he flies from the chimney to the grass. */
const FLOWN = 1.4;

/** @param {import('./set.js').Toolbox} S */
export function brickSheets(S) {
  const { pip, wolf, p1, p2, p3, cast, go, things, later, box, L, places, sound } = S;
  const pigs = [p1, p2, p3];
  const { tricks } = cast;
  /** The three pigs look out: two at the windows below, one from under the roof. */
  const atWindows = () => {
    go.p1.put(WINDOW.left[0], WINDOW.left[2], 0.2, WINDOW.left[1]);
    go.p2.put(WINDOW.right[0], WINDOW.right[2], -0.1, WINDOW.right[1]);
    go.p3.put(WINDOW.gable[0], WINDOW.gable[2], 0, WINDOW.gable[1]);
  };
  /** The wolf hops over the roof to a place on it, and lands with a thud. */
  const stomp = (when, [x, y, z], turn = -1.57) => later(when, () => go.wolf.leap(x, z, y, turn, 0.4, 0.45));

  /** The wolf in the air at `at`, stretched and leant over, turning about his middle. */
  const tumble = (at, lean, part) => {
    go.wolf.hold(part === null ? null : 'leap', part ?? 0);
    go.wolf.put(at.x, at.z, FLOWN, at.y);
    cast.lean('wolf', lean, 0.45 * wolf.group.scale.y);
  };

  return {
    // two ran | open up | the wolf again | let me in | no, no | he huffed | and he huffed | stood firm
    stone() {
      places.yard.show('brick');
      cast.loose(LOOSE);
      const house = places.yard.houses.brick;
      go.p1.put(-6, 0.6, 1.57);
      go.p2.put(-7, 0.8, 1.57);
      go.p3.put(WINDOW.gable[0], WINDOW.gable[2], 0, WINDOW.gable[1]);
      go.wolf.put(7, -1.3, -1.45);
      go.pip.put(3.8, 0.95, -1.75);
      cast.sit('pip');
      box(-1.5, 1.3, 6.2, 3.7, [-1.6, 1.3, 4.8, 3.7]);
      later(L(0, -0.3), () => {
        cast.run('p1', [[-3.4, 0.7], [DOOR.out[0], DOOR.out[1]]], 3.14);
        cast.run('p2', [[-4.4, 1.0], [-2.3, 0.75]], 2.3);
      });
      later(L(1, -0.1), () => {
        p1.do('push');
        sound('knock');
        p2.do('shiver');
      });
      later(L(2, -0.7), () => {
        house.door(true);
        sound('door');
      });
      // Heads down through the door: the third is at the window right above it.
      const inAt = (who, way) => {
        cast.actors[who].want = { pitch: 0.4, headP: 0.35, hipY: -0.07 };
        go[who].go(way, 3.14, 1.8);
      };
      later(L(2, -0.2), () => inAt('p1', [[DOOR.in[0], DOOR.in[1]]]));
      later(L(2, 0.7), () => inAt('p2', [[-1.3, 0.45], [DOOR.in[0], DOOR.in[1]]]));
      later(L(2, 0.5), () => {
        go.wolf.go([[3.8, -0.65], [2.05, 0.55]], -1.5, 1.9);
        box(0.5, 1.35, 7.5, 3.9, [0.7, 1.35, 6.5, 3.9]);
        p1.group.visible = false;
      });
      later(L(2, 2.3), () => {
        p2.group.visible = false;
        house.door(false);
        sound('door');
      });
      later(L(2, 2.9), () => {
        atWindows();
        [p1, p2].forEach((p) => {
          p.want = {};
          p.hop(0.08);
        });
      });
      later(L(3, 0.1), () => pigs.forEach((p) => p.look([1, 1.3, 6])));
      later(L(3, -0.1), () => {
        sound('knock');
        cast.sit('wolf');
        wolf.feel('sweet');
      });
      later(L(4, -0.1), () => {
        p3.do('no');
        wolf.feel('startled');
      });
      // After the blowing: once more, in vain.
      later(L(5, 0.1), () => {
        cast.sit('wolf', false);
        wolf.feel();
      });
      later(L(6, -0.1), () => {
        cast.sit('wolf', false);
        tricks.breath(0.85);
      });
      later(L(6, 0.6), () => tricks.hold(true));
      later(L(6, 0.9), () => {
        tricks.blow(true);
        cast.wind([HOUSE[0], 1.2, HOUSE[1]]);
        sound('puff');
      });
      later(L(6, 1.6), () => {
        tricks.blow(false);
        cast.wind(null);
      });
      later(L(7, 0.2), () => {
        cast.sit('wolf');
        wolf.feel('sulk');
        tricks.red(0.8);
        pigs.forEach((p) => p.do('laugh'));
        sound('giggle');
      });
    },
    // come down the chimney | cried | stomp | a pot of water | cried | splash | hot | cried | out he flew
    chimney() {
      places.house.night(false);
      // The three side by side, the third in front, so that all three are seen.
      go.p3.put(0.65, 0.2, -1.2);
      go.p1.put(1.4, 0.35, -1.25);
      go.p2.put(2.1, 0.75, -1.3);
      // Behind them on this side: nothing of the hearth is hidden.
      go.pip.put(1.85, -0.7, -1.3);
      cast.sit('pip');
      things.pot.visible = true;
      things.pot.position.set(0.2, 0, 0.9);
      things.pot.scale.setScalar(1.3);
      go.wolf.put(4.7, -0.35, -1.57, 1.6);
      wolf.group.scale.setScalar(ON_ROOF);
      box(-0.2, 2.15, 6.6, 5.5, [-0.2, 2.1, 5.5, 4.8]);
      wolf.onLand = () => sound('stomp');
      later(L(0, -0.3), () => go.wolf.leap(ROOF.start[0], ROOF.start[2], ROOF.start[1], -1.57, 1.2, 0.8));
      later(L(0, 1.2), () => pigs.forEach((p) => p.look([1, 3, 0])));
      stomp(L(2, 0.1), [1.75, 2.6, -0.3]);
      stomp(L(2, 0.9), ROOF.middle);
      later(L(2, 0.5), () => [p1, p2].forEach((p) => p.do('shiver')));
      later(L(3, -0.1), () => {
        p3.look([0.2, 0.4, 0.9]);
        p3.do('point');
      });
      // After the pot is in its place: the feet let go, and in he goes.
      later(L(5, -0.25), () => {
        if (things.feet.visible) cast.arc(things.feet.position, { x: things.feet.position.x, y: 0.62, z: things.feet.position.z }, 0.25, 0);
      });
      later(L(5, 0), () => {
        const [x, , z] = ROOF.top;
        things.feet.visible = false;
        wolf.onLand = null;
        cast.fx.splash([ROOM.hearth, 0.6, -0.55], 44, 1);
        places.house.splashed();
        sound('splash');
        pigs.forEach((p) => p.look([ROOM.hearth, 0.5, -0.9]));
        go.wolf.put(x, z, 0, ROOF.top[1] - DOWN);
        wolf.group.visible = false;
      });
      // Too hot: steam out of the hearth and out of the chimney.
      const steam = (y, z) => {
        for (let i = 0; i < 6; i += 1) cast.fx.puff([ROOM.hearth, y + i * 0.07, z]);
      };
      later(L(6, 0.1), () => {
        sound('yelp');
        steam(0.7, -0.6);
      });
      later(L(7, 0), () => steam(3.4, ROOF.top[2]));
      later(L(7, 0), () => box(0.5, 2.25, 7.8, 5.6, [0.9, 2.2, 7, 5.4]));
      // Out he shoots: straight up out of the chimney, over the roof and down in the grass.
      later(L(8, 0), () => {
        const [x, y, z] = ROOF.top;
        wolf.group.visible = true;
        wolf.group.scale.setScalar(ON_ROOF);
        cast.tricks.wet(true);
        sound('boing');
        sound('pop');
        steam(3.4, z);
        // Nose first, stretched, his hind paws last out of it.
        const out = { x, y: ROOF.top[1] - DOWN, z };
        cast.arc(out, { x, y: y + 0.25, z }, 0.55, 0, (k) => tumble(out, -1.3, 0.15 + k * 0.25));
      });
      // Over the roof, once right round, and down on his behind with a bounce.
      later(L(8, 0.6), () => {
        const at = { x: ROOF.top[0], y: ROOF.top[1] + 0.25, z: ROOF.top[2] };
        const to = { x: 3.65, y: 0, z: 1.3 };
        cast.arc(at, to, 1.6, 0.9, (k) => {
          // Out to the front at once, so that he passes before the roof and not through it.
          at.z = ROOF.top[2] + (to.z - ROOF.top[2]) * Math.min(1, k * 2.4);
          if (k < 1) {
            tumble(at, cast.calm() ? -0.3 : -1.3 + (2 * Math.PI + 1.3) * k, 0.4 + k * 0.6);
            return;
          }
          tumble(at, 0, null);
          cast.sit('wolf');
          sound('thud');
          cast.dust(to.x, to.z, 1.2);
          const down = { x: to.x, y: 0, z: to.z };
          cast.arc(down, to, 0.32, cast.calm() ? 0 : 0.2, () => go.wolf.put(down.x, down.z, FLOWN, down.y));
        });
      });
      // A trail of steam behind him.
      for (let t = 0.1; t < 2; t += 0.12) {
        later(L(8, t), () => {
          const p = wolf.group.position;
          cast.fx.puff([p.x, p.y + 0.3, p.z]);
        });
      }
      later(L(8, 2.2), () => {
        pigs.forEach((p) => p.do('cheer'));
        pip.setPose('cheer');
      });
      later(L(8, 2.6), () => go.wolf.face(-0.9));
    },
    // wet in the grass | atchoo | Pip gave | from grandmother | blew his nose | trumpet | may I | asked | no | cried | learn to knock
    wet() {
      places.yard.show('brick');
      atWindows();
      go.wolf.put(1.85, 0.75, -0.45);
      tricks.wet(true, true);
      cast.drips(true);
      cast.sit('wolf');
      go.pip.put(5.2, 1.1, -1.6);
      box(0.4, 1.3, 6.2, 3.7, [1, 1.3, 6, 3.6]);
      pigs.forEach((p) => p.look([1.85, 1.1, 0.75]));
      later(L(0, 0.4), () => go.pip.go([[4.2, 1.2], [3.3, 1.05]], -1.7, 1.8));
      later(L(1, -0.1), () => {
        tricks.sneeze();
        sound('sneeze');
      });
      later(L(2, 0.3), () => pip.setPose('point'));
      later(L(2, 1.2), () => {
        pip.setPose(null);
        cast.carries([]);
        things.cloth.visible = true;
        things.cloth.position.set(3.1, 0.85, 1.1);
        cast.arc(things.cloth.position, { x: 1.55, y: 1.6, z: 1.3 }, 1.1, 0.5, (k) => {
          things.cloth.rotation.z = k * 5;
        });
        sound('pop');
      });
      later(L(2, 2.4), () => {
        things.cloth.visible = false;
        tricks.kerchief('nose');
      });
      later(L(4, 0.2), () => {
        tricks.honk();
        cast.drips(false);
      });
      later(L(5, -0.2), () => {
        tricks.honk();
        sound('trumpet');
      });
      later(L(6, -0.3), () => {
        tricks.kerchief('neck');
        cast.sit('wolf', false);
        go.wolf.go([[1.5, 0.6]], -1.45, 0.8);
      });
      later(L(8, -0.1), () => p3.do('no'));
      later(L(10, -0.1), () => {
        pigs.forEach((p) => p.do('no'));
        wolf.setPose('think');
      });
    },
    // three in a row | windy | only the wind | a hammer | for when | said | under a tree | sleep well x3
    night() {
      places.house.night(true);
      go.p1.put(BEDS[0] + 0.1, 0.05, 0, 0.37);
      go.p2.put(BEDS[1] + 0.1, 0.05, 0, 0.37);
      go.p3.put(1.15, 0.95, 0.55);
      // In a row under their blankets with their eyes still open; they drop off one by one.
      for (const p of [p1, p2]) {
        p.want = { lie: 1 };
        p.settle();
      }
      places.house.tuck(0);
      places.house.tuck(1);
      go.pip.put(2.55, 1.35, -1.45);
      cast.sit('pip');
      cast.carries([]);
      // Curled up under the tree, his chin on his paws and the handkerchief round his neck.
      go.wolf.put(4.8, -0.25, -0.75);
      tricks.kerchief('neck');
      wolf.doze(true);
      cast.sit('wolf');
      wolf.setPose('tired');
      box(1.4, 0.95, 8.2, 3.8, [0.2, 1.0, 5.6, 3.4]);
      const sleeps = (p) => {
        p.want = {};
        p.asleep = true;
        sound('soft');
      };
      // The hammer goes from the third pig's trotter to Pip's paws.
      const { hammer } = things;
      const grip = hammer.position.clone();
      hammer.visible = true;
      hammer.scale.setScalar(1.5);
      hammer.rotation.set(0, 0, 0);
      const inTrotter = (long) => cast.arc(grip, { x: 0, y: 0, z: 0 }, long, 0, () => {
        p3.hand.getWorldPosition(hammer.position);
        hammer.position.y += 0.15;
      });
      // The trowel is put away for the night.
      Object.assign(p3, { want: { upRx: 0.4, upRz: 0.5, elR: 0.7 }, emptyHands: true });
      p3.settle();
      p3.group.updateWorldMatrix(true, true);
      inTrotter(L(3, 1.5));
      later(L(1, 0.2), () => {
        sound('wind');
        p1.do('yawn');
      });
      later(L(1, 2.6), () => sleeps(p1));
      later(L(2, 0.6), () => p2.do('yawn'));
      later(L(3, -0.3), () => {
        box(2.2, 0.85, 5, 3.0, [1.7, 0.85, 4, 3]);
        go.p3.face(0.75);
        p3.do('show');
        pip.look([1.15, 0.7, 0.95]);
      });
      // It turns over once and stands on its head in the grass before Pip, free of everybody.
      later(L(3, 1.5), () => {
        cast.arc(hammer.position, { x: 1.85, y: 0.36, z: 1.55 }, 0.9, 0.45, (k) => {
          hammer.rotation.z = k * Math.PI * 3;
        });
        pip.look([1.85, 0.4, 1.55]);
      });
      later(L(3, 2.45), () => {
        sound('clink');
        pip.hop(0.08);
        sleeps(p2);
      });
      later(L(4, 0.4), () => {
        p3.want = {};
        pip.look([1.15, 0.7, 0.95]);
        p3.do('nod');
      });
      later(L(5, -0.2), () => p3.do('yawn'));
      later(L(5, 2.4), () => {
        cast.arc(go.p3.me, { x: BEDS[2] + 0.1, y: 0.37, z: 0.05 }, 0.9, 0.7);
        go.p3.face(0);
      });
      later(L(5, 3.4), () => {
        p3.asleep = true;
        places.house.tuck(2);
        sound('soft');
      });
      later(L(6, -0.2), () => {
        pip.look(null);
        box(3.7, 1.0, 4.6, 3.0, [4.7, 1.0, 3.6, 3]);
      });
      later(L(8, -0.2), () => box(1.4, 1.1, 8.4, 4, [1.5, 1.1, 8, 4]));
      // Last of all the fox, his chin on his paws.
      later(L(9, 0.2), () => pip.setPose('tired'));
      later(L(10, 0.2), () => sound('snore'));
    },
  };
}
