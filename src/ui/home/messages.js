/** @file The words of the start screen. Dutch and English until T11 brings the other languages. */

import { registerMessages } from '../../i18n/index.js';

const HOME_MESSAGES = {
  en: { name: 'Pip’s Fairy Feast', hello: 'Say hello to Pip' },
  nl: { name: 'Pip’s Fairy Feast', hello: 'Zeg Pip gedag' },
};

registerMessages('start', HOME_MESSAGES);
