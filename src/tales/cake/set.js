/**
 * @file This tale on the stage: its places and cast, what happens at which word, what answers a tap, and
 * its games.
 */

import { Color } from 'three';
import { actorInk } from 'pips-engine/look/materials.js';
import { setDetail } from '../../render/figures/shapes.js';
import { createCast } from './cast.js';
import { backAct } from './games/back.js';
import { boneAct } from './games/bone.js';
import { breakAct } from './games/break.js';
import { duckAct } from './games/duck.js';
import { keyAct } from './games/key.js';
import { leavesAct } from './games/leaves.js';
import { pancakesAct } from './games/pancakes.js';
import { pebblesAct } from './games/pebbles.js';
import { pushAct } from './games/push.js';
import { singAct } from './games/sing.js';
import { cottage } from './places/cottage.js';
import { kitchen } from './places/kitchen.js';
import { path } from './places/path.js';
import { sweet } from './places/sweet.js';
import { water } from './places/water.js';
import { wood } from './places/wood.js';
import { houseSheets } from './sheets-house.js';
import { homeSheets } from './sheets-home.js';
import { kitchenSheets } from './sheets-kitchen.js';
import { sheets } from './sheets.js';
import { PAGES } from './tale.js';

const SKY = '#bfe6ee';
const GAMES = { pebbles: pebblesAct, leaves: leavesAct, sing: singAct, break: breakAct, pancakes: pancakesAct, bone: boneAct, push: pushAct, key: keyAct, duck: duckAct, back: backAct };
/** How far the camera looks down where the ground itself is played on. */
const SLANT = { path: 0.34, water: 0.36, wood: 0.2, sweet: 0.16, kitchen: 0.2, cottage: 0.22 };
/** Later than this after a page opens, somebody who has to walk has gone. */
const ARRIVE = 1.07;

/** What the direction works with. @typedef {ReturnType<typeof toolbox>} Toolbox */
/**
 * What a game works with. @typedef {{ theatre: ReturnType<typeof import('../../render/stage/theatre.js').createTheatre>,
 *   cast: ReturnType<typeof createCast>, places: ReturnType<typeof makePlaces>, page: string, sound(name: string): void,
 *   shut: { door(): void, rattle(): void, clang(): void }, dim(k: number): void }} Stage
 */

/** @param {import('three').PointLight} lamp @returns every place of the tale, by its name */
const makePlaces = (lamp) => ({ path: path(), wood: wood(), sweet: sweet(), kitchen: kitchen(lamp), water: water(), cottage: cottage(lamp) });

function toolbox(stage, times, more) {
  const { theatre, cast } = stage;
  /** When sentence `n` of this page begins, plus `more` seconds. */
  const L = (n, plus = 0) => (times.lines[n]?.[0] ?? n * 3) + plus;
  return {
    ...cast.actors,
    cast,
    go: cast.go,
    duck: cast.duck,
    birds: cast.birds,
    items: cast.items,
    stones: cast.stones,
    places: stage.places,
    sound: stage.sound,
    shut: stage.shut,
    dim: stage.dim,
    L,
    long: (n) => (times.lines[n]?.[1] ?? L(n, 2.4)) - L(n),
    later: theatre.later,
    box: theatre.box,
    ...more,
  };
}

/**
 * @param {ReturnType<typeof import('../../render/stage/theatre.js').createTheatre>} theatre
 * @param {(name: string) => void} sound
 */
export function createSet(theatre, sound) {
  const { scene, engine, lamp } = theatre;
  setDetail(engine.preset);
  const places = makePlaces(lamp);
  for (const place of Object.values(places)) {
    place.group.visible = false;
    scene.add(place.group);
  }
  const cast = createCast(scene, { preset: engine.preset, sound, calm: () => theatre.calm });
  // On the lightest quality nothing has an ink line, or the pages take too many draw calls.
  if (engine.preset === 'saver') {
    scene.traverse((part) => {
      if (/** @type {any} */ (part).material === actorInk) part.visible = false;
    });
  }
  const background = new Color(SKY);
  /** @type {any} */
  let place = places.path;
  /** The game of this page, once it has started. */
  let act = null;
  /** How dark it gets, and how dark it is now. */
  let night = 0;
  let dark = 0;
  /** The oven door shaking, and where it stood. */
  const oven = places.kitchen.oven.door;
  let shaking = 0;
  let stood = 0;
  const shake = () => {
    if (shaking <= 0) stood = oven.rotation.y;
    shaking = 0.6;
  };
  const shut = {
    door() {
      shaking = 0;
      oven.rotation.y = 0;
    },
    rattle: shake,
    clang() {
      shake();
      sound('clink');
    },
  };
  const stage = { theatre, cast, places, page: '', sound, shut, dim: (k) => { night = k; } };

  /** Shows one place and hides the others. */
  function goes(name) {
    place = places[name];
    for (const other of Object.values(places)) other.group.visible = other === place;
    lamp.intensity = 0;
    theatre.slant(SLANT[name]);
  }

  /**
   * In the middle of a page, on to another place: the camera is there at once. The direction puts everybody
   * where they are now.
   * @param {keyof typeof places} name @param {number[]} to the framing, as for `box`
   */
  function cut(name, to, tall) {
    goes(name);
    cast.fx.clear();
    theatre.cut();
    theatre.box(to[0], to[1], to[2], to[3], tall);
    theatre.arrive();
  }

  /**
   * Turns or tips something over a little while, such as a door.
   * @param {import('three').Euler} rotation @param {number} to @param {number} long @param {'x'|'y'} [axis]
   */
  function swing(rotation, to, long, axis = 'y') {
    cast.arc(rotation, { x: axis === 'x' ? to : rotation.x, y: axis === 'y' ? to : rotation.y, z: rotation.z }, long, 0, undefined, true);
  }

  function reset(page) {
    act?.stop();
    act = null;
    theatre.clear();
    stage.page = PAGES[page].id;
    cast.clear();
    night = 0;
    dark = 0;
    shaking = 0;
    goes(PAGES[page].place);
    background.set(SKY);
    theatre.background(background);
  }

  /** What answers a tap, when no game wants it. */
  function things() {
    const list = [];
    const add = (what, at, r, run) => list.push({ what, at, r, run });
    for (const [who, up, r] of /** @type {const} */ ([['hans', 1, 0.6], ['gretel', 0.95, 0.6], ['father', 1.6, 0.8], ['witch', 1.25, 0.7], ['soot', 1.25, 0.7], ['pip', 0.75, 0.75], ['wolf', 1.2, 1]])) {
      const actor = /** @type {any} */ (cast.actors[who]);
      if (!actor.group.visible || cast.riding.includes(who)) continue;
      const p = actor.group.position;
      add(who, [p.x, p.y + up, p.z], r, () => {
        if (who === 'pip') {
          actor.poke(1);
          actor.hop(0.12);
          sound('yip');
        } else if (who === 'wolf') {
          actor.poke(1);
          sound('growl');
        } else if (actor.asleep) sound('snore');
        else {
          actor.do(who === 'witch' || who === 'soot' ? 'hush' : actor.doing === 'wave' ? 'laugh' : 'wave');
          sound('giggle');
        }
      });
    }
    const { duck, birds } = cast;
    if (duck.group.visible) {
      const p = duck.group.position;
      add('duck', [p.x, p.y + 0.6, p.z], 0.8, () => {
        duck.quack();
        duck.wag();
        sound('quack');
      });
    }
    for (const [name, one] of Object.entries(birds)) {
      if (!one.group.visible) continue;
      const p = one.group.position;
      add(name, [p.x, p.y + 0.25, p.z], 0.4, () => {
        one.sing(0.8);
        sound(name === 'white' ? 'tune5' : 'chirp');
      });
    }
    return list;
  }

  /** The direction of every page, by its name. */
  const direct = (times) => {
    const tools = toolbox(stage, times, { cut, swing });
    return { ...sheets(tools), ...houseSheets(tools), ...kitchenSheets(tools), ...homeSheets(tools) };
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
      reset(next);
      direct(times)[PAGES[next].id]();
      theatre.arrive(ARRIVE);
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
    lift() {
      act?.lift?.();
    },
    say: cast.say,
    loud: cast.loud,
    setCalm: cast.setCalm,
    /** @param {number} dt @param {number} at where the story is */
    update(dt, at) {
      theatre.update(dt, at);
      act?.update(dt);
      place.update(theatre.time, theatre.calm, dt);
      if (shaking > 0) {
        shaking = Math.max(0, shaking - dt);
        oven.rotation.y = stood + (theatre.calm ? 0 : Math.sin(shaking * 55) * 0.09 * shaking);
      }
      dark += (night - dark) * Math.min(1, dt * 1.5);
      theatre.dark(dark);
      cast.update(dt);
    },
  };
}
