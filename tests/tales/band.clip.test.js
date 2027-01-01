/**
 * Nobody passes through anybody in the tale of the Bremen musicians: every page is played on a stage without a
 * screen, with its game, and the skins of everybody who is seen are measured against each other. Who stands on
 * somebody's back touches it, and is measured for not sinking into it.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { PerspectiveCamera, Scene, Vector3 } from 'three';
import { estimate } from '../../src/core/clock.js';
import { setLocale, t } from '../../src/i18n/index.js';
import { createTheatre } from '../../src/render/stage/theatre.js';
import { createSet } from '../../src/tales/band/set.js';
import { BAND_TALE } from '../../src/tales/band/tale.js';
import '../../src/tales/band/text.js';

/** What fidgets and glances is chance in the game; here it is the same every run. `SEED` tries another one. */
let chance = Number(process.env.SEED ?? 7);
Math.random = () => {
  chance = (chance * 48271) % 2147483647;
  return chance / 2147483647;
};

const FRAME = 1 / 30;
/** Skins nearer to each other than this have met. */
const MEET = 0.025;
/** What is lower than this lies on the ground: shadows. */
const LOW = 0.1;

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

/** How deep a rider's feet may lie in the back they stand on: feathers and fur give way. */
const SINK = 0.05;
/** What of a rider is higher than this above where it stands, touches nothing. */
const ANKLE = 0.1;

/** What is wrong between who stands on whom: feet in the back, or the body through the one below. */
function stands(rider, below, base) {
  const tops = new Map();
  const key = (x, z) => `${Math.floor(x / MEET)},${Math.floor(z / MEET)}`;
  for (const [x, y, z] of below) if (y < base + ANKLE) tops.set(key(x, z), Math.max(tops.get(key(x, z)) ?? -1, y));
  if (rider.some(([x, y, z]) => y < base + ANKLE && (tops.get(key(x, z)) ?? -1) - y > SINK)) return 'sinks into';
  return met(rider.filter(([, y]) => y > base + ANKLE), below) ? 'goes through' : null;
}

const boxOf = (points) => [0, 1, 2].map((k) => [Math.min(...points.map((p) => p[k])), Math.max(...points.map((p) => p[k]))]);
const boxesMeet = (a, b) => a.every(([min, max], k) => min <= b[k][1] + MEET && max >= b[k][0] - MEET);

test('nobody passes through anybody on any page', { timeout: 900_000 }, () => {
  setLocale('nl');
  const set = stage();
  const hits = new Map();
  for (const [n, page] of BAND_TALE.pages.entries()) {
    const times = estimate(page.lines.map(([, key]) => t(key)));
    set.open(n, times);
    const end = times.lines.at(-1)[1] + 3;
    let at = 0;
    let act = null;
    for (let frame = 0; at < end && frame < 6000; frame += 1) {
      // The story waits for the game, as the reader does.
      if (page.act && !act && at >= (times.lines[page.act.after]?.[1] ?? 0)) act = set.start(page.act.run);
      if (act && !act.done) {
        if (frame % 45 === 0) act.step();
      } else at += FRAME;
      set.update(FRAME, at);
      if (frame % 6) continue;
      const seen = Object.entries(set.cast.actors).filter(([, actor]) => actor.group.visible).map(([who, actor]) => {
        const points = skin(actor);
        return { who, points, box: boxOf(points) };
      });
      const { stack } = set.cast;
      for (const [i, one] of seen.entries()) {
        for (const other of seen.slice(i + 1)) {
          if (!boxesMeet(one.box, other.box)) continue;
          const [low, high] = [stack.indexOf(one.who), stack.indexOf(other.who)];
          let key = null;
          if (low >= 0 && high >= 0) {
            const [below, rider] = low < high ? [one, other] : [other, one];
            const how = Math.abs(low - high) === 1
              ? stands(rider.points, below.points, set.cast.actors[rider.who].group.position.y)
              : met(one.points, other.points) ? 'and' : null;
            if (how) key = `page ${n + 1}: ${rider.who} ${how} ${below.who}`;
          } else if (met(one.points, other.points)) key = `page ${n + 1}: ${one.who} and ${other.who}`;
          if (key && !hits.has(key)) hits.set(key, at.toFixed(1));
        }
      }
    }
    assert.ok(!page.act || act?.done, `the game of page ${n + 1} can be finished`);
  }
  assert.deepEqual([...hits].map(([key, at]) => `${key}, first at ${at} s`), []);
});
