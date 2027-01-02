/**
 * @file This tale on the stage: its places and cast, what happens at which word, what answers a tap, and
 * its games.
 */

import { Color } from 'three';
import { branchesAct } from './games/branches.js';
import { butterfliesAct } from './games/butterflies.js';
import { cakeAct } from './games/cake.js';
import { capAct } from './games/cap.js';
import { flowersAct } from './games/flowers.js';
import { scentAct } from './games/scent.js';
import { stonesAct } from './games/stones.js';
import { setDetail } from '../../render/figures/shapes.js';
import { createCast } from './cast.js';
import { PAGES } from './tale.js';
import { glade } from './places/glade.js';
import { house } from './places/house.js';
import { room } from './places/room.js';
import { thicket } from './places/thicket.js';
import { wood } from './places/wood.js';
import { ending } from './sheets-end.js';
import { inside } from './sheets-inside.js';
import { supper } from './sheets-supper.js';
import { deepWood } from './sheets-wood.js';
import { outside } from './sheets.js';

const SKY = '#bfe6ee';
const ROOM = '#5f5475';
const GAMES = {
  flowers: flowersAct, cap: capAct, butterflies: butterfliesAct, branches: branchesAct, scent: scentAct, stones: stonesAct, cake: cakeAct,
};
/** Later than this after a page opens, a fox that has to go back has gone. */
const ARRIVE = 1.07;

/** What the direction works with. @typedef {ReturnType<typeof toolbox>} Toolbox */
/**
 * What a game works with. @typedef {{ theatre: ReturnType<typeof import('../../render/stage/theatre.js').createTheatre>,
 *   cast: ReturnType<typeof createCast>, places: any, sound(name: string): void }} Stage
 */

function toolbox({ theatre, cast, places, sound }, times) {
  const { pip, wolf, red, mother, grandma, hunter } = cast.actors;
  /** When sentence `n` of this page begins, plus `more` seconds. */
  const L = (n, more = 0) => (times.lines[n]?.[0] ?? n * 3) + more;
  return {
    pip,
    wolf,
    red,
    mother,
    grandma,
    hunter,
    cast,
    things: cast.things,
    go: cast.go,
    basket: cast.basket,
    plate: cast.plate,
    held: cast.held,
    places,
    sound,
    L,
    long: (n) => (times.lines[n]?.[1] ?? L(n, 2.4)) - L(n),
    later: theatre.later,
    box: theatre.box,
    seen: (actor) => {
      const p = actor.group.position;
      const up = actor === pip ? 0.9 : actor === wolf ? 1.5 : 1.25 * actor.group.scale.y;
      return [p.x, p.y + up, p.z + 0.2];
    },
  };
}

/**
 * @param {ReturnType<typeof import('../../render/stage/theatre.js').createTheatre>} theatre
 * @param {(name: string) => void} sound
 */
export function createSet(theatre, sound) {
  const { scene, engine } = theatre;
  setDetail(engine.preset);
  const light = theatre.lamp;
  const places = { house: house(), wood: wood(), glade: glade(), thicket: thicket(), room: room(light) };
  for (const place of Object.values(places)) {
    place.group.visible = false;
    scene.add(place.group);
  }
  const cast = createCast(scene, { preset: engine.preset, sound, calm: () => theatre.calm });
  const { pip, wolf, red, mother, grandma, hunter } = cast.actors;
  const { go } = cast;
  const stage = { theatre, cast, places, sound };
  const background = new Color(SKY);
  /** @type {any} */
  let place = places.house;
  let page = 0;
  /** The game of this page, once it has started. */
  let act = null;

  function reset(name) {
    act?.stop();
    act = null;
    theatre.clear();
    place = places[name];
    for (const other of Object.values(places)) other.group.visible = other === place;
    cast.clear();
    places.glade.reset();
    places.room.chair.visible = false;
    places.room.chair.position.set(2.93, 0, -0.75);
    places.room.stars(1);
    places.room.evening(false);
    places.room.dim(1);
    places.room.night(0, true);
    places.room.entry(0, true);
    places.room.door(0, true);
    places.room.cover([], 0, true);
    places.room.dip(0, 0);
    for (const flowers of [places.house.flowers, places.wood.flowers, places.glade.flowers]) {
      for (const f of flowers) f.userData.x ??= f.position.x;
      cast.regrow(flowers);
    }
    background.set(name === 'room' ? ROOM : SKY);
    theatre.background(background);
  }

  /** What answers a tap, when no game wants it. */
  function things() {
    const list = [];
    const add = (what, at, r, run) => list.push({ what, at, r, run });
    const stands = (actor, up, r, what, run) => {
      if (!actor.group.visible) return;
      const p = actor.group.position;
      add(what, [p.x, p.y + up, p.z], r, run);
    };
    stands(pip, 0.75, 0.75, 'pip', () => {
      pip.poke(1);
      pip.hop(0.12);
      sound('yip');
    });
    // Off the floor: he is in bed.
    if (wolf.group.visible && go.wolf.me.y > 0.5) {
      // In bed: he answers from there, and his ears are worth a tap of their own.
      if (wolf.dozing) add('wolf', [-2.7, 1.9, -1.4], 0.9, () => sound('snore'));
      else {
        add('ears', [-2.7, 2.75, -1.95], 0.5, () => {
          wolf.perk();
          wolf.hop(0.05);
          sound('pop');
        });
        add('wolf', [-2.7, 1.9, -1.8], 0.65, () => {
          wolf.poke(1);
          sound('growl');
        });
      }
    } else {
      stands(wolf, 1.2, 1.05, 'wolf', () => {
        if (go.wolf.going) return;
        wolf.poke(1);
        wolf.setPose('wave');
        sound('growl');
      });
    }
    stands(hunter, 1.7, 0.9, 'hunter', () => {
      hunter.wave();
      sound('soft');
    });
    stands(red, 1.25, 0.75, 'red', () => {
      if (PAGES[page]?.id === 'night') {
        red.want.headR = -(red.want.headR ?? 0.3) || 0.3;
        sound('soft');
      } else {
        red.do(red.doing === 'jump' ? 'laugh' : 'jump');
        sound('giggle');
      }
    });
    stands(mother, 1.7, 0.9, 'mother', () => {
      mother.wave();
      sound('soft');
    });
    stands(grandma, 1.5, 0.85, 'grandma', () => {
      grandma.do('laugh');
      sound('giggle');
    });
    if (place === places.room) roomThings(add);
    else if (place === places.thicket) thicketThings(add);
    else {
      for (const f of place.flowers) {
        if (f.userData.gone) continue;
        add('flower', [f.userData.x, 0.42, f.userData.z], 0.35, () => cast.pluck(f));
      }
    }
    return list;
  }

  function roomThings(add) {
    const { room: here } = places;
    add('wardrobe', [3.75, 1.7, -1.8], 1.3, () => {
      here.door(here.open > 0.5 ? 0 : 1);
      sound('door');
    });
    add('lamp', [-0.75, 1.35, -2.4], 0.5, () => {
      here.night(here.dark > 0.5 ? 0 : 1);
      sound('click');
    });
    const { plate } = cast;
    const { cake } = cast.things;
    if (plate.visible) {
      add('cake', [plate.position.x, 0.3, plate.position.z], 0.8, () => {
        const i = cake.pieces.findIndex((piece) => !piece.gone);
        if (i >= 0) cast.eat(i);
        else cast.cake(true);
      });
    }
  }

  function thicketThings(add) {
    const { thicket: here } = places;
    for (const i of [0, 1, 2]) {
      add('branch', here.branches.middle(i), 0.9, () => {
        here.branches.rustle(i);
        sound('rattle');
      });
    }
  }

  const sheets = (times) => {
    const tools = toolbox(stage, times);
    return { ...outside(tools), ...deepWood(tools), ...inside(tools), ...ending(tools), ...supper(tools) };
  };

  return {
    cast,
    places,
    get act() {
      return act;
    },
    /**
     * Sets up a page. `times` says when its sentences begin, so that the direction can follow them.
     * @param {number} next @param {import('../../contracts.js').VoicePage} times
     */
    open(next, times) {
      page = next;
      reset(PAGES[next].place);
      sheets(times)[PAGES[next].id]();
      theatre.arrive(ARRIVE);
    },
    /** The picture of the start screen: she and Pip in front of the cottage. */
    cover() {
      page = -1;
      reset('house');
      const { basket } = cast;
      basket.visible = false;
      go.red.put(0.35, 0.55, 0.1);
      go.pip.put(1.65, 0.75, -0.3);
      theatre.later(1.2, () => red.wave());
      theatre.later(5, () => pip.setPose('cheer'));
      theatre.later(8.5, () => pip.setPose(null));
      theatre.box(0.35, 1.35, 5.6, 5.2);
      theatre.arrive();
    },
    /** @param {string} run the game to start @returns {import('../../contracts.js').Act} */
    start(run) {
      act = GAMES[run](stage);
      act.start();
      return act;
    },
    /** A finger on the picture. Says what answered, or null. @param {number} x @param {number} y @param {boolean} down */
    touch(x, y, down) {
      if (act?.touch(x, y, down)) return 'game';
      if (!down) return null;
      const hit = theatre.nearest(things(), x, y);
      hit?.run();
      return hit?.what ?? null;
    },
    say: cast.say,
    loud: cast.loud,
    setCalm: cast.setCalm,
    /** @param {number} dt @param {number} at where the story is */
    update(dt, at) {
      theatre.update(dt, at);
      act?.update(dt);
      place.update(theatre.time, theatre.calm, dt);
      const dark = place === places.room ? places.room.dark : 0;
      theatre.dark(dark);
      if (place !== places.room) light.intensity = 0;
      cast.update(dt, place.flowers);
    },
  };
}
