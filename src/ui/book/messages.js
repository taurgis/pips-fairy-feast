/** @file The words of the book. Dutch and English until T11 brings the other languages. */

import { registerMessages } from '../../i18n/index.js';

const BOOK = {
  en: {
    listen: 'Read to me', self: 'Read myself', note: 'Read by a computer voice.',
    home: 'To the start', play: 'Read aloud or stop', back: 'Page before', next: 'Next page',
    picture: 'The picture of the story. Tap the figures.',
  },
  nl: {
    listen: 'Lees voor', self: 'Zelf lezen', note: 'Voorgelezen door een computerstem.',
    home: 'Naar het begin', play: 'Voorlezen of stoppen', back: 'Vorig blad', next: 'Volgend blad',
    picture: 'De tekening bij het verhaal. Tik op de figuren.',
  },
};

registerMessages('book', BOOK);
