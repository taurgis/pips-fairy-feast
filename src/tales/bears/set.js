/**
 * @file This tale on the stage: its places and cast, what happens at which word, what answers a tap, and
 * its games.
 */

import { Color } from 'three';
import { actorInk } from 'pips-engine/look/materials.js';
import { setDetail } from '../../render/figures/shapes.js';
import { BEARIES, createCast } from './cast.js';
import { dreamAct } from './dream.js';
import { knockAct } from './knock.js';
import { mendAct } from './mend.js';
import { peekAct } from './peek.js';
import { front } from './places/front.js';
import { home } from './places/home.js';
import { path } from './places/path.js';
import { rockAct } from './rock.js';
import { lastSheets } from './sheets-end.js';
import { lateSheets } from './sheets-late.js';
import { sheets } from './sheets.js';
import { stirAct } from './stir.js';
import { PAGES } from './tale.js';
import { tasteAct } from './taste.js';
import { walkAct } from './walk.js';
import { whoAct } from './who.js';

const SKY = '#bfe6ee';
const GAMES = { peek: peekAct, knock: knockAct, taste: tasteAct, rock: rockAct, walk: walkAct, who: whoAct, dream: dreamAct, mend: mendAct, stir: stirAct };
/** Later than this after a page opens, somebody who has to walk has gone. */
const ARRIVE = 1.07;

/** What the direction works with. @typedef {ReturnType<typeof toolbox>} Toolbox */
/**
 * What a game works with. @typedef {{ theatre: ReturnType<typeof import('../../render/stage/theatre.js').createTheatre>,
 *   cast: ReturnType<typeof createCast>, places: { home: ReturnType<typeof home>, front: ReturnType<typeof front>,
 *   path: ReturnType<typeof path> }, page: string, sound(name: string): void,
 *   cut(name: 'home'|'front'|'path', to: number[], tall?: number[]): void }} Stage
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
  const places = { home: home(), front: front(), path: path() };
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
  const { pip, wolf, goud } = cast.actors;
  const stage = { theatre, cast, places, page: '', sound, cut };
  const background = new Color(SKY);
  /** @type {any} */
  let place = places.path;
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
    theatre.cut();
    theatre.box(to[0], to[1], to[2], to[3], tall);
    theatre.arrive();
  }

  function reset(page) {
    act?.stop();
    act = null;
    theatre.clear();
    stage.page = PAGES[page].id;
    goes(PAGES[page].place);
    places.home.night(false);
    places.home.reset();
    places.front.reset();
    places.path.night(false);
    places.path.reset();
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
    const noises = { b1: ['rumble', 'growl'], b2: ['mumble', 'soft'], b3: ['squeak', 'squeak'] };
    for (const who of BEARIES) {
      const b = cast.actors[who];
      stands(who, 0.8 * b.group.scale.x, 0.45 * b.group.scale.x, () => {
        if (b.asleep) {
          sound('snore');
          return;
        }
        b.do(b.doing === noises[who][0] ? 'wave' : noises[who][0]);
        sound(noises[who][1]);
      });
    }
    stands('goud', 0.6, 0.5, () => {
      if (goud.asleep) {
        sound('snore');
        return;
      }
      goud.do(goud.doing === 'laugh' ? 'wave' : 'laugh');
      sound('giggle');
    });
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
    for (const who of BEARIES) {
      const bowl = cast.things.bowls[who];
      if (!bowl.visible) continue;
      const p = bowl.position;
      list.push({
        what: 'bowl',
        at: [p.x, p.y + 0.15, p.z],
        r: 0.3,
        run: () => {
          sound('blub');
          cast.fx.steam([p.x, p.y + 0.3, p.z], 1.2);
        },
      });
    }
    return list;
  }

  /** The direction of every page, by its name. */
  const direct = (times) => {
    const tools = toolbox(stage, times);
    return { ...sheets(tools), ...lateSheets(tools), ...lastSheets(tools) };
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
      theatre.dark(place === places.home && places.home.isNight ? 0.55 : 0);
      cast.update(dt);
      cast.veil.update(dt, theatre);
    },
  };
}
