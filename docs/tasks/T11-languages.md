# T11 Languages, music and effects

**Goal.** The tales in sixteen languages, and a sound that carries the story.
**Needs.** Part A: T08, T09 and T10 (the texts are final). Part B: T03, and it may run beside T04 to T10.

## Part A: sixteen languages
**Read first.** `docs/design.md` section 8, the messages files of Pip's Post, `docs/research/translations.md` in Pip's Fireflies.
1. Buttons and screens first: many are the engine's.
2. The tales. **Not translated word for word but told again,** at the same length, with the names that children there know (Rotkäppchen, Le Petit Chaperon rouge, Caperucita Roja), and the sounds that animals and sneezes make there. Look each name up and write the source in `docs/research/languages.md`.
3. Informal "you" to the child, "vous" to grown-ups in French, neutral Spanish, Brazilian Portuguese. "Pip" in Latin letters everywhere.
4. Each tale's languages in its own `text-west.js`, `text-middle.js` and `text-asia.js`, loaded with the tale: only the language that is read.
5. Quotation marks as in each language. Arabic from right to left: the page and the buttons turn round, the picture does not.
6. Every page of every tale at 320x568 in every language: no letter smaller than 17 px, nothing cut off. Where it does not fit, the sentence gets shorter.
7. The estimated times of who reads alone go by the language: words in Dutch, characters in Chinese and Japanese.

Several can do this side by side, one group of languages each.

## Part B: music and effects
**Read first.** The engine's how-to, "A game takes the sound".
1. Eight tunes: one for the start screen and the wood and a soft one for each of the six tales (the owner said yes to that on 2026-12-31), and a slow one for the evening. The tune of tale 6 is its dance, in three beats. The engine's instruments; the tunes from the owner, as in the other games.
   - **While the voice reads there is no tune,** only the place: wind, birds, a fire. Proposed, not yet judged by the owner: the tune of a tale sounds when Pip arrives, during a game while the voice is silent, and on the last page after the last word. It comes and goes softly.
2. The effects of all tales beside each other: as loud as each other, never sudden, softer in the evening.
3. Sound is off until chosen, except the voice: who taps "Read to me" chose it.
   - **Built on 2026-12-31:** the eight tunes of the owner (`src/audio/tunes.js`), who plays them (`themes.js`), and the door that keeps them still under the voice (`music.js`). `app/story.js` (`tune`) says when. Also still while the child reads alone, because somebody may be reading along. Not heard by the owner yet. The report is [`T11-music.md`](../progress/T11-music.md).
   - A game that makes music itself says `tune: true` (`contracts.js`), and the tune keeps still: the merry-go-round of the pigs does.
4. The tunes come from AI-made tracks: README and `THIRD_PARTY_NOTICES.txt` say so, and keep saying so.

## Done when
- [ ] No message is missing in any language, and none is still in English: tested.
- [ ] Every page of every tale fits, measured.
- [ ] The report says which languages nobody read who speaks them.
- [ ] The owner heard the music and the effects.
