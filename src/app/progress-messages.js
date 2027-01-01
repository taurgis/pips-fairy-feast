/** @file The words of “How it is going” itself. Dutch and English until T11 brings the other languages. */

import { registerMessages } from '../i18n/index.js';

registerMessages('progress', {
  en: {
    read: 'Tales read',
    times: 'This week',
    timesHelp: 'How often a tale was read to the end in the last seven days.',
    askWolf: 'What did the wolf learn?',
    askWolfMore: 'Let your child tell it. In every tale the wolf learns to ask a little better.',
    askAny: 'Which tale shall we read together?',
    askAnyMore: 'Let your child choose a house in the wood.',
  },
  nl: {
    read: 'Sprookjes gelezen',
    times: 'Deze week',
    timesHelp: 'Hoe vaak een sprookje de laatste zeven dagen tot het einde gelezen is.',
    askWolf: 'Wat leerde de wolf?',
    askWolfMore: 'Laat je kind het vertellen. In elk sprookje leert de wolf wat beter vragen.',
    askAny: 'Welk sprookje lezen we samen?',
    askAnyMore: 'Laat je kind een huis in het bos kiezen.',
  },
});
