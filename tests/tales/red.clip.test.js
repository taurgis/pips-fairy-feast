/**
 * Nobody passes through anybody in the tale of Little Red Riding Hood: every page is played on a stage without a screen,
 * with its game, and the skins of everybody who is seen are measured against each other.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { PerspectiveCamera, Scene, Vector3 } from 'three';
import { estimate } from '../../src/core/clock.js';
import { setLocale, t } from '../../src/i18n/index.js';
import { createTheatre } from '../../src/render/stage/theatre.js';
import { createSet } from '../../src/tales/red/set.js';
import { RED } from '../../src/tales/red/tale.js';
import '../../src/tales/red/text.js';

const FRAME = 1 / 30;
/** Skins nearer to each other than this have met. */
const MEET = 0.025;
/** What is lower than this lies on the ground: shadows. */
const LOW = 0.1;

/** The lamp's glow is drawn on a canvas, which a test has not. */
globalThis.document ??= /** @type {any} */ ({
  createElement: () => ({ getContext: () => ({ createRadialGradient: () => ({ addColorStop() {} }), fillRect() {} }) }),
  createElementNS: () => ({ addEventListener() {}, removeEventListener() {} }),
});

/** What fidgets and glances is chance in the game; here it is the same every run. `SEED` tries another one. */
let chance = Number(process.env.SEED ?? 7);
Math.random = () => {
  chance = (chance * 48271) % 2147483647;
  return chance / 2147483647;
};

/**
 * Where only a hand or a nose may reach the other: the basket changes hands, her hood is tied, Pip sniffs.
 * Whoever is named keeps everything nearer than this to the middle of their body off the other.
 */
const REACH = { 'basket: red and mother': ['mother', 0.6], 'basket: pip and red': ['pip', 0.5] };

/** Where the story itself has two of them touch. */
const MEANT = ['knock: wolf and grandma', 'bed: wolf and red', 'hunter: wolf and grandma', 'hunter: wolf and red'];

function stage() {
  const engine = {
    preset: 'saver', camera: new PerspectiveCamera(30, 2.2), scene: new Scene(), sun: { intensity: 1 }, sky: { intensity: 1 },
    canvas: { getBoundingClientRect: () => ({ width: 1024, height: 464 }) },
  };
  return createSet(createTheatre(engine), () => {});
}

/** The skin of a figure as it is now, every third point, in the world. */
function skin(figure) {
  const points = [];
  figure.group.updateMatrixWorld(true);
  const v = new Vector3();
  figure.group.traverse((mesh) => {
    if (!mesh.isSkinnedMesh) return;
    for (let i = 0; i < mesh.geometry.attributes.position.count; i += 3) {
      mesh.getVertexPosition(i, v);
      v.applyMatrix4(mesh.matrixWorld);
      if (v.y > LOW) points.push([v.x, v.y, v.z]);
    }
  });
  return points;
}

const cell = (x, y, z) => `${Math.floor(x / MEET)},${Math.floor(y / MEET)},${Math.floor(z / MEET)}`;

/** Whether any point of one comes within `MEET` of a point of the other. */
function met(a, b) {
  const near = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) < MEET;
  const grid = new Map();
  for (const p of b) {
    const key = cell(...p);
    if (!grid.has(key)) grid.set(key, []);
    grid.get(key).push(p);
  }
  return a.some((p) => {
    for (let i = -1; i <= 1; i += 1) {
      for (let j = -1; j <= 1; j += 1) {
        for (let k = -1; k <= 1; k += 1) {
          if (grid.get(cell(p[0] + i * MEET, p[1] + j * MEET, p[2] + k * MEET))?.some((q) => near(p, q))) return true;
        }
      }
    }
    return false;
  });
}

const boxOf = (points) => [0, 1, 2].map((k) => [Math.min(...points.map((p) => p[k])), Math.max(...points.map((p) => p[k]))]);
const boxesMeet = (a, b) => a.every(([min, max], k) => min <= b[k][1] + MEET && max >= b[k][0] - MEET);

test('nobody passes through anybody on any page', { timeout: 900_000 }, () => {
  setLocale('nl');
  const set = stage();
  const hits = new Map();
  for (const [n, page] of RED.pages.entries()) {
    const times = estimate(page.lines.map(([, key]) => t(key)));
    set.open(n, times);
    const end = times.lines.at(-1)[1] + 3;
    let at = 0;
    let act = null;
    for (let frame = 0; at < end && frame < 6000; frame += 1) {
      // The story waits for the game, as the reader does: after its start, and after each sentence it lets go.
      if (page.act && !act && at >= times.lines[page.act.after][1]) act = set.start(page.act.run);
      if (act && !act.done) {
        const hold = times.lines[page.act.after + Math.min(act.steps, page.act.says ?? 0)][1];
        if (at >= hold && frame % 45 === 0) act.step();
        at = Math.min(at + FRAME, hold);
      } else at += FRAME;
      set.update(FRAME, at);
      if (frame % 6) continue;
      const seen = Object.entries(set.cast.actors).filter(([, actor]) => actor.group.visible).map(([who, actor]) => {
        const points = skin(actor);
        return { who, points, box: boxOf(points) };
      });
      for (const [i, one] of seen.entries()) {
        for (const other of seen.slice(i + 1)) {
          const [who, far] = REACH[`${page.id}: ${one.who} and ${other.who}`] ?? [];
          const body = (it) => {
            if (it.who !== who) return it.points;
            const at0 = set.cast.go[it.who].me;
            return it.points.filter((p) => Math.hypot(p[0] - at0.x, p[2] - at0.z) < far);
          };
          if (boxesMeet(one.box, other.box) && met(body(one), body(other))) {
            const key = `page ${n + 1}: ${one.who} and ${other.who}`;
            // What the story asks to meet: who is swallowed by the wolf, and who climbs out of him again.
            if (MEANT.includes(`${page.id}: ${one.who} and ${other.who}`)) continue;
            if (!hits.has(key)) hits.set(key, at.toFixed(1));
          }
        }
      }
    }
    assert.ok(!page.act || act?.done, `the game of page ${n + 1} can be finished`);
  }
  assert.deepEqual([...hits].map(([key, at]) => `${key}, first at ${at} s`), []);
});
