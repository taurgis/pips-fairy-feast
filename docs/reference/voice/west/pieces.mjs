/**
 * @file The pieces the English or French voice reads, per tale: sentences that belong to one breath, with a note
 * for the part. Run from the repository: node --import pips-engine/testing/register.mjs docs/reference/voice/west/pieces.mjs en <folder>
 */

import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const [lang, out] = process.argv.slice(2);
const at = (path) => import(pathToFileURL(resolve(path)).href);
const { setLocale, t } = await at('src/i18n/index.js');

const TELL = 'expressive storyteller reading a fairy tale to children, ';
const SLEEP = 'very soft, calm and sleepy, slowly, almost whispering';
/** How each part sounds: the voice stays the same, the note changes. */
const PARTS = {
  narrator: 'lively and warm, slow and clear',
  pip: 'cheerful, quick and excited, higher voice',
  wolf: 'playing a sly friendly wolf, very low growling voice, slow',
  red: 'bright and curious, higher voice, like a little girl',
  goud: 'bright and curious, higher voice, like a little girl',
  gretel: 'clever and brave, higher voice, like a little girl',
  hans: 'bright, like a little boy',
  asse: 'gentle and hopeful, soft young voice',
  mother: 'kind and caring',
  mama: 'kind and caring',
  grandma: 'playing a funny cheerful old grandmother, high voice',
  hunter: 'playing a hearty hunter, surprised, deep voice',
  p1: 'playing a little pig, cheerful high voice',
  p2: 'playing a little pig, merry high voice',
  p3: 'playing a sensible little pig, firm high voice',
  b1: 'playing a huge father bear, very deep growly voice, slow',
  b2: 'playing a middle-sized mother bear, warm medium voice',
  b3: 'playing a tiny baby bear, high squeaky voice',
  witch: 'playing a funny old witch, creaky voice, sly',
  duck: 'playing a friendly duck, cheerful nasal voice',
  donkey: 'playing a kind old donkey, slow and warm',
  dog: 'playing an old dog, gruff voice',
  cat: 'playing a cat, smooth purring voice',
  cock: 'playing a rooster, loud shrill proud voice',
  big: 'playing a big robber who is very frightened, deep voice, out of breath',
  thin: 'playing a nervous robber, thin voice',
  small: 'playing a small timid robber, high voice',
  tall: 'playing a haughty stepsister, snooty voice',
  fairy: 'playing a gentle magical fairy, sing-song voice',
  guest: 'amazed, whispering',
  prince: 'playing a polite young prince',
};
/** Where a tale gives a part another meaning than elsewhere. */
const OWN = { feast: { small: 'playing a whiny stepsister, snooty voice' } };
/** A breath is not longer than this many letters. */
const BREATH = 170;

for (const tale of ['red', 'pigs', 'bears', 'cake', 'band', 'feast']) {
  await at(`src/tales/${tale}/text.js`);
  const { PAGES } = await at(`src/tales/${tale}/tale.js`).then((m) => ({ PAGES: m.PAGES ?? Object.values(m).find((v) => v?.pages)?.pages }));
  setLocale(lang);
  const pages = PAGES.map((page, n) => {
    const shown = page.lines.map(([, key]) => t(key));
    const act = page.act;
    /** The voice waits for the game after these sentences, so a piece ends there. */
    const ends = new Set();
    if (act) {
      const last = Math.max(act.after + (act.says ?? 0), (act.next ?? 0) - 1);
      for (let i = act.after; i <= last; i += 1) if (i >= 0) ends.add(i);
    }
    const pieces = [];
    page.lines.forEach(([who], i) => {
      const prev = pieces.at(-1);
      const goesOn = /^\p{Ll}/u.test(shown[i]);
      const held = prev && ends.has(i - 1);
      const same = prev && prev.who === who && prev.text.length + shown[i].length < BREATH;
      if (prev && !held && (goesOn || same)) {
        prev.text += ` ${shown[i]}`;
        prev.lines.push(i);
      } else pieces.push({ who, lines: [i], text: shown[i] });
    });
    for (const piece of pieces) {
      const part = n === PAGES.length - 1 ? SLEEP : OWN[tale]?.[piece.who] ?? PARTS[piece.who];
      if (!part) throw new Error(`no part for ${tale} ${piece.who}`);
      piece.style = TELL + part;
      piece.held = ends.has(piece.lines.at(-1));
    }
    return { shown, pieces };
  });
  mkdirSync(resolve(out, lang), { recursive: true });
  writeFileSync(resolve(out, lang, `${tale}.json`), JSON.stringify(pages, null, 1));
  console.log(tale, pages.length, 'pages', pages.reduce((sum, p) => sum + p.pieces.length, 0), 'pieces');
}

/** The question somebody asks from a house while the coach goes past (feast), at three heights. */
const ASK = { en: 'Who is that?', fr: 'Qui est-ce ?' };
const HEIGHTS = { hoog: 'high, small, squeaky voice, amazed', laag: 'very deep slow voice, amazed', gewoon: 'amazed and curious' };
const asks = Object.entries(HEIGHTS).map(([name, how]) => ({ who: name, lines: [0], text: ASK[lang], style: TELL + how, held: false }));
writeFileSync(resolve(out, lang, 'los.json'), JSON.stringify([{ shown: [ASK[lang]], pieces: asks }], null, 1));
