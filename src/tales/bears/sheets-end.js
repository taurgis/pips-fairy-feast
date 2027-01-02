/**
 * @file The direction of the last two pages: the wolf under his tree and the mended chair, and new porridge
 * for everybody. See sheets.js.
 */

import { BEARIES } from './cast.js';
import { DOOR } from './places/front.js';
import { ROOM } from './places/home.js';
import { LANE, TREE } from './places/path.js';
import { MEND, takeHammer, unmended } from './mend.js';
import { IN_WINDOW } from './places/cottage.js';
import { POT } from './stir.js';
import { SEAT } from './things.js';

/** @param {import('./set.js').Toolbox} S */
export function lastSheets(S) {
  const { pip, wolf, goud, b1, b2, b3, cast, things, go, later, box, cut, L, places, sound } = S;
  const bears = { b1, b2, b3 };
  const { home, front, path } = places;

  return {
    // under a tree | had you asked | no | softly | that evening | sorry | said she | mend | Pip's hammer | tik tik tik | now it is right | said
    sorry() {
      // The page opens with him sitting already.
      cast.sit('wolf');
      go.wolf.put(TREE[0] - 0.45, TREE[1] + 0.55, -1.25);
      for (let i = 0; i < 5; i++) wolf.update(0.1);
      go.goud.put(-4, LANE, 1.57);
      go.pip.put(-5, LANE + 0.45, 1.57);
      box(0.6, 1.15, 6.6, 3.2, [1, 1.15, 3.9, 3.4]);
      later(0.1, () => {
        go.goud.go([[TREE[0] - 2, LANE]], 1.4, 1.5);
        go.pip.go([[TREE[0] - 3, LANE + 0.5]], 1.3, 1.6);
      });
      later(L(1, -0.4), () => {
        wolf.look([go.goud.me.x, 1, LANE]);
        goud.look([TREE[0], 1.4, TREE[1]]);
      });
      later(L(1), () => wolf.perk?.());
      later(L(2, -0.3), () => {
        goud.look([go.goud.me.x + 0.4, 0, LANE + 1]);
        goud.want = { ...goud.want, pitch: 0.22 };
        goud.do('shake');
      });
      // That evening, at the door of the bears.
      later(L(4, -0.5), () => {
        cast.sit('wolf', false);
        wolf.group.visible = false;
        cut('front', [0.2, 1.95, 5.6, 4.3], [0, 1.9, 3.8, 4.4]);
        path.reset();
        front.night(true);
        front.door(0, true);
        goud.want = { upLz: 0.3, upRz: 0.3 };
        go.goud.put(DOOR.x + 0.75, -0.3, 2.7);
        go.pip.put(1.35, 0.35, -1.25);
        cast.sit('pip');
        goud.look([DOOR.x, 1.2, -2]);
      });
      later(L(4, 1.2), () => {
        goud.do('point');
        sound('knock');
        front.knock();
      });
      later(L(5, -0.5), () => {
        front.door(1);
        sound('door');
        go.b1.put(DOOR.x - 0.1, -1.75, 0.3);
        go.b1.go([[DOOR.x - 0.1, -1.2]], 0.5, 0.7);
      });
      later(L(5, -0.1), () => {
        goud.want = { ...goud.want, pitch: 0.2 };
        b1.look([DOOR.x + 0.6, 0.8, -0.35]);
      });
      later(L(7, -0.1), () => {
        goud.want = { upLz: 0.3, upRz: 0.3 };
        goud.look([DOOR.x, 1.4, -1.2]);
        b1.do('nod');
      });
      // Inside, with the chair before them: one leg is still loose.
      later(L(8, -0.4), () => {
        cut('home', [1.1, 1.05, 4.6, 2.8], [MEND[0] - 0.1, 1.05, 4.4, 3]);
        home.night(true);
        home.door(0, true);
        front.night(false);
        cast.set(0);
        cast.seats();
        // Only the small one's chair: the others would stand in front of it.
        things.chairs.b1.visible = false;
        things.chairs.b2.visible = false;
        unmended(things);
        // She on the left, Pip with the hammer on the right, the small one behind his chair: every face is seen.
        go.goud.put(MEND[0] - 0.8, MEND[1] + 0.2, 0.8);
        cast.seat(MEND[0] - 0.8, MEND[1] + 0.2, 0, 0, 0.8);
        go.pip.put(MEND[0] + 1.1, MEND[1] - 0.08, -1.4);
        cast.sit('pip');
        go.b3.put(MEND[0] - 0.32, MEND[1] - 0.72, 0.15);
        go.b1.put(-0.9, -0.85, 0.6);
        go.b2.put(0.42, -1.05, 0.3);
        pip.look([MEND[0], 0.6, MEND[1]]);
        for (const who of BEARIES) bears[who].look([MEND[0], 0.4, MEND[1]]);
      });
      // Pip had his hammer ready.
      later(L(8, 0.3), () => takeHammer(cast));
      // After the game: the small one sits down, waits, and it holds.
      later(L(12, -1.8), () => {
        things.hammer.visible = false;
        things.hammer.userData.held = false;
        cast.rise();
        go.goud.put(MEND[0] - 0.9, MEND[1] + 0.2, 0.9);
        // Round his chair, not through it.
        go.b3.go([[MEND[0] + 0.52, MEND[1] - 0.45], [MEND[0] + 0.42, MEND[1] + 0.36]], 0.55, 1.1);
        // The chair is turned a little, so that it is seen to be a chair with him on it.
        cast.arc(things.chairs.b3.rotation, { x: 0, y: 0.55, z: 0 }, 0.6, 0);
      });
      // Up on to the chair with a little hop: he is never simply there.
      later(L(12, 0.1), () => {
        const p = b3.group.position;
        cast.arc(p, { x: MEND[0] + 0.03, y: 0, z: MEND[1] + 0.05 }, 0.35, 0.14, () => go.b3.carried(p.x, p.y, p.z));
        b3.seat = SEAT.b3;
        b3.sit = true;
        // He looks out of the picture: it holds.
        b3.look([MEND[0], 0.9, 6]);
        sound('creak');
      });
      later(L(12, 0.9), () => {
        b3.do('cheer');
        sound('giggle');
        goud.do('laugh');
      });
    },

    // new porridge | said the large one | enough | Pip gets a pan | sleep well bears | Goldilocks | and you | sleep
    supper() {
      home.night(true);
      home.attic(false);
      cast.set(0);
      cast.seats();
      // Everybody stands before the chairs of the large ones.
      things.chairs.b1.visible = false;
      things.chairs.b2.visible = false;
      for (const who of BEARIES) things.bowls[who].visible = false;
      things.chairs.b3.userData.seat.add(things.patch);
      things.patch.visible = true;
      things.patch.position.set(0, 0.045, 0);
      things.pot.visible = true;
      things.pot.position.set(...POT);
      things.ladle.visible = true;
      things.ladle.position.set(POT[0], 0.5, POT[2]);
      // Half round the pot, in front of the table and the chairs, so that everybody is seen.
      go.b1.put(-1.82, 0.88, 0.6);
      go.b2.put(-0.62, -0.05, 0.4);
      go.goud.put(0.45, 0.26, -0.5);
      go.b3.put(1.19, 0.82, -0.9);
      go.pip.put(2.26, 0.7, -1.15);
      cast.sit('pip');
      box(0.1, 1.15, 5.6, 2.9, [0.1, 1.15, 5.3, 3.1]);
      later(L(0, -0.2), () => {
        b1.look([POT[0], 0.6, POT[2]]);
        b1.do('point');
      });
      // The small bear holds it out to him, and he takes it.
      later(L(3, -0.3), () => cast.give());
      // Upstairs they sleep, one in each bed.
      later(L(4, 0.1), () => {
        cut('home', [0.05, ROOM.up + 1.05, 7.7, 3], [-0.25, ROOM.up + 1.05, 6.6, 3.4]);
        home.attic(true);
        // The bowls stay downstairs: with them gone nobody goes on eating.
        for (const b of [...Object.values(things.cups), ...BEARIES.map((w) => things.bowls[w])]) b.visible = false;
        for (const who of [goud, b1, b2, b3]) who.want = {};
        for (const who of BEARIES) {
          cast.tuck(who);
          home.covers[who].hump.visible = true;
          home.covers[who].flatly.visible = false;
        }
        goud.group.visible = false;
        cast.sit('pip', false);
        go.pip.put(3.35, 0.45, -1.6, ROOM.up);
        cast.sit('pip');
        sound('snore');
      });
      // Goldilocks is home, in her own little house close by: she waves from the window.
      later(L(5, -0.5), () => {
        cut('front', [1.5, 1.6, 7.4, 4.2], [2.2, 1.6, 6.9, 4.4]);
        cast.stash();
        front.night(true);
        front.door(0, true);
        front.cottage(true);
        for (const who of BEARIES) bears[who].group.visible = false;
        go.pip.put(1.6, 0.5, -0.7);
        cast.sit('pip');
        pip.look([IN_WINDOW[0], 1.3, IN_WINDOW[2]]);
        go.goud.put(IN_WINDOW[0], IN_WINDOW[2], -0.2, IN_WINDOW[1]);
        goud.do('wave');
      });
      later(L(5, 1.4), () => goud.do('wave'));
      later(L(6, -0.1), () => {
        pip.look([0, 1.4, 6]);
        pip.poke(1);
      });
      later(L(6, 0.7), () => {
        // He lies down, and his eyes fall shut.
        pip.look(null);
        pip.setPose('tired');
      });
      later(L(7, 0.1), () => {
        // The lamps go out, hers too: she is in bed, and he sleeps.
        front.cottage(false);
        front.lights(false);
        goud.group.visible = false;
        sound('snore');
      });
    },
  };
}
