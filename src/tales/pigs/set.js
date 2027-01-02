/**
 * @file This tale on the stage: its places and cast, what happens at which word, what answers a tap, and
 * its games.
 */

import { Color } from 'three';
import { actorInk } from 'pips-engine/look/materials.js';
import { setDetail } from '../../render/figures/shapes.js';
import { applesAct } from './apples.js';
import { blowAct } from './blow.js';
import { bricksAct } from './bricks.js';
import { createCast, PIGGIES } from './cast.js';
import { liftAct } from './lift.js';
import { clearing } from './places/clearing.js';
import { fair } from './places/fair.js';
import { field } from './places/field.js';
import { hill } from './places/hill.js';
import { house } from './places/house.js';
import { orchard } from './places/orchard.js';
import { yard } from './places/yard.js';
import { potAct } from './pot.js';
import { orchardSheets } from './sheets-apples.js';
import { brickSheets } from './sheets-brick.js';
import { chimneySheets } from './sheets-chimney.js';
import { turnipSheets } from './sheets-turnips.js';
import { sheets } from './sheets.js';
import { PAGES } from './tale.js';
import { rideAct } from './ride.js';
import { rollAct } from './roll.js';
import { barrelSheets } from './sheets-barrel.js';
import { fairSheets } from './sheets-fair.js';
import { pullAct } from './turnips.js';

const SKY = '#bfe6ee';
const GAMES = { lift: liftAct, bricks: bricksAct, blow: blowAct, pull: pullAct, apples: applesAct, ride: rideAct, roll: rollAct, pot: potAct };
/** Later than this after a page opens, somebody who has to walk has gone. */
const ARRIVE = 1.07;

/** What the direction works with. @typedef {ReturnType<typeof toolbox>} Toolbox */
/**
 * What a game works with. @typedef {{ theatre: ReturnType<typeof import('../../render/stage/theatre.js').createTheatre>,
 *   cast: ReturnType<typeof createCast>, places: { clearing: ReturnType<typeof clearing>, yard: ReturnType<typeof yard>,
 *   house: ReturnType<typeof house>, field: ReturnType<typeof field>, orchard: ReturnType<typeof orchard>, fair: ReturnType<typeof fair>,
 *   hill: ReturnType<typeof hill> }, page: string, sound(name: string): void,
 *   cut(name: 'clearing'|'yard'|'house'|'field'|'orchard'|'fair'|'hill', to: number[], tall?: number[]): void }} Stage
 */

function toolbox(stage, times) {
  const { theatre, cast } = stage;
  /** When sentence `n` of this page begins, plus `more` seconds. */
  const L = (n, more = 0) => (times.lines[n]?.[0] ?? n * 3) + more;
  return {
    ...cast.actors,
    cast,
    go: cast.go,
    things: cast.things,
    places: stage.places,
    sound: stage.sound,
    L,
    long: (n) => (times.lines[n]?.[1] ?? L(n, 2.4)) - L(n),
    later: theatre.later,
    box: theatre.box,
    slant: theatre.slant,
    cut: stage.cut,
  };
}

/**
 * @param {ReturnType<typeof import('../../render/stage/theatre.js').createTheatre>} theatre
 * @param {(name: string) => void} sound
 */
export function createSet(theatre, sound) {
  const { scene, engine } = theatre;
  setDetail(engine.preset);
  const places = { clearing: clearing(), yard: yard(), house: house(), field: field(), orchard: orchard(), fair: fair(), hill: hill(sound) };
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
  const { pip, wolf } = cast.actors;
  const stage = { theatre, cast, places, page: '', sound, cut };
  const background = new Color(SKY);
  /** @type {any} */
  let place = places.clearing;
  /** The game of this page, once it has started. */
  let act = null;

  /** Shows one place and hides the others. */
  function goes(name) {
    place = places[name];
    for (const other of Object.values(places)) other.group.visible = other === place;
  }

  /**
   * In the middle of a page, on to another place: the camera is there at once. The direction puts everybody
   * where they are now.
   * @param {keyof typeof places} name @param {number[]} to the framing, as for `box`
   */
  function cut(name, to, tall) {
    goes(name);
    cast.fx.clear();
    theatre.box(to[0], to[1], to[2], to[3], tall);
    theatre.arrive();
  }

  function reset(page) {
    act?.stop();
    act = null;
    theatre.clear();
    stage.page = PAGES[page].id;
    goes(PAGES[page].place);
    places.field.reset();
    places.fair.leave(scene);
    places.fair.reset();
    places.hill.leave(scene);
    places.hill.reset();
    cast.clear();
    background.set(SKY);
    theatre.background(background);
  }

  /** What answers a tap, when no game wants it. */
  function things() {
    const list = [];
    const stands = (who, up, r, run) => {
      const actor = cast.actors[who];
      if (!actor.group.visible) return;
      const p = actor.group.position;
      list.push({ what: who, at: [p.x, p.y + up, p.z], r, run });
    };
    for (const who of [...PIGGIES, 'mama']) {
      const p = cast.actors[who];
      stands(who, 0.7 * p.height, 0.55, () => {
        if (p.asleep) {
          sound('snore');
          return;
        }
        p.do(who === 'mama' ? 'wave' : p.doing === 'squeal' ? 'laugh' : 'squeal');
        sound('oink');
      });
    }
    stands('pip', 0.75, 0.75, () => {
      pip.poke(1);
      pip.hop(0.12);
      sound('yip');
    });
    stands('wolf', 1.2, 1.05, () => {
      if (cast.go.wolf.going) return;
      wolf.poke(1);
      sound('growl');
    });
    return list;
  }

  /** The direction of every page, by its name. */
  const direct = (times) => {
    const tools = toolbox(stage, times);
    return { ...sheets(tools), ...turnipSheets(tools), ...orchardSheets(tools), ...fairSheets(tools), ...barrelSheets(tools), ...brickSheets(tools), ...chimneySheets(tools) };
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
      theatre.dark(place === places.house && places.house.isNight ? 0.55 : 0);
      cast.update(dt);
    },
  };
}
