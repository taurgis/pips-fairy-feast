# Reference

What was made before the game was set up. It is for reading and taking over, not part of the build: lint, types, dead code and tests leave this folder out. Do not change it.

| Folder | What | State |
| --- | --- | --- |
| `trial/` | Little Red Riding Hood, eight pages, with voice. Runs on its own: `npm install`, `npx vite` | The owner approved text, voice and movement |
| `sketch/` | Parts of the sketch of the wood: `wood.js` (the wood, Pip on the path, the sneeze), `houses.js` (cottage, straw house, gingerbread house, castle), `beasts.js` (pig, bear, Goldilocks, Cinderella, the old woman), `base.js` (light, camera, cues), `places.js` (as in the trial, with `sky` and `ribbon`). It imports `make.js`, `people.js`, `walk.js` and `wolf.js`, which are those of the trial | The owner chose this concept. The figures only stand and wave: they do not walk like real animals yet |
| `voice/` | The scripts that made the voice, with their notes in Dutch. [`../voice.md`](../voice.md) says how to use them | Work, on a machine with four cores |

In `trial/`: `film.mjs <page> <seconds> <out.mp4>` films one page picture by picture, `shot.mjs` takes pictures, `play.mjs` plays the built book in a browser.

What hangs on a head (a cap, a hat) hangs on the head bone of Pip or the wolf: his crown is at y 0.24 and the tip of the wolf's nose at z 0.78 of that bone.
