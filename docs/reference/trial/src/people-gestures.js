/**
 * @file Wat de mensen met hun lijf zeggen. Een gebaar vraagt op elk moment waar het lijf wil zijn; de veren
 * van people-move.js brengen het daar. Voor elke grote beweging gaat hij eerst even de andere kant op.
 * `up?x` tilt een arm naar voren, `up?z` opzij, `el?` buigt de elleboog.
 */
import { during, ease } from './make.js';

const { sin, max } = Math;
const from = (t, a, b) => ease((t - a) / (b - a));

export const GESTURES = {
  /** Een echte sprong: door de knieën, af, en meeveren. */
  jump: { long: 1.15, move(W, t, me) {
    const down = during(t, 0, 0.16, 0.2, 0.27); W.hipY += -0.13 * down; W.pitch += 0.16 * down; W.headP += -0.1 * down; W.tall += -0.05 * down + 0.07 * during(t, 0.2, 0.26, 0.4, 0.6);
    W.upLx += -0.6 * down; W.upRx += -0.6 * down; const up = during(t, 0.2, 0.32, 0.6, 0.95); W.upLz += 1.1 * up; W.upRz += 1.1 * up; W.elL += 0.5 * up; W.elR += 0.5 * up; W.glee = during(t, 0.12, 0.2, 0.9, 1.1); W.mouth = max(W.mouth, 0.9 * up); W.brow += up;
    if (t > 0.21 && !me.leapt) { me.leapt = true; me.hop(0.17); } if (t > 0.5) me.leapt = false;
  } },
  /** Hallo: de arm komt over de elleboog omhoog en de hand zwaait om de pols heen. */
  wave: { long: 2.3, move(W, t) {
    const up = during(t, 0.08, 0.35, 1.75, 2.2); const w = sin((t - 0.3) * 12) * during(t, 0.35, 0.5, 1.6, 1.8);
    W.upRx += -0.25 * during(t, 0, 0.08, 0.1, 0.2); W.upRz += 2.05 * up + 0.12 * w; W.elR += 0.35 * up; W.twR += (-0.35 + 0.55 * w) * up; W.roll += 0.09 * up; W.headR += -0.13 * up - 0.03 * w; W.brow += 0.7 * up; W.mouth = max(W.mouth, 0.5 * during(t, 0.2, 0.35, 1.2, 1.5)); W.glee = during(t, 0.5, 0.6, 1.5, 1.7); W.hipX += -0.02 * up;
  } },
  /** Een rondje draaien om de cape te laten zien. De draai zelf doet het toneel. */
  twirl: { long: 1.7, move(W, t) { const k = during(t, 0.05, 0.3, 1.15, 1.6); W.upLz += 1.05 * k; W.upRz += 1.05 * k; W.elL += 0.25 * k; W.elR += 0.25 * k; W.hipY += 0.02 * k; W.headR += 0.12 * k; W.glee = during(t, 0.2, 0.3, 1.5, 1.7); W.mouth = max(W.mouth, 0.45 * k); } },
  nod: { long: 1.2, move(W, t) { const k = during(t, 0, 0.1, 0.9, 1.2); W.headP += (0.22 * sin(t * 13) + 0.05) * k; W.pitch += 0.05 * k; W.brow += 0.5 * k; } },
  /** Nee, daar geloof ik niets van. */
  shake: { long: 1.3, move(W, t) { const k = during(t, 0, 0.1, 1, 1.3); W.headY += 0.34 * sin(t * 12) * k; W.worry += 0.4 * k; } },
  /** Lachen met de schouders. */
  laugh: { long: 2.4, move(W, t) {
    const k = during(t, 0, 0.18, 1.9, 2.4); const h = Math.abs(sin(t * 11)); W.pitch += (-0.12 + 0.1 * from(t, 0.8, 1.2)) * k; W.headP += (-0.2 + 0.06 * h) * k; W.tall += -0.035 * h * k; W.glee = k; W.mouth = max(W.mouth, (0.45 + 0.5 * h) * k);
    W.upLx += 0.75 * k; W.elL += 1.45 * k; W.twL += 0.6 * k; W.upRx += 0.75 * k; W.elR += 1.45 * k; W.twR += 0.6 * k; W.headR += 0.08 * sin(t * 3) * k;
  } },
  /** Handen voor de borst, groot oog: o! */
  gasp: { long: 1.9, move(W, t) {
    const k = during(t, 0, 0.12, 1.4, 1.9); W.pitch += -0.14 * k; W.headP += -0.08 * k; W.wide = 1.1 * k; W.brow += k; W.mouth = max(W.mouth, 0.75 * during(t, 0.02, 0.1, 0.7, 1)); W.upLx += 0.85 * k; W.elL += 1.75 * k; W.twL += 0.55 * k; W.upRx += 0.85 * k; W.elR += 1.75 * k; W.twR += 0.55 * k; W.hipY += -0.03 * during(t, 0, 0.1, 0.2, 0.4);
  } },
  /** Vol verbazing wijzen naar wat zo groot is: met beide handen wordt het nog groter. */
  big: { long: 2.6, move(W, t, me) {
    const k = during(t, 0.05, 0.4, 2, 2.5); const wide = from(t, 0.55, 0.95); W.pitch += 0.13 * k; W.headP += -0.04 * k; W.wide = 0.9 * k; W.brow += k; const bag = me.held ? 0.45 : 1; W.upLx += 1.15 * k * bag; W.upRx += 1.15 * k; W.upLz += (0.1 + 0.5 * wide) * k; W.upRz += (0.1 + 0.5 * wide) * k; W.elL += (1.2 - 0.6 * wide) * k * bag; W.elR += (1.2 - 0.6 * wide) * k; W.hipY += -0.025 * k;
  } },
  /** Met één arm ergens heen wijzen. */
  point: { long: 2.4, move(W, t, _me, { lift = 1.35, out = 0.25 }) { const k = during(t, 0.1, 0.38, 1.9, 2.3); W.upRx += -0.3 * during(t, 0, 0.1, 0.12, 0.24) + lift * k; W.upRz += out * k; W.elR += -0.18 * k; W.twist += 0.14 * k; W.pitch += 0.05 * k; W.brow += 0.5 * k; } },
  /** Iets aangeven met beide handen, vooroverbuigend. */
  give: { long: 2.2, move(W, t) { const k = during(t, 0, 0.45, 1.5, 2.1); W.pitch += 0.3 * k; W.hipY += -0.05 * k; W.headP += -0.05 * k; W.upLx += 0.95 * k; W.upRx += 0.85 * k; W.elL += 0.2 * k; W.elR += 0.35 * k; W.twR += 0.3 * k; } },
  /** Aannemen, en blij tegen zich aan houden. */
  take: { long: 1.8, move(W, t) { const k = during(t, 0, 0.35, 0.8, 1.6); W.upLx += 0.95 * k; W.elL += 0.4 * k; W.upRx += 0.95 * k; W.elR += 0.4 * k; W.headP += 0.08 * k; W.glee = during(t, 0.7, 0.85, 1.4, 1.6); } },
  /** Door de knieën om een bloem te plukken, eraan trekken, en ruiken. */
  pick: { long: 2.3, move(W, t) {
    const k = during(t, 0, 0.42, 0.95, 1.4); const pull = during(t, 0.7, 0.85, 0.9, 1.05); const nose = during(t, 1.15, 1.45, 1.85, 2.2);
    W.hipY += -0.2 * k; W.pitch += 0.52 * k - 0.08 * pull; W.headP += 0.04 * k + 0.12 * nose; W.upRx += 0.75 * k + 1.0 * nose; W.elR += 0.05 * k + 1.5 * nose; W.twR += 0.35 * nose; W.lids = 0.9 * nose; W.upLz += 0.3 * k; W.upLx += -0.2 * k; W.hipX += 0.02 * k;
  } },
  /** Een hand boven de ogen: waar is hij? */
  search: { long: 2.6, move(W, t) { const k = during(t, 0.05, 0.35, 2.1, 2.5); W.upRx += 1.75 * k; W.upRz += 0.3 * k; W.elR += 1.75 * k; W.twR += 0.5 * k; W.headY += 0.5 * sin((t - 0.3) * 2.6) * k; W.pitch += 0.09 * k; W.worry += 0.4 * k; } },
  /** Snijden: hak, hak, hak. */
  cut: { long: 2.6, move(W, t) { const k = during(t, 0, 0.35, 2.1, 2.6); const c = Math.abs(sin((t - 0.3) * 5.2)); W.pitch += 0.42 * k; W.hipY += -0.14 * k; W.headP += 0.02 * k; W.upRx += (0.65 + 0.3 * c) * k; W.elR += 0.55 * k; W.upLx += 0.6 * k; W.elL += 0.5 * k; } },
  /** Een hap: naar de mond, en kauwen. */
  eat: { long: 3.2, move(W, t) { const k = during(t, 0, 0.35, 2.7, 3.2); const bite = during(t, 0.35, 0.5, 0.6, 0.75); W.upRx += (1.05 + 0.25 * bite) * k; W.elR += 1.7 * k; W.twR += 0.65 * k; W.headP += 0.1 * bite; W.mouth = 0.9 * bite + (0.28 + 0.24 * sin(t * 15)) * during(t, 0.8, 0.9, 2.5, 2.8); W.glee = from(t, 0.8, 0.95) * (1 - from(t, 2.8, 3)); W.headR += 0.06 * sin(t * 5) * k; } },
  /** Gapen en zich uitrekken. */
  yawn: { long: 3, move(W, t) { const k = during(t, 0.1, 0.8, 1.7, 2.6); W.headP += -0.3 * k; W.pitch += -0.09 * k; W.tall += 0.04 * k; W.mouth = 1.25 * during(t, 0.4, 0.9, 1.6, 2.1); W.lids = 1 * during(t, 0.5, 0.9, 1.8, 2.3); W.upLz += 1.3 * k; W.upRz += 1.3 * k; W.elL += 1.4 * k; W.elR += 1.4 * k; W.upLx += 0.3 * k; W.upRx += 0.3 * k; } },
  /** Stil, een vinger voor de mond. */
  hush: { long: 2.4, move(W, t) { const k = during(t, 0, 0.35, 1.9, 2.3); W.upRx += 1.0 * k; W.elR += 1.95 * k; W.twR += 0.75 * k; W.headP += 0.1 * k; W.pitch += 0.08 * k; W.brow += 0.6 * k; } },
};
