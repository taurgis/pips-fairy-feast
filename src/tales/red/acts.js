/**
 * @file The games of this tale: she picks three flowers, and the child cuts the cake in four. Each is one
 * act with several hands: a finger, a button, or the story itself.
 */

import { Mesh, MeshBasicMaterial, BoxGeometry } from 'three';

/** The flowers that she reaches without going through Pip, and those the story takes. */
const WITHIN = [2, 3, 4, 5, 6];
const STORY = [2, 3, 4];
/** Where the wolf slinks to while she picks, one stretch for each flower. */
const AWAY = [[[2.9, -0.5]], [[4.4, -1.4]], [[6.6, -3.4]]];
/** How long a pick takes before the next one can begin. */
const PICKING = 1.3;
const CAKE_AT = [1.45, 0.04, 1.55];
/** After the second cut: when each takes a piece, and when the game is over. */
const BITES = [0.9, 1.3, 1.7, 2.15];
const EATEN = 3.4;

/** @param {import('./set.js').Stage} stage */
export function flowersAct({ theatre, cast, places, sound }) {
  const { red, pip } = cast.actors;
  const flowers = places.wood.flowers;
  const picked = new Set();
  let steps = 0;
  /** The flower she is on her way to, and seconds she is busy with it. */
  let going = null;
  let busy = 0;
  let next = null;
  let hint = 0;
  let shown = null;

  const spot = (i) => [flowers[i].userData.x, flowers[i].userData.z];
  const free = () => STORY.concat(WITHIN).find((i) => !picked.has(i));

  function begin(i) {
    picked.add(i);
    const [x, z] = spot(i);
    going = i;
    red.look([x + 0.05, 0.4, z]);
    cast.go.red.go([[x - 0.05, z - 0.6]], 0.05, 1.5);
    // The first sentence is read while she steps off the path.
    if (steps === 0) count();
  }

  function count() {
    steps += 1;
    cast.go.wolf.go(AWAY[steps - 1], 2.2, 1.6);
  }

  /** @param {number|undefined} i */
  function take(i) {
    if (i === undefined || picked.size >= STORY.length || picked.has(i)) return false;
    pip.setPose(null);
    pip.look(null);
    if (going !== null || busy > 0) next = i;
    else begin(i);
    return true;
  }

  return {
    get steps() {
      return steps;
    },
    get done() {
      return steps >= STORY.length;
    },
    start() {
      // He steps back, so that she passes in front of him and not through him.
      cast.go.pip.go([[-2.3, 0.2]], 0.55, 1.2);
    },
    /** @param {number} x @param {number} y @param {boolean} down */
    touch(x, y, down) {
      if (!down || picked.size >= STORY.length) return false;
      const things = WITHIN.filter((i) => !picked.has(i)).map((i) => {
        const [fx, fz] = spot(i);
        return { at: [fx, 0.45, fz], r: 0.8, what: 'flower', run: () => take(i) };
      });
      const hit = theatre.nearest(things, x, y);
      hit?.run();
      return Boolean(hit);
    },
    step() {
      take(free());
    },
    byItself() {
      if (going === null && busy <= 0) take(free());
    },
    help() {
      shown = free() ?? null;
      if (shown === null) return;
      const [x, z] = spot(shown);
      pip.look([x, 0.4, z]);
      pip.setPose('point');
      sound('soft');
      hint = 1.6;
    },
    update(dt) {
      busy = Math.max(0, busy - dt);
      if (going !== null && !cast.go.red.going) {
        red.do('pick');
        cast.pluck(flowers[going], 0.8);
        if (picked.size > 1) count();
        going = null;
        busy = PICKING;
      } else if (going === null && busy <= 0 && next !== null) {
        const i = next;
        next = null;
        if (!picked.has(i) && picked.size < STORY.length) begin(i);
      }
      if (hint > 0 && shown !== null) {
        hint -= dt;
        const f = flowers[shown];
        if (!f.userData.gone) f.scale.setScalar(1 + (hint > 0 ? Math.abs(Math.sin(hint * 6)) * 0.3 : 0));
      }
    },
    stop() {},
  };
}

/** @param {import('./set.js').Stage} stage */
export function cakeAct({ theatre, cast, sound }) {
  const { red, wolf, grandma, pip } = cast.actors;
  const { plate, pieces } = cast;
  const at = [CAKE_AT[0], CAKE_AT[1] + 0.15, CAKE_AT[2]];
  let cuts = 0;
  let steps = 0;
  let after = 0;
  let bitten = 0;
  let done = false;
  let from = null;
  let used = false;
  let hint = 0;
  const line = new Mesh(new BoxGeometry(1, 0.02, 0.04), new MeshBasicMaterial({ color: '#ffffff' }));
  line.visible = false;
  plate.parent.add(line);

  function cut() {
    if (cuts >= 2) return;
    cuts += 1;
    hint = 0;
    line.visible = false;
    grandma.do('cut');
    sound('cut');
    if (cuts === 2) steps = 1;
  }

  /** The distance from the cake to the stroke from `a` to `b`, on the picture. */
  function near(a, b, c) {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const long = dx * dx + dy * dy || 1;
    const k = Math.max(0, Math.min(1, ((c.x - a.x) * dx + (c.y - a.y) * dy) / long));
    return Math.hypot(a.x + dx * k - c.x, a.y + dy * k - c.y);
  }

  return {
    get steps() {
      return steps;
    },
    get done() {
      return done;
    },
    start() {
      cast.cake(true);
      plate.position.set(...CAKE_AT);
      theatre.box(0.55, 1.36, 7, 4.1);
      sound('pop');
      for (const person of [grandma, red]) person.look([at[0], 0.2, at[2]]);
      wolf.look([at[0], 0.2, at[2]]);
      pip.look([at[0], 0.3, at[2]]);
    },
    /** A tap on the cake or a stroke over it cuts once; lift the finger for the next cut. */
    touch(x, y, down) {
      if (cuts >= 2) return false;
      const c = theatre.onScreen(at[0], at[1], at[2]);
      const r = Math.max(40, 0.55 * c.unit);
      if (down) {
        from = { x, y };
        used = false;
      }
      if (!from || used) return !down && Boolean(from);
      const far = Math.hypot(x - from.x, y - from.y);
      if ((down && Math.hypot(x - c.x, y - c.y) < r) || (far > r * 0.8 && near(from, { x, y }, c) < r)) {
        used = true;
        cut();
        return true;
      }
      return Math.hypot(x - c.x, y - c.y) < r * 2;
    },
    step: cut,
    byItself: cut,
    help() {
      grandma.do('point', { lift: 1.0, out: 0.1 });
      sound('soft');
      hint = 1.2;
    },
    update(dt) {
      for (let i = 0; i < 4; i += 1) {
        const q = ((i + 0.5) * Math.PI) / 2;
        const k = 1 - Math.exp(-dt * 14);
        const piece = pieces[i];
        if (piece.userData.gone) continue;
        piece.position.x += ((cuts >= 1 ? Math.sign(Math.cos(q)) * 0.05 : 0) - piece.position.x) * k;
        piece.position.z += ((cuts >= 2 ? Math.sign(Math.sin(q)) * 0.05 : 0) - piece.position.z) * k;
      }
      if (hint > 0) {
        hint -= dt;
        const u = 1 - hint / 1.2;
        const turn = cuts === 0 ? Math.PI / 2 : 0;
        line.visible = hint > 0;
        line.rotation.y = turn;
        line.scale.x = Math.max(0.01, Math.min(1, u * 2));
        line.position.set(at[0], at[1] + 0.2, at[2]);
      }
      if (cuts < 2 || done) return;
      after += dt;
      const eaters = [
        [red, red],
        [null, wolf],
        [grandma, grandma],
        [null, pip],
      ];
      while (bitten < 4 && after >= BITES[bitten]) {
        const [person, who] = eaters[bitten];
        cast.eat(bitten, person);
        who.look(null);
        if (who === wolf || who === pip) who.setPose('cheer');
        bitten += 1;
      }
      if (after >= EATEN) done = true;
    },
    stop() {
      line.removeFromParent();
    },
  };
}
