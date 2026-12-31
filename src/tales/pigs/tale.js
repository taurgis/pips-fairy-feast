/**
 * @file The three little pigs, page by page: the place, who says which sentence, and where a game starts.
 * The words are in text.js, key by key.
 */

const v = 'narrator';
/**
 * The sentences of the page of this name, said by `who` in turn. A page has a name and no number, in its
 * words, its direction and its recording, so that one can be put in between.
 */
const page = (id, who) => who.map((speaker, i) => /** @type {[string, string]} */ ([speaker, `pigs.${id}_${i + 1}`]));
/** @param {string} id @param {string[]} who @param {Omit<import('../../contracts.js').Page, 'id'|'lines'>} rest */
const sheet = (id, who, rest) => ({ id, ...rest, lines: page(id, who) });

/** @type {import('../../contracts.js').Page[]} */
export const PAGES = [
  sheet('home', [v, v, 'mama', v, 'mama', 'p1', v, 'p1', 'p2', v, 'p3', v, 'p3'], { place: 'clearing', act: { after: 4, run: 'lift' } }),
  sheet('building', [v, v, v, v, 'p3', 'p3', 'p3'], { place: 'clearing', act: { after: 3, run: 'bricks', says: 3 } }),
  sheet('straw', [v, v, 'wolf', 'p1', 'wolf', v, v], { place: 'yard', act: { after: 4, run: 'blow' } }),
  sheet('wood', [v, 'wolf', 'p2', 'wolf', v, v], { place: 'yard' }),
  sheet('stone', [v, 'p1', v, 'wolf', 'p3', v, v, v], { place: 'yard', act: { after: 4, run: 'blow' } }),
  sheet('turnips', [v, v, 'wolf', 'wolf', 'wolf', 'p3', v, v, v, v, v], { place: 'yard', act: { after: 7, run: 'pull', says: 3 }, cuts: [7] }),
  sheet('late', [v, 'wolf', 'p3', 'p3', v, 'p3', v, v, 'wolf', v, 'wolf', 'p2', v], { place: 'yard' }),
  sheet('apples', [v, v, v, 'wolf', 'wolf', 'p2', v, 'p2', v, v, v], { place: 'orchard', act: { after: 7, run: 'apples' }, cuts: [8] }),
  sheet('fair', [v, 'wolf', 'wolf', 'wolf', 'p1', v, v, v, v, v, v], { place: 'yard', act: { after: 8, run: 'ride', says: 2 }, cuts: [6] }),
  sheet('barrel', [v, v, 'p1', v, v, v, 'wolf', v, v, v, v, 'p1', v, 'p1', v], { place: 'hill', act: { after: 3, run: 'roll', says: 6 }, cuts: [4, 9] }),
  sheet('chimney', ['wolf', v, v, 'p3', v, v, 'wolf', v, v], { place: 'house', act: { after: 4, run: 'pot' }, linger: 1.5, cuts: [3, 5] }),
  sheet('wet', [v, 'wolf', v, 'pip', v, v, 'wolf', v, 'p3', v, 'p3'], { place: 'yard' }),
  sheet('night', [v, v, v, v, 'p3', v, v, v, v, v, v], { place: 'house', linger: 2 }),
];

/** @type {import('../../contracts.js').Tale} */
export const PIGS_TALE = { id: 'pigs', pages: PAGES, gives: 'hammer', needs: 'handkerchief' };
