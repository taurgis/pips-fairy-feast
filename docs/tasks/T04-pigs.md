# T04 The three little pigs

**Goal.** The first tale made from nothing, as good as Little Red Riding Hood. What it takes is written down, for the four that follow.
**Needs.** T02 and T03. The text and the voice can be made earlier, beside T02 and T03.
**Read first.** `docs/tales.md` tale 2, `docs/voice.md` whole, the report of T02.

**This is also the way of working for T05 to T08.** Those say only what is different.

## The way of working
1. **The text.** `docs/texts/pigs.md`: approved by the owner, as are those of the other tales; pages 6 to 10 were added on 2026-12-31. In Dutch as a Flemish parent reads it aloud. Short sentences, a sentence that comes back and that a child can say along, sounds. Who speaks is always clear without a picture. Change nothing in it. English in `text.js`.
2. **The voice** (`docs/voice.md`). First the odd sounds: huffing, puffing, the sneeze. Then the rest. **The owner hears it.**
3. **The figures, one at a time.** Look up how the animal moves and write the source and the three things that make it this animal in the report. Then a page of its own to look at it, rows of pictures of standing, walking, startled and asleep, and only then the tale. Take the engine's creatures as a base ("A game draws an animal of one piece"). They must be able to sit at a table: they come back in T08.
4. **One page, finished:** place, figures, movement, sound, and its game. **The owner sees it** (a short film). Then the others.
5. **The games,** each one act with several hands.
6. **The house in the wood,** before and after.
7. The whole tale on every size of screen, with a finger, with the keyboard, doing nothing.

## What is needed
| | |
| --- | --- |
| **Figures** | Mother pig (page 1 only, she waves), and a pig in three sizes and trousers of three colours, with something in its shape too: a straw in the mouth, a stick, a trowel. It stands and works upright as in the sketch, and runs on its two trotters when it is startled, leaning forward, ears back |
| **The wolf** | hungry and sly, on tiptoe at the door. He huffs: he rears, chest and belly fill, his cheeks go round, his ears go back; he holds it a moment; then he throws himself forward and the breath comes out of his mouth, seen as lines and leaves. Later wet through, with a drooping ear, and he sneezes with his whole body |
| **Places** | The clearing with the heaps, the three houses, a field of turnips before sunrise, an apple tree on a hill, the fair with a carousel, the hill with its road down, the brick roof with its chimney, inside with the hearth and the pot, the same room at night |
| **Sound** | Wind that swells and bursts, straw that flies, wood that falls, stones, steps on the roof, a splash, the sneeze, a nose like a trumpet; three plops, the tune of the carousel that follows its speed, the rolling barrel |
| **In the wood** | Before: straw, wood and brick house, a pig before each. After: only the brick house, with smoke from the chimney and three pigs at the window |

**The games are in [`docs/games/pigs.md`](../games/pigs.md), and [`docs/games/README.md`](../games/README.md) says what each must be: clear without reading, fun at every touch, good to look at.** That is a wish of the owner in so many words. The games that were planned first have some more rules:

| Page | Game | How |
| --- | --- | --- |
| 1 | What is heavy? | Lift straw, wood and stone with a finger. Straw comes at once and floats, wood hangs behind, stone gives way only slowly and falls with a thud. In any order; after three the story goes on |
| 2 | The last bricks | Drag a brick to the wall, anywhere: it falls into its place. Three, one for each "nog één". Pip carries them |
| 3 | Let him blow | Hold a finger on the wolf: he breathes in, rounder and rounder. Let go, or wait: he blows, and the straw flies apart. However short the hold was, it is enough |
| 5 | And again | The same, as often as the child likes for about ten seconds. The brick house does not move; the wolf gets redder and sits down to get his breath |
| 11 | The pot under the chimney | Push the pot to the hearth. It stops at the right place by itself. The steps on the roof come nearer meanwhile |

## Mind
- **Pages 6 to 10 are new.** The old pages 6, 7 and 8 are now 11, 12 and 13, with every word, recording and movement kept: only their number changes, also in the names of the sound files (`public/voice/pigs/nl/`, counted from 0).
- The print of the paw (page 2) is on every later picture of that wall. It is drawn with the wall, not saved.
- Page 10 has two in one barrel and more: nobody goes through its side. Snouts look out of the open end only.
- The straw is many small things at once: one instanced mesh.
- On page 4 the house of wood falls without a game: three times the same would be long.
- The pigs are startled, and cheeky behind their door. Nobody is caught.
- The pot steams, so that it reads as hot without colour. He is out again before the splash has come down.

## The child test
After this task a child of the owner's choice plays both tales. Make a page for the owner, `docs/playtest.md`: six things to look at (does it want to go on, where does it get stuck, does it touch by itself, does it stay with the story, what does it say, is it calm at the end), and nothing for the child to fill in. **T05 to T08 wait for what comes out, their texts do not.**

## Done when
- [ ] Every page passes the list at the end of `docs/motion.md`: `npm run moves -- <tale>` finds nothing, and the report says who looked at the films.
- [ ] Every game passes the list at the end of `docs/games/README.md`, and the report says who looked.
- [ ] The owner said yes to the voice and the first page.
- [ ] Every line under "The way of working" is in the report, with what it took.
- [ ] No pig, brick or wolf goes through another: measured, on every page.
- [ ] Green: `npm run verify`, `npm run e2e`, `npm run screens`, the budget on every page.
- [ ] With the handkerchief and without it (tale 1 not read) the tale makes sense.
- [ ] The list of the child test is ready, and later its outcome with what changes.
