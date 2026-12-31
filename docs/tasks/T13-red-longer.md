# T13 Little Red Riding Hood, longer

**Goal.** The four new pages of tale 1, and its three games as fun and clear as those of the other tales.
**Needs.** T04 (its games show how), and the voice of the new sentences, heard by the owner. May run beside T05 to T07.
**Read first.** `docs/texts/red.md`, `docs/games/README.md` and `docs/games/red.md`, `docs/tasks/T04-pigs.md` ("The way of working"), the report of T02, `docs/tales.md` tale 1.

## Steps
1. **The numbers.** Pages 6, 7, 8 and 11 come in between: the old 6, 7, 8 and 9 become 9, 10, 12 and 13. Their words, sound, places and movement stay as they are. The names of the sound files move along (`public/voice/red/nl/`, counted from 0), and so does everything that names a page. Push this only together with the new pages: a page without a voice does not go online.
2. **The cap** (6): the bed of page 5. **The butterflies** (7): the flowers of page 4, further from the path. **The branches** (8): the wood closes in, light falls in at the end, and the house stands there with its door open. **The stones** (11): the bed of page 10, the belly still open.
3. **The three games that are there** (4, 9, 12), beside `docs/games/red.md`: what is missing of the joke or of the answer to a touch comes in. What the owner approved of the figures stays.
4. Measure every page anew with the times of the voice.

## Mind
- On page 8 the door is open, and on page 9 she goes in: Pip finds that odd, and the child knows more than he does.
- The stones are in a belly that is cloth, with a seam. They are out again before page 12, which says so.
- The butterfly sits on the finger, on glass: it stands a little above the finger, or the child does not see it.
- An owl, a squirrel and butterflies: look up how they move. The wood has an owl and butterflies already (`src/render/wood/residents.js`): take those.

## Done when
- [ ] Every page passes the list at the end of `docs/motion.md`: `npm run moves -- <tale>` finds nothing, and the report says who looked at the films.
- [ ] Every game passes the list at the end of `docs/games/README.md`, and the report says who looked.
- [ ] The owner heard the new sentences, and saw one new page before the rest.
- [ ] The nine pages that were there are as they were: rows of pictures, before and after.
- [ ] Green: `npm run verify`, `npm run e2e`, `npm run screens`, the budget on every page.
