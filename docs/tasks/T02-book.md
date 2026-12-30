# T02 The book, with Little Red Riding Hood

**Goal.** The approved trial as a real part of the game, with its three games, within the budget. What is made here is what every tale is built with.
**Needs.** T01.
**Read first.** `docs/design.md` sections 3 to 5, `docs/tales.md` tale 1, `docs/architecture.md`, `docs/reference/README.md`. Run the trial and watch it whole, twice.

## What the trial becomes
| In `docs/reference/trial/src/` | In the game |
| --- | --- |
| `story.js`, `voices.json`, `sheets.js` | `src/tales/red/`: `tale.js` and `text.js`, `voice/nl.json`, `sheets.js` |
| `places.js` | `src/tales/red/places.js` |
| `stage.js` | split: what every tale needs to `src/render/stage/`, what is of this tale to its folder |
| `people.js`, `people-move.js`, `people-gestures.js`, `walk.js`, `wolf.js`, `make.js` | `src/render/figures/` (figures, movement, walking), translated, one statement a line |
| `main.js` | `src/core/reader.js` (pure), `src/ui/book/`, `src/audio/voice.js` |
| `sound.js` | the engine's effects (`src/audio/`) |

## Steps
1. `src/contracts.js`, in a commit of its own (`docs/architecture.md`, section 2).
2. `src/core/reader.js` and `clock.js`, with tests: pages, sentences, a game that holds the voice, help after about 6 seconds and by itself after about 15, leaving in the middle, the page that turns by itself.
3. The voice: `src/audio/voice.js`. The time of the sound leads. A tap on a word says it. The page hides: it waits. The other sound steps back while it reads (`speechBus` of the engine).
4. The stage and the tale, page by page. **Compare each page with the trial, in rows of pictures: nothing may be lost.**
5. The budget. The trial takes up to 109 calls and 178,000 triangles without shadows; at Balanced it may be 60 and 100,000 with them. Merge what stands still, give trees far off fewer corners, share materials. A test guards it on every page (`tests/e2e/budget.e2e.mjs`).
6. The games, each as one act with several hands (`docs/architecture.md`, section 2):
   | Page | Game | How |
   | --- | --- | --- |
   | 4 | Pick three flowers | A tap near a flower: she bends, picks it, and it goes into the basket. The sentence counts along: "a flower. And one more. And one more." After three the wolf is gone |
   | 6 | Follow the scent | Curls of scent hang between Pip and the bed. Drag Pip's nose along, or tap further on; he sniffs harder the nearer he is. Then: "That is not grandmother!" |
   | 7 | Cut the cake in four | A stroke across the cake, any direction, twice. It always becomes four fair pieces, and everybody takes one |
7. One new sentence on page 8, about the handkerchief. Proposal: "En Pip kreeg van grootmoeder een zakdoek mee, een grote met een bloemetje." **The owner reads it**, then it is read in (`docs/voice.md`) and set among the others, in the same loudness. Until then the page is as in the trial.
8. The end (`src/ui/end/`): Pip has the handkerchief and sleeps; "again" and "stop". The wood comes in T03.

## Do not
- Do not make text, voice or movement of the trial "better". The owner approved them.
- No second way of doing a thing for the evening or for the keyboard: one act, several hands.

## Done when
- [ ] The whole tale plays with one finger at 375x667 and 1024x768, and with the keyboard alone.
- [ ] Doing nothing at all brings the tale to its end too.
- [ ] Beside the trial no page looks or moves worse: rows of pictures of all eight, seen by the owner or by who watches for them.
- [ ] The budget test is green on every page, at every quality.
- [ ] Hiding the page in the middle of a sentence and coming back loses nothing.
- [ ] The report says what one page costs, in calls, triangles and hours of work: T04 to T08 are planned on it.
