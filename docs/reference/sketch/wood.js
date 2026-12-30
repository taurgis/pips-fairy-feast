/** @file Concept A, één bos: alle sprookjes gebeuren op één plek, en wat Pip in het ene krijgt, is in het volgende nodig. */
import { CatmullRomCurve3, Group, Vector3 } from 'three';
import { createWorld, pipActor, wolfActor } from './base.js';
import { assepoester, bakster, beer, big, goudlokje } from './beasts.js';
import { cakeHouse, castle, cottage, pine, strawHouse, tree } from './houses.js';
import { at, ball, block, rod, solid } from './make.js';
import { oma, roodkapje } from './people.js';
import { ribbon, sky } from './places.js';
import { walker } from './walk.js';

const HALTS = {
  oma: { at: [-5.7, 1.0], label: 'Grootmoeder', look: { x: -5.4, y: 1.3, z: 0.4, w: 7, h: 5 } },
  big: { at: [-2.75, 0.75], label: 'Biggetjes', look: { x: -0.1, y: 1.3, z: -0.6, w: 6.6, h: 4.5 } },
  beer: { at: [5.6, 0.9], label: 'Beren', look: { x: 5.7, y: 1.3, z: -0.2, w: 7, h: 5 } },
  koek: { at: [-4.4, -5.6], label: 'Koekenhuis', look: { x: -4.4, y: 1.3, z: -6.6, w: 7, h: 5 } },
  slot: { at: [3.1, -6.6], label: 'Kasteel', look: { x: 3.2, y: 2.5, z: -8.4, w: 8, h: 7 } },
};
const GOAL = { oma: 'grootmoeder', big: 'de biggetjes', beer: 'de beren', koek: 'het koekenhuis', slot: 'het kasteel' };
const ORDER = ['oma', 'big', 'beer', 'koek', 'slot'];
const TEXT = {
  oma: ['Roodkapje is uit. Maar de wolf sliep op grootmoeders koude vloer, en nu kriebelt zijn neus.', 'een zakdoek voor de wolf'],
  big: ['De wolf wil gewoon dag zeggen. Maar hij is verkouden, en stro kriebelt. Wrijf over zijn neus.', ''],
  big2: ['HATSJOE! Daar ging het huis. “Sorry”, snotterde de wolf. Pip had gelukkig nog een zakdoek van grootmoeder.', 'de hamer van de biggetjes'],
  beer: ['Goudlokje zat op het kleinste stoeltje. Krak! Met de hamer van de biggetjes maakten ze het samen weer heel.', 'een pan warme pap'],
  koek: ['De oude vrouw bakte altijd te veel, want niemand kwam ooit eten. Hans en Grietje wel. En de pap ging mee op tafel.', 'een pompoen uit haar tuin'],
  slot: ['Van die pompoen kwam een koets. Assepoester danste, en het hele bos mocht mee. Tot de klok twaalf sloeg. Slaap lekker.', ''],
};

export function wood(view, ui, sound) {
  const w = createWorld(view, { sky: '#bfe3e6', pitch: 0.5 }); const { scene } = w;
  scene.add(sky(['#f9d9a8', '#fbe9c4', '#dff0e6'], -24));
  const still = [ball([0, -0.6, -3], [30, 0.6, 22], '#86c065', null, null, [48, 16])]; const plain = []; const h = [];
  const line = (pts, wide = 0.55) => plain.push(...ribbon(pts, wide, '#ecd4a0'));
  line([[-8.5, 1.9], [-7, 1.75], [-5.7, 1.6], [-4, 1.5], [-2.2, 1.2], [-0.8, 0.95], [0.55, 0.9], [2.2, 1.1], [3.8, 1.5], [5.6, 1.5], [7.2, 1.3], [9, 0.6]]);
  line([[-2.2, 1.2], [-2.75, 0.2], [-2.9, -1.2], [-3.0, -2.6], [-3.3, -3.9], [-4.4, -5.0], [-6, -5.4]], 0.45); line([[-3.3, -3.9], [-1.8, -4.8], [0, -5.2], [1.6, -5.6], [3.1, -6.0], [3.15, -7.3]], 0.45);
  const put = (list, x, z) => { for (const g of list) { g.translate(x, 0, z); h.push(g); } };
  for (const [x, z, s, k] of [[-8.6, -1.4, 1.2, 0], [-9.4, 0.6, 1.1, 1], [-8.4, -4.6, 1.3, 1], [-7.6, -8.4, 1.2, 0], [-1.6, -7.6, 1, 2], [-0.4, -9, 1.2, 0], [0.4, -7.9, 0.9, 1], [7.4, -5, 1.2, 0], [8.8, -2.6, 1.3, 2], [9, -7.6, 1.4, 1], [7, -9.6, 1.3, 0], [-3.4, -10.6, 1.4, 1], [-5.6, -11, 1.3, 2], [8.6, 0.2, 1, 1], [-10.6, -3, 1.4, 2], [10.6, -4.6, 1.4, 0], [-11, -7, 1.4, 0], [11, -9, 1.5, 1], [0.8, -12, 1.4, 2], [-1.3, -11.6, 1.5, 0]]) put(tree(s, k), x, z);
  for (const [x, z, s] of [[-7.4, -3.2, 1], [-6.4, -9.4, 1.1], [-2, -9.6, 1.1], [5.9, -4.4, 0.85], [6.8, -7.2, 1.1], [-9.6, -9.6, 1.3], [5.8, -11.4, 1.2], [9.9, -1, 1], [-0.7, -6.2, 0.7]]) put(pine(s), x, z);
  let seed = 3; const rnd = (a, b) => { seed = (seed * 16807) % 2147483647; return a + (b - a) * (seed / 2147483647); };
  for (let i = 0; i < 90; i++) { const x = rnd(-9, 9); const z = rnd(-9, 4.4); for (const d of [-0.05, 0, 0.05]) h.push(ball([x + d, 0.06, z], [0.022, 0.1, 0.022], '#5fae4a')); }
  for (let i = 0; i < 26; i++) { const x = rnd(-9, 9); const z = rnd(1.9, 4.2); h.push(rod([x, 0.12, z], 0.014, 0.24, '#4f9a45'), ball([x, 0.27, z], [0.075, 0.055, 0.075], ['#ff7d92', '#ffffff', '#b58be8', '#ffb347'][i % 4])); }
  // Een heuvel onder het kasteel, en het pompoenveldje bij het koekenhuis.
  h.push(ball([3.1, -0.5, -9.2], [4, 1.0, 2.6], '#7db75e', null, null, [30, 12]));
  for (const [x, z, s] of [[-2.5, -6.3, 0.26], [-2.1, -6.0, 0.2], [-2.9, -5.9, 0.18]]) h.push(ball([x, s * 0.8, z], [s * 1.2, s * 0.9, s * 1.1], '#ee8a2d'), rod([x, s * 1.75, z], 0.03, 0.12, '#5a8a3c'));
  scene.add(solid(still), solid(h, plain));

  // Huizen
  const omaHuis = cottage({ door: '#2f8f8a' }); const hout = cottage({ wall: '#c78a52', top: '#8d5a35', under: '#744827', door: '#e2a43b', beam: '#744827', w: 1.7 }); const steen = cottage({ wall: '#cf6a52', top: '#5f7f93', under: '#4c6a7c', door: '#fff0d6', beam: '#7a3a2c', w: 1.8, brick: true });
  const stro = strawHouse(); const beren = cottage({ wall: '#b98656', top: '#5c9a55', under: '#4a8346', door: '#6fb7dd', beam: '#7a5136', w: 2.3 }); const koek = cakeHouse(); const slot = castle();
  at(omaHuis, -5.6, 0, -1.3); at(stro, -1.5, 0, -1.3); at(hout, 1.1, 0, -2.3); at(steen, 3.3, 0, -2.5); at(beren, 6.1, 0, -1.3); at(koek, -4.6, 0, -7.6); at(slot, 3.15, 0.36, -9.2); koek.scale.setScalar(1.1); slot.scale.setScalar(1.05);
  for (const g of [omaHuis, stro, hout, steen, beren, koek, slot]) scene.add(g);
  const lit = { oma: [omaHuis], big: [hout, steen], beer: [beren], koek: [koek], slot: [slot] };

  // Wie er woont
  const pip = pipActor(1.05); const wolf = wolfActor(1.5); const rood = roodkapje(); const gran = oma(); const gold = goudlokje(); const as = assepoester(); const old = bakster();
  const pigs = [big('#e2a43b', 0.86), big('#3f8f8a', 0.86), big('#c9506a', 0.86)]; const bear = beer(1.1); const cub = beer(0.68, '#6fb7dd');
  for (const a of [pip, wolf, rood, gran, gold, as, old, ...pigs, bear, cub]) scene.add(a.group);
  const go = { pip: walker(pip, { fox: true, speed: 3 }), wolf: walker(wolf, { fox: true, speed: 3 }), rood: walker(rood), oma: walker(gran), gold: walker(gold), as: walker(as), old: walker(old) };
  const set = (g, x, z, turn = 0) => { g.group.position.set(x, 0, z); g.group.rotation.y = turn; };
  go.pip.put(-4.5, 1.75, 0.2); go.rood.put(-5.45, 0.9, 0.25); go.oma.put(-6.6, 0.6, 0.3); go.wolf.put(1.15, 0.0, -1.0); go.gold.put(5.0, 0.35, 0.5); go.old.put(-5.55, -5.9, 0.2); go.as.put(2.3, -7.0, 0.2);
  set(pigs[0], -1.35, -0.5, 0.3); set(pigs[1], 2.35, -1.0, -0.3); set(pigs[2], 3.8, -1.05, -0.2); set(bear, 7.25, 0.25, -0.4); set(cub, 6.3, 0.75, -0.2);
  // Het stoeltje van Beertje: eerst stuk, dan heel.
  const chair = new Group(); const leg = solid([rod([0, 0, 0], 0.035, 0.34, '#d9a550')]); chair.add(solid([block([0, 0.34, 0], [0.44, 0.07, 0.4], '#e8687c', 0.03), block([0, 0.62, -0.17], [0.44, 0.5, 0.06], '#d9a550', 0.03), rod([0.17, 0.17, 0.14], 0.035, 0.34, '#d9a550'), rod([-0.17, 0.17, -0.14], 0.035, 0.34, '#d9a550'), rod([0.17, 0.17, -0.14], 0.035, 0.34, '#d9a550')]), leg); scene.add(chair); chair.position.set(5.55, 0, 1.15);
  let mended = 0; let mendTo = 0;
  const coach = new Group(); coach.add(solid([ball([0, 0.62, 0], [0.72, 0.56, 0.6], '#ee8a2d'), ...[-0.42, 0, 0.42].map((x) => ball([x, 0.62, 0.05], [0.3, 0.575, 0.6], '#f59b3f')), block([0, 0.62, 0.6], [0.42, 0.5, 0.1], '#fff0c9', 0.1), rod([0, 1.22, 0], 0.06, 0.24, '#5a8a3c'), ...[[-0.5, 0.45], [0.5, 0.45], [-0.5, -0.4], [0.5, -0.4]].map(([x, z]) => rod([x, 0.2, z], 0.21, 0.07, '#ffd24d', { axis: 'z' }))])); scene.add(coach); coach.position.set(4.6, 0.12, -6.6); coach.visible = false;

  let here = 'oma'; let far = true; let tickle = 0; let sneezed = false; let busy = false; let soft = 0; const seen = new Set(['oma']);
  const wide = () => { far = true; const tall = view.camera.aspect < 1.15; w.box(tall ? { x: 0, y: 1.2, z: -3.6, w: 17.6, h: 15, p: 0.66 } : { x: 0, y: 1.3, z: -3.4, w: 16.5, h: 11.6, p: 0.55 }); };
  const say = (key) => ui.say(TEXT[key][0], TEXT[key][1] && `Pip neemt mee: ${TEXT[key][1]}.`);
  const nextOf = () => ORDER[ORDER.indexOf(here) + 1];
  function marks() { ui.marks(Object.entries(HALTS).map(([key, q]) => { const y = key === 'slot' ? 1.6 : 2.4; const [x, z] = key === 'slot' ? [3.15, -9.2] : key === 'koek' ? [-4.6, -7.6] : key === 'oma' ? [-5.6, -1.3] : key === 'big' ? [1.1, -2.3] : [6.1, -1.3]; return { key, text: q.label, p: [x, y, z], on: far && key !== here, hint: key === nextOf(), run: () => visit(key) }; })); }
  const NODE = { oma: [-2.2, 1.2], big: [-2.2, 1.2], beer: [2.2, 1.1], koek: [-3.3, -3.9], slot: [-3.3, -3.9] };
  function way(from, to) {
    const mid = { oma: [], big: [], beer: [], koek: [[-2.75, 0.2], [-2.95, -2.2]], slot: [[-2.75, 0.2], [-2.95, -2.2]] };
    const up = (k) => (k === 'koek' ? [...mid.koek, NODE.koek, [-4.1, -4.8]] : k === 'slot' ? [...mid.slot, NODE.slot, [-1.8, -4.8], [0, -5.2], [1.6, -5.6]] : k === 'beer' ? [[2.2, 1.1], [3.8, 1.5]] : []);
    if ((from === 'koek' && to === 'slot') || (from === 'slot' && to === 'koek')) { const p = [NODE.koek, [-1.8, -4.8], [0, -5.2], [1.6, -5.6]]; return from === 'koek' ? p : p.reverse(); }
    const out = up(from).reverse(); const inn = up(to); const low = (k) => k === 'koek' || k === 'slot';
    return [...out, ...(low(from) || low(to) ? [[-2.2, 1.2]] : (from === 'oma' || to === 'oma') ? [[-3, 1.35], [-1, 1.0]].sort((a, b) => (from === 'oma' ? a[0] - b[0] : b[0] - a[0])) : []), ...inn];
  }
  const PIP_AT = { oma: [-4.5, 1.75], big: [-2.75, 0.75], beer: [4.3, 1.55], koek: [-3.6, -5.35], slot: [3.35, -6.1] };
  function visit(key) {
    if (busy) return; busy = true; sound.play('yip'); ui.actions([]); far = false; marks();
    const pts = [...way(here, key), key === 'big' && view.camera.aspect < 1.15 ? [-1.85, 1.35] : PIP_AT[key]]; const long = new CatmullRomCurve3([[go.pip.me.x, go.pip.me.z], ...pts].map(([x, z]) => new Vector3(x, 0, z)), false, 'centripetal').getLength();
    ui.say(`Pip loopt naar ${{ oma: 'grootmoeder', big: 'de drie biggetjes', beer: 'het huis van de beren', koek: 'het koekenhuis', slot: 'het kasteel' }[key]}…`);
    go.pip.go(pts, 0.35, Math.max(3.2, long / 3.2)); for (const n of lit[here]) n.panes?.set(false); if (here === 'big' && key !== 'big') stro.build();
    here = key; seen.add(key); w.later(0.5, () => { const { look } = HALTS[key]; const tall = view.camera.aspect < 1.15; w.box({ ...look, p: key === 'koek' || key === 'slot' ? 0.5 : 0.3, w: tall ? look.w * 0.86 : look.w }); });
    const wait = () => { if (go.pip.going) { w.later(0.1, wait); return; } arrive(key); }; w.later(0.4, wait);
  }
  function arrive(key) {
    busy = false; for (const n of lit[key]) n.panes?.set(true); sound.play('soft');
    if (key === 'oma') { say('oma'); rood.wave(); gran.do('laugh'); }
    if (key === 'big') { sneezed = false; tickle = 0; go.wolf.put(1.15, 0.0, -1.0); say('big'); wolf.setPose('wave'); pigs[0].wave(); pigs[0].hop(); }
    if (key === 'beer') { say('beer'); gold.do('point'); bear.nod(); w.later(0.8, () => { mendTo = 1; sound.play('rattle'); }); w.later(2, () => { cub.hop(0.3); gold.do('jump'); sound.play('giggle'); pip.setPose('cheer'); w.later(1.5, () => pip.setPose(null)); }); }
    if (key === 'koek') { say('koek'); old.wave(); w.later(1.6, () => old.do('laugh')); pip.setPose('think'); w.later(2, () => pip.setPose(null)); }
    if (key === 'slot') { say('slot'); coach.visible = true; sound.play('pop'); as.do('twirl'); go.as.spin(1.3); w.later(1.7, () => as.wave()); pip.setPose('cheer'); w.later(1.5, () => pip.setPose(null)); }
    back();
  }
  const back = () => { const n = nextOf(); ui.actions([...(n && (here !== 'big' || sneezed) ? [{ text: `Naar ${GOAL[n]}`, main: true, run: () => visit(n) }] : []), { text: 'Het hele bos', run: home }]); if (here === 'big' && !sneezed) ui.actions([{ text: 'Het hele bos', run: home }]); };
  function home() { wide(); marks(); ui.actions([]); ui.say('Elk huis in het bos is een sprookje. Tik op een huis.'); }
  /** Het spelletje: wrijven over zijn neus tot hij niest. De vinger doet wat het stro doet. */
  function rub(amount) {
    if (here !== 'big' || far || busy || sneezed) return; tickle += amount; soft = 0.3; wolf.setPose('think'); stro.shake = Math.min(1, tickle);
    if (tickle > 0.15 && !w.sniffed) { w.sniffed = true; sound.play('sniff'); w.later(0.7, () => { w.sniffed = false; }); }
    if (tickle >= 1) sneeze();
  }
  function sneeze() {
    sneezed = true; sound.play('hatsjoe'); wolf.setPose(null); wolf.hop(0.16); ui.shout('HATSJOE!');
    w.later(0.18, () => { stro.shake = 0; stro.blow(1); pigs[0].gasp(); pigs[0].hop(0.45); pigs.slice(1).forEach((p) => p.gasp()); pip.hop(0.2); });
    w.later(1.3, () => { wolf.setPose('oops'); say('big2'); back(); sound.play('soft'); }); w.later(2.2, () => { pigs.forEach((p, i) => w.later(i * 0.15, () => p.hop(0.25))); sound.play('giggle'); }); w.later(3.2, () => wolf.setPose(null));
  }
  let rubbing = null;
  const tip = new Vector3(); const nose = () => { wolf.bones.head.localToWorld(tip.set(0, 0.17, 0.62)); return w.spot(tip.x, tip.y, tip.z); };
  w.movers.push((dt, t) => {
    for (const k of Object.values(go)) k.update(dt, w.calm);
    for (const a of [pip, wolf, rood, gran, gold, as, old, ...pigs, bear, cub]) a.update(dt);
    stro.update(dt, t); for (const l of Object.values(lit).flat()) l.panes?.update(dt);
    soft = Math.max(0, soft - dt); if (!soft && !sneezed && tickle > 0) { tickle = Math.max(0, tickle - dt * 0.25); stro.shake = tickle; if (wolf.pose === 'think') wolf.setPose(null); }
    mended += (mendTo - mended) * (1 - Math.exp(-dt * 4)); leg.position.set(-0.17 - (1 - mended) * 0.35, 0.17 - (1 - mended) * 0.13, 0.14 + (1 - mended) * 0.2); leg.rotation.z = (1 - mended) * 1.4; chair.rotation.z = (1 - mended) * 0.22;
    marks2();
  });
  let shown = 0; function marks2() { shown += 1; if (shown % 2 === 0) ui.place(w); }
  return Object.assign(w, {
    name: 'wood', actors: { pip, wolf }, visit, rub,
    enter() { wide(); w.box({}, true); marks(); home(); },
    resize() { if (far) { wide(); w.box({}, true); } },
    down(x, y) { rubbing = [x, y]; if (here === 'big' && !far && !sneezed) { const n = nose(); if (Math.hypot(n.x - x, n.y - y) < 130) rub(0.16); } },
    move(x, y) { if (!rubbing) return; const n = nose(); const d = Math.hypot(x - rubbing[0], y - rubbing[1]); if (Math.hypot(n.x - x, n.y - y) < 140) rub(Math.min(0.06, d / 700)); rubbing = [x, y]; },
    up() { rubbing = null; }, ring() { return here === 'big' && !far && !busy && !sneezed ? { ...nose(), k: tickle } : null; },
    setCalm(v) { w.calm = v; pip.setCalm(v); wolf.setCalm(v); for (const a of [rood, gran, gold, as, old, ...pigs, bear, cub]) a.calm = v; },
  });
}

