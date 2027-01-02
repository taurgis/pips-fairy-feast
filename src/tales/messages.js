/** @file The names of the tales, as children know them. Dutch, English and French until T11 brings the other languages. */

import { registerMessages } from '../i18n/index.js';

registerMessages('tales', {
  en: {
    red: 'Little Red Riding Hood', pigs: 'The three little pigs', bears: 'Goldilocks and the three bears',
    cake: 'Hansel and Gretel', band: 'The Bremen Town Musicians', feast: 'Cinderella',
  },
  fr: {
    red: 'Le Petit Chaperon rouge', pigs: 'Les Trois Petits Cochons', bears: 'Boucle d’or et les trois ours',
    cake: 'Hansel et Gretel', band: 'Les Musiciens de Brême', feast: 'Cendrillon',
  },
  nl: {
    red: 'Roodkapje', pigs: 'De drie biggetjes', bears: 'Goudlokje en de drie beren',
    cake: 'Hans en Grietje', band: 'De Bremer stadsmuzikanten', feast: 'Assepoester',
  },
});
