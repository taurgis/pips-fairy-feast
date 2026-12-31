# T07 The Bremen town musicians

**Goal.** Tale 5, made the way T04 says. The fullest of all, with four new animals.
**Needs.** T04 and what the child test showed. May run beside T05 and T06. It takes the longest: begin with it when there is a choice.
**Read first.** `docs/texts/band.md` (the approved text), `docs/tasks/T04-pigs.md` ("The way of working"), its report, `docs/tales.md` tale 5.

## What is needed
| | |
| --- | --- |
| **Figures** | Donkey (with a lute), dog (with a drum), cat and cock, each with its own gait, looked up. A robber in three sizes: round, long, small, with a cap and a patched coat, no weapon and no mask |
| **The wolf** | only heard and seen far off on page 12, on a hill against the moon: he lifts his nose and howls, low at first and sliding up |
| **Places** | The road, the cottage in the evening from outside and inside, the same room in the dark, the tree they sleep under, the bush where the robbers sit, a wall for the shadows |
| **Voice and sound** | The four animals and the howl. **First try these.** Made by code (`src/audio/`), each on a note of one chord, so that together they are a chord, in G, the key of the tune of this tale (`src/audio/tunes.js`); a game that makes music itself says `tune: true`. The voice says the words beside it: "I-a!" |
| **In the wood** | Before: a dark cottage with one light. After: the four on the roof and at the door, and a small tune on a tap |

**The games are in [`docs/games/band.md`](../games/band.md), and [`docs/games/README.md`](../games/README.md) says what each must be: clear without reading, fun at every touch, good to look at.** That is a wish of the owner in so many words. The games that were planned first have some more rules:

| Page | Game | How |
| --- | --- | --- |
| 2 | Let each call | A tap on an animal: it calls. The three in any order, and as often as the child likes for a while |
| 6 | Stack the animals | Dog, cat, cock on the donkey. Drag or tap. One too large for its place slides off with a small laugh and stands by again. It always ends as donkey, dog, cat, cock |
| 6 | Cut out a face | Draw with a finger on the pumpkin: each stroke becomes an eye or the mouth, rounded off, so that it is always a friendly face. **The save keeps it (`face`), for tale 6.** Doing nothing gives the face of the sketch |
| 7 | Hold to make it louder | As long as the finger stays, more join in: donkey, dog, cat, cock. The bigger the noise, the more the cottage shakes. Never louder than the voice was |
| 10 | Wake each animal | A tap on a sleeping animal wakes it: the cat scratches, the dog has his trousers, the donkey kicks, the cock crows. In any order, but the cock last. The robber jumps from one to the next |

## Mind
- Animals on each other's backs: feet stand on a back and move along with its breathing. Nobody sinks in. Measured.
- Loud is a picture as much as a sound: with the sound off, the waves and the shaking tell it.
- The robbers run off and do not come back. They are clumsy, not dangerous, and nobody is hurt: a tear in the trousers, a bump, off he goes.
- What the robber tells on page 11 is seen as he thinks it was: a witch, a man with tongs, a giant, a judge, as shadows with the shape of cat, dog, donkey and cock. So a child gets the joke.
- Two games on page 6: the second begins when the tower stands.

## Done when
- [ ] Every page passes the list at the end of `docs/motion.md`: `npm run moves -- <tale>` finds nothing, and the report says who looked at the films.
- [ ] Every game passes the list at the end of `docs/games/README.md`, and the report says who looked.
- [ ] What T04 asks under "Done when", for this tale, without the child test.
- [ ] A row of pictures of each of the four gaits, beside what was found about the real animal.
- [ ] The owner heard the four voices together, and the howl.
- [ ] The face that was cut out is there again after closing the game.
