/** @file The words of the book. Dutch, English and French until T11 brings the other languages. */

import { registerMessages } from '../../i18n/index.js';

const BOOK = {
  en: {
    home: 'To the wood', play: 'Read aloud or stop', back: 'Page before',
    next: 'Next page', anew: 'From the beginning', picture: 'The picture of the story. Tap the figures.',
  },
  fr: {
    home: 'Retour au bois', play: 'Écouter ou arrêter', back: 'Page précédente',
    next: 'Page suivante', anew: 'Recommencer', picture: 'L’image de l’histoire. Touche les personnages.',
  },
  nl: {
    home: 'Naar het bos', play: 'Voorlezen of stoppen', back: 'Vorig blad',
    next: 'Volgend blad', anew: 'Opnieuw beginnen', picture: 'De tekening bij het verhaal. Tik op de figuren.',
  },
};

registerMessages('book', BOOK);
