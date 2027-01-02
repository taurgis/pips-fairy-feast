/**
 * @file This tale on the stage: its places and cast, what happens at which word, what answers a tap, and
 * its games.
 */

import { Color } from 'three';
import { actorInk } from 'pips-engine/look/materials.js';
import { setDetail } from '../../render/figures/shapes.js';
import { createCast, MUSICIANS, ROBBERS } from './cast.js';
import { callsAct } from './games/calls.js';
import { louderAct } from './games/louder.js';
import { practiseAct } from './games/practise.js';
import { shadowsAct } from './games/shadows.js';
import { strawsAct } from './games/straws.js';
import { towerAct } from './games/tower.js';
import { wakeAct } from './games/wake.js';
import { weathercockAct } from './games/weathercock.js';
import { bushPlace } from './places/bush.js';
import { inside } from './places/inside.js';
import { road } from './places/road.js';
import { treePlace } from './places/tree.js';
import { yard } from './places/yard.js';
import { sheetsHouse } from './sheets-house.js';
import { sheetsNight } from './sheets-night.js';
import { sheetsRoad } from './sheets-road.js';
import { sheetsSleep } from './sheets-sleep.js';
import { CALLS } from './spots.js';
import { PAGES } from './tale.js';

const SKY = '#bfe6ee';
const GAMES = { calls: callsAct, practise: practiseAct, weathercock: weathercockAct, tower: towerAct, louder: louderAct, straws: strawsAct, wake: wakeAct, shadows: shadowsAct };
/** How far the camera looks down in each place. */
const SLANT = { road: 0.24, tree: 0.18, yard: 0.18, inside: 0.22, bush: 0.2 };
/** Later than this after a page opens, somebody who has to walk has gone. */
const ARRIVE = 1.07;

/** What the direction works with. @typedef {ReturnType<typeof toolbox>} Toolbox */
/**
 * What a game works with. @typedef {{ theatre: ReturnType<typeof import('../../render/stage/theatre.js').createTheatre>,
 *   cast: ReturnType<typeof createCast>, places: ReturnType<typeof makePlaces>, page: string, sound(name: string): void,
 *   cry(name: string): void, dim(k: number): void, kept: { face: number[], keep(face: number[]): void },
 *   cut(name: 'road'|'tree'|'yard'|'inside'|'bush', to: number[], tall: number[]): void }} Stage
 */

/** @param {import('three').PointLight} lamp @returns every place of the tale, by its name */
const makePlaces = (lamp) => ({ road: road(), tree: treePlace(), yard: yard(lamp), inside: inside(lamp), bush: bushPlace() });

function toolbox(stage, times, more) {
  const { theatre, cast } = stage;
  /** When sentence `n` of this page begins, plus `more` seconds. */
  const L = (n, plus = 0) => (times.lines[n]?.[0] ?? n * 3) + plus;
  return {
    ...cast.actors,
    cast,
    go: cast.go,
    items: cast.items,
    fx: cast.fx,
    places: stage.places,
    sound: stage.sound,
    cry: stage.cry,
    dim: stage.dim,
    calm: () => theatre.calm,
    kept: stage.kept,
    L,
    later: theatre.later,
    box: theatre.box,
    ...more,
  };
}

/**
 * @param {ReturnType<typeof import('../../render/stage/theatre.js').createTheatre>} theatre
 * @param {(name: string) => void} sound
 * @param {Stage['kept']} [kept] the face that the child cut, as the save keeps it
 * @param {() => boolean} [voiced] whether the voice reads: then the calls in the story are its own
 */
export function createSet(theatre, sound, kept = { face: [], keep() {} }, voiced = () => false) {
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
  let place = places.road;
  /** The game of this page, once it has started. */
  let act = null;
  /** How dark it gets, and how dark it is now. */
  let night = 0;
  let dark = 0;
  /** A call that the story itself tells: made here only when nobody reads it out, or two would call at once. */
  const cry = (name) => {
    if (!voiced()) sound(name);
  };
  const stage = { theatre, cast, places, page: '', sound, cry, dim: (k) => { night = k; }, kept, cut };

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
    theatre.box(to[0], to[1], to[2], to[3], tall);
    theatre.arrive();
  }

  function reset(page) {
    act?.stop();
    act = null;
    theatre.clear();
    stage.page = PAGES[page].id;
    cast.clear();
    night = 0;
    dark = 0;
    goes(PAGES[page].place);
    background.set(SKY);
    theatre.background(background);
  }

  /** What answers a tap, when no game wants it. */
  function things() {
    const list = [];
    const add = (what, at, r, run) => list.push({ what, at, r, run });
    for (const who of [...MUSICIANS, ...ROBBERS, 'pip', 'wolf']) {
      const actor = /** @type {any} */ (cast.actors[who]);
      if (!actor.group.visible) continue;
      const p = actor.group.position;
      const up = { donkey: 1, dog: 0.6, cat: 0.45, cock: 0.45, pip: 0.75, wolf: 1.2 }[who] ?? 1;
      add(who, [p.x, p.y + up, p.z], who === 'donkey' ? 0.9 : 0.6, () => tapped(who, actor));
    }
    return list;
  }

  function tapped(who, actor) {
    if (who === 'pip') {
      actor.poke(1);
      actor.hop(0.12);
      sound('yip');
    } else if (who === 'wolf') {
      actor.poke(1);
      sound('howl');
    } else if (actor.asleep) sound('snore');
    else if (who in CALLS) {
      actor.do('joy');
      sound(CALLS[who]);
    } else {
      actor.do('wave');
      sound('giggle');
    }
  }

  /** The direction of every page, by its name. */
  const direct = (times) => {
    const tools = toolbox(stage, times, { cut });
    return { ...sheetsRoad(tools), ...sheetsHouse(tools), ...sheetsNight(tools), ...sheetsSleep(tools) };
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
      dark += (night - dark) * Math.min(1, dt * 1.5);
      theatre.dark(dark);
      cast.update(dt);
    },
  };
}
