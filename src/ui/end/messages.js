/** @file The words of the end of a tale. Dutch and English until T11 brings the other languages. */

import { registerMessages } from '../../i18n/index.js';

const END = {
  en: { word: 'The end', wood: 'Back to the wood', done: 'Done' },
  nl: { word: 'Uit', wood: 'Terug naar het bos', done: 'Klaar' },
};

registerMessages('end', END);
