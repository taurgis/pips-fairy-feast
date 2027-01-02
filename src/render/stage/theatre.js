/**
 * @file The stage that every tale plays on: the light, the camera that frames what matters, the cues that
 * fire at their moment in the story, and what a finger is nearest to. It knows no tale.
 */

import { PointLight, Vector3 } from 'three';
import { stillFlames } from '../figures/pumpkin.js';

/** A longer lens than the engine's own, as the approved trial had. */
const FOV = 30;
/** How far a tale looks; the wood looks further and says so itself. */
const FAR = 80;
/** How fast the camera goes to what it has to frame. */
const FOLLOW = 1.5;
/** How far the camera looks down, unless a place asks otherwise. */
const SLANT = 0.16;
/** A finger counts as on a thing within its radius, and never within less than this many pixels. */
const FINGER = 24;
/** A picture narrower than this, a phone upright, takes the closer framing where a moment has one. */
const TALL = 1.3;
/**
 * With calm motion the camera never glides: it stands, and jumps once the story leaves the picture. How much
 * of the new framing may be out of sight, while it still moves and once it has stood for a moment, and how
 * much smaller it may be.
 */
const OUT = { going: 0.3, stood: 0.08 };
const STOOD = 0.25;
const SMALLER = 0.72;

/** @param {ReturnType<typeof import('./engine.js').createEngine>} engine */
export function createTheatre(engine) {
  const { camera, scene, sun, sky } = engine;
  camera.fov = FOV;
  camera.near = 0.1;
  camera.far = FAR;
  camera.updateProjectionMatrix();
  // A warm lamp for indoors. It is always in the scene, so that no material is made again for it.
  const lamp = new PointLight('#ffb65c', 0, 9, 1.4);
  scene.add(lamp);

  let calm = false;
  let t = 0;
  /** How far the camera looks down: its height over the middle, as a part of its distance. */
  let tilt = SLANT;
  let cues = [];
  const cam = { x: 0, y: 1.6, w: 7, h: 4 };
  /** What the camera has to keep in sight, and the closer framing of the same moment for a tall picture. */
  let wide = { ...cam };
  let near = null;
  const goal = () => (near && camera.aspect < TALL ? near : wide);
  /** The framing that was asked for last, and for how long already. */
  const asked = { ...cam, since: 0 };
  const point = new Vector3();
  const from = new Vector3();

  /** Puts the camera where `cam` says. */
  function place() {
    const tan = Math.tan((camera.fov * Math.PI) / 360);
    // A closer framing is measured to the edge; any other gets a margin in a tall picture.
    const margin = camera.aspect < TALL && !near ? 1.12 : 1;
    const far = Math.max(cam.h / 2 / tan, (cam.w * margin) / 2 / tan / camera.aspect);
    const sway = calm ? 0 : Math.sin(t * 0.22) * 0.12;
    camera.position.set(cam.x + sway, cam.y + far * tilt, far + 0.6);
    camera.lookAt(cam.x, cam.y, 0.2);
  }

  /** The camera jumps when too much of this framing is out of sight, or it is a close look. @param {typeof cam} to @param {number} dt */
  function jump(to, dt) {
    const same = Object.keys(cam).every((key) => asked[key] === to[key]);
    Object.assign(asked, to, { since: same ? asked.since + dt : 0 });
    const most = asked.since > STOOD ? OUT.stood : OUT.going;
    const out = (middle, size) => (Math.abs(to[middle] - cam[middle]) + (to[size] - cam[size]) / 2) / to[size];
    if (out('x', 'w') > most || out('y', 'h') > most || to.w < cam.w * SMALLER) Object.assign(cam, to);
  }

  return {
    scene,
    engine,
    lamp,
    /**
     * The same theatre for one stage of its own: what is put on it goes into `group`, which can be left out
     * of the picture as a whole.
     * @param {import('three').Object3D} group
     */
    stage(group) {
      scene.add(group);
      const own = Object.create(this);
      own.scene = group;
      return own;
    },
    /** The colour behind everything. @param {import('three').Color} colour */
    background(colour) {
      scene.background = colour;
    },
    get calm() {
      return calm;
    },
    setCalm(value) {
      calm = value;
      stillFlames(value);
    },
    /** A new page: nothing is left to happen. */
    clear() {
      cues = [];
      tilt = SLANT;
      if (camera.far !== FAR) {
        camera.far = FAR;
        camera.updateProjectionMatrix();
      }
    },
    /** Looks further down, where the ground itself has to be seen. @param {number} [much] */
    slant(much = SLANT) {
      tilt = much;
    },
    /** What happens at this moment of the story, in seconds from the start of the page. */
    later(when, run) {
      cues.push({ when, run });
      cues.sort((a, b) => a.when - b.when);
    },
    /**
     * What the camera has to keep in sight: the middle and how wide and high. With calm motion it only jumps there.
     * @param {number} x @param {number} y @param {number} w @param {number} h
     * @param {number[]} [tall] `[x, y, w, h]` closer in, for a picture that stands upright
     */
    box(x, y, w, h, tall) {
      wide = { x, y, w, h };
      near = tall ? { x: tall[0], y: tall[1], w: tall[2], h: tall[3] } : null;
    },
    /** Takes the framing at once; `from` zooms in from a little further off. */
    arrive(further = 1) {
      Object.assign(cam, goal());
      if (!calm) {
        cam.w *= further;
        cam.h *= further;
      }
      place();
    },
    /** How dark it is, from 0 to 1: the sun and the sky go down with it. */
    dark(k) {
      sun.intensity = 2.35 - 1.75 * k;
      sky.intensity = 1.7 - 0.98 * k;
    },
    /** @param {number} dt @param {number} at where the story is */
    update(dt, at) {
      t += dt;
      while (cues.length && at >= cues[0].when) cues.shift().run();
      const k = 1 - Math.exp(-dt * FOLLOW);
      const to = goal();
      if (calm) jump(to, dt);
      else for (const key of Object.keys(cam)) cam[key] += (to[key] - cam[key]) * k;
      place();
    },
    get time() {
      return t;
    },
    /** Where a point of the world is on the picture, in CSS pixels, and how many pixels one unit is there. */
    onScreen(x, y, z) {
      const { width, height } = engine.canvas.getBoundingClientRect();
      camera.updateMatrixWorld();
      point.set(x, y, z).project(camera);
      from.set(x, y, z);
      const unit = height / (2 * Math.tan((camera.fov * Math.PI) / 360) * camera.position.distanceTo(from));
      return {
        x: ((point.x + 1) / 2) * width,
        y: ((1 - point.y) / 2) * height,
        unit,
        seen: Math.abs(point.x) < 1.1 && point.z < 1,
      };
    },
    /**
     * The point of the world under a finger, on the upright plane at depth `z`: where a thing that is dragged
     * comes to.
     * @param {number} px @param {number} py @param {number} z
     */
    atDepth(px, py, z) {
      const { width, height } = engine.canvas.getBoundingClientRect();
      camera.updateMatrixWorld();
      point.set((px / width) * 2 - 1, 1 - (py / height) * 2, 0.5).unproject(camera).sub(camera.position);
      const far = (z - camera.position.z) / point.z;
      return [camera.position.x + point.x * far, camera.position.y + point.y * far, z];
    },
    /**
     * The thing nearest to a finger, or null: a finger never has to aim.
     * @param {{ at: number[], r: number, what: string, run(): void }[]} things
     */
    nearest(things, px, py) {
      let best = null;
      let least = 1;
      for (const thing of things) {
        const on = this.onScreen(thing.at[0], thing.at[1], thing.at[2]);
        if (!on.seen) continue;
        const d = Math.hypot(on.x - px, on.y - py) / Math.max(FINGER, thing.r * on.unit);
        if (d < least) {
          least = d;
          best = thing;
        }
      }
      return best;
    },
  };
}
