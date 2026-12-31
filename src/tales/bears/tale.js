/**
 * @file Goldilocks and the three bears, page by page: the place, who says which sentence, and where a game
 * starts. The words are in text.js, key by key.
 */

const v = 'narrator';
/**
 * The sentences of the page of this name, said by `who` in turn. A page has a name and no number, in its
 * words, its direction and its recording, so that one can be put in between.
 */
const page = (id, who) => who.map((speaker, i) => /** @type {[string, string]} */ ([speaker, `bears.${id}_${i + 1}`]));
/** @param {string} id @param {string[]} who @param {Omit<import('../../contracts.js').Page, 'id'|'lines'>} rest */
const sheet = (id, who, rest) => ({ id, ...rest, lines: page(id, who) });
/** The same question three times: the large bear growls, the middle one asks, the small one says. */
const asks = [['b1', v], ['b2', v], ['b3', v]].flat();

/** @type {import('../../contracts.js').Page[]} */
export const PAGES = [
  sheet('porridge', [v, v, 'b3', 'b3', v, 'b1', v], { place: 'home' }),
  sheet('meet', [v, v, 'goud'], { place: 'path' }),
  sheet('peek', [v, v, 'goud', 'goud', 'goud', 'pip', v], { place: 'front', act: { after: 1, run: 'peek' }, cuts: [2] }),
  sheet('knock', [v, 'goud', v, 'pip', v], { place: 'front', act: { after: -1, run: 'knock' } }),
  sheet('taste', [v, 'goud', 'goud', 'goud', v], { place: 'home', act: { after: 0, run: 'taste', says: 3, next: 4 }, linger: 1 }),
  sheet('chair', [v, 'goud', 'goud', 'goud', v, v, 'goud', v, 'pip', v], { place: 'home', act: { after: 3, run: 'rock' }, cuts: [4] }),
  sheet('bed', [v, 'goud', 'goud', 'goud', v, v], { place: 'home', linger: 1.5 }),
  sheet('walk', [v, v, v, v, 'b3', v, 'b1', v, 'b1'], { place: 'path', act: { after: 0, run: 'walk', says: 3, next: 4 }, cuts: [4] }),
  sheet('home', [v, ...asks, 'b3', ...asks, 'b3'], { place: 'home', act: { after: 0, run: 'who', says: 4 }, cuts: [9] }),
  sheet('dream', [v, v, v, v, v], { place: 'home', act: { after: 0, run: 'dream', says: 3, next: 4 } }),
  sheet('upstairs', [v, 'b1', v, 'b2', v, 'b3', v, 'b3', v, v, v, v, v], { place: 'home', cuts: [8] }),
  sheet('sorry', [v, 'wolf', 'goud', v, v, 'goud', v, 'goud', v, v, v, v, 'b3', v], { place: 'path', act: { after: 8, run: 'mend', says: 3 }, cuts: [4, 9] }),
  sheet('supper', ['b1', v, v, v, v, v, v, v], { place: 'home', act: { after: 2, run: 'stir' }, linger: 2.5, cuts: [4] }),
];

/** @type {import('../../contracts.js').Tale} */
export const BEARS_TALE = { id: 'bears', pages: PAGES, gives: 'porridge', needs: 'hammer' };
