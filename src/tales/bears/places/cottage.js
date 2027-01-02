/**
 * @file Goldilocks' own little house, close by the house of the bears: a pink roof and one big lit window
 * where she stands to say good night. It is only there at the end of her tale.
 */

import { Group, Mesh, MeshBasicMaterial } from 'three';
import { ball, block, flat, solid } from '../../../render/figures/shapes.js';
import { still } from '../../../render/scenery.js';

/** Where the house stands, and inside its window: her feet, hidden below the sill. She stands to one side,
 * so that her waving hand stays in the window. */
export const COTTAGE = Object.freeze([4.45, 0.25]);
export const IN_WINDOW = Object.freeze([COTTAGE[0] + 0.45, 0.12, COTTAGE[1] - 0.3]);

const [SILL, HEAD] = [0.78, 1.72];
const [LEFT, RIGHT] = [-0.4, 0.88];
const WIDE = 1.08;
const FRAME = '#a86f45';
const WALL = '#f3e0bf';
const ROOF = '#c4547a';

/** A front wall in four pieces round the window, two side walls and a steep pink roof. */
function walls() {
  const [x, z] = COTTAGE;
  const part = (from, to, low, high) => block([x + (from + to) / 2, (low + high) / 2, z], [to - from, high - low, 0.12], WALL, 0.02);
  const list = [
    part(-WIDE, WIDE, 0, SILL),
    part(-WIDE, LEFT, SILL, HEAD),
    part(RIGHT, WIDE, SILL, HEAD),
    part(-WIDE, WIDE, HEAD, 2),
    // The gable, narrower and narrower under the roof.
    ...[0, 1, 2, 3].map((i) => block([x, 2.08 + i * 0.16, z - 0.01], [(WIDE - 0.1) * 2 - i * 0.42, 0.17, 0.1], WALL, 0.02)),
    ...[-1, 1].map((s) => block([x + s * (WIDE - 0.05), 1, z - 0.36], [0.1, 2, 0.66], '#dcc39b', 0.02)),
    block([x, 0.04, z + 0.1], [WIDE * 2 + 0.12, 0.08, 0.2], '#b9b2a8', 0.02),
    block([x - 0.6, 2.6, z - 0.2], [0.22, 0.55, 0.22], '#a6633f', 0.03),
  ];
  const lean = Math.atan(0.9 / (WIDE + 0.14));
  const long = Math.hypot(0.9, WIDE + 0.14);
  for (const s of [-1, 1]) {
    list.push(block([x + (s * (WIDE + 0.14)) / 2, 2.35, z - 0.16], [long + 0.08, 0.17, 0.72], ROOF, 0.05, [0, 0, -s * lean]));
    for (let i = 0; i < 7; i += 1) {
      const k = (i + 0.5) / 7;
      list.push(ball([x + s * k * (WIDE + 0.14), 2.8 - k * 0.9 - 0.07, z + 0.2], [0.11, 0.09, 0.04], i % 2 ? '#d46a8c' : '#b8466c', null, [0, 0, -s * lean]));
    }
  }
  return list;
}

/** The window frame with its sill and a box of flowers, and a small round-topped door. */
function trim() {
  const [x, z] = COTTAGE;
  const mid = (LEFT + RIGHT) / 2;
  const high = (SILL + HEAD) / 2;
  const list = [
    block([x + mid, HEAD + 0.03, z + 0.07], [RIGHT - LEFT + 0.14, 0.08, 0.08], FRAME, 0.02),
    block([x + mid, SILL - 0.03, z + 0.1], [RIGHT - LEFT + 0.2, 0.08, 0.18], FRAME, 0.02),
    ...[LEFT - 0.02, RIGHT + 0.02].map((dx) => block([x + dx, high, z + 0.07], [0.07, HEAD - SILL, 0.07], FRAME, 0.02)),
    block([x + mid, SILL - 0.17, z + 0.14], [RIGHT - LEFT, 0.13, 0.15], ROOF, 0.03),
    // The door, left of the window.
    block([x - 0.76, 0.6, z + 0.07], [0.44, 1.18, 0.05], '#7a9ec9', 0.03),
    ball([x - 0.76, 1.19, z + 0.07], [0.22, 0.2, 0.03], '#7a9ec9'),
    ball([x - 0.64, 0.58, z + 0.12], 0.04, '#ffd24d'),
  ];
  for (let i = 0; i < 5; i += 1) list.push(ball([x + mid - 0.4 + i * 0.2, SILL - 0.08 + (i % 2) * 0.03, z + 0.18], 0.06, ['#ffd24d', '#ffffff', '#e8637a'][i % 3]));
  return list;
}

export function cottage() {
  const [x, z] = COTTAGE;
  const mid = x + (LEFT + RIGHT) / 2;
  const pane = (colour, glows) => {
    const shape = block([mid, (SILL + HEAD) / 2, z - 0.62], [RIGHT - LEFT + 0.34, HEAD - SILL + 0.3, 0.02], colour, 0.004);
    return glows ? new Mesh(shape, new MeshBasicMaterial({ vertexColors: true, toneMapped: false })) : solid([], [shape]);
  };
  const lit = pane('#ffe2a0', true);
  const dark = pane('#39365c', false);
  const group = new Group();
  group.add(still([...walls(), ...trim(), flat([x - 0.6, 2.9, z - 0.2], [0.14, 0.04, 0.14], '#8c4a61')]), lit, dark);
  return {
    group,
    /** The light in her room. @param {boolean} on */
    light(on) {
      lit.visible = on;
      dark.visible = !on;
    },
  };
}
