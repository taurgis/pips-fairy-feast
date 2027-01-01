/** @file The words of the end of a tale. Dutch and English until T11 brings the other languages. */

import { registerMessages } from '../../i18n/index.js';

const END = {
  en: { word: 'The end', wood: 'Back to the wood', done: 'Done', tired: 'Pip is tired. Rest now.', break: 'Shall we rest a little?' },
  nl: { word: 'Uit', wood: 'Terug naar het bos', done: 'Klaar', tired: 'Pip is moe. Even rusten.', break: 'Even pauze?' },
};

registerMessages('end', END);
