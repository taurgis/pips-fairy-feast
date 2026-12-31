/** @file The words of the book. Dutch and English until T11 brings the other languages. */

import { registerMessages } from '../../i18n/index.js';

const BOOK = {
  en: {
    home: 'To the wood', play: 'Read aloud or stop', back: 'Page before',
    next: 'Next page', anew: 'From the beginning', picture: 'The picture of the story. Tap the figures.',
  },
  nl: {
    home: 'Naar het bos', play: 'Voorlezen of stoppen', back: 'Vorig blad',
    next: 'Volgend blad', anew: 'Opnieuw beginnen', picture: 'De tekening bij het verhaal. Tik op de figuren.',
  },
};

registerMessages('book', BOOK);
