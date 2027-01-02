/**
 * @file What the wolf does in this tale, on top of how he moves: he draws a deep breath, so that chest and
 * cheeks grow and his ears go back, blows it out, gets wet, lets an ear hang, sneezes with all of him,
 * turns red with effort, and wears a handkerchief at his nose or round his neck.
 */

import { Color, Vector3 } from 'three';
import { restJoints } from 'pips-engine/fox/rig.js';
import { NAMES } from 'pips-engine/fox/shape.js';
import { ball, merge } from '../../render/figures/shapes.js';
import { kerchief, knotted } from '../../render/figures/wolf-cloth.js';
import { puddle as pool } from './water.js';

const GONE = 0.00001;
const { neck } = restJoints();
/** The shapes are built at twice the figure's numbers. */
const twice = (p, dx = 0, dy = 0, dz = 0) => [p[0] * 2 + dx, p[1] * 2 + dy, p[2] * 2 + dz];

const AT = { blowing: [0, 0.447, 0.424], tongue: [0.042, 0.43, 0.34], atNose: [0, 0.41, 0.45], atNeck: neck };
/** The bones of his body, which a deep breath pushes apart. */
const TORSO = new Set(['pelvis', 'mid', 'chest', 'neck'].map((name) => NAMES.indexOf(name)));
/** The line through the middle of him, and where his hind and his fore paws stand: he rears and bows over those. */
const AXIS = 0.56;
const HIND = -0.5;
const FORE = 0.04;
const soft = (k) => {
  const t = Math.max(0, Math.min(1, k));
  return t * t * (3 - 2 * t);
};
const PARENT = { blowing: 'head', tongue: 'head', atNose: 'head', atNeck: 'neck' };
const SHAPES = {
  // Out of breath: one broad tongue from inside his open mouth, over the lip and down at the side.
  tongue: () => [
    ball(twice(AT.tongue), [0.056, 0.095, 0.026], '#f2748e', (v, u) => {
      // Narrow where it comes out, round and curled a little forward at the tip.
      if (u.y > 0) v.x *= 1 - 0.45 * u.y;
      else v.z += 0.025 * u.y * u.y;
    }, [0.12, 0.8, 0.36]),
  ],
  atNose: () => kerchief(twice(AT.atNose, 0, -0.05, 0.02), 0.95, [0.2, 0, 0.6]),
  atNeck: knotted,
};
const KEYS = Object.keys(SHAPES);
/** `blowing` is only the place where his breath leaves him: anything stuck on there looks like a thing he holds. */
const BONES = ['blowing', ...KEYS];

/** For `createWolf({ more })`. */
export const PUFF = {
  bones: BONES.map((name) => ({ name, parent: PARENT[name], at: [...AT[name]] })),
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
  let honk = -1;
  let panting = false;
  /** Holding the air before it goes, and seconds since it went. */
  let holding = false;
  let held = 0;
  let kick = 9;
  let t = 0;
  const show = (bone, k) => wolf.bones[bone].scale.setScalar(k > 0.02 ? k : GONE);
  // A puddle round him while he is wet: that one can see it without the colour of his fur. It lies on the
  // ground, not on him, so it does not tip when he does.
  const puddle = pool(0.44, 4, true);
  puddle.visible = false;
  let spread = 0;
  /** Whether it has its place, where he sat down. */
  let laid = false;

  function paint() {
    const key = `${now.wet.toFixed(1)} ${now.red.toFixed(1)}`;
    if (key === painted) return;
    painted = key;
    for (let i = 0; i < position.count; i += 1) {
      const bone = skinIndex.getX(i);
      c.fromArray(dry, i * 3);
      if (now.red > 0 && (bone === headBone || bone === mouthBone) && c.b > 0.1) c.lerp(hot, now.red * 0.5);
      // Wet fur is darker and a little blue.
      if (now.wet > 0) c.multiply(shade.setRGB(1 - 0.44 * now.wet, 1 - 0.36 * now.wet, 1 - 0.22 * now.wet));
      color.setXYZ(i, c.r, c.g, c.b);
    }
    color.needsUpdate = true;
  }

  /** How much of each point goes with his body and not with a leg: so the belly grows and the legs stay thin. */
  const { skinWeight } = wolf.skin.geometry.attributes;
  const torso = Float32Array.from({ length: position.count }, (_, i) =>
    [0, 1, 2, 3].reduce((total, j) => total + (TORSO.has(skinIndex.array[i * 4 + j]) ? skinWeight.array[i * 4 + j] : 0), 0));
  const { normal } = wolf.skin.geometry.attributes;
  const smooth = normal.array.slice();

  /**
   * The cheeks and the barrel of him grow in his own skin: balls stuck on a long snout look like something
   * he holds. The barrel grows by where a point is, so nothing gets a corner or a hole. `deep` below nought
   * is emptied of air.
   */
  function swell(cheeks, deep) {
    const key = `${cheeks.toFixed(2)} ${deep.toFixed(2)}`;
    if (key === swollen) return;
    swollen = key;
    for (let i = 0; i < position.count; i += 1) {
      const bone = skinIndex.getX(i);
      let x = slim[i * 3];
      let y = slim[i * 3 + 1];
      let z = slim[i * 3 + 2];
      if (bone === headBone || bone === mouthBone) {
        const side = x < 0 ? -1 : 1;
        const near = Math.exp(-((Math.abs(x) - 0.12) ** 2 + (y - 0.89) ** 2 + (z - 0.56) ** 2) / 0.032) * cheeks * Math.min(1, Math.abs(x) * 14);
        // Out to the side and down below his jaw, so that it is seen from the side too.
        x += side * 0.19 * near;
        y -= 0.11 * near;
        z -= 0.02 * near;
      } else if (torso[i] > 0) {
        // Ribs and belly most, and nothing at his tail or his head.
        const near = Math.exp(-(((z + 0.16) / 0.27) ** 2)) * soft((0.86 - y) / 0.22) * torso[i] * deep;
        const front = Math.exp(-(((z - 0.1) / 0.17) ** 2) - ((y - 0.56) / 0.2) ** 2) * torso[i] * deep;
        // Below the line through him it hangs round, above it his back only lifts a little.
        const wide = 1 + 0.6 * near;
        const tall = 1 + (y < AXIS ? 0.85 : 0.34) * near;
        x *= wide;
        y = AXIS + (y - AXIS) * tall;
        z += 0.11 * front;
        spot.set(smooth[i * 3] / wide, smooth[i * 3 + 1] / tall, smooth[i * 3 + 2]).normalize();
        normal.setXYZ(i, spot.x, spot.y, spot.z);
      }
      position.setXYZ(i, x, y, z);
    }
    position.needsUpdate = true;
    normal.needsUpdate = true;
  }

  return {
    puddle,
    /** Draws breath, 0 to 1. */
    breath(k) {
      goal.breath = k;
    },
    /** Full of air, he shuts his eyes and shakes with it, before he lets it go. @param {boolean} on */
    hold(on) {
      holding = on;
    },
    /** Blows out. @param {boolean} on */
    blow(on) {
      goal.blow = on ? 1 : 0;
      if (on) {
        goal.breath = 0;
        holding = false;
        kick = 0;
      }
    },
    /** @param {boolean} on @param {boolean} [atOnce] */
    wet(on, atOnce = false) {
      goal.wet = on ? 1 : 0;
      goal.droop = on ? 1 : 0;
      if (atOnce) Object.assign(now, goal);
      spread = atOnce && on ? 1 : 0;
      laid = false;
    },
    /** 0 to 1: how red he is with effort. */
    red(k) {
      goal.red = k;
    },
    /** `Ha, ha, hatsjoe`: back twice, then all of him forward. */
    sneeze() {
      sneeze = 0;
    },
    /** He blows his nose: head back with his eyes shut, then all of it forward, and his ears flap. */
    honk() {
      honk = 0;
    },
    /** A handkerchief held to his nose, or knotted round his neck. @param {'nose'|'neck'|null} where */
    kerchief(where) {
      show('atNose', where === 'nose' ? 1 : 0);
      show('atNeck', where === 'neck' ? 1 : 0);
    },
    /** His tongue hangs out. @param {boolean} on */
    tongue(on) {
      panting = on;
      show('tongue', on ? 1 : 0);
    },
    reset() {
      this.tongue(false);
      puddle.visible = false;
      spread = 0;
      laid = false;
      Object.assign(goal, { breath: 0, blow: 0, droop: 0, red: 0, wet: 0 });
      Object.assign(now, goal);
      Object.assign(weight, { blow: 0, breath: 0 });
      sneeze = -1;
      honk = -1;
      holding = false;
      held = 0;
      kick = 9;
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
        const rate = key === 'blow' ? 14 : key === 'breath' ? (goal.breath > now.breath ? 3.2 : 8) : 4;
        now[key] += (goal[key] - now[key]) * Math.min(1, dt * rate);
      }
      held += ((holding ? 1 : 0) - held) * Math.min(1, dt * 12);
      kick += dt;
      // Breath in: head up and back. Out: all of it forward, hard, and a shudder after.
      const shudder = kick < 1.2 ? Math.sin(kick * 19) * Math.exp(-kick * 5) : 0;
      // While it lasts he keeps pushing.
      const push = now.blow * Math.sin(t * 21) * 0.045;
      let nod = -0.36 * now.breath - 0.08 * held + 0.5 * now.blow + 0.2 * shudder + push;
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
      // Wet through, his head hangs.
      nod += now.droop * 0.2;
      let shut = 0;
      let flap = 0;
      if (honk >= 0) {
        honk += dt;
        nod += honk < 0.4 ? -0.34 * soft(honk / 0.4) : honk < 0.55 ? -0.34 + 0.8 * soft((honk - 0.4) / 0.15) : 0.46 * (1 - soft((honk - 0.55) / 0.5));
        shut = honk < 0.9 ? 1 : 0;
        flap = honk > 0.4 && honk < 1.2 ? Math.sin((honk - 0.4) * 28) * 0.5 * (1.2 - honk) : 0;
        if (honk > 1.2) honk = -1;
      }
      const live = calm ? 0.3 : 1;
      // A cold shiver now and then, while he is wet: head, ears and tail, so that his paws stay where they are.
      const cold = !calm && now.wet > 0.5 && t % 2.6 < 0.45 ? Math.sin(t * 46) : 0;
      wolf.turned.headX = nod * live;
      wolf.turned.headY = Math.sin(t * 34) * 0.025 * held * live + cold * 0.05;
      wolf.turned.neck = (-0.13 * now.breath + 0.28 * now.blow) * live;
      wolf.turned.squint = Math.max(held, shut, Math.min(1, now.blow * 1.3) * 0.75);
      const ears = Math.max(now.breath * 0.55 + held * 0.45, now.blow);
      // Laid back, but not so far that they are gone into his head.
      wolf.turned.earL = ears * 0.4 + now.droop * 1.25 + flap * live + cold * 0.12;
      wolf.turned.earR = ears * 0.4 + now.droop * 0.8 + flap * live - cold * 0.12;
      // Panting: his mouth stays open, and mouth and tongue go with each breath.
      const puff = panting && !calm ? Math.sin(t * 13) : 0;
      wolf.turned.gape = panting ? 0.8 + 0.2 * puff : now.blow * 0.5;
      wolf.turned.tail = now.blow * 0.75 * live - now.droop * 0.5 + cold * 0.08;
      wolf.bones.tongue.rotation.x = 0.14 * puff;
      swell(Math.min(1, now.breath * 1.2 + held * 0.2 + now.blow * 0.8), now.breath + 0.04 * held * Math.sin(t * 34) - 0.2 * now.blow);
      wolf.group.scale.y = wolf.group.scale.x * (1 - squash * 0.12 * live);
      // `wolf.update` has set the body anew, so this is added once for every picture.
      const body = wolf.skin.parent;
      // His weight comes after the air: it starts gently, also when the puff does not.
      const follow = Math.min(1, dt * 13);
      weight.blow += (now.blow - weight.blow) * follow;
      weight.breath += (now.breath - weight.breath) * follow;
      // In, he rears up over his hind paws; out, he throws himself down over his fore paws.
      const up = -0.17 * weight.breath * live;
      const bow = (0.22 * weight.blow + 0.04 * shudder + 0.3 * push) * live;
      body.rotation.x += up + bow;
      body.position.y = HIND * Math.sin(up) + FORE * Math.sin(bow);
      body.position.z = HIND * (1 - Math.cos(up)) + 0.08 * weight.blow * live;
      paint();
      // It grows from where he comes down, as the water runs off him.
      const { position: at, scale, visible } = wolf.group;
      const down = visible && now.wet > 0.05 && at.y < 0.05;
      // It stays where he sat down, also when he walks on.
      if (down && !laid) {
        puddle.position.set(at.x, 0, at.z);
        puddle.rotation.y = wolf.group.rotation.y;
      }
      laid = down;
      spread = down ? Math.min(1, spread + dt * 0.9) : 0;
      puddle.visible = spread > 0.02;
      const wide = (1 - (1 - spread) ** 2) * now.wet * scale.x;
      puddle.scale.set(wide, scale.x, wide * 0.75);
    },
  };
}
