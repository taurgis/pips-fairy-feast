/**
 * @file Pancakes: flick the pan up and the pancake flies as high as the flick, turns over and lands with a
 * flap. The first on the plate, the second over Hansel from the top, and the third goes up, stays away, and
 * comes down on the old woman's hat.
 */

import { PEN } from '../sheets-house.js';
import { PLATE } from '../sheets-kitchen.js';
import { clamp, spot, TAP, timers, shows } from '../../../render/stage/kit.js';

/** Where the pan is held for the game, large and in the middle. */
const PAN = Object.freeze([0.15, 1.28, 0.75]);
const SIZE = 1.75;
/** The second one: about as wide as his hair, so that it goes through the window of the cage. */
const BERET = 1.35;
/** The top of his hair, in his head. */
const CROWN = Object.freeze([0.02, 0.81, -0.02]);
/** How high a pancake lies in the pan. */
const IN_PAN = 0.14;

/** @param {import('../set.js').Stage} stage */
export function pancakesAct({ theatre, cast, sound, shut }) {
  const { hans, gretel, witch, pip } = cast.actors;
  const { items, fx } = cast;
  const clock = timers();
  const { pan } = items;
  let tossed = 0;
  let landed = 0;
  let flying = false;
  let finger = null;
  let after = -1;
  let time = 0;
  /** How far the pan is dipped, and how long it still swings. */
  let dip = 0;
  let swung = 0;

  const top = () => [PAN[0], PAN[1] + IN_PAN, PAN[2]];
  const next = () => items.cakes[tossed];

  /** Puts a fresh one in the pan. */
  function fill() {
    if (tossed >= 3) return;
    const cake = next();
    cast.drop(cake, top());
    cake.scale.setScalar(0.3);
    cast.arc(cake.scale, { x: SIZE, y: SIZE, z: SIZE }, 0.35, 0, undefined, true);
    sound('pop');
  }

  /** Flies from where it is to `to`, turning over. */
  function fly(cake, to, up, turns, long, done) {
    cast.arc(cake.position, { x: to[0], y: to[1], z: to[2] }, long, up, (k) => {
      cake.rotation.x = k * Math.PI * 2 * turns;
      if (k >= 1) done();
    });
  }

  function flap(at) {
    sound('flap');
    fx.crumbs(at, 3);
    landed += 1;
  }

  /** The three tosses. @param {number} high how high the flick was, in units */
  function toss(high) {
    if (flying || tossed >= 3 || after >= 0) return;
    const cake = next();
    const which = tossed;
    tossed += 1;
    flying = true;
    swung = 0.35;
    const up = clamp(high, 0.5, 1.3);
    sound('boing');
    pip.setPose(null);
    pip.look([PAN[0], 2.8, PAN[2]]);
    const free = () => {
      flying = false;
      if (tossed < 3) clock.later(0.4, fill);
    };
    if (which === 0) {
      fly(cake, [PLATE[0], PLATE[1] + 0.04, PLATE[2]], up, 2, 0.75 + up * 0.25, () => {
        flap(PLATE.slice());
        cake.scale.setScalar(1.2);
        gretel.do('nod');
        hans.look(PLATE.slice());
        free();
      });
    } else if (which === 1) {
      // In front of the window of his cage first, and then in through it onto the top of his hair.
      const before = [PEN.x + 0.05, 1.95, 0.45];
      fly(cake, before, Math.min(0.7, up), 1, 0.7, () => {
        sound('turn');
        hans.group.updateMatrixWorld(true);
        const crown = hans.head.localToWorld(hans.group.position.clone().set(...CROWN));
        cast.arc(cake.position, { x: crown.x, y: crown.y, z: crown.z }, 0.35, 0.18, (k) => {
          cake.rotation.x = 0.18 * k;
          if (k >= 1) onHead(cake, free);
        });
      });
      cast.arc(cake.scale, { x: BERET, y: BERET, z: BERET }, 0.7, 0, undefined, true);
    } else {
      // Up, out of the picture, and nothing comes down for a while.
      theatre.box(0.1, 2, 7, 4.2, [-0.4, 2.2, 6.6, 6.2]);
      fly(cake, [1.4, 6.2, 0.4], 0.4, 4, 0.8, () => {
        cake.visible = false;
        for (const who of [hans, gretel]) who.look([1.4, 5, 0.4]);
        witch.look([1.4, 5, 0.4]);
        sound('soft');
        clock.later(1.1, () => {
          cake.visible = true;
          witch.group.updateMatrixWorld(true);
          const hat = witch.hat.getWorldPosition(witch.group.position.clone());
          cake.position.set(hat.x, 5, hat.z);
          cast.arc(cake.position, { x: hat.x, y: hat.y + 0.55, z: hat.z }, 0.55, 0, (k) => {
            cake.rotation.x = k * Math.PI * 4;
            if (k >= 1) onHat(cake);
          });
          sound('turn');
        });
      });
    }
  }

  /** On his head like a beret, and it moves with him until he eats it. */
  function onHead(cake, free) {
    const worn = cake.scale.x / hans.head.getWorldScale(hans.group.position.clone()).x;
    hans.head.add(cake);
    cake.position.set(...CROWN);
    cake.rotation.set(0.18, 0, 0.2);
    cake.scale.setScalar(worn);
    flap([hans.group.position.x, 1.5, hans.group.position.z]);
    hans.do('gasp');
    sound('giggle');
    pip.setPose('cheer');
    clock.later(0.7, () => hans.do('eat'));
    clock.later(1.5, () => {
      sound('munch');
      cast.arc(cake.scale, { x: 0.01, y: 0.01, z: 0.01 }, 0.8, 0, (s) => {
        cake.visible = s < 1;
      }, true);
      pip.setPose(null);
    });
    free();
  }

  function onHat(cake) {
    // On her hat, a little to one side, and it stays there when she moves.
    witch.hat.add(cake);
    cake.position.set(0.04, 0.42, 0);
    cake.rotation.set(0.1, 0, -0.3);
    cake.scale.setScalar(1.25);
    flap([witch.group.position.x, 2, witch.group.position.z]);
    after = 0;
    witch.look(null);
    witch.do('gasp');
    sound('yelp');
    witch.glasses.rotation.z = 0.28;
    for (const who of [hans, gretel]) who.look(null);
    clock.later(0.5, () => {
      witch.want = { upRx: 2.3, elR: 1.6, headR: 0.15 };
    });
    clock.later(0.9, () => {
      // From the pancake over the brim of her hat, to drip in front of her glasses.
      const { run, drop } = items.syrup.userData;
      witch.hat.add(items.syrup);
      items.syrup.visible = true;
      items.syrup.position.set(0.15, 0.01, 0.55);
      run.scale.set(1, 0.05, 0.05);
      drop.scale.setScalar(0.01);
      cast.arc(run.scale, { x: 1, y: 1, z: 1 }, 0.6, 0, undefined, true);
      clock.later(0.6, () => cast.arc(drop.scale, { x: 1.5, y: 1.8, z: 1.5 }, 1, 0, undefined, true));
      sound('soft');
      hans.do('laugh');
      gretel.do('hush');
      pip.setPose('cheer');
      shut.rattle();
    });
    clock.later(2, () => pip.setPose(null));
  }

  return {
    get steps() {
      return landed;
    },
    get done() {
      return after >= 2.3;
    },
    start() {
      theatre.box(-0.4, 1.55, 6.4, 3.7, [-0.45, 1.65, 6.7, 5.6]);
      cast.drop(pan, PAN.slice());
      pan.rotation.set(0, Math.PI, 0);
      pan.scale.setScalar(SIZE);
      items.crust.visible = false;
      gretel.want = { upRx: 1.15, elR: 0.35, upLx: 0.6, elL: 0.5 };
      gretel.look(top());
      pip.look(top());
      fill();
    },
    /** @param {number} px @param {number} py @param {boolean} down */
    touch(px, py, down) {
      if (tossed >= 3) return false;
      if (down) {
        const hit = theatre.nearest([{ what: 'pan', at: top(), r: 1.5, run() {} }], px, py);
        if (!hit) return false;
        const { unit } = spot(theatre, top());
        finger = { x: px, y: py, unit, moved: false, low: py };
        dip = 0.6;
        sound('scrape');
        return true;
      }
      if (!finger) return false;
      finger.low = Math.max(finger.low, py);
      const rise = (finger.low - py) / finger.unit;
      if (Math.hypot(px - finger.x, py - finger.y) > TAP) finger.moved = true;
      dip = clamp((py - finger.y) / finger.unit, 0, 1);
      finger.rise = rise;
      if (!flying && rise > 0.9) {
        finger = null;
        toss(rise * 1.2);
      }
      return true;
    },
    lift() {
      if (!finger) return;
      const { moved, rise = 0 } = finger;
      finger = null;
      if (!moved) toss(0.8);
      else if (rise > 0.25) toss(rise * 1.4);
      else sound('boing');
    },
    step() {
      toss(0.9);
    },
    byItself() {
      this.step();
    },
    coach() {
      if (flying || finger || tossed >= 3) return null;
      const from = spot(theatre, top(), 0.6);
      return { kind: 'drag', at: [from], to: { x: from.x, y: from.y - from.unit * 1.3 } };
    },
    help() {
      shows(pip, top(), sound);
      dip = 0.8;
      swung = 0.35;
    },
    update(dt) {
      time += dt;
      clock.update(dt);
      if (after >= 0) after += dt;
      dip = Math.max(0, dip - dt * (finger ? 0 : 2.5));
      swung = Math.max(0, swung - dt);
      // The pan bobs as it has to be flicked; a toss swings it up.
      const asks = tossed < 3 && !flying && !theatre.calm ? Math.max(0, Math.sin(time * 4)) * 0.09 : 0;
      const up = swung > 0 ? Math.sin((1 - swung / 0.35) * Math.PI) * 0.3 : 0;
      const y = PAN[1] + asks + up - dip * 0.22;
      pan.position.y = y;
      pan.rotation.x = -(up * 1.4) + dip * 0.2;
      const cake = tossed < 3 && !flying ? next() : null;
      if (cake?.visible) cake.position.y = y + IN_PAN;
    },
    stop() {
      clock.clear();
      finger = null;
      pan.visible = false;
      pan.scale.setScalar(1);
      gretel.want = {};
      witch.want = {};
    },
  };
}
