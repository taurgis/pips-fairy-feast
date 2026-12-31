/**
 * @file The wood: its land, its six houses, Pip on the paths and who lives there, and the camera that goes
 * along with him. It knows no tale by more than its name: which houses can be told is told to it.
 */

import { Color, Group, Mesh, MeshBasicMaterial, SphereGeometry } from 'three';
import { createPip } from 'pips-engine/fox/Pip.js';
import { TRAVEL } from 'pips-engine/fox/travel-moves.js';
import { route } from '../../core/route.js';
import { setDetail, shadow } from '../figures/shapes.js';
import { still } from '../scenery.js';
import { puffs, walker } from '../stage/walk.js';
import { frameOf, place, reach } from './camera.js';
import { HOUSES } from './houses/index.js';
import { LANTERN, lanternPost } from './houses/parts.js';
import { CARRIED, carry } from './items.js';
import { LAYOUTS, layoutFor } from './layout.js';
import { lights } from './lights.js';
import { painted } from './painted.js';
import { planting } from './planting.js';
import { residents } from './residents.js';

/** Pip's pace, and how fast he goes when a second tap asks him to hurry. */
const PACE = 2.7;
const HURRY = 4.6;
/** How near the camera comes to him while he walks, of the view of the whole wood. */
const NEAR = 0.62;
/** Where the flame is in the lantern, from the foot of its post. */
const FLAME = [0.31, 0.75, 0];
const SKY = '#cfe9cf';

/**
 * @param {ReturnType<typeof import('../stage/theatre.js').createTheatre>} theatre
 * @param {{ sound(name: string): void }} world
 */
export function createWood(theatre, { sound }) {
  const { engine } = theatre;
  const { camera } = engine;
  const calm = () => theatre.calm;
  setDetail(engine.preset);
  const root = new Group();
  theatre.scene.add(root);
  const background = new Color(SKY);

  const pip = createPip({ preset: engine.preset, steady: true, travel: TRAVEL, extras: CARRIED });
  pip.group.add(shadow(0.42, 0.5));
  const legs = walker(pip, { fox: true, speed: PACE });
  const live = residents({ preset: engine.preset, sound, calm });
  const glow = lights();
  const dust = puffs(root, () => new Mesh(new SphereGeometry(1, 10, 8), new MeshBasicMaterial({ color: '#fff6e0', transparent: true, opacity: 0.85 })));
  const wood = painted();
  root.add(wood.group, pip.group, live.group, glow.group);
  carry(pip.bones, []);

  let name = '';
  /** @type {import('./layout.js').Layout} */
  let layout = LAYOUTS.wide;
  /** The picture that never moves. */
  let scenery = null;
  /** What the houses are now, by name: the shapes and where their names hang. */
  let houses = {};
  /** @type {{ looks: Record<string, 'before'|'after'>, light: string|null }} */
  let shown = { looks: {}, light: null };
  let t = 0;
  /** Where Pip stands, and where he is on his way to. */
  let spot = 'start';
  let going = null;
  let arrived = null;
  /** How much the camera follows him, from 0 to 1. */
  let follow = 0;
  const overview = { x: 0, z: 0, far: 20 };
  /** The view of the start: Pip in front, between the title and the button. */
  const front = { ...overview };
  let closeUp = false;
  const view = { ...overview };
  /** Seconds that he still holds what he was asked to do. */
  let posing = 0;

  /** Seconds that the z's of a tapped house are still seen. */
  let dozing = 0;

  /** Turns him to the door of the house he stands by. */
  function facing(id) {
    const house = layout.houses[id];
    if (!house) return 0.4;
    return layout.points[id][0] > house[0] ? -0.95 : 0.95;
  }

  function stand(id) {
    spot = id;
    const [x, z] = layout.points[id];
    legs.put(x, z, facing(id));
  }

  /** Where the post of the lantern by this house stands. */
  function lanternAt(id) {
    const [x, z] = layout.houses[id];
    const [dx, dz] = houses[id].lantern ?? LANTERN;
    return [x + dx, z + dz];
  }

  /** The picture that never moves, the houses on it. */
  function build() {
    if (scenery) {
      root.remove(scenery);
      for (const mesh of scenery.children) mesh.geometry.dispose();
    }
    houses = Object.fromEntries(Object.keys(layout.houses).map((id) => [id, HOUSES[id](shown.looks[id] ?? 'before')]));
    const ground = { inked: [], plain: [] };
    for (const [id, [x, z]] of Object.entries(layout.houses)) {
      const house = houses[id];
      for (const shape of [...house.inked, ...house.plain]) shape.translate(x, 0, z);
      ground.inked.push(...house.inked);
      ground.plain.push(...house.plain);
    }
    if (shown.light) {
      const [x, z] = lanternAt(shown.light);
      for (const shape of lanternPost()) {
        shape.translate(x, 0, z);
        ground.inked.push(shape);
      }
    }
    scenery = still(ground.inked, ground.plain);
    root.add(scenery);
    dress();
  }

  /** The windows, the glow, the smoke and the snoring, for what the houses are now. */
  function dress() {
    const entries = Object.entries(layout.houses);
    glow.windows.set(entries.map(([id, at]) => ({ id, at, panes: houses[id].panes })));
    glow.windows.light(shown.light);
    const lamp = shown.light && lanternAt(shown.light);
    glow.glow.at(lamp ? [lamp[0] + FLAME[0], FLAME[1], lamp[1] + FLAME[2]] : null);
    const smoking = entries.find(([id]) => houses[id].smoke);
    glow.smoke.at(smoking ? [smoking[1][0] + houses[smoking[0]].smoke[0], houses[smoking[0]].smoke[1], smoking[1][1] + houses[smoking[0]].smoke[2]] : null);
    glow.snores.set([]);
    dozing = 0;
  }

  /** Everything that has to stay in sight: each house with its name, and every place he can stand. */
  function sights() {
    const points = [];
    for (const [id, [x, z]] of Object.entries(layout.houses)) {
      points.push([x, houses[id].tag[1], z + houses[id].tag[2]], [x - 1.25, 0.2, z + 0.8], [x + 1.25, 0.2, z + 0.8]);
    }
    for (const [x, z] of Object.values(layout.points)) points.push([x, 0.2, z + 0.4]);
    return points;
  }

  /** Looks at the whole wood: the buttons above and the words below must not cover a house. */
  function measure() {
    const { width, height } = engine.canvas.getBoundingClientRect();
    if (!width || !height) return;
    // In pixels from the edges: the buttons are above, and each name needs room over its roof.
    const edge = (pixels, size, most) => Math.min(most, (2 * pixels) / size);
    Object.assign(overview, frameOf(camera, sights(), {
      side: edge(10, width, 0.1),
      top: edge(width < height ? 122 : Math.min(100, height * 0.18), height, 0.42),
      bottom: edge(16, height, 0.1),
    }, layout.pitch));
    const [x, z] = layout.points.start;
    const near = [[x, 1.3, z], [x, 0, z + 0.3]];
    for (const [id, [hx, hz]] of Object.entries(layout.houses)) {
      if (id === 'red' || id === 'pigs') near.push([hx, houses[id].tag[1] - 1, hz]);
    }
    Object.assign(front, frameOf(camera, near, {
      side: edge(12, width, 0.1),
      top: edge(Math.min(175, height * 0.3), height, 0.6),
      bottom: edge(Math.min(160, height * 0.28), height, 0.6),
    }, layout.pitch));
    camera.far = reach(overview.far);
    camera.updateProjectionMatrix();
  }

  /** Where the camera rests. */
  const rest = () => (closeUp ? front : overview);

  /** The camera for this moment. */
  function look(dt) {
    follow += Math.max(-dt * 1.2, Math.min(dt * 1.4, (going && !calm() ? 1 : 0) - follow));
    const k = follow * follow * (3 - 2 * follow);
    const base = rest();
    const goal = {
      x: base.x + (legs.me.x - base.x) * k * 0.85,
      z: base.z + (legs.me.z - base.z) * k * 0.85,
      far: base.far * (1 - k * (1 - NEAR)),
    };
    // Closer in, it stays within what the whole view shows: no bare field beyond the edge of the wood.
    const tan = Math.tan((camera.fov * Math.PI) / 360);
    const room = Math.max(0, base.far - goal.far);
    const within = (value, middle, half) => Math.max(middle - half, Math.min(middle + half, value));
    goal.x = within(goal.x, base.x, room * tan * camera.aspect);
    goal.z = within(goal.z, base.z, (room * tan) / Math.sin(layout.pitch));
    // With calm motion the camera jumps.
    const ease = dt && !calm() ? 1 - Math.exp(-dt * 5) : 1;
    for (const key of Object.keys(view)) view[key] += (goal[key] - view[key]) * ease;
    place(camera, view, layout.pitch);
  }

  /** Whoever asked him to come hears that he is there. */
  function arrive() {
    const done = arrived;
    going = null;
    arrived = null;
    done?.();
  }

  const self = {
    root,
    /** Whether Pip is on his way. */
    get walking() {
      return Boolean(going);
    },
    /** The house he stands by, or `start`. */
    get spot() {
      return going ?? spot;
    },
    /** For tests: him, and who is in the way. */
    get pip() {
      return pip;
    },
    get wolf() {
      return live.wolf;
    },
    get layout() {
      return layout;
    },
    /** A picture of another shape: the wood is laid out anew, and he stands where he stood. */
    resize() {
      const next = layoutFor(camera.aspect);
      if (next !== name) {
        name = next;
        layout = LAYOUTS[name];
        live.place(layout);
        wood.set(name, planting(layout, name, engine.preset === 'saver' ? 0.6 : 1), layout.pitch);
        build();
        // A screen that is turned while he walks: he is there at once.
        stand(going ?? spot);
        arrive();
      }
      measure();
      Object.assign(view, rest());
      look(0);
    },
    /**
     * How the houses look, what he carries, and which house has the light.
     * @param {{ houses: Record<string, 'before'|'after'>, things: string[], light: string|null }} journey
     */
    set({ houses: looks, things, light }) {
      carry(pip.bones, things);
      if (light === shown.light && Object.keys(looks).every((id) => looks[id] === shown.looks[id])) return;
      shown = { looks: { ...looks }, light };
      if (name) build();
    },
    /** Pip stands by this house, or at the start. @param {string} id */
    put(id) {
      going = null;
      arrived = null;
      follow = 0;
      stand(layout.points[id] ? id : 'start');
      if (name) {
        Object.assign(view, rest());
        look(0);
      }
    },
    /**
     * The wood comes on the picture: close to Pip for the start, else as a whole. From the start to the whole
     * wood the camera glides.
     * @param {boolean} start
     */
    enter(start) {
      const glide = root.visible && closeUp && !start;
      closeUp = start;
      root.visible = true;
      theatre.clear();
      theatre.background(background);
      theatre.lamp.intensity = 0;
      theatre.dark(0);
      const was = { ...view };
      self.resize();
      if (glide) {
        Object.assign(view, was);
        look(1 / 60);
      }
    },
    leave() {
      root.visible = false;
    },
    /**
     * Pip trots to the house of a tale, round everything, and says so when he is there.
     * @param {string} id @param {() => void} done
     */
    go(id, done) {
      const way = route(layout.points, layout.pieces, spot, id);
      arrived = done;
      if (!way.length) {
        stand(id);
        arrived = null;
        done();
        return;
      }
      going = id;
      pip.setPose(null);
      posing = 0;
      legs.go(way, facing(id), PACE);
    },
    /** A second tap: he goes on, faster. */
    hurry() {
      legs.pace(HURRY);
    },
    /** Something has changed at a house: a little cloud and a cheer. @param {string} id */
    celebrate(id) {
      const house = layout.houses[id];
      if (!house) return;
      if (!calm()) dust.at(house[0], house[1] + 1, 8, 2.4, 0.4, 2.4);
      pip.setPose('cheer');
      posing = 2.6;
      sound('soft');
    },
    /** Somebody behind this door snores: z's by the house for a while. @param {string} id */
    snore(id) {
      const house = layout.houses[id];
      const { zz } = houses[id];
      if (!house || !zz) return;
      glow.snores.set([[house[0] + zz[0], zz[1], house[1] + zz[2]]]);
      dozing = 4;
    },
    /** At a door where they sleep, the snoring is heard again and it takes him too. @param {string} id */
    yawn(id) {
      self.snore(id);
      pip.setPose('tired');
      posing = 2.6;
    },
    /** He waits at a door and wonders what is behind it. @param {boolean} on */
    wait(on) {
      if (on) {
        pip.setPose('think');
        sound('sniff');
      } else if (posing <= 0 && !going) pip.setPose(null);
    },
    /** Where the name of each house goes on the picture, in CSS pixels. */
    tags() {
      return Object.fromEntries(Object.entries(layout.houses).map(([id, [x, z]]) => {
        const at = theatre.onScreen(x, houses[id].tag[1], z + houses[id].tag[2]);
        return [id, { x: at.x, y: at.y }];
      }));
    },
    /**
     * A finger on the picture: what is nearest answers. Gives the name of a house, or what else was tapped.
     * @param {number} x @param {number} y
     */
    touch(x, y) {
      const list = [
        ...Object.entries(layout.houses).map(([id, [hx, hz]]) => ({ what: id, at: [hx, 1.1, hz + 0.5], r: houses[id].reach, run() {} })),
        ...live.things(),
        {
          what: 'pip',
          at: [legs.me.x, 0.55, legs.me.z],
          r: 0.6,
          run() {
            if (going) return;
            pip.poke(1);
            pip.hop(0.12);
            sound('yip');
          },
        },
      ];
      const hit = theatre.nearest(list, x, y);
      hit?.run();
      return hit?.what ?? null;
    },
    /** @param {number} dt */
    update(dt) {
      t += dt;
      legs.update(dt, calm());
      pip.setCalm(calm());
      pip.update(dt);
      dust.update(dt);
      if (dozing > 0) {
        dozing -= dt;
        if (dozing <= 0) glow.snores.set([]);
      }
      if (posing > 0) {
        posing -= dt;
        if (posing <= 0) pip.setPose(null);
      }
      if (going && !legs.going) {
        spot = going;
        arrive();
      }
      wood.update(t, calm());
      live.update(dt, t);
      glow.update(t, calm());
      look(dt);
    },
  };
  root.visible = false;
  return self;
}
