/** @file The words of the end of a tale. Dutch, English and French until T11 brings the other languages. */

import { registerMessages } from '../../i18n/index.js';

const END = {
  en: { word: 'The end', wood: 'Back to the wood', done: 'Done', tired: 'Pip is tired. Rest now.', break: 'Shall we rest a little?' },
  fr: { word: 'Fin', wood: 'Retour au bois', done: 'Fini', tired: 'Pip est fatigué. On se repose.', break: 'On fait une petite pause ?' },
  nl: { word: 'Uit', wood: 'Terug naar het bos', done: 'Klaar', tired: 'Pip is moe. Even rusten.', break: 'Even pauze?' },
};

registerMessages('end', END);
