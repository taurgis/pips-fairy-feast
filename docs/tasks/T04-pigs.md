# T04 The three little pigs

**Goal.** The first tale made from nothing, as good as Little Red Riding Hood. What it takes is written down, for the four that follow.
**Needs.** T02 and T03. The text and the voice can be made earlier, beside T02 and T03.
**Read first.** `docs/tales.md` tale 2, `docs/voice.md` whole, the report of T02.

**This is also the way of working for T05 to T08.** Those say only what is different.

## The way of working
1. **The text.** `docs/texts/pigs.md`: eight pages of two to six sentences, about 280 words, in Dutch as a Flemish parent reads it aloud. Short sentences, a sentence that comes back and that a child can say along, sounds. Who speaks is always clear without a picture. **Stop: the owner reads it.** English in `text.js` after that.
2. **The voice** (`docs/voice.md`). First the odd sounds: the sneeze. Then the rest. **The owner hears it.**
3. **The figures, one at a time.** Look up how the animal moves and write the source and the three things that make it this animal in the report. Then a page of its own to look at it, rows of pictures of standing, walking, startled and asleep, and only then the tale. Take the engine's creatures as a base ("A game draws an animal of one piece"). They must be able to sit at a table: they come back in T08.
4. **One page, finished:** place, figures, movement, sound, and its game. **The owner sees it** (a short film). Then the other seven.
5. **The games,** each one act with several hands.
6. **The house in the wood,** before and after.
7. The whole tale on every size of screen, with a finger, with the keyboard, doing nothing.

## What is needed
| | |
| --- | --- |
| **Figures** | A pig in three sizes and trousers of three colours, with something in its shape too: a straw in the mouth, a stick, a trowel. It stands and works upright as in the sketch, and runs on four legs when it is startled |
| **The wolf** | with a cold: a red nose, a drooping ear. His sneeze: he breathes in twice, his eyes close, a silence, and his whole body goes along |
| **Places** | The clearing with the heaps, the three houses, inside the new house at night |
| **Sound** | The sneeze, straw that flies, wood that falls, stones |
| **In the wood** | Before: straw, wood and brick house, a pig before each. After: one large brick house |

| Page | Game | How |
| --- | --- | --- |
| 1 | What is heavy? | Lift straw, wood and stone with a finger. Straw comes at once and floats, wood hangs behind, stone gives way only slowly and falls with a thud. In any order; after three the story goes on |
| 3 | Rub his nose | Rubbing to and fro anywhere on his head. It tickles more and more, and then: atishoo, and the straw house flies apart |
| 4 | Hold his nose shut | Keep a finger on it. It helps for a moment, he goes red, and it comes all the same. This one always goes wrong, and that is the joke: let Pip laugh along, so that no child thinks it did something wrong |
| 7 | Stack the bricks | Drag a brick to the wall, anywhere: it falls into its place. The wolf and the pigs lay one each in between. Six are enough |

## Mind
- The straw is many small things at once: one instanced mesh.
- The wolf wants to say good day. His first line on page 3 has to say so, before anything flies.

## The child test
After this task a child of the owner's choice plays both tales. Make a page for the owner, `docs/playtest.md`: six things to look at (does it want to go on, where does it get stuck, does it touch by itself, does it stay with the story, what does it say, is it calm at the end), and nothing for the child to fill in. **T05 to T08 wait for what comes out, their texts do not.**

## Done when
- [ ] The owner said yes to the text, the voice and the first page.
- [ ] Every line under "The way of working" is in the report, with what it took.
- [ ] No pig, brick or wolf goes through another: measured, on every page.
- [ ] Green: `npm run verify`, `npm run e2e`, `npm run screens`, the budget on every page.
- [ ] With the handkerchief and without it (tale 1 not read) the tale makes sense.
- [ ] The list of the child test is ready, and later its outcome with what changes.
