/**
 * @file The Bremen town musicians, page by page: the place, who says which sentence, and where a game
 * starts. The words are in text.js, key by key.
 */

const v = 'narrator';
const e = 'donkey';
const d = 'dog';
const c = 'cat';
const h = 'cock';
const p = 'pip';
const r = 'big';
const t = 'thin';
const s = 'small';
/** The sentences of the page of this name, said by `who` in turn. */
const page = (id, who) => who.map((speaker, i) => /** @type {[string, string]} */ ([speaker, `band.${id}_${i + 1}`]));
/** @param {string} id @param {string[]} who @param {Omit<import('../../contracts.js').Page, 'id'|'lines'>} rest */
const sheet = (id, who, rest) => ({ id, ...rest, lines: page(id, who) });

/** @type {import('../../contracts.js').Page[]} */
export const PAGES = [
  sheet('donkey', [v, v, v, e, v, e, p, v], { place: 'road' }),
  sheet('road', [v, d, v, c, v, h, v, e, v, e, e, d, c, h], { place: 'road', act: { after: 9, run: 'calls' } }),
  sheet('practise', [v, v, v, v, v, v, e, v], { place: 'road', act: { after: 3, run: 'practise' } }),
  sheet('night', [v, v, v, v, v, v, v, v], { place: 'tree', act: { after: 3, run: 'weathercock', says: 2 } }),
  sheet('window', [h, v, v, v, d, v, e, v, e], { place: 'yard' }),
  sheet('plan', [v, v, v, v, v, v], { place: 'yard', act: { after: 0, run: 'tower', says: 4 } }),
  sheet('noise', [e, v, e, e, d, c, h, v, r, v, v], { place: 'yard', act: { after: 2, run: 'louder' } }),
  sheet('feast', [v, v, v, v, v, v, v, v], { place: 'inside' }),
  sheet('bush', [v, v, r, t, s, v, v], { place: 'bush', act: { after: 5, run: 'straws' } }),
  sheet('midnight', [v, v, v, v, c, d, e, h, v], { place: 'inside', act: { after: 3, run: 'wake', says: 4, next: 9 } }),
  sheet('witch', [s, v, s, s, s, s, v, v, v, v, v, v, v, h], { place: 'inside', act: { after: 5, run: 'shadows', says: 3, next: 12 } }),
  sheet('sleep', [v, v, v, v, v, e, v, e, v, v, v, v], { place: 'yard', linger: 3 }),
];

/** @type {import('../../contracts.js').Tale} */
export const BAND_TALE = { id: 'band', pages: PAGES, gives: 'lantern', needs: 'pumpkin' };
