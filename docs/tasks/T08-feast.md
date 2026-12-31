# T08 Cinderella and the feast

**Goal.** Tale 6, in which everything comes together, for every number of tales that was read.
**Needs.** T05, T06 and T07: their figures come to the feast.
**Read first.** `docs/texts/feast.md` (the approved text), `docs/tasks/T04-pigs.md` ("The way of working"), the reports of T04 to T07, `docs/tales.md` tale 6, `docs/design.md` section 2.

## What is needed
| | |
| --- | --- |
| **Figures** | Cinderella, her stepmother (page 1 only), two sisters, the prince, the fairy: the people of T02. **Of our own making, and nothing like a film:** an apron with leaves on it; the ball gown ochre with leaves that shine, never blue; the slipper is of glass, as Perrault has it, with a button. Six mice and six small horses: one merged mesh of each, and the horses keep something of the mouse (round ears, long tail) |
| **The wolf** | on page 12: combed, with a bow tie, nervous. He knocks first |
| **Places** | The room of the sisters with a mirror, the kitchen with the hearth, the long table in the castle, six feet under a curtain, the wood in the evening with the coach, the hall with its stairs, before the houses by day, the table, the wood that goes to sleep |
| **Voice** | The numbers one to twelve as separate short pieces. The approved text names no guest, so that it is right for whoever is there; "Wie is dat?" is read in three heights |
| **Sound** | A dance in three beats made by the engine's music (it is there: the theme `feast`, 176 counts a minute in D; it sounds in a game by itself), the clock |
| **In the wood** | Before: the castle dark, one window lit. After: flags, and everybody's light in the evening |

**The games are in [`docs/games/feast.md`](../games/feast.md), and [`docs/games/README.md`](../games/README.md) says what each must be: clear without reading, fun at every touch, good to look at.** That is a wish of the owner in so many words. The games that were planned first have some more rules:

| Page | Game | How |
| --- | --- | --- |
| 4 | Circles round the pumpkin | Three rounds with a finger, or three taps. It grows into the coach; **the face from tale 5 becomes its windows and its door** (who skipped tale 5: the face of the sketch) |
| 5 | The lights in the houses | The child drives the coach past the houses with a finger, there and back. Where it passes the light goes on, and who lives there looks out and wonders |
| 7 | Tap along to the beat | Every tap makes everybody turn, hop or clap, in time: a tap beside the beat is moved to the next one. No score, nothing wrong |
| 8 | Count to twelve | A pull at the bell rope for each stroke, or none: the clock strikes on by itself. The number stands large in the picture |
| 10 | The slipper | Slide it to her foot; it goes on by itself when it is near. The sisters tried first: a foot too long, a foot too broad, for a laugh and not a shame |

## The feast for every number of tales
- `core/journey.js` says who is there; T03 tested all 64 sets. Here every set is **looked at** in a table of small pictures: none, one, some, all.
- Nobody read before: Pip, the wolf, Cinderella, her sisters, the prince, the fairy. A full enough table, with some chairs still free.
- What stands on the table comes along: the cake, the porridge, the biscuits, the spoons.
- **Budget:** about fifteen figures. Who sits at the back and does not speak is merged into one mesh with one small movement in turns. Measure the fullest table first, before the tale is built.

## The end
House by house the lights of the wood go out, in the order the child read them. The last is Pip's. After that the wood, the next time, is as it was, with flags on the castle. Everything can be read again.

## Done when
- [ ] Every page passes the list at the end of `docs/motion.md`: `npm run moves -- <tale>` finds nothing, and the report says who looked at the films.
- [ ] Every game passes the list at the end of `docs/games/README.md`, and the report says who looked.
- [ ] What T04 asks under "Done when", for this tale, without the child test.
- [ ] The table with pictures of the feast for none, one, three and all tales, seen by the owner.
- [ ] The fullest table is within the budget at every quality.
- [ ] Nothing in it recalls a film: somebody was asked, or the report says that nobody was.
- [ ] The shutters and "Not ready yet" of T03 are gone.
