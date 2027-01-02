/**
 * @file The direction of the wolf at the house of stone, wet in the grass, and the night. See sheets.js, and
 * sheets-chimney.js for the page in between.
 */

import { Euler, Quaternion, Vector3 } from 'three';
import { BEDS } from './places/house.js';
import { HOUSE } from './places/yard.js';
import { DOOR, LOOSE, ROUND, WINDOW } from './spots.js';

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
  return {
    // two ran | open up | the wolf again | let me in | no, no | he huffed | and he huffed | stood firm
    stone() {
      places.yard.show('brick');
      cast.loose(LOOSE);
      const house = places.yard.houses.brick;
      go.p1.put(-6, 0.6, 1.57);
      go.p2.put(-7, 0.8, 1.57);
      go.p3.put(WINDOW.gable[0], WINDOW.gable[2], 0, WINDOW.gable[1]);
      go.wolf.put(5.2, -4.4, -1.45);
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
        go.wolf.go(ROUND, -1.5, 2.6);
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
      // He gets his own colour back before the page is turned.
      later(L(7, 1.4), () => tricks.red(0));
    },
    // wet in the grass | atchoo | Pip gave | from grandmother | blew his nose | trumpet | may I | asked | no | cried | learn to knock
    wet() {
      places.yard.show('brick');
      atWindows();
      const { cloth } = things;
      const { bones } = pip;
      // In the grass in front of the path, wet through and sorry for himself.
      go.wolf.put(2.3, 1.95, -0.45);
      tricks.wet(true, true);
      cast.drips(true);
      cast.sit('wolf');
      wolf.feel('sulk');
      cast.settle('wolf');
      go.pip.put(5.4, 1.8, -1.6);
      box(1, 1.25, 7.7, 3.9, [1.5, 1.3, 6.4, 3.6]);
      pigs.forEach((p) => p.look([2.3, 1.1, 1.95]));
      later(L(0, 0.4), () => go.pip.go([[4.9, 1.9], [4.3, 2.05]], -1.5, 1.8));
      later(L(1, -0.1), () => {
        tricks.sneeze();
        sound('sneeze');
      });
      later(L(2, 0.3), () => pip.setPose('point'));
      // Off his chest, into his mouth, and he holds it out.
      later(L(2, 1.1), () => {
        pip.setPose(null);
        cast.carries([]);
        cloth.visible = true;
        cast.hold(cloth, bones.chest, [0, 0.07, 0.17], [0, 0, 0], 0);
      });
      later(L(2, 1.3), () => cast.hold(cloth, bones.head, [0, -0.1, 0.33], [0, 1.25, 0], 0.5));
      later(L(2, 1.8), () => {
        go.pip.go([[4.1, 2.1]], -1.35, 1.2);
        go.wolf.face(0.95);
        wolf.feel('sniff');
      });
      // The wolf puts his nose in it.
      later(L(2, 2.7), () => cast.hold(cloth, wolf.bones.head, [0, -0.01, 0.57], [0, -0.85, 0], 0.45));
      // Head back, eyes shut, and then he blows: the cloth flies out.
      const blowNose = (when) => {
        later(when, () => tricks.honk());
        later(when + 0.45, () => cast.arc(cloth.scale, { x: 1.4, y: 1.15, z: 2.2 }, 0.12, 0));
        later(when + 0.62, () => cast.arc(cloth.scale, { x: 1, y: 1, z: 1 }, 0.35, 0));
      };
      later(L(4, 0.1), () => {
        wolf.feel();
        cast.drips(false);
      });
      blowNose(L(4, 0.1));
      blowNose(L(5, -0.2));
      later(L(5, 0.25), () => sound('trumpet'));
      // Pip ties it: down under his chin, the two heads close together.
      later(L(6, -0.7), () => {
        cast.hold(cloth, wolf.bones.neck, [0, 0.03, 0.15], [0, -0.9, 0], 0.6);
        go.pip.go([[4.03, 2.18]], -1.5, 1);
      });
      later(L(6, 0.15), () => {
        cast.letGo(cloth);
        cloth.visible = false;
        tricks.kerchief('neck');
        go.pip.go([[4.45, 2.2]], -1.9, 1.1);
      });
      later(L(6, 0.8), () => {
        cast.sit('wolf', false);
        go.wolf.go([[2.1, 0.95]], -1.75, 0.9);
        wolf.feel('sweet');
        pip.look([2.1, 1.2, 0.95]);
      });
      // The two below lean out to hear him.
      later(L(6, 1), () => [p1, p2].forEach((p) => {
        p.look([2.1, 1.2, 0.95]);
        p.want = { pitch: 0.22 };
      }));
      later(L(8, -0.1), () => {
        [p1, p2].forEach((p) => {
          p.want = {};
        });
        p3.do('no');
      });
      later(L(10, -0.1), () => {
        pigs.forEach((p) => p.do('no'));
        wolf.setPose('think');
      });
    },
    // three in a row | windy | only the wind | a hammer | for when | said | under a tree | sleep well x3
    night() {
      places.house.night(true);
      // In a row under their blankets with their eyes still open; they drop off one by one.
      [p1, p2, p3].forEach((p, i) => {
        go[`p${i + 1}`].put(BEDS[i] + 0.1, 0.05, 0, 0.37);
        p.want = { lie: 1 };
        p.settle();
        places.house.tuck(i);
      });
      go.pip.put(3.05, 1.35, -1.15);
      cast.sit('pip');
      cast.carries([]);
      // Curled up under the tree, his chin on his paws and the handkerchief round his neck.
      go.wolf.put(4.8, -0.25, -0.75);
      tricks.kerchief('neck');
      wolf.doze(true);
      cast.sit('wolf');
      wolf.setPose('tired');
      cast.settle('pip', 'wolf');
      box(1.4, 1.3, 8.2, 4.5, [0.2, 1.2, 5.6, 4.0]);
      const sleeps = (p) => {
        p.want = {};
        p.asleep = true;
        sound('soft');
      };
      // The hammer lies on the third blanket until he sits up and holds it out to Pip.
      const { hammer } = things;
      hammer.visible = true;
      hammer.scale.setScalar(1.5);
      hammer.position.set(BEDS[2] + 0.55, 0.62, 0.52);
      hammer.rotation.set(0, 0.15, Math.PI / 2 + 0.1);
      // The trowel is put away for the night.
      p3.emptyHands = true;
      later(L(1, 0.2), () => {
        sound('wind');
        p1.do('yawn');
      });
      later(L(1, 2.6), () => sleeps(p1));
      later(L(2, 0.6), () => p2.do('yawn'));
      later(L(3, -0.5), () => {
        box(2.2, 0.85, 5, 3.0, [1.9, 0.85, 4, 3]);
        p3.sit = true;
        p3.seat = 0.05;
        p3.want = { upRx: 1.25, upLx: 1.25, upRz: 0.1, upLz: 0.1, elR: 0.35, elL: 0.35 };
        go.p3.face(0.85);
        pip.look([1.5, 0.8, 0.3]);
      });
      // Between his two trotters, the red handle towards Pip.
      later(L(3, 0.1), () => {
        const [a, b] = [new Vector3(), new Vector3()];
        const grip = hammer.position.clone();
        const turn = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), new Vector3(-0.75, 0, -0.66).normalize());
        cast.arc(grip, { x: 0, y: 0, z: 0 }, L(3, 1.5) - L(3, 0.1), 0, (k) => {
          p3.arms[0].hand.getWorldPosition(a);
          p3.arms[1].hand.getWorldPosition(b);
          a.lerp(b, 0.5);
          a.y += 0.06;
          hammer.position.lerp(a, Math.min(1, k * 6 + 0.1));
          hammer.quaternion.slerp(turn, Math.min(1, k * 6 + 0.1));
        });
      });
      later(L(3, 0.7), () => go.pip.go([[2.45, 1.05]], -1.65, 1.1));
      // Pip takes it in his mouth, steps back with it and lays it down before his paws.
      later(L(3, 1.5), () => {
        cast.hold(hammer, pip.bones.head, [0, -0.09, 0.34], [0, 0, Math.PI / 2], 0.3);
        sound('clink');
        p3.want = {};
        pip.look(null);
        sleeps(p2);
      });
      later(L(3, 2.4), () => {
        cast.sit('pip', false);
        go.pip.go([[3.15, 1.4]], -0.9, 0.8);
      });
      later(L(4, 0.5), () => {
        cast.letGo(hammer);
        const from = hammer.quaternion.clone();
        const flat = new Quaternion().setFromEuler(new Euler(0, 0.65, Math.PI / 2));
        cast.arc(hammer.position, { x: 2.82, y: 0.07, z: 1.68 }, 0.55, 0.15, (k) => hammer.quaternion.slerpQuaternions(from, flat, k));
        pip.look([2.82, 0.1, 1.68]);
      });
      later(L(4, 1.1), () => {
        cast.sit('pip');
        pip.look([1.35, 0.9, 0.1]);
        p3.do('nod');
      });
      later(L(5, -0.2), () => p3.do('yawn'));
      // Back under the blanket.
      later(L(5, 2.4), () => {
        p3.sit = false;
        p3.want = { lie: 1 };
        go.p3.face(0);
      });
      later(L(5, 3.4), () => {
        sleeps(p3);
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
