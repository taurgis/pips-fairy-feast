/** @file The words of the end of a tale. Dutch and English until T11 brings the other languages. */

import { registerMessages } from '../../i18n/index.js';

const END = {
  en: { word: 'The end', again: 'Once more', done: 'Done' },
  nl: { word: 'Uit', again: 'Nog een keer', done: 'Klaar' },
};

registerMessages('end', END);
