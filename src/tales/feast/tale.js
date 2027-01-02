/**
 * @file Cinderella and the feast, page by page: the place, who says which sentence, and where a game starts.
 * The words are in text.js, key by key.
 */

const v = 'narrator';
const a = 'asse';
const t = 'tall';
const s = 'small';
const f = 'fairy';
/** The sentences of the page of this name, said by `who` in turn. */
const page = (id, who) => who.map((speaker, i) => /** @type {[string, string]} */ ([speaker, `feast.${id}_${i + 1}`]));
/** @param {string} id @param {string[]} who @param {Omit<import('../../contracts.js').Page, 'id'|'lines'>} rest */
const sheet = (id, who, rest) => ({ id, ...rest, lines: page(id, who) });
/** @param {number} n @param {string} who */
const many = (n, who) => Array.from({ length: n }, () => who);

/** @type {import('../../contracts.js').Page[]} */
export const PAGES = [
  sheet('home', [v, v, v, v, v], { place: 'hearth' }),
  sheet('hair', [v, t, s, v, a, v, t, t, v, v], { place: 'chamber', act: { after: 2, run: 'hair' }, linger: 4 }),
  sheet('fairy', [v, v, f, v, f, 'pip', v, f, v, f, ...many(6, v)], { place: 'hearth', act: { after: 9, run: 'crumbs', says: 6 } }),
  sheet('coach', [v, v, v, v, f, v, f], { place: 'road', act: { after: -1, run: 'circles' }, linger: 3 }),
  sheet('drive', [v, 'guest', v, v], { place: 'road', act: { after: 0, run: 'drive' } }),
  sheet('hall', [v, v, v, v, v, t, v], { place: 'hall', act: { after: 4, run: 'oranges' } }),
  sheet('dance', ['prince', v, v, v, v, v], { place: 'hall', act: { after: 1, run: 'dance' } }),
  sheet('clock', [v, ...many(12, v), a, v, v, v, v], { place: 'stairs', act: { after: 0, run: 'count', says: 12 } }),
  sheet('shoe', [v, 'prince', 'guest', 'guest', 'guest'], { place: 'curtain', act: { after: 1, run: 'slipper', says: 3 } }),
  sheet('fits', [v, v, v, a, v, s, v, v, v], { place: 'hearth', act: { after: 6, run: 'fits' } }),
  sheet('table', [v, v, v, v, 'pip', 'pip', 'pip'], { place: 'hall', act: { after: 2, run: 'spoons' } }),
  sheet('door', [v, t, v, a, v, a, v, v, 'wolf', a, v], { place: 'hall', linger: 3 }),
  sheet('sleep', [v, v, v, v, v, v, v, v], { place: 'night', act: { after: 1, run: 'lights' }, linger: 3 }),
];

/** @type {import('../../contracts.js').Tale} */
export const FEAST_TALE = { id: 'feast', pages: PAGES, gives: 'nothing', needs: 'spoons' };
