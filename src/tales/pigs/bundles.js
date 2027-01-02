/**
 * @file Page one: each pig takes up what he chose. He walks behind it, bends, gets hold of it and stands with it
 * until the page is over: the straw over his shoulder, the log under his arm, the stones hugged.
 */

import { WEIGHTS } from './spots.js';

/** Bending down to it, and then how it is carried: where on the pig's chest, how turned, and the arms. */
const BEND = { pitch: 0.75, hipY: -0.08, upLx: 1.2, upRx: 1.2, elL: 0.2, elR: 0.2, headP: -0.35 };
const GRIPS = {
  straw: { at: [0.34, 0.34, -0.14], angles: [0, 0.35, 0.95], arms: { upLx: 0.5, upLz: 1.1, elL: 1.7 } },
  wood: { at: [0.3, 0.13, 0.1], angles: [0, 1.05, 0.14], arms: { upLz: 0.55, elL: 1 } },
  stone: { at: [0, 0.07, 0.37], angles: [0, 0, 0], arms: { upLx: 0.85, upRx: 0.85, upLz: -0.05, upRz: -0.05, elL: 0.55, elR: 0.55, hipY: -0.05, pitch: -0.1 } },
};

/**
 * @param {import('./set.js').Toolbox} S @param {number} when @param {'straw' | 'wood' | 'stone'} name
 * @param {'p1' | 'p2' | 'p3'} who @param {number} turn which way he stands once he has it
 */
export function takesUp(S, when, name, who, turn) {
  const { cast, go, later, things } = S;
  const pig = S[who];
  const [x, , z] = WEIGHTS[name];
  later(when, () => {
    pig.look(null);
    go[who].go([[x, z - 0.5]], turn, 1.1);
  });
  later(when + 1, () => {
    pig.want = { ...BEND };
    pig.emptyHands = name === 'stone';
  });
  later(when + 1.45, () => {
    const grip = GRIPS[name];
    cast.hold(things[name], pig.torso, grip.at, grip.angles, 0.5);
  });
  later(when + 1.65, () => {
    pig.want = { ...GRIPS[name].arms };
  });
}
