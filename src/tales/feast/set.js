/**
 * @file This tale on the stage: its places and cast, what happens at which word, what answers a tap, and
 * its games.
 */

import { Color } from 'three';
import { actorInk } from 'pips-engine/look/materials.js';
import { setDetail } from '../../render/figures/shapes.js';
import { createCast } from './cast.js';
import { circlesAct } from './games/circles.js';
import { countAct } from './games/count.js';
import { crumbsAct } from './games/crumbs.js';
import { danceAct } from './games/dance.js';
import { driveAct } from './games/drive.js';
import { fitsAct } from './games/fits.js';
import { hairAct } from './games/hair.js';
import { lightsAct } from './games/lights.js';
import { orangesAct } from './games/oranges.js';
import { slipperAct } from './games/slipper.js';
import { spoonsAct } from './games/spoons.js';
import { chamber } from './places/chamber.js';
import { curtain } from './places/curtain.js';
import { hall } from './places/hall.js';
import { hearthRoom } from './places/hearth.js';
import { night } from './places/night.js';
import { road } from './places/road.js';
import { stairs } from './places/stairs.js';
import { ballSheets } from './sheets-ball.js';
import { endSheets } from './sheets-end.js';
import { shoeSheets } from './sheets-shoe.js';
import { sheets } from './sheets.js';
import { PAGES } from './tale.js';

const SKY = '#bfe6ee';
const GAMES = { hair: hairAct, crumbs: crumbsAct, circles: circlesAct, drive: driveAct, oranges: orangesAct, dance: danceAct, count: countAct, slipper: slipperAct, fits: fitsAct, spoons: spoonsAct, lights: lightsAct };
/** How far the camera looks down in each place. */
const SLANT = { hearth: 0.22, chamber: 0.2, hall: 0.22, stairs: 0.12, road: 0.2, curtain: 0.18, night: 0.5 };
const NIGHT_SKY = '#1b2746';
/** Later than this after a page opens, somebody who has to walk has gone. */
const ARRIVE = 1.07;
/** Who answers a tap, and how high and wide they are. */
const TAPPED = Object.freeze({
  cinders: [0.8, 0.5], belle: [0.8, 0.5], stepmother: [0.8, 0.5], tall: [0.9, 0.5], small: [0.8, 0.5], fairy: [0.6, 0.5],
  prince: [1, 0.5], king: [1, 0.5], baker: [1, 0.5], hatter: [1, 0.5], pip: [0.6, 0.6], wolf: [0.9, 0.7],
});

/** What the direction works with. @typedef {ReturnType<typeof toolbox>} Toolbox */
/**
 * What a game works with. @typedef {{ theatre: ReturnType<typeof import('../../render/stage/theatre.js').createTheatre>,
 *   cast: ReturnType<typeof createCast>, places: ReturnType<typeof makePlaces>, page: string, sound(name: string): void,
 *   beat(): { since: number, long: number } | null, clip(file: string): void, dim(k: number): void, read: readonly string[] }} Stage
 */

/** @param {import('three').PointLight} lamp @param {{ read: readonly string[], face?: readonly number[] }} kept @param {'high'|'balanced'|'saver'} preset */
const makePlaces = (lamp, kept, preset) => {
  // The great hall is the room with the most in it, and the most people: it is made with fewer faces.
  setDetail(preset === 'saver' ? 'far' : 'balanced');
  const great = hall(lamp);
  setDetail(preset);
  return {
    hearth: hearthRoom(lamp),
    chamber: chamber(lamp),
    hall: great,
    stairs: stairs(lamp),
    road: road(lamp, Object.fromEntries(['red', 'pigs', 'bears', 'cake', 'band'].map((id) => [id, kept.read.includes(id) ? 'after' : 'before'])), preset),
    curtain: curtain(lamp),
    night: night(lamp, kept, preset),
  };
};

function toolbox(stage, times, more) {
  const { theatre, cast } = stage;
  /** When sentence `n` of this page begins, plus `more` seconds. */
  const L = (n, plus = 0) => (times.lines[n]?.[0] ?? n * 3) + plus;
  return {
    ...cast.actors,
    cast,
    go: cast.go,
    mice: cast.mice,
    horses: cast.horses,
    hound: cast.hound,
    items: cast.items,
    car: cast.coach,
    places: stage.places,
    sound: stage.sound,
    dim: stage.dim,
    read: stage.read,
    /** Whether the calm version is on. */
    still: () => theatre.calm,
    L,
    /** How long sentence `n` takes. */
    long: (n) => (times.lines[n]?.[1] ?? L(n, 2)) - L(n),
    later: theatre.later,
    box: theatre.box,
    /** Another picture at once, in the same place and with everybody where they are. */
    snap: (to, tall) => {
      theatre.box(to[0], to[1], to[2], to[3], tall);
      theatre.arrive();
    },
    slant: theatre.slant,
    ...more,
  };
}

/**
 * @param {ReturnType<typeof import('../../render/stage/theatre.js').createTheatre>} theatre
 * @param {(name: string) => void} sound
 * @param {{ read: readonly string[], face: readonly number[], beat?(): { since: number, long: number } | null,
 *   aside?(file: string): void }} [kept]
 */
export function createSet(theatre, sound, kept = { read: [], face: [] }) {
  const { scene, engine, lamp } = theatre;
  setDetail(engine.preset);
  const read = [...kept.read];
  const face = kept.face;
  const places = makePlaces(lamp, { read, face }, engine.preset);
  for (const place of Object.values(places)) {
    place.group.visible = false;
    scene.add(place.group);
  }
  const cast = createCast(scene, { preset: engine.preset, sound, calm: () => theatre.calm, read, face });
  // On the lightest quality nothing has an ink line, or the pages take too many draw calls.
  const unink = () => {
    if (engine.preset !== 'saver') return;
    scene.traverse((part) => {
      if (/** @type {any} */ (part).material === actorInk) part.visible = false;
    });
  };
  unink();
  const background = new Color(SKY);
  /** @type {any} */
  let place = places.hearth;
  /** The game of this page, once it has started. */
  let act = null;
  /** How dark it gets, and how dark it is now. */
  let gloom = 0;
  let dark = 0;
  const stage = { theatre, cast, places, page: '', sound, read, beat: () => kept.beat?.() ?? null, clip: (file) => kept.aside?.(file), dim: (k) => { gloom = k; } };

  /** Shows one place and hides the others. */
  function goes(name) {
    place = places[name];
    for (const other of Object.values(places)) other.group.visible = other === place;
    lamp.intensity = 0;
    lamp.color.set('#ffb65c');
    theatre.slant(SLANT[name]);
    place.reset?.();
  }

  /** Above the wood at night there is no light sky. */
  function sky(name) {
    background.set(name === 'night' ? NIGHT_SKY : SKY);
    theatre.background(background);
  }

  /**
   * In the middle of a page, on to another place: the camera is there at once. The direction puts everybody
   * where they are now.
   * @param {keyof typeof places} name @param {number[]} to the framing, as for `box`
   */
  function cut(name, to, tall) {
    for (const one of Object.values(cast.actors)) one.group.visible = false;
    for (const one of [...cast.mice, ...cast.horses, cast.hound]) cast.seen(one, false);
    cast.coach.group.visible = false;
    for (const fx of Object.values(cast.fx)) fx.clear();
    goes(name);
    sky(name);
    theatre.box(to[0], to[1], to[2], to[3], tall);
    theatre.arrive();
  }

  function reset(page) {
    act?.stop();
    act = null;
    theatre.clear();
    stage.page = PAGES[page].id;
    cast.clear();
    gloom = 0;
    dark = 0;
    goes(PAGES[page].place);
    sky(PAGES[page].place);
  }

  /** What answers a tap, when no game wants it. */
  function things() {
    const list = [];
    for (const [who, actor] of Object.entries(cast.actors)) {
      if (!actor.group.visible) continue;
      const [up, r] = TAPPED[who] ?? [0.8, 0.6];
      const p = actor.group.position;
      list.push({
        what: who,
        at: [p.x, p.y + up, p.z],
        r,
        run: () => {
          if (who === 'pip') {
            actor.poke(1);
            actor.hop(0.12);
            sound('yip');
          } else if (who === 'wolf') {
            actor.poke(1);
            sound('growl');
          } else if (actor.asleep) sound('snore');
          else {
            actor.do?.(actor.doing === 'wave' ? 'laugh' : 'wave');
            sound('giggle');
          }
        },
      });
    }
    for (const [i, one] of [...cast.mice, ...cast.horses, cast.hound].entries()) {
      if (one.body.root.scale.x < 0.5) continue;
      list.push({
        what: `beast${i}`,
        at: [one.at.x, one.at.y + 0.3, one.at.z],
        r: 0.4,
        run: () => {
          cast.perk(one);
          sound(i < 6 ? 'chirp' : i < 12 ? 'snore' : 'yip');
        },
      });
    }
    return list;
  }

  /** The direction of every page, by its name. */
  const direct = (times) => {
    const tools = toolbox(stage, times, { cut });
    return { ...sheets(tools), ...ballSheets(tools), ...shoeSheets(tools), ...endSheets(tools) };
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
      // A game may bring things of its own.
      unink();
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
    load: () => Promise.all([places.hearth.load?.(), places.chamber.load?.(), places.road.load(), places.curtain.load(), places.night.load()]),
    /** @param {number} dt @param {number} at where the story is */
    update(dt, at) {
      theatre.update(dt, at);
      act?.update(dt);
      place.update?.(dt, theatre.calm);
      dark += (gloom - dark) * Math.min(1, dt * 1.5);
      theatre.dark(dark);
      cast.update(dt);
    },
  };
}
