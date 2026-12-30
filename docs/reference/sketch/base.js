/** @file Wat de drie schetsen delen: licht, camera, wachtende gebeurtenissen en het aanwijzen van plekken op het scherm. */
import { Color, PerspectiveCamera, Scene, Vector3, WebGLRenderer } from 'three';
import { createPip } from 'pips-engine/fox/Pip.js';
import { TRAVEL } from 'pips-engine/fox/travel-moves.js';
import { addLights } from 'pips-engine/look/lights.js';
import { installFreshShade } from 'pips-engine/look/materials.js';
import { shadow } from './make.js';
import { createWolf } from './wolf.js';

export function createView(canvas) {
  installFreshShade();
  const renderer = new WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: navigator.webdriver === true, powerPreference: 'low-power' });
  const camera = new PerspectiveCamera(30, 1, 0.1, 120);
  return { renderer, camera, canvas, size(w, h) { renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, w * h > 5e5 ? 1.5 : 2)); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); } };
}

export function createWorld(view, { sky, pitch = 0.16 }) {
  const { camera, renderer, canvas } = view; const scene = new Scene(); scene.background = new Color(sky);
  const sun = addLights(scene); const hemi = scene.children.find((c) => c.isHemisphereLight); hemi.groundColor.set('#bd9f9c');
  const cam = { x: 0, y: 1.6, z: 0, w: 7, h: 4, p: pitch }; const to = { ...cam }; const v = new Vector3(); let cues = []; let t = 0;
  const w = {
    scene, sun, hemi, calm: false, get t() { return t; }, movers: [],
    /** Wat de camera laat zien: midden, breedte, hoogte, en hoe steil hij kijkt. */
    box(o, now) { Object.assign(to, o); if (now || w.calm) Object.assign(cam, to); },
    later(s, run) { cues.push({ at: t + s, run }); cues.sort((a, b) => a.at - b.at); }, clear() { cues = []; },
    /** Van de wereld naar beeldpunten van het canvas. */
    spot(x, y, z) { const r = canvas.getBoundingClientRect(); v.set(x, y, z).project(camera); return { x: (v.x + 1) / 2 * r.width, y: (1 - v.y) / 2 * r.height, on: v.z < 1 }; },
    frame(dt, draw = true) {
      t += dt; while (cues.length && cues[0].at <= t) cues.shift().run();
      for (const m of w.movers) m(dt, t);
      const c = 1 - Math.exp(-dt * 2); for (const k of Object.keys(cam)) cam[k] += (to[k] - cam[k]) * c;
      const tan = Math.tan((camera.fov * Math.PI) / 360); const far = Math.max(cam.h / 2 / tan, cam.w / 2 / tan / camera.aspect); const sway = w.calm ? 0 : Math.sin(t * 0.22) * 0.1;
      camera.position.set(cam.x + sway, cam.y + far * Math.sin(cam.p), cam.z + far * Math.cos(cam.p)); camera.lookAt(cam.x, cam.y, cam.z);
      if (draw) renderer.render(scene, camera);
    },
  };
  return w;
}
export function pipActor(scale = 1.12, extras) { const p = createPip({ preset: 'balanced', steady: true, travel: TRAVEL, ...(extras ? { extras } : {}) }); p.group.scale.setScalar(scale); p.group.add(shadow(0.42, 0.5)); return p; }
export function wolfActor(scale = 1.68) { const p = createWolf(); p.group.scale.setScalar(scale); p.group.add(shadow(0.42, 0.5)); return p; }
