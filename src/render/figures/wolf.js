/** @file The wolf: Pip's body and movements, larger and grey, with a longer snout and no scarf. */
import { Color, Vector3 } from 'three';
import { createPip } from 'pips-engine/fox/Pip.js';
import { TRAVEL } from 'pips-engine/fox/travel-moves.js';
import { NAMES } from 'pips-engine/fox/shape.js';
import { SCARF } from 'pips-engine/fox/coat.js';
import { BELLY, PLAIN_BELLY, tummy } from './belly.js';
import { ball, loop, merge } from './shapes.js';

/** Grandmother's nightcap: a bone on his head, so that it can come off. His ears stick out above it. */
const NIGHTCAP = {
  bones: [{ name: 'nightcap', parent: 'head', at: [0, 0.6, 0.1] }],
  parts: () =>
    [
      [
        ball(
          [0, 1.255, 0.16],
          [0.3, 0.17, 0.27],
          '#fff3f7',
          (v, u) => {
            if (u.y < 0) v.y *= 0.25;
          },
          [-0.25, 0, 0],
        ),
        loop([0, 1.235, 0.175], 0.285, 0.05, '#f3a9c0', { rot: [Math.PI / 2 - 0.25, 0, 0], seg: [6, 24] }),
        ball([0.1, 1.24, 0.47], [0.085, 0.055, 0.04], '#e06a90', null, [0, 0, 0.4]),
        ball([-0.05, 1.24, 0.48], [0.085, 0.055, 0.04], '#e06a90', null, [0, 0, -0.4]),
      ],
    ].map((parts) => ['nightcap', merge(parts)]),
  move() {},
};

/**
 * A lower jaw for the gulp: the mouth the fox has is painted and hardly opens. Shut it has no size. The jaw
 * turns at its hinge under the snout, and the dark of the throat fills the wedge behind it.
 */
const HINGE = [0, 0.522, 0.17];
export const JAW = {
  bones: [{ name: 'jaw', parent: 'head', at: HINGE }, { name: 'maw', parent: 'head', at: HINGE }],
  parts: () => [
    ['jaw', merge([
      ball([0, 1.005, 0.51], [0.12, 0.05, 0.2], '#eef0ee'),
      ball([0, 1.037, 0.51], [0.1, 0.028, 0.18], '#7a2630'),
      ball([0, 1.05, 0.52], [0.062, 0.022, 0.13], '#ff8f86'),
    ])],
    ['maw', merge([ball([0, 1.02, 0.42], [0.1, 0.1, 0.13], '#5a1b24')])],
  ],
  move() {},
};

/** Flat on his back against the pillow: how far he tips over, and how his head lies to be seen. */
const LIE = { lean: 0.85, nod: 0.55, roll: 0.4 };

/** What he wears besides a fox's own: the nightcap and the round tummy. */
const EXTRAS = {
  bones: [...NIGHTCAP.bones, ...BELLY.bones],
  parts: () => [...NIGHTCAP.parts(), ...BELLY.parts()],
  move() {},
};

/**
 * What a wolf does of himself while he waits: he looks elsewhere, puts his head on one side, flicks an ear,
 * swings his tail, or puts his nose down to smell at something. One thing after another, never a statue.
 */
function restlessness() {
  const still = Object.freeze({ headX: 0, headY: 0, headZ: 0, earL: 0, earR: 0, tail: 0 });
  const now = { ...still };
  const want = { ...still };
  const DOES = [
    { headY: 0.45 },
    { headY: -0.4, headZ: 0.08 },
    { headZ: 0.28, earL: 0.4 },
    { headX: 0.4 },
    { tail: 0.55 },
    { earR: 0.5, headY: 0.15 },
    { headX: -0.18, headY: -0.2 },
  ];
  let next = 1;
  let n = 0;
  let t = 0;
  return {
    still,
    /** @param {number} dt */
    update(dt) {
      t += dt;
      next -= dt;
      if (next < 0) {
        // One after another in an order of its own, the same each time the tale is told.
        n = (n + 3) % DOES.length;
        next = 1.2 + ((n * 7) % 5) * 0.18;
        Object.assign(want, still, DOES[n]);
      }
      for (const key of Object.keys(now)) now[key] += (want[key] - now[key]) * Math.min(1, dt * 3.5);
      // Nose down, it goes with short sniffs; the tail swings.
      return { ...now, headX: now.headX + (want.headX > 0.3 ? Math.sin(t * 17) * 0.04 : 0), tail: Math.sin(t * 6) * now.tail };
    },
  };
}

/** How a wolf carries himself with what is said: his head down or up, on one side, ears back, tail going. */
const FEELINGS = {
  calm: {},
  sniff: { headX: 0.45, ears: -0.1 },
  // No waving paw: the fox's paw snaps down when a wave ends.
  sweet: { headZ: 0.34, wag: 0.9 },
  boast: { headX: -0.24, pose: 'point' },
  startled: { headX: -0.16, ears: 0.8, pose: 'oops' },
  glad: { headX: -0.12, headZ: -0.12, wag: 1 },
  sulk: { headX: 0.42, ears: 1 },
  angry: { headX: 0.24, ears: 1.2, cross: 1 },
};
/** Where a cross wolf turns red, in the points of his skin: `[middle, reach, how much]`. */
const HOT = [[new Vector3(-0.24, 0.85, 0.6), 0.22, 0.85], [new Vector3(0.24, 0.85, 0.6), 0.22, 0.85], [new Vector3(0, 0.84, 0.88), 0.13, 0.35]];

const PLAIN = Object.freeze({ headX: 0, headZ: 0, ears: 0, wag: 0, cross: 0 });

/** As he stands in the wood: nobody is ever in that tummy. */
const OUTDOORS = {
  bones: [...NIGHTCAP.bones, ...PLAIN_BELLY.bones],
  parts: () => [...NIGHTCAP.parts(), ...PLAIN_BELLY.parts()],
  move() {},
};

/** `plain`: the wolf of the wood, without what only his own tale shows. `more`: what a tale has him wear besides, as the engine takes extras; its bones are left out until shown.
 * `restless`: standing on his four legs he does small things by himself, so that he is never a statue.
 * @param {{ preset?: 'saver'|'balanced'|'high', capped?: boolean, more?: typeof EXTRAS, restless?: boolean, plain?: boolean }} [options] */
export function createWolf({ preset = 'balanced', capped = false, more, restless = false, plain = false } = {}) {
  const worn = plain ? OUTDOORS : EXTRAS;
  const extras = more ? { bones: [...worn.bones, ...more.bones], parts: () => [...worn.parts(), ...more.parts()], move() {} } : worn;
  const pip = createPip({ preset, seed: 23, extras, steady: true, travel: TRAVEL });
  const skin = pip.group.getObjectByName('pip');
  const { position, color, skinIndex } = skin.geometry.attributes;
  const c = new Color();
  const hsl = {};
  const scarf = new Color(SCARF);
  const headBones = new Set(['head', 'mouth'].map((n) => NAMES.indexOf(n)));
  const capBone = NAMES.length;
  const scarfBone = NAMES.indexOf('scarf');
  const grey = new Color('#7f8c9d');
  const dark = new Color('#4b5768');
  const pale = new Color('#eef0ee');
  for (let i = 0; i < position.count; i++) {
    const bone = skinIndex.getX(i);
    // What he wears keeps its own colours.
    if (bone >= capBone) continue;
    c.fromBufferAttribute(color, i);
    if (bone === scarfBone || Math.abs(c.r - scarf.r) + Math.abs(c.g - scarf.g) + Math.abs(c.b - scarf.b) < 0.02) {
      // The scarf disappears into his neck.
      position.setXYZ(i, 0, 0.72, 0.08);
      continue;
    }
    c.getHSL(hsl);
    if (hsl.h > 0.02 && hsl.h < 0.12 && hsl.s > 0.5 && hsl.l < 0.62) {
      const l = c.r * 0.6 + c.g * 0.4;
      c.copy(dark).lerp(grey, Math.min(1, l * 1.7));
    } else if (hsl.h > 0.05 && hsl.h < 0.2 && hsl.l > 0.6) c.copy(pale);
    color.setXYZ(i, c.r, c.g, c.b);
    // A longer snout.
    if (headBones.has(bone)) {
      const z = position.getZ(i);
      const from = 0.43;
      if (z > from) position.setZ(i, from + (z - from) * 1.45);
    }
  }
  position.needsUpdate = true;
  color.needsUpdate = true;
  // For going red in the face: the head, but not its darks, its eyes and nose.
  const own = color.array.slice();
  const red = new Color('#e0382f');
  /** How much of the red each point of his head takes: his cheeks, and a little the tip of his nose. */
  const hot = [];
  const at = new Vector3();
  for (let i = 0; i < position.count; i += 1) {
    if (!headBones.has(skinIndex.getX(i))) continue;
    c.fromBufferAttribute(color, i).getHSL(hsl);
    if (hsl.l <= 0.12) continue;
    at.fromBufferAttribute(position, i);
    let much = 0;
    for (const [spot, reach, strong] of HOT) much = Math.max(much, strong * Math.min(1, 2 * (1 - at.distanceTo(spot) / reach)));
    if (much > 0.02) hot.push([i, much]);
  }
  const flush = (on) => {
    color.array.set(own);
    if (on) {
      for (const [i, much] of hot) {
        c.fromBufferAttribute(color, i).lerp(red, much);
        color.setXYZ(i, c.r, c.g, c.b);
      }
    }
    color.needsUpdate = true;
  };
  // Brows in his own grey, and ears to talk about.
  const face = skin.material[1];
  const before = face.onBeforeCompile;
  /** His eyelids and his mouth, once the face is made: asleep the lids are shut, and cross he frowns. */
  let lids = null;
  let mouth = null;
  const key = face.customProgramCacheKey;
  face.onBeforeCompile = (shader, renderer) => {
    before.call(face, shader, renderer);
    lids = shader.uniforms.uLid;
    mouth = shader.uniforms.uMouth;
    // Cross, his lids come down towards his nose: as they are they droop outwards, and that looks sad.
    const lean = (code) => code.replace('- x * 0.45', '- x * ( 0.45 + min( uLid.w, 0.0 ) * 1.5 )');
    shader.vertexShader = lean(shader.vertexShader);
    shader.fragmentShader = lean(shader.fragmentShader)
      // And his brows are thick then, to be read from across the clearing.
      .replace('vec2( 0.021, 0.0068 )', 'vec2( 0.021, 0.0068 ) * ( 1.0 - min( uLid.w, 0.0 ) * vec2( 0.6, 1.4 ) )')
      .replace('mix( col, dark,', 'mix( col, vec3( 0.05, 0.07, 0.11 ),')
      .replace('vec3( 0.80, 0.19, 0.02 )', 'vec3( 0.19, 0.24, 0.31 )');
  };
  face.customProgramCacheKey = () => `${key.call(face)} wolf`;
  /** How the cap sits: moved, turned, tipped, and how large; and how much of each ear is out. */
  const hat = { x: 0, y: 0, turn: 0, tip: 0, size: 1, earL: 1, earR: 1 };
  const hatAt = pip.bones.nightcap.position.clone();
  let capOn = capped;
  const wear = () => {
    const { nightcap, earL, earR } = pip.bones;
    nightcap.scale.setScalar(capOn ? hat.size : 0.0001);
    nightcap.position.set(hatAt.x + hat.x, hatAt.y + hat.y, hatAt.z);
    nightcap.rotation.set(0, hat.turn, hat.tip);
    earL.scale.setScalar((capOn ? 1.55 : 1.12) * hat.earL);
    earR.scale.setScalar((capOn ? 1.55 : 1.12) * hat.earR);
  };
  const cap = (on) => {
    capOn = on;
    Object.assign(hat, { x: 0, y: 0, turn: 0, tip: 0, size: 1, earL: 1, earR: 1 });
    wear();
  };
  cap(capped);
  pip.group.scale.setScalar(1.68);
  const belly = tummy(pip.bones);
  const move = pip.update;
  let dozing = false;
  let calm = false;
  const settle = pip.setCalm;
  /** How far he lies back, 0 to 1, and where he is going. */
  let back = 0;
  let want = 0;
  // The fox poses its bones anew for every picture it draws; what is added here is added once.
  /** How he holds his head and ears besides, for a tale that asks for it. */
  const turned = { headX: 0, headY: 0, headZ: 0, earL: 0, earR: 0, wag: 0, stamp: 0 };
  /** The head turns to where it is asked for, never in one picture. */
  const head = { headX: 0, headY: 0, headZ: 0 };
  /** Where he was, so that his tummy wobbles after he has moved. */
  const was = new Vector3(NaN);
  /** Time, for the beat of his tail. */
  let beat = 0;
  const fidgets = restlessness();
  /** How wide his mouth is, 0 to 1, and how wide it is to be. */
  let gape = 0;
  let gaping = 0;
  const open = () => {
    const { jaw, maw, mouth: inside } = pip.bones;
    if (!jaw) return;
    jaw.scale.setScalar(gape > 0.02 ? 1 : 0.0001);
    jaw.rotation.set(0.75 * gape, 0, 0);
    maw.scale.set(1, Math.max(0.0001, gape), gape > 0.02 ? 1 : 0.0001);
    maw.userData.low ??= maw.position.y;
    maw.position.y = maw.userData.low - 0.025 * gape;
    if (gape > 0.02) inside.scale.setScalar(0.001);
    if (mouth) mouth.value.y = Math.max(mouth.value.y, gape);
  };
  const felt = { ...PLAIN };
  let feeling = PLAIN;
  let mine = fidgets.still;
  const wag = () => (turned.wag + felt.wag) * (calm ? 0.2 : 1);
  const added = [
    // One front paw up, to bring it down hard.
    ['upperR', 'x', () => -0.95 * turned.stamp],
    ['foreR', 'x', () => 1.5 * turned.stamp],
    // Head up with an open mouth, so that the child looks into it.
    ['head', 'x', () => LIE.nod * back + head.headX + mine.headX + felt.headX - 0.3 * gape],
    ['head', 'y', () => head.headY + mine.headY],
    ['head', 'z', () => LIE.roll * back + head.headZ + mine.headZ + felt.headZ],
    ['earL', 'z', () => turned.earL + mine.earL + felt.ears],
    ['earR', 'z', () => -turned.earR - mine.earR - felt.ears],
    ['tail1', 'y', () => Math.sin(beat * 11) * wag() + mine.tail],
    // Up off the ground, so that the wag is seen when he sits.
    ['tail1', 'x', () => (turned.wag + felt.wag) * 0.9],
    ['tail3', 'y', () => Math.sin(beat * 11 - 1) * wag()],
  ].map(([bone, axis, by]) => ({ bone, axis, by, base: 0, set: NaN }));
  const tip = () => {
    for (const a of added) {
      const { rotation } = pip.bones[a.bone];
      if (rotation[a.axis] !== a.set) a.base = rotation[a.axis];
      rotation[a.axis] = a.set = a.base + a.by();
    }
    const body = skin.parent;
    body.rotation.order = 'YXZ';
    body.rotation.x = -LIE.lean * back;
  };
  return Object.assign(pip, {
    cap,
    /** For a game: how the cap sits and how much of each ear is out; set, then it stays so. */
    hat,
    /** Red in the face with temper, or himself again. @param {boolean} on */
    flush,
    belly,
    skin,
    /** Opens his mouth wide, or snaps it shut. @param {boolean} on */
    gape(on) {
      gaping = on ? 1 : 0;
    },
    /** Shut his eyes where he sits, or open them. @param {boolean} on */
    doze(on) {
      dozing = on;
      pip.dozing = on;
    },
    /** Flop back against the pillow, tummy up, or sit up again. @param {boolean} on @param {boolean} [atOnce] */
    lie(on, atOnce = false) {
      want = on ? 1 : 0;
      if (atOnce) back = want;
    },
    dozing: false,
    turned,
    /** Takes on a feeling, gently. @param {keyof typeof FEELINGS} [name] @param {boolean} [atOnce] */
    feel(name = 'calm', atOnce = false) {
      const { pose = null, ...rest } = /** @type {{ pose?: string }} */ (FEELINGS[name]);
      feeling = { ...PLAIN, ...rest };
      if (atOnce) Object.assign(felt, feeling);
      pip.setPose(pose);
    },
    setCalm(next) {
      calm = next;
      settle(next);
    },
    /** @param {number} dt */
    update(dt) {
      beat += dt;
      for (const part of Object.keys(felt)) felt[part] += (feeling[part] - felt[part]) * Math.min(1, dt * 4);
      mine = restless && !dozing && !calm ? fidgets.update(dt) : fidgets.still;
      // Asleep or full he does not fidget: a paw would go through his tummy.
      pip.hush(dozing || belly.size > 0);
      move(dt);
      const { x, y, z } = pip.group.position;
      belly.update(dt, calm, dozing, Number.isNaN(was.x) ? 0 : Math.hypot(x - was.x, y - was.y, z - was.z));
      was.set(x, y, z);
      back += (want - back) * Math.min(1, dt * (calm ? 20 : 5));
      // Opening takes a moment; shutting is a snap.
      for (const axis of /** @type {const} */ (['headX', 'headY', 'headZ'])) head[axis] += (turned[axis] - head[axis]) * Math.min(1, dt * 7);
      gape += (gaping - gape) * Math.min(1, dt * (gaping ? 9 : 22));
      tip();
      wear();
      open();
      if (dozing && lids) Object.assign(lids.value, { x: 1, y: 1, z: 0 });
      const { cross } = felt;
      // Brows down in a frown over narrowed eyes, the mouth turned down.
      if (cross > 0.01 && lids && mouth) {
        Object.assign(lids.value, { x: Math.max(lids.value.x, 0.42 * cross), y: 0, z: 0, w: -0.8 * cross });
        Object.assign(mouth.value, { x: mouth.value.x + (-1 - mouth.value.x) * cross, z: mouth.value.z + (-2.1 - mouth.value.z) * cross });
      }
    },
  });
}
