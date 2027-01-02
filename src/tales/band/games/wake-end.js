/**
 * @file The end of the waking: the cock calls from the roof, the robber runs for it through the door, and
 * dives into the bush beside the other two, where all three sit and shake.
 */

import { HIDERS } from '../places/bush.js';
import { DOOR_X } from '../places/inside.js';
import { RIDGE } from '../places/yard.js';
import { CROUCH } from '../sheets-night.js';
import { SCARED } from '../spots.js';

/**
 * Starts it. `runs` makes the small robber run along points, `walks` does the same and says when he is there.
 * @param {import('../set.js').Stage} stage
 * @param {{ clock: ReturnType<typeof import('../../../render/stage/kit.js').timers>,
 *   runs(points: number[][], turn: number): void, walks(who: string, points: number[][], turn: number, speed: number, run: () => void): void }} how
 */
export function fleeing({ theatre, cast, places, sound, cry, cut, dim }, { clock, runs, walks }) {
  const { actors, items, go, fx } = cast;
  const { cat, dog, donkey, cock, big, thin, small } = /** @type {any} */ (actors);

  /** Back in the dark room, where the three are awake and the robber stands with his ears ringing. */
  function indoors() {
    cut('inside', [0.1, 1.4, 6.4, 3.2], [0.3, 1.45, 5.4, 4.4]);
    dim(0.6);
    for (const one of [cat, dog, donkey, small]) one.group.visible = true;
    for (const thing of [items.stump, items.lantern, cock.group]) thing.visible = false;
    for (const thing of [items.sack, items.scrap, items.match.object]) thing.visible = true;
  }

  /** From running down into his crouch, and then all three shake. */
  function hides() {
    small.longer = 1;
    small.sit = true;
    small.want = SCARED;
    places.bush.shiver(1.6);
    for (const one of [big, thin]) one.do('gasp');
    sound('rattle');
    let n = 0;
    cast.posed(() => {
      n += 1;
      go.small.me.y = Math.max(CROUCH, go.small.me.y - 0.025);
      if (theatre.calm) return;
      [big, thin, small].forEach((one, i) => {
        one.group.position.x += Math.sin(n * 2.3 + i * 2) * 0.014;
      });
    });
  }

  function toTheBush() {
    cut('bush', [0.1, 1.1, 5.4, 2.8], [0.1, 1.15, 4.2, 3.6]);
    places.bush.reset();
    dim(0.35);
    for (const other of [cat, dog, donkey, cock]) other.group.visible = false;
    for (const thing of [items.match.object, items.sack, items.scrap]) thing.visible = false;
    // The other two are where he left them.
    ['big', 'thin'].forEach((who, i) => {
      go[who].put(HIDERS[i][0], HIDERS[i][1], 0, CROUCH);
      Object.assign(actors[who], { sit: true, want: SCARED });
      actors[who].group.visible = true;
    });
    // Round the end of the bush he comes, and down beside them.
    go.small.put(3.5, 0.15, -1.6);
    small.longer = 1.7;
    small.want = { pitch: 0.2 };
    walks('small', [[2.85, -0.1], [2.75, -0.85], [HIDERS[2][0], HIDERS[2][1]]], 0, 3, hides);
    sound('whoosh');
  }

  cock.calling = 1;
  cock.do('flap');
  cry('crow');
  fx.wave([RIDGE[0], RIDGE[1] + 0.75, RIDGE[2] + 0.5], 1.6);
  clock.later(2.4, () => {
    cock.calling = 0;
    indoors();
  });
  clock.later(2.5, () => {
    small.want = {};
    small.do('jump');
  });
  clock.later(3.2, () => {
    // The door flies open, and he is through it.
    places.inside.door();
    sound('creak');
    runs([[2.5, 0.05], [DOOR_X, -0.9], [DOOR_X, -3.6]], Math.PI);
  });
  clock.later(4.8, toTheBush);
}
