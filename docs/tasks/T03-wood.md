# T03 The wood

**Goal.** A child sees the wood, taps a house, and Pip trots there. Afterwards the wood has changed.
**Needs.** T02.
**Read first.** `docs/design.md` sections 1 and 2, `docs/architecture.md` sections 4 and 5, `docs/reference/sketch/wood.js` and `houses.js`, `docs/pictures/wood.jpg`.

## Steps
1. **One picture first.** The wood with its six houses at 375x667 and at 1024x768, without anything that works. The owner sees it before you go on. Upright the wood may go up instead of sideways; every house stays in sight or is one push away, and the light that points at the next one is always seen.
2. `src/tales/index.js`: all six, with their names. Those that are not made yet have a house with closed shutters and a sleeping sign, and answer a tap with "Not ready yet". (That goes when T08 is done.)
3. The walk: Pip trots along the path with the steps of the engine (`travel: TRAVEL`), round people and trees, never through them. The camera goes along. A second tap: he hurries.
4. Load the tale while he walks (`docs/architecture.md`, section 4), with `makeRoom()`. The case without a connection.
5. `src/core/journey.js`, pure and tested: from `read` follow what Pip has with him, which house has the light, how each house looks, who sits at the feast. Every one of the 64 sets of tales gives something that makes sense.
6. `src/render/wood/houses/<tale>.js`: each house with `before` and `after`. In this task grandmother's; the others as in the sketch, for their own tasks.
7. What Pip has with him can be seen on him: the handkerchief as a cloth round his neck beside the scarf, the others in a small bag or in his mouth. It hangs on his bones.
8. Life: two or three that answer a tap (the engine's `world/life/` has butterflies, birds, an owl, a snail).
9. Leaving a tale and coming back to its page; the button to begin anew.
10. In place of the end screen's "again": back to the wood.

## Done when
- [ ] From the start to grandmother's house, through the tale, and back in the wood that has changed, with one finger, a keyboard and a screen reader.
- [ ] Pip goes through nobody and nothing: measured along every path between two houses.
- [ ] Opened once with a connection, the tale plays without one, sound included, in Chromium and WebKit.
- [ ] A new version published while the old page is still open: a tap on a house reloads and loses nothing.
- [ ] The budget test covers the wood at rest and on the way.
- [ ] The owner saw the wood.
