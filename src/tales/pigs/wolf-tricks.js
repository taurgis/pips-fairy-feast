/**
 * @file What the wolf does in this tale, on top of how he moves: he draws a deep breath, so that chest and
 * cheeks grow and his ears go back, blows it out, gets wet, lets an ear hang, sneezes with all of him,
 * turns red with effort, and wears a handkerchief at his nose or round his neck.
 */

import { Color, Vector3 } from 'three';
import { restJoints } from 'pips-engine/fox/rig.js';
import { NAMES } from 'pips-engine/fox/shape.js';
import { ball, block, loop, merge } from '../../render/figures/shapes.js';
import { puddle as pool } from './water.js';

const GONE = 0.00001;
const { neck, chest } = restJoints();
/** The shapes are built at twice the figure's numbers. */
const twice = (p, dx = 0, dy = 0, dz = 0) => [p[0] * 2 + dx, p[1] * 2 + dy, p[2] * 2 + dz];

/** A white handkerchief with a red hem and a flower, `s` large, at `c`, turned by `rot`. */
export const kerchief = (c, s = 1, rot = [-0.3, 0, 0.78]) => [
  block(c, [0.3 * s, 0.3 * s, 0.03], '#e2455a', 0.02, rot),
  block([c[0], c[1], c[2] + 0.014], [0.24 * s, 0.24 * s, 0.026], '#fffdf4', 0.02, rot),
  ball([c[0], c[1], c[2] + 0.04], 0.034 * s, '#ffd24d'),
  ...[0, 1, 2, 3, 4].map((i) => ball([c[0] + Math.cos((i * 2 * Math.PI) / 5) * 0.05 * s, c[1] + Math.sin((i * 2 * Math.PI) / 5) * 0.05 * s, c[2] + 0.033], 0.032 * s, '#e2455a')),
];

const AT = { blowing: [0, 0.435, 0.388], cheekL: [-0.11, 0.43, 0.31], cheekR: [0.11, 0.43, 0.31], tongue: [0.03, 0.39, 0.38], atNose: [0, 0.41, 0.45], atNeck: neck };
/** Lean of his neck, and a quarter turn for a corner that points down. */
const LEAN = 0.55;
const PARENT = { blowing: 'head', cheekL: 'head', cheekR: 'head', tongue: 'head', atNose: 'head', atNeck: 'neck' };
/** A cheek full of air: round, grey above and pale below, with a blush. `s` is -1 or 1. */
const cheek = (name, s) => [
  ball(twice(AT[name]), [0.21, 0.19, 0.19], '#97a3b3'),
  ball(twice(AT[name], s * 0.025, -0.045, 0.025), [0.18, 0.145, 0.165], '#eef0ee'),
  ball(twice(AT[name], s * 0.18, 0.03, 0.07), [0.045, 0.045, 0.045], '#f29bae'),
];
const SHAPES = {
  // A round mouth to blow with, under the nose.
  blowing: () => [ball(twice(AT.blowing, 0, 0, 0.006), [0.062, 0.058, 0.045], '#eef0ee'), ball(twice(AT.blowing, 0, -0.002, 0.04), [0.032, 0.032, 0.018], '#2b2230')],
  cheekL: () => cheek('cheekL', -1),
  cheekR: () => cheek('cheekR', 1),
  // Hanging out to one side when he is out of breath.
  tongue: () => [
    ball(twice(AT.tongue, 0, -0.012, 0.012), [0.042, 0.06, 0.024], '#e96d86', null, [0.3, 0, 0.25]),
    ball(twice(AT.tongue, 0.022, -0.075, 0.025), [0.05, 0.062, 0.02], '#f58ca0', null, [0.15, 0, 0.4]),
    ball(twice(AT.tongue, 0.012, -0.046, 0.043), [0.007, 0.062, 0.006], '#c94f6a', null, [0.22, 0, 0.3]),
  ],
  atNose: () => kerchief(twice(AT.atNose, 0, -0.05, 0.02), 0.95, [0.2, 0, 0.6]),
  // Knotted round his neck: a band, and the corner on his chest.
  atNeck: () => [loop([0, 0.76, 0.09], 0.175, 0.03, '#e2455a', { rot: [Math.PI / 2 + LEAN, 0, 0], seg: [6, 24] }), ...kerchief([0, 0.64, 0.245], 0.66, [0.3, 0, Math.PI / 4])],
};
const KEYS = Object.keys(SHAPES);

/** For `createWolf({ more })`. */
export const PUFF = {
  bones: KEYS.map((name) => ({ name, parent: PARENT[name], at: [...AT[name]] })),
  parts: () => KEYS.map((name) => /** @type {[string, any]} */ ([name, merge(SHAPES[name]())])),
  move() {},
};

/** @param {ReturnType<typeof import('../../render/figures/wolf.js').createWolf>} wolf */
export function wolfTricks(wolf) {
  const { position, color, skinIndex } = wolf.skin.geometry.attributes;
  /** His colours when he is dry and calm. */
  const dry = color.array.slice();
  /** His shape before he takes a breath. */
  const slim = position.array.slice();
  const headBone = NAMES.indexOf('head');
  const chestBone = NAMES.indexOf('chest');
  const ribs = twice(chest);
  const mouthBone = NAMES.indexOf('mouth');
  const hot = new Color('#d8584e');
  const c = new Color();
  const spot = new Vector3();
  const shade = new Color();
  const goal = { breath: 0, blow: 0, droop: 0, red: 0, wet: 0 };
  const now = { ...goal };
  /** Where his body has got to in breathing in and out. */
  const weight = { blow: 0, breath: 0 };
  let painted = '';
  let swollen = '';
  let sneeze = -1;
  let shaken = 0;
  let t = 0;
  const show = (bone, k) => wolf.bones[bone].scale.setScalar(k > 0.02 ? k : GONE);
  // A puddle round him while he is wet: that one can see it without the colour of his fur. It lies on the
  // ground, not on him, so it does not tip when he does.
  const puddle = pool(0.44, 4);
  puddle.visible = false;
  let spread = 0;

  function paint() {
    const key = `${now.wet.toFixed(1)} ${now.red.toFixed(1)}`;
    if (key === painted) return;
    painted = key;
    for (let i = 0; i < position.count; i += 1) {
      const bone = skinIndex.getX(i);
      c.fromArray(dry, i * 3);
      if (now.red > 0 && (bone === headBone || bone === mouthBone) && c.b > 0.1) c.lerp(hot, now.red * 0.5);
      // Wet fur is darker and a little blue.
      if (now.wet > 0) c.multiply(shade.setRGB(1 - 0.34 * now.wet, 1 - 0.27 * now.wet, 1 - 0.14 * now.wet));
      color.setXYZ(i, c.r, c.g, c.b);
    }
    color.needsUpdate = true;
  }

  /** The cheeks and the chest grow in his own skin, so that nothing is stuck on. */
  function swell(cheeks, deep) {
    const key = `${cheeks.toFixed(2)} ${deep.toFixed(2)}`;
    if (key === swollen) return;
    swollen = key;
    for (let i = 0; i < position.count; i += 1) {
      const bone = skinIndex.getX(i);
      const head = bone === headBone || bone === mouthBone;
      if (!head && bone !== chestBone) continue;
      let x = slim[i * 3];
      let y = slim[i * 3 + 1];
      let z = slim[i * 3 + 2];
      if (head) {
        const side = x < 0 ? -1 : 1;
        const near = Math.exp(-((Math.abs(x) - 0.12) ** 2 + (y - 0.89) ** 2 + (z - 0.56) ** 2) / 0.032) * cheeks * Math.min(1, Math.abs(x) * 14);
        // Out to the side and down below his jaw, so that it is seen from the side too.
        x += side * 0.19 * near;
        y -= 0.11 * near;
        z -= 0.02 * near;
      } else if (z > ribs[2]) {
        const near = Math.exp(-((y - ribs[1]) ** 2 + (z - ribs[2] - 0.18) ** 2) / 0.07) * deep;
        x *= 1 + 0.8 * near;
        z += 0.42 * near;
        y -= 0.1 * near;
      }
      position.setXYZ(i, x, y, z);
    }
    position.needsUpdate = true;
  }

  return {
    puddle,
    /** Draws breath, 0 to 1. */
    breath(k) {
      goal.breath = k;
    },
    /** Blows out. @param {boolean} on */
    blow(on) {
      goal.blow = on ? 1 : 0;
      if (on) goal.breath = 0;
    },
    /** @param {boolean} on @param {boolean} [atOnce] */
    wet(on, atOnce = false) {
      goal.wet = on ? 1 : 0;
      goal.droop = on ? 1 : 0;
      if (atOnce) Object.assign(now, goal);
      spread = atOnce && on ? 1 : 0;
    },
    /** 0 to 1: how red he is with effort. */
    red(k) {
      goal.red = k;
    },
    /** `Ha, ha, hatsjoe`: back twice, then all of him forward. */
    sneeze() {
      sneeze = 0;
    },
    /** A shake of the head while he blows his nose. */
    honk() {
      shaken = 0.9;
    },
    /** A handkerchief held to his nose, or knotted round his neck. @param {'nose'|'neck'|null} where */
    kerchief(where) {
      show('atNose', where === 'nose' ? 1 : 0);
      show('atNeck', where === 'neck' ? 1 : 0);
    },
    /** His tongue hangs out. @param {boolean} on */
    tongue(on) {
      show('tongue', on ? 1 : 0);
    },
    reset() {
      this.tongue(false);
      show('cheekL', 0);
      show('cheekR', 0);
      puddle.visible = false;
      spread = 0;
      Object.assign(goal, { breath: 0, blow: 0, droop: 0, red: 0, wet: 0 });
      Object.assign(now, goal);
      Object.assign(weight, { blow: 0, breath: 0 });
      sneeze = -1;
      shaken = 0;
      this.kerchief(null);
    },
    /** Where the breath leaves him, in the world. @returns {number[]} */
    mouth() {
      wolf.group.updateMatrixWorld(true);
      wolf.bones.blowing.getWorldPosition(spot);
      const turn = wolf.group.rotation.y;
      const out = 0.14 * wolf.group.scale.x;
      return [spot.x + Math.sin(turn) * out, spot.y + 0.04, spot.z + Math.cos(turn) * out];
    },
    /** After `wolf.update`. @param {number} dt @param {boolean} calm */
    update(dt, calm) {
      t += dt;
      for (const key of Object.keys(goal)) {
        const rate = key === 'blow' ? 14 : key === 'breath' ? (goal.breath > now.breath ? 3 : 9) : 4;
        now[key] += (goal[key] - now[key]) * Math.min(1, dt * rate);
      }
      // Breath in: head and body back. Out: all of him forward.
      let nod = -0.8 * now.breath + 0.35 * now.blow;
      let squash = 0;
      if (sneeze >= 0) {
        sneeze += dt;
        // Two times in: head back and up; then out.
        const back = sneeze < 0.45 ? Math.sin((sneeze / 0.45) * Math.PI) * 0.25 : sneeze < 1.05 ? Math.sin(((sneeze - 0.45) / 1.2) * Math.PI) * 0.55 : 0;
        const out = sneeze >= 1.05 && sneeze < 1.5 ? Math.sin(((sneeze - 1.05) / 0.45) * Math.PI) : 0;
        nod += -back + out * 0.75;
        squash = out;
        if (sneeze > 1.6) sneeze = -1;
      }
      shaken = Math.max(0, shaken - dt);
      const live = calm ? 0.3 : 1;
      wolf.turned.headX = nod * live;
      wolf.turned.headY = Math.sin(t * 26) * 0.09 * Math.min(1, shaken) * live;
      const ears = now.breath * 0.5 + now.blow * 0.7;
      wolf.turned.earL = ears * 0.8 + now.droop * 1.25;
      wolf.turned.earR = ears * 0.8;
      swell(Math.min(1, now.breath * 1.3 + now.blow * 0.7), Math.max(now.breath, now.blow * 0.4));
      show('blowing', now.blow > 0.3 ? 1 : 0);
      // Cheeks like two balls, more than his own fur can give.
      const full = Math.min(1.15, now.breath * 1.15 + now.blow * 0.6);
      show('cheekL', full);
      show('cheekR', full);
      wolf.group.scale.y = wolf.group.scale.x * (1 - squash * 0.12 * live);
      // `wolf.update` has set the body anew, so this is added once for every picture.
      const body = wolf.skin.parent;
      // His weight comes after the air: it starts gently, also when the puff does not.
      const follow = Math.min(1, dt * 11);
      weight.blow += (now.blow - weight.blow) * follow;
      weight.breath += (now.breath - weight.breath) * follow;
      body.rotation.x += (0.24 * weight.blow - 0.26 * weight.breath) * live;
      body.position.z = (0.32 * weight.blow - 0.04 * weight.breath) * live;
      paint();
      // It grows from where he comes down, as the water runs off him.
      const { position: at, scale, visible } = wolf.group;
      const down = visible && now.wet > 0.05 && at.y < 0.05;
      spread = down ? Math.min(1, spread + dt * 0.9) : 0;
      puddle.visible = spread > 0.02;
      puddle.position.set(at.x, 0, at.z);
      puddle.rotation.y = wolf.group.rotation.y;
      const wide = (1 - (1 - spread) ** 2) * now.wet * scale.x;
      puddle.scale.set(wide, scale.x, wide * 0.75);
    },
  };
}
