/**
 * @file Little Red Riding Hood, page by page: the place, who says which sentence, and where a game starts.
 * The words are in text.js, key by key.
 */

/** @type {import('../../contracts.js').Page[]} */
export const PAGES = [
  {
    place: 'house',
    lines: [
      ['narrator', 'red.p1_1'],
      ['narrator', 'red.p1_2'],
      ['narrator', 'red.p1_3'],
      ['narrator', 'red.p1_4'],
    ],
  },
  {
    place: 'house',
    lines: [
      ['narrator', 'red.p2_1'],
      ['mother', 'red.p2_2'],
      ['red', 'red.p2_3'],
      ['narrator', 'red.p2_4'],
      ['pip', 'red.p2_5'],
      ['narrator', 'red.p2_6'],
      ['pip', 'red.p2_7'],
    ],
  },
  {
    place: 'wood',
    lines: [
      ['narrator', 'red.p3_1'],
      ['narrator', 'red.p3_2'],
      ['wolf', 'red.p3_3'],
      ['red', 'red.p3_4'],
      ['narrator', 'red.p3_5'],
      ['red', 'red.p3_6'],
    ],
  },
  {
    place: 'wood',
    act: { after: 2, run: 'flowers', says: 3 },
    lines: [
      ['wolf', 'red.p4_1'],
      ['narrator', 'red.p4_2'],
      ['narrator', 'red.p4_3'],
      ['narrator', 'red.p4_4'],
      ['narrator', 'red.p4_5'],
      ['narrator', 'red.p4_6'],
      ['narrator', 'red.p4_7'],
      ['pip', 'red.p4_8'],
    ],
  },
  {
    place: 'room',
    lines: [
      ['narrator', 'red.p5_1'],
      ['grandma', 'red.p5_2'],
      ['narrator', 'red.p5_3'],
      ['wolf', 'red.p5_4'],
      ['narrator', 'red.p5_5'],
      ['grandma', 'red.p5_6'],
      ['narrator', 'red.p5_7'],
      ['narrator', 'red.p5_8'],
      ['narrator', 'red.p5_9'],
      ['narrator', 'red.p5_10'],
    ],
  },
  {
    place: 'room',
    act: { after: 2, run: 'scent' },
    lines: [
      ['narrator', 'red.p6_1'],
      ['pip', 'red.p6_2'],
      ['narrator', 'red.p6_3'],
      ['red', 'red.p6_4'],
      ['wolf', 'red.p6_5'],
      ['red', 'red.p6_6'],
      ['wolf', 'red.p6_7'],
      ['red', 'red.p6_8'],
      ['wolf', 'red.p6_9'],
      ['red', 'red.p6_10'],
      ['wolf', 'red.p6_11'],
      ['narrator', 'red.p6_12'],
      ['narrator', 'red.p6_13'],
      ['narrator', 'red.p6_14'],
    ],
  },
  {
    place: 'room',
    lines: [
      ['narrator', 'red.p7_1'],
      ['pip', 'red.p7_2'],
      ['narrator', 'red.p7_3'],
      ['narrator', 'red.p7_4'],
      ['hunter', 'red.p7_5'],
      ['narrator', 'red.p7_6'],
      ['narrator', 'red.p7_7'],
      ['narrator', 'red.p7_8'],
      ['narrator', 'red.p7_9'],
      ['red', 'red.p7_10'],
      ['narrator', 'red.p7_11'],
      ['grandma', 'red.p7_12'],
    ],
  },
  {
    place: 'room',
    act: { after: 9, run: 'cake' },
    lines: [
      ['narrator', 'red.p8_1'],
      ['narrator', 'red.p8_2'],
      ['narrator', 'red.p8_3'],
      ['narrator', 'red.p8_4'],
      ['wolf', 'red.p8_5'],
      ['narrator', 'red.p8_6'],
      ['wolf', 'red.p8_7'],
      ['grandma', 'red.p8_8'],
      ['narrator', 'red.p8_9'],
      ['narrator', 'red.p8_10'],
      ['narrator', 'red.p8_11'],
      ['narrator', 'red.p8_12'],
    ],
  },
  {
    place: 'room',
    lines: [
      ['red', 'red.p9_1'],
      ['narrator', 'red.p9_2'],
      ['narrator', 'red.p9_3'],
      ['narrator', 'red.p9_4'],
      ['narrator', 'red.p9_5'],
      ['narrator', 'red.p9_6'],
      ['narrator', 'red.p9_7'],
      ['narrator', 'red.p9_8'],
      ['narrator', 'red.p9_9'],
      ['narrator', 'red.p9_10'],
      ['narrator', 'red.p9_11'],
      ['narrator', 'red.p9_12'],
    ],
  },
];

/** @type {import('../../contracts.js').Tale} */
export const RED = { id: 'red', pages: PAGES, gives: 'handkerchief', needs: null };
