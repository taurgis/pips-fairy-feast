/**
 * @file The direction of the page inside the house: the wolf over the roof, down the chimney into the pot,
 * and out again. See sheets.js.
 */

import { DOWN, ROOF, ROOM } from './places/house.js';

/** How large the wolf is up on the roof, far back. */
const ON_ROOF = 1.1;
/** The way he flies from the chimney to the grass. */
const FLOWN = 1.4;

/** @param {import('./set.js').Toolbox} S */
export function chimneySheets(S) {
  const { pip, wolf, p1, p2, p3, cast, go, things, later, box, L, places, sound } = S;
  const pigs = [p1, p2, p3];
  /** The wolf hops over the roof to a place on it, and lands with a thud. */
  const stomp = (when, [x, y, z], turn = -1.57) => later(when, () => go.wolf.leap(x, z, y, turn, 0.4, 0.25));

  /** The wolf in the air at `at`, stretched and leant over, turning about his middle. */
  const tumble = (at, lean, part) => {
    go.wolf.hold(part === null ? null : 'leap', part ?? 0);
    go.wolf.put(at.x, at.z, FLOWN, at.y);
    cast.lean('wolf', lean, 0.45 * wolf.group.scale.y);
  };

  return {
    // come down the chimney | cried | stomp | a pot of water | cried | splash | hot | cried | out he flew
    chimney() {
      places.house.night(false);
      places.house.low();
      // The three side by side, the third in front, so that all three are seen.
      go.p3.put(0.65, 0.2, -1.2);
      go.p1.put(1.5, 0.35, -1.25);
      go.p2.put(2.18, 0.75, -1.3);
      // Behind them on this side: nothing of the hearth is hidden.
      go.pip.put(1.85, -0.7, -1.3);
      cast.sit('pip');
      things.pot.visible = true;
      things.pot.position.set(0.2, 0, 0.9);
      things.pot.scale.setScalar(1.3);
      go.wolf.put(4.7, -0.35, -1.57, 1.6);
      wolf.group.scale.setScalar(ON_ROOF);
      box(-0.1, 2.35, 6.2, 4.7, [-0.1, 2.3, 5.4, 4.6]);
      // At each stamp the house rattles, dust falls from the ceiling and the pigs duck.
      let stamps = false;
      wolf.onLand = () => {
        sound('stomp');
        if (!stamps) return;
        places.house.rattle(cast.calm());
        for (const x of [-0.5, 1.2]) cast.dust(x, -0.2, 0.35, 2.05);
        cast.fx.soot([ROOM.hearth, 1.9, -0.6], 5);
        pigs.forEach((p) => p.do('crouch'));
      };
      later(L(0, -0.3), () => go.wolf.leap(ROOF.start[0], ROOF.start[2], ROOF.start[1], -1.57, 1.2, 0.8));
      later(L(0, 1.2), () => pigs.forEach((p) => p.look([1, 3, 0])));
      // One on each "stamp": the leap lasts 0.4 s, so it starts that much before the word.
      later(L(2, -0.6), () => {
        stamps = true;
      });
      stomp(L(2, -0.4), [1.75, ROOF.start[1], ROOF.start[2]]);
      stomp(L(2, 0.2), ROOF.middle);
      stomp(L(2, 0.6), ROOF.near);
      later(L(2, 1.2), () => [p1, p2].forEach((p) => p.do('shiver')));
      // The third turns to us and calls, an arm out towards the fire.
      later(L(3, -0.15), () => {
        stamps = false;
        go.p3.face(-0.3);
        p3.look([0.5, 1.1, 4]);
        p3.do('point', { lift: 0.5, out: 1.35 });
      });
      // After the pot is in its place: the feet let go, and in he goes.
      later(L(5, -0.25), () => {
        if (things.feet.visible) cast.arc(things.feet.position, { x: things.feet.position.x, y: 0.62, z: things.feet.position.z }, 0.25, 0);
      });
      later(L(5, 0), () => {
        const [x, , z] = ROOF.top;
        // In head over heels: for a moment only his hind paws are left, kicking out of the pot.
        const { feet } = things;
        feet.position.set(ROOM.hearth, 0.42, -0.86);
        feet.rotation.x = Math.PI;
        feet.scale.set(1.2, 0.42, 1.2);
        feet.visible = true;
        const beat = { x: 0, y: 0, z: 0 };
        cast.arc(beat, beat, L(6, 0.1) - L(5, 0), 0, (k) => {
          const swing = cast.calm() ? 0.15 : Math.sin(k * 30) * 0.45;
          feet.scale.set(1.2, 0.42, 1.2);
          feet.userData.legs.forEach((leg, i) => leg.rotation.set(swing * (i ? 1 : -1), 0, (i ? 0.08 : -0.08)));
          for (const knee of feet.userData.knees) knee.rotation.x = 0;
        });
        wolf.onLand = null;
        cast.fx.splash([ROOM.hearth, 0.5, -0.86], 26, 1);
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
        things.feet.visible = false;
        things.feet.rotation.x = 0;
        sound('yelp');
        steam(0.7, -0.6);
      });
      later(L(7, 0), () => steam(3.4, ROOF.top[2]));
      later(L(7, 0), () => box(0.5, 2.45, 7.8, 6, [0.9, 2.4, 7, 5.8]));
      // Out he shoots: straight up out of the chimney, over the roof and down in the grass.
      later(L(8, 0), () => {
        const [x, y, z] = ROOF.top;
        wolf.group.visible = true;
        wolf.group.scale.setScalar(ON_ROOF);
        cast.tricks.wet(true);
        cast.drips(true);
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
        let landed = false;
        cast.arc(at, to, 1.6, 2, (k) => {
          // High over the roof, and only once past the end of the house to the front: never before the room.
          at.x = Math.min(to.x, ROOF.top[0] + (to.x - ROOF.top[0]) * k * 1.35);
          const front = Math.max(0, (k - 0.65) / 0.35);
          at.z = ROOF.top[2] + (to.z - ROOF.top[2]) * front * front * (3 - 2 * front);
          if (k < 1) {
            tumble(at, cast.calm() ? -0.3 : -1.3 + (2 * Math.PI + 1.3) * k, 0.4 + k * 0.6);
            return;
          }
          if (landed) return;
          landed = true;
          cast.drips(false);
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
  };
}
