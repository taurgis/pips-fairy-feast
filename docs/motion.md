# Movement and models: what every tale must be

The owner, 2026-12-31: *pay real attention to the animation and the movements of the animals, in the tales and in the games. See that they are fluid and beautiful. The same for the whole of the tale: beautiful models of the houses, the props and so on.* That is a requirement of every tale and every game, like a green `npm run verify`. It stands beside [`games/README.md`](games/README.md), which says what a game must be.

Pictures ten times a second do not show whether a movement is fluid. So it is measured at sixty, looked at in rows of pictures, and only then filmed.

## Movement
1. **Nothing jumps.** Every pose goes over into the next, in 0.2 to 0.4 s, also when it is broken off. Never a switch such as `if (four > 0.5)` between two sets of legs: work out both and blend them.
2. **A foot on the ground stays where it is** until it is lifted, also in a start, a stop and a turn. Who turns on the spot takes little steps. Who has to go half a pace goes sideways or backward and does not turn round first.
3. **Before, during, after.** Who jumps first sinks, then stretches, and gives in the knees where he lands. Who lifts bends first. Head first, body next, tail and ears last.
4. **Weight.** What flies follows a real throw: evenly along, and `4k(1 - k)` up. It turns in the air, bounces once and lies still. No `ease()` on the way along: that floats.
5. **Nobody is a statue.** Awake, nobody stands still for longer than two seconds: he breathes, puts his weight on the other leg, looks at who speaks, an ear or the tail goes. Small, and never all at once. Who does not speak listens. While a game asks for a touch only the thing in the game moves much.
6. **Everybody moves in his own way.** Light and quick, slow and heavy, neat: it is seen before a word is said.
7. **What the body says goes with what the voice says,** and changes with it. No pose is held through three sentences.
8. **Hands hold.** What is carried is in the hand, and the arm bears it. Who sits, sits: bottom on the seat, legs down.
9. **Everybody can be seen.** Who speaks or does something turns at least three quarters to the child, and nobody stands in front of him, on a phone too.
10. With calm motion the same story is told with less.

### Like the real one
- **Pig, walking:** hind right, front right, hind left, front left, one after another. A foot is on the ground for two thirds of a step. The snout is never quiet.
- **Fox and wolf, trotting:** one front paw together with the hind paw of the other side (pips-engine does this).
- **Wolf, playful:** front legs flat, bottom up, tail going. **Threatening:** tall, stiff legs, slow, ears up or out to the side, nose wrinkled. **Frightened:** low, ears flat, tail between the legs, looks away. **Giving in:** small, low, ears back.
- Any other animal: look it up first, and write the source in [`research.md`](research.md).

## Models
11. A house, a prop or a tree in a tale is **as rich as in the wood** (`src/render/wood/`): rounded, more than one shade of a colour, a rim, a seam, a nail or a straw that sticks out. Never a bare cylinder, a flat disc or three balls.
12. What it is made of is seen from its shape: straw hangs and is ragged, planks have gaps, bricks have joints.
13. It stands on the ground: a shadow, and a foot of grass or earth. The ground has light and shade.
14. Smoke, steam, dust, fire and water have a shape of their own that changes: they grow, turn, thin out. No white dots.
15. Nothing is cut through, sunk halfway, or has a gap where two parts meet.
16. It stays within the budget of `architecture.md`, section 6. What stands still is one mesh.

## How it is checked, for every page
- [ ] `npm run figures -- <who>` shows a figure without its tale: at rest from four sides, and a movement in steps (`--act`, `--calm`, `--quality`). For a new or changed figure, before anything else.
- [ ] `npm run moves -- <tale>` finds nothing: no jumps, nobody slides, nobody is still for longer than two seconds. What stays has its reason in the report, such as somebody who sleeps, or who is carried by ground that moves.
- [ ] `npm run moves -- <tale> <page> <second>` gives a row of pictures. Look at one for every walk that starts or stops, every turn, sitting down, getting up, jump, throw and carrying.
- [ ] `npm run film -- <tale> <page> --from 12 --to 14 --every 0.1` gives such a row of the page as a child sees it, with the finger that plays, the camera and the sentence. Also with `--size phone` and `--calm`. Look at who holds what, and whether the picture does what the sentence says.
- [ ] A film at 30 pictures a second or more, on a phone and a tablet, looked at twice: once at the movement, once at the models.
- [ ] The first picture of every page beside the wood: is it from the same book?
- [ ] The owner sees one page before the others are built.

The tool plays "I read it myself". It does not see whether a movement is beautiful, or whether one goes through another: `tests/pigs` has the test for that.
