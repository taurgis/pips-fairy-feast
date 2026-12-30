/** @file Het toneel: camera, licht, wie waar staat op elk blad, en wat er gebeurt als je iets aantikt. */
import { Color, Group, Mesh, MeshBasicMaterial, PerspectiveCamera, Scene, SphereGeometry, Vector3, WebGLRenderer } from 'three';
import { createPip } from 'pips-engine/fox/Pip.js';
import { TRAVEL } from 'pips-engine/fox/travel-moves.js';
import { addLights } from 'pips-engine/look/lights.js';
import { installFreshShade } from 'pips-engine/look/materials.js';
import { puffs, walker } from './walk.js';
import { sheets } from './sheets.js';
import { bos, huis, kamer, mand } from './places.js';
import { mama, oma, roodkapje } from './people.js';
import { createWolf } from './wolf.js';
import { ball, clamp, ease, shadow, solid } from './make.js';

const PI = Math.PI;

export function createStage(canvas, sound) {
  installFreshShade();
  const renderer = new WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: navigator.webdriver === true, powerPreference: 'low-power' });
  const scene = new Scene(); scene.background = new Color('#bfe6ee');
  const sun = addLights(scene); const sky = scene.children.find((c) => c.isHemisphereLight); sky.groundColor.set('#bd9f9c'); // warmer schaduw: een gezicht dat zich omdraait mag niet donker worden
  const camera = new PerspectiveCamera(30, 1, 0.1, 80);
  const places = { huis: huis(), bos: bos(), kamer: kamer() };
  for (const p of Object.values(places)) { p.group.visible = false; scene.add(p.group); }

  const pip = createPip({ preset: 'balanced', steady: true, travel: TRAVEL }); pip.group.scale.setScalar(1.12);
  const pipShadow = shadow(0.42, 0.5); pip.group.add(pipShadow);
  const wolf = createWolf(); wolf.group.add(shadow(0.42, 0.5));
  const rood = roodkapje(); const mam = mama(); const gran = oma();
  const basket = mand();
  for (const a of [pip, wolf, rood, mam, gran]) scene.add(a.group);
  // Koek op een bord, in vier stukken
  const plate = new Group();
  plate.add(solid([ball([0, 0.02, 0], [0.42, 0.03, 0.42], '#fff8ea')]));
  const pieces = [0, 1, 2, 3].map((i) => { const a = (i + 0.5) * PI / 2; const s = solid([ball([Math.cos(a) * 0.15, 0.12, Math.sin(a) * 0.15], [0.14, 0.11, 0.14], '#d9984f'), ball([Math.cos(a) * 0.15, 0.2, Math.sin(a) * 0.15], [0.115, 0.05, 0.115], '#fff3e2'), ball([Math.cos(a) * 0.14, 0.26, Math.sin(a) * 0.14], 0.035, '#d8262f')]); plate.add(s); return s; });
  scene.add(plate);
  const actors = { pip, wolf, rood, mama: mam, oma: gran };

  const go = { pip: walker(pip, { fox: true, speed: 1.8 }), wolf: walker(wolf, { fox: true, speed: 1.9 }), rood: walker(rood, { speed: 1.4 }), mama: walker(mam, { speed: 1.4 }), oma: walker(gran, { speed: 1.1 }) };
  const cloud = puffs(scene, () => new Mesh(new SphereGeometry(1, 12, 9), new MeshBasicMaterial({ color: '#fff6e0', transparent: true, opacity: 0.85 })));
  for (const [who, w] of Object.entries(go)) actors[who].onLand = () => { if (!calm) cloud.at(w.me.x, w.me.z, 5, who === 'wolf' ? 1.5 : 0.9, w.me.y); };

  let calm = false; let t = 0; let since = 0; let page = -1; let place = null; let cues = []; let starts = []; let ends = []; let slicing = null; let bites = [];
  /** Wanneer zin `n` van dit blad begint, plus `more` seconden, en hoe lang hij duurt. */
  const L = (n, more = 0) => (starts[n] ?? n * 3) + more; const long = (n) => (ends[n] ?? L(n, 2.4)) - L(n);
  const cam = { x: 0, y: 1.6, w: 7, h: 4 }; const camTo = { ...cam };
  const later = (when, run) => cues.push({ when, run });
  const box = (x, y, w, h) => { if (!calm || since === 0) Object.assign(camTo, { x, y, w, h }); };
  const seen = (a) => { const p = a.group.position; return [p.x, a === pip ? 0.9 : a === wolf ? 1.5 : 1.25 * a.group.scale.y, p.z + 0.2]; };
  const held = (who) => { for (const p of [rood, mam, gran]) p.held = null; who.hand.add(basket); who.held = basket; basket.position.set(0, -0.2, 0.02); basket.scale.setScalar(1.1); basket.visible = true; };
  const cake = (on) => { plate.visible = on; slicing = null; bites = []; pieces.forEach((p) => { p.visible = true; p.position.set(0, 0, 0); p.scale.setScalar(1); }); };
  const reset = () => {
    cues = []; cloud.clear(); cake(false);
    for (const a of Object.values(actors)) a.group.visible = false;
    for (const p of [rood, mam, gran]) { p.want = {}; Object.assign(p, { asleep: false, sit: false, held: null }); p.settle(); }
    places.kamer.stoel.visible = false; places.kamer.dim(1);
    for (const f of [pip, wolf]) { f.setPose(null); f.look(null); }
    wolf.muts(false); basket.koek.visible = true; held(rood);
    for (const f of [...places.huis.flowers, ...places.bos.flowers]) { f.userData.gone = 0; f.userData.wait = 0; f.visible = true; f.scale.setScalar(1); f.userData.x ??= f.position.x; f.userData.z ??= f.position.z; f.position.set(f.userData.x, 0, f.userData.z); }
  };
  /** Een bloem gaat eerst naar de hand die plukt, en dan het mandje in. */
  function pluck(f, wait = 0) { if (f.userData.gone || f.userData.wait) return; f.userData.wait = wait; f.userData.slow = wait > 0; if (!wait) { f.userData.gone = 0.001; sound.play('pop'); } }
  const cut = (from, s) => { slicing = { t: -from, long: s }; };
  /** Een stuk koek gaat op, met een hap. */
  function eat(i, who) { who?.do('eat'); bites.push({ p: pieces[i], t: 0 }); sound.play('munch'); }
  const play = sheets({ pip, wolf, rood, mam, gran, go, later, box, L, long, places, held, basket, plate, sound, pluck, cut, eat, cake, seen });

  function show(next, lineStarts, instant = false, cover = false, lineEnds = []) {
    starts = lineStarts; ends = lineEnds;
    const name = ['huis', 'huis', 'bos', 'bos', 'kamer', 'kamer', 'kamer', 'kamer'][next];
    page = next; since = 0; place = places[name];
    for (const p of Object.values(places)) p.group.visible = p === place;
    reset(); play[next](cover); cues.sort((x, y) => x.when - y.when);
    if (cover) box(0.35, 1.35, 5.6, 5.2);
    Object.assign(cam, camTo); if (!cover && !calm) { cam.w *= 1.07; cam.h *= 1.07; }
    scene.background.set(name === 'kamer' ? '#5f5475' : '#bfe6ee');
  }

  // Aantikken: iedereen antwoordt.
  const v = new Vector3();
  /** Dichtstbijzijnde ding onder of vlak bij de vinger: een vinger hoeft niet te mikken. */
  function touch(px, py) {
    const { width, height } = canvas.getBoundingClientRect();
    const targets = [];
    const add = (what, x, y, z, r, run) => { v.set(x, y, z).project(camera); if (Math.abs(v.x) < 1.1 && v.z < 1) { const unit = height / (2 * Math.tan((camera.fov * PI) / 360) * camera.position.distanceTo(new Vector3(x, y, z))); targets.push({ what, d: Math.hypot((v.x + 1) / 2 * width - px, (1 - v.y) / 2 * height - py) / Math.max(24, r * unit), run }); } };
    const g = (a, h, r, what, run) => a.group.visible && add(what, a.group.position.x, a.group.position.y + h, a.group.position.z, r, run);
    g(pip, 0.75, 0.75, 'pip', () => { pip.poke(true); pip.hop(0.12); sound.play('yip'); });
    if (page === 7 && wolf.group.visible) g(wolf, 0.6, 1, 'wolf', () => { sound.play('snore'); });
    else if (page === 4 || page === 5) { add('oren', -2.7, 2.75, -1.95, 0.5, () => { wolf.perk(); wolf.hop(0.05); sound.play('pop'); }); add('wolf', -2.7, 1.9, -1.8, 0.65, () => { wolf.poke(true); sound.play('growl'); }); }
    else g(wolf, 1.2, 1.05, 'wolf', () => { if (go.wolf.going) return; wolf.poke(true); wolf.setPose('wave'); sound.play('growl'); });
    g(rood, 1.25, 0.75, 'rood', () => { if (page === 7) { rood.want.headR = -(rood.want.headR ?? 0.3) || 0.3; sound.play('soft'); } else { rood.do(rood.doing === 'jump' ? 'laugh' : 'jump'); sound.play('giggle'); } });
    g(mam, 1.7, 0.9, 'mama', () => { mam.wave(); sound.play('soft'); });
    if (page !== 5 || places.kamer.open > 0.5) g(gran, 1.5, 0.85, 'oma', () => { gran.do('laugh'); sound.play('giggle'); });
    if (place === places.kamer) {
      add('kast', 3.75, 1.7, -1.8, 1.3, () => { if (page === 5 && places.kamer.open < 0.5) { places.kamer.rattle(); sound.play('rattle'); } else { places.kamer.door(places.kamer.open > 0.5 ? 0 : 1); sound.play('door'); } });
      add('lamp', -0.75, 1.35, -2.4, 0.5, () => { places.kamer.night(places.kamer.dark > 0.5 ? 0 : 1); sound.play('click'); });
      if (plate.visible) add('koek', plate.position.x, 0.2, plate.position.z, 0.55, () => { const p = pieces.findIndex((q) => q.visible); if (p >= 0) eat(p); else cake(true); });
    } else for (const f of place.flowers) if (!f.userData.gone) add('bloem', f.userData.x, 0.42, f.userData.z, 0.35, () => pluck(f));
    const hit = targets.filter((q) => q.d < 1).sort((a, b) => a.d - b.d)[0];
    hit?.run(); return hit?.what ?? null;
  }

  const handAt = new Vector3(); const bag = new Vector3();
  function flying(f, dt) {
    const u = f.userData;
    if (u.wait) { u.wait -= dt; if (u.wait <= 0) { u.wait = 0; u.gone = 0.001; sound.play('pop'); } return; }
    if (!u.gone || !f.visible) return;
    u.gone += dt; rood.arms[1].hand.getWorldPosition(handAt); if (basket.visible) basket.getWorldPosition(bag); else rood.head.getWorldPosition(bag);
    const stay = u.slow ? 1.05 : 0; const a = u.slow ? ease(u.gone / 0.22) : 0; const b2 = ease((u.gone - stay) / 0.6);
    const x = u.x + (handAt.x - u.x) * a; const y = (handAt.y - 0.24) * a; const z = u.z + (handAt.z + 0.06 - u.z) * a;
    f.position.set(x + (bag.x - x) * b2, y + (bag.y - y) * b2 + Math.sin(b2 * PI) * 0.5, z + (bag.z - z) * b2); f.scale.setScalar(1 - b2 * 0.6); f.rotation.z = b2 * 2.2 + (u.slow ? -0.25 * a * (1 - b2) : 0);
    if (u.gone >= stay + 0.6) { f.visible = false; rood.hop(0.03); }
  }
  function frame(dt, draw = true) {
    t += dt; since += dt;
    while (cues.length && since >= cues[0].when) cues.shift().run();
    for (const [who, w] of Object.entries(go)) if (actors[who].group.visible) w.update(dt, calm);
    // Snuivende neus en gaap: het tempo van Pip zelf.
    for (const a of Object.values(actors)) if (a.group.visible) a.update(dt);
    for (const f of [pip, wolf]) if (f.landed !== f.was) { if (f.was !== undefined && f.group.visible) f.onLand(); f.was = f.landed; }
    place.update(t, calm, dt);
    const dark = place === places.kamer ? places.kamer.dark : 0;
    sun.intensity = 2.35 - 1.75 * dark; sky.intensity = 1.7 - 0.98 * dark;
    for (const f of place.flowers ?? []) flying(f, dt);
    if (slicing) { slicing.t += dt; const n = Math.floor(clamp(slicing.t / slicing.long) * 2); pieces.forEach((p, i) => { const q = (i + 0.5) * PI / 2; const off = n > (i % 2 ? 0 : 1) || n === 2 ? 0.07 : 0; const k2 = 1 - Math.exp(-dt * 14); p.position.x += (Math.cos(q) * off - p.position.x) * k2; p.position.z += (Math.sin(q) * off - p.position.z) * k2; }); }
    for (const q of bites) { q.t += dt; const k2 = ease(q.t / 0.5); q.p.position.y = k2 * 0.5; q.p.scale.setScalar(Math.max(0.001, 1 - k2)); if (q.t > 0.5) q.p.visible = false; }
    cloud.update(dt);
    const c = 1 - Math.exp(-dt * 1.5);
    for (const key of Object.keys(cam)) cam[key] += (camTo[key] - cam[key]) * c;
    const tan = Math.tan((camera.fov * PI) / 360); const far = Math.max(cam.h / 2 / tan, (cam.w * (camera.aspect < 1.3 ? 1.12 : 1)) / 2 / tan / camera.aspect);
    const sway = calm ? 0 : Math.sin(t * 0.22) * 0.12;
    camera.position.set(cam.x + sway, cam.y + far * 0.16, far + 0.6); camera.lookAt(cam.x, cam.y, 0.2);
    if (draw) renderer.render(scene, camera);
  }
  return {
    show, touch, frame, actors, camera, renderer, places,
    setCalm(v2) { calm = v2; pip.setCalm(v2); wolf.setCalm(v2); for (const p of [rood, mam, gran]) p.calm = v2; },
    say(who, s) { const a = actors[who]; if (a && a !== pip && a !== wolf) a.say(s); },
    /** Hoe luid de stem nu is, 0 tot 1: monden en handen gaan daarop mee. */
    loud(who, v2) { const a = actors[who]; if (a === pip || a === wolf) { if (v2 > 0.2) a.say(0.12); } else a?.loud(v2); },
    size(w, h) { renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, w * h > 5e5 ? 1.5 : 2)); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); },
  };
}
