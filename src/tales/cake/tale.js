/**
 * @file Hansel and Gretel, page by page: the place, who says which sentence, and where a game starts. The
 * words are in text.js, key by key.
 */

const v = 'narrator';
const h = 'hans';
const g = 'gretel';
const w = 'witch';
const d = 'duck';
const f = 'wolf';
/** The sentences of the page of this name, said by `who` in turn. */
const page = (id, who) => who.map((speaker, i) => /** @type {[string, string]} */ ([speaker, `cake.${id}_${i + 1}`]));
/** @param {string} id @param {string[]} who @param {Omit<import('../../contracts.js').Page, 'id'|'lines'>} rest */
const sheet = (id, who, rest) => ({ id, ...rest, lines: page(id, who) });

/** @type {import('../../contracts.js').Page[]} */
export const PAGES = [
  sheet('home', [v, v, v, g, v, v, v, v, v, v, v, v, v, v, v], { place: 'path', act: { after: 6, run: 'pebbles', says: 6 } }),
  sheet('crumbs', [v, v, v, v, h, v, g, v], { place: 'wood' }),
  sheet('tree', [v, g, v, g, v, v, v], { place: 'wood', act: { after: 3, run: 'leaves', says: 3 } }),
  sheet('bird', [v, v, h, v, v, v, v], { place: 'wood', act: { after: 1, run: 'sing' } }),
  sheet('house', [v, v, v, v, v, v, w, w, h, v], { place: 'sweet', act: { after: 5, run: 'break' } }),
  sheet('witch', [v, v, w, v, v, v, w, v, w], { place: 'sweet' }),
  sheet('cook', [v, v, v, v, v, v, v, w, v, g, v], { place: 'kitchen', act: { after: 3, run: 'pancakes', says: 3 } }),
  sheet('bone', [w, v, v, v, v, w, v, w, v], { place: 'kitchen', act: { after: 4, run: 'bone' } }),
  sheet('oven', [v, w, g, v, g, w, w, v, v, v, v, v, w, v, g], { place: 'kitchen', act: { after: 7, run: 'push' } }),
  sheet('key', [v, v, v, h, v, v], { place: 'kitchen', act: { after: -1, run: 'key' } }),
  sheet('duck', [v, g, d, v, v, v, v], { place: 'water', act: { after: 3, run: 'duck', says: 3 } }),
  sheet('back', [v, h, v, v, v, v, v, v, v, v], { place: 'path', act: { after: 2, run: 'back', says: 6 } }),
  sheet('feast', [v, v, v, v, v, v, f, v, v, v, v, v, v, v, v], { place: 'cottage', linger: 2 }),
];

/** @type {import('../../contracts.js').Tale} */
export const CAKE_TALE = { id: 'cake', pages: PAGES, gives: 'pumpkin', needs: 'porridge' };
