/** @file The sentences of this tale. Dutch is the approved text (docs/texts/feast.md); T11 brings the other languages. */

import { registerMessages } from '../../i18n/index.js';
import west from './text-west.js';

const COUNT = {
  nl: ['Eén,', 'twee,', 'drie,', 'vier,', 'vijf,', 'zes.'],
  en: ['One,', 'two,', 'three,', 'four,', 'five,', 'six.'],
};
const HOURS = {
  nl: ['Eén,', 'twee,', 'drie,', 'vier,', 'vijf,', 'zes,', 'zeven,', 'acht,', 'negen,', 'tien,', 'elf,', 'twaalf.'],
  en: ['one,', 'two,', 'three,', 'four,', 'five,', 'six,', 'seven,', 'eight,', 'nine,', 'ten,', 'eleven,', 'twelve.'],
};

/** The sentences of one page from `first` on, each its own key. @param {string} page @param {string[]} list @param {number} [first] */
const numbered = (page, list, first = 1) => Object.fromEntries(list.map((text, i) => [`${page}_${i + first}`, text]));

const FEAST = {
  en: {
    title: 'Cinderella and the feast',
    and: 'and everybody',
    ...numbered('home', ['Once upon a time there was a girl who had to do everything: sweeping, and scrubbing, and ironing.', 'Her stepmother and her two stepsisters did nothing.', 'In the evening she sat by the warm ashes of the fire.', 'That is why she was called Cinderella.', 'Then the prince gave a ball.']),
    ...numbered('hair', ['How busy the sisters were!', '“My hair must be higher!”', '“My bow must be bigger!”', 'Cinderella combed and tied, and she did it very well.', '“May I come too?”', 'asked Cinderella.', '“You?', 'With those dirty hands?”', 'laughed the sisters.', 'And off they went.']),
    ...numbered('fairy', ['Cinderella cried.', 'But there in the kitchen stood her fairy godmother.', '“You are going to the ball too,”', 'said the fairy godmother.', '“Have you a pumpkin?”', '“I have!”', 'said Pip.', '“Now some mice,”', 'said the fairy godmother.', '“Six of them!”']),
    ...numbered('fairy', COUNT.en, 11),
    ...numbered('coach', ['The pumpkin became a coach.', 'Six mice became six horses.', 'The old dress became a ball gown.', 'And at her feet stood two slippers of glass.', '“But at twelve o’clock it is over,”', 'said the fairy godmother.', '“Don’t forget!”']),
    ...numbered('drive', ['The coach drove through the wood, from house to house.', '“Who is that?”', 'they whispered.', 'Nobody knew.']),
    ...numbered('hall', ['When Cinderella came in, all was still.', 'Even the violins stopped.', 'Nobody knew in the castle either.', 'Not even the sisters.', 'Cinderella sat down beside her sisters, and gave them each an orange.', '“Thank you, princess,”', 'said the sisters.']),
    ...numbered('dance', ['“May I dance with you?”', 'asked the prince.', 'One, two, three.', 'One, two, three.', 'They danced all evening.', 'And Cinderella forgot the time.']),
    clock_1: 'Then the clock struck.',
    ...numbered('clock', HOURS.en, 2),
    ...numbered('clock', ['“I must go!”', 'cried Cinderella.', 'She ran down the stairs, and one slipper stayed behind.', 'The coach was a pumpkin again.', 'The horses were mice again.'], 14),
    ...numbered('shoe', ['The next day the prince went from house to house.', '“Whose slipper is this?”', '“Too small!”', '“Too narrow!”', '“I have too many toes!”']),
    ...numbered('fits', ['One sister pushed.', 'The other sister pulled.', 'But it did not fit.', '“May I try?”', 'asked Cinderella.', '“You?”', 'laughed the sisters.', 'It fitted.', 'And out of her pocket she took the other one.']),
    ...numbered('table', ['Then there was a feast again: Cinderella and the prince were getting married!', 'The whole wood could come.', 'There was cake, there was porridge, and there was a spoon for everybody.', 'Pip laid them on the table himself.', '“One for you.', 'And one for you.', 'And one for me!”']),
    ...numbered('door', ['The stepmother and the sisters stayed by the door.', '“We are sorry,”', 'they said.', '“Come in,”', 'said Cinderella.', '“There is always room.”', 'Knock, knock, knock.', 'There stood the wolf, with a bow tie on.', '“May I please come in?”', '“There is always room!”', 'cried everybody.']),
    ...numbered('sleep', ['They danced and they ate until the stars came to look.', 'And then the lights went out, house by house.', 'The wolf was asleep already.', 'And Pip curled up, with his tail over his nose.', 'Sleep well, wood.', 'Sleep well, everybody.', 'And you too.', 'Sleep well.']),
  },
  nl: {
    title: 'Assepoester en het feest',
    and: 'en iedereen',
    ...numbered('home', ['Er was eens een meisje dat alles moest doen: vegen, en poetsen, en strijken.', 'Haar stiefmoeder en haar twee stiefzussen deden niets.', '’s Avonds zat ze bij de warme as van het vuur.', 'Daarom heette ze Assepoester.', 'Toen gaf de prins een feest.']),
    ...numbered('hair', ['Wat hadden de zussen het druk!', '“Mijn haar moet hoger!”', '“Mijn strik moet groter!”', 'Assepoester kamde en strikte, en ze deed het heel goed.', '“Mag ik ook mee?”', 'vroeg Assepoester.', '“Jij?', 'Met die vuile handen?”', 'lachten de zussen.', 'En weg waren ze.']),
    ...numbered('fairy', ['Assepoester huilde.', 'Maar daar stond een fee in de keuken.', '“Jij gaat ook naar het feest”,', 'zei de fee.', '“Heb je een pompoen?”', '“Ik wel!”,', 'zei Pip.', '“Dan nu nog muizen”,', 'zei de fee.', '“Zes stuks!”']),
    ...numbered('fairy', COUNT.nl, 11),
    ...numbered('coach', ['De pompoen werd een koets.', 'Zes muizen werden zes paarden.', 'De oude jurk werd een feestjurk.', 'En aan haar voeten stonden twee muiltjes van glas.', '“Maar om twaalf uur is het voorbij”,', 'zei de fee.', '“Vergeet dat niet!”']),
    ...numbered('drive', ['De koets reed door het bos, van huis tot huis.', '“Wie is dat?”,', 'fluisterden ze.', 'Niemand wist het.']),
    ...numbered('hall', ['Toen Assepoester binnenkwam, werd het stil.', 'Zelfs de violen hielden op.', 'Ook in het kasteel wist niemand het.', 'Zelfs de zussen niet.', 'Assepoester ging naast haar zussen zitten, en gaf hun allebei een sinaasappel.', '“Dank u wel, prinses”,', 'zeiden de zussen.']),
    ...numbered('dance', ['“Mag ik met jou dansen?”,', 'vroeg de prins.', 'Eén, twee, drie.', 'Eén, twee, drie.', 'Ze dansten de hele avond.', 'En Assepoester vergat de tijd.']),
    clock_1: 'Toen sloeg de klok.',
    ...numbered('clock', HOURS.nl, 2),
    ...numbered('clock', ['“Ik moet weg!”,', 'riep Assepoester.', 'Ze rende de trap af, en daar bleef een muiltje liggen.', 'De koets was weer een pompoen.', 'De paarden waren weer muizen.'], 14),
    ...numbered('shoe', ['De volgende dag ging de prins van huis tot huis.', '“Van wie is dit muiltje?”', '“Te klein!”', '“Te smal!”', '“Ik heb te veel tenen!”']),
    ...numbered('fits', ['De ene zus duwde.', 'De andere zus trok.', 'Maar het paste niet.', '“Mag ik eens proberen?”,', 'vroeg Assepoester.', '“Jij?”,', 'lachten de zussen.', 'Het paste.', 'En uit haar zak haalde ze het andere.']),
    ...numbered('table', ['Toen was er weer feest: Assepoester en de prins gingen trouwen!', 'Het hele bos mocht komen.', 'Er was koek, er was pap, en er was voor iedereen een lepel.', 'Pip legde ze zelf op tafel.', '“Eén voor jou.', 'En één voor jou.', 'En één voor mij!”']),
    ...numbered('door', ['De stiefmoeder en de zussen bleven bij de deur staan.', '“Het spijt ons”,', 'zeiden ze.', '“Kom maar binnen”,', 'zei Assepoester.', '“Er is altijd plaats.”', 'Klop, klop, klop.', 'Daar stond de wolf, met een strik om.', '“Mag ik alsjeblieft binnen?”', '“Er is altijd plaats!”,', 'riep iedereen.']),
    ...numbered('sleep', ['Ze dansten en ze aten, tot de sterren kwamen kijken.', 'En toen gingen de lichtjes uit, huis voor huis.', 'De wolf sliep al.', 'En Pip rolde zich op, met zijn staart over zijn neus.', 'Slaap lekker, bos.', 'Slaap lekker, iedereen.', 'En jij ook.', 'Slaap lekker.']),
  },
};

registerMessages('feast', { ...FEAST, ...west });
