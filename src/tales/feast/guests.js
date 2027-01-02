/**
 * @file Who comes along to the feast out of each tale that was read, and what each kind of guest can do of
 * what the tale asks of everybody.
 */

import { bear, BEARS } from '../../render/figures/bear.js';
import { father, gretel, hans } from '../../render/figures/cake-people.js';
import { cat } from '../../render/figures/farm/cat.js';
import { dog } from '../../render/figures/farm/dog.js';
import { donkey } from '../../render/figures/farm/donkey.js';
import { rooster } from '../../render/figures/farm/rooster.js';
import { goldilocks } from '../../render/figures/goldilocks.js';
import { grandmother, redHood } from '../../render/figures/people.js';
import { pig, PIGS } from '../../render/figures/pig.js';

/** Who comes along out of each tale that was read: their names and how each is made. */
export const GUESTS = Object.freeze({
  red: { hood: redHood, gran: () => grandmother() },
  pigs: { pig1: () => pig(PIGS[0]), pig2: () => pig(PIGS[1]), pig3: () => pig(PIGS[2]) },
  bears: { bigbear: () => bear(BEARS.b1), mumbear: () => bear(BEARS.b2), babybear: () => bear(BEARS.b3), goldie: goldilocks },
  cake: { hans, gretel, father },
  band: { donkey, hound: dog, cat, rooster },
});
/**
 * What the tale asks of everybody, in the words of each kind of guest. People know all of it; a beast answers
 * with what comes nearest, and does nothing where it has nothing.
 */
const PIG = { wave: 'wave', nod: 'nod', laugh: 'laugh', point: 'point', yawn: 'yawn', shake: 'no', gasp: 'squeal', big: 'cheer', jump: 'cheer', twirl: 'cheer' };
const BEAR = { ...PIG, gasp: 'startle' };
const BEAST = { nod: 'nod', shake: 'shake', yawn: 'yawn', gasp: 'gasp', wave: 'joy', laugh: 'joy', big: 'joy', jump: 'joy', twirl: 'joy' };
const BIRD = { nod: 'nod', shake: 'shake', gasp: 'gasp', wave: 'flap', laugh: 'joy', big: 'joy', jump: 'flap', twirl: 'flap' };
export const WORDS = Object.freeze({ pig1: PIG, pig2: PIG, pig3: PIG, bigbear: BEAR, mumbear: BEAR, babybear: BEAR, donkey: BEAST, hound: BEAST, cat: BEAST, rooster: BIRD });
/** @param {any} actor @param {Record<string, string>} words */
export function translate(actor, words) {
  const own = actor.do.bind(actor);
  actor.do = (name, more) => {
    if (words[name]) own(words[name], more);
  };
}
