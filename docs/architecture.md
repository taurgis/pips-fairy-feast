# Architecture

A Vite app without a backend: Three.js (WebGL2), plain ES modules, installable and offline through `vite-plugin-pwa`. On GitHub Pages at `/pips-fairy-feast/`, on the same origin as the other Pip games. What the games share comes from pips-engine.

**This is the plan; each task makes the part it builds true here.** There now: the save, the app shell and the checks (T01), the book with Little Red Riding Hood (T02), the wood with its six houses, Pip's walk and the way there and back (T03), and the start, settings, grown-ups corner, privacy page, installing and updating (T10).

## 1. How the parts fit

```mermaid
flowchart LR
  Wood["render/wood (houses, path, Pip)"] -- a house --> App["app/ (which screen, what was read)"]
  App -- opens --> Tale["tales/pigs, bears, ... (loaded when opened)"]
  Tale --> Reader["core/reader (page, sentence, game, waiting)"]
  Voice["audio/voice (mp3, time of each word)"] --> Reader
  Reader --> Book["ui/book (sentences, buttons)"]
  Reader --> Stage["render/stage (camera, light, who stands where)"]
  Finger["a finger, a key"] --> Act["render/acts (what the hand does)"]
  Act --> Reader
  App --> State["app/state (the save)"]
```

- **`core/reader` decides where the story is:** which page, which sentence, whether it waits for a game, when Pip helps. It gets the time handed in and is tested without a browser. The picture never decides it.
- **Who reads alone turns the words.** The story runs no further than the end of the part that is shown, so the picture and a game never run ahead of the text.
- The sentences and buttons are HTML: sharp, reachable with Tab and a screen reader. The canvas is a picture with shortcuts.
- **One clock.** While the voice reads, the time of the sound leads (`audio.currentTime`). Who reads alone gets estimated times, as in the trial.

## 2. The contract: `src/contracts.js`
It says what a tale (`Tale`, `Page`, `Line`), the voice of a page (`VoicePage`) and a game (`Act`) are. A page's `act` names the game, the sentence after which it starts, and with `says` how many sentences are then read one at a time, one for each thing the child does.

**A game is an act of the story with two hands on it.** The same act (the wolf blows, the cake is cut) is driven by the finger (`touch`), by a button or key (`step`), or by the story (`byItself`), so that the evening way, a child who does nothing and a child who plays all see the same thing happen. Never write the act twice.

## 3. Folders and import rules

```text
src/contracts.js      the types
src/main.js           under 200 lines: makes the parts and connects them
src/core/             reader (where the story is), clock (estimated times), journey (what was read, what Pip has, which
                      house has the light, who is at the feast), route (the way along the paths). Pure
src/tales/<tale>/     all of one tale, and nothing else knows it:
  tale.js             the pages: place, who says what, where a game starts
  text.js             the sentences, nl and en; text-{west,middle,asia}.js for the others
  set.js, cast.js     the stage of this tale: who and what is there, and what a tap does
  sheets*.js          the direction: who walks where, at which sentence
  places/             its places; props.js and *-props.js its own things; its games in games/ or in files of their own
  voice/nl.json       the time of each word and sentence, and how loud (also en.json and fr.json)
  tale.css, index.js  what the app loads
src/tales/index.js    the list: id, name, which house. The only file that names them all; loads a tale with import()
src/render/stage/     camera, light, cues, walking, clouds of dust and other small flying things (particles), many of one
                      thing in one drawing (herd), what games share (`kit.js`), warm-up. Knows no tale
src/render/figures/   Pip, the wolf, people and beasts that more than one tale uses, what they wear and carry; `farm/` the donkey, dog,
                      cat and cock, with how an animal on four feet and a bird walk,
                      and the skin in one piece of an animal on four feet (`farm/hide.js`)
src/render/acts/      (when two tales need them) the hands that several games use: drag onto, tap in order, hold, draw round
src/render/scenery.js a sky, a flower and `still`, that the places of a tale share
src/render/look.js    the richer light over that of the engine, and how much grows and floats on each quality
src/render/cloud.js   a cloud of lumpy balls with a shaded side, for dust and steam
src/render/land/      the painted land round a tale: `createLand` with its trees, bushes, path, knolls and light (painted by `tools/wood/land.js`, `npm run paint land`),
                      with blades of grass (`blades.js`) and motes of dust over it; `side` says how far the grass runs past
                      the sides
src/render/room/      a painted room in a tale: `createRoom` with its wall, floor, what hangs and lies there and its light by day and by lamp; `quilt`
                      (painted by `tools/wood/walls.js` and `indoors.js`, `npm run paint indoors`)
src/render/wood/      the wood: layout (where everything stands), planting (what grows where), painted (draws it), camera, lights, residents, items (what Pip
                      carries), and houses/<tale>.js with how a house looks before and after
src/ui/               book, wood (the names over the houses), home, end, base (mostly the engine's), settings, prompts (installing, a break)
src/audio/            voice, effects, tunes (the written notes), themes (which instruments play them), music (keeps the tune very soft under the voice)
src/app/              screens (start, wood, tale), story, library (fetches a tale), menus (settings, break, install),
                      progress (what the grown-ups corner says about the child), state, input, recovery
src/platform/         store (what is in the save), pwa
src/shared/, src/i18n/
public/voice/<tale>/<language>/<page>.mp3   pages counted from 0
tools/brand/          the name and the icon as drawings (`npm run images` makes the files from them)
tools/privacy/        the privacy page, one text per language; the build writes `privacy.html`
tests/<same folders>/ tests/e2e/ in a browser; tests/tooling/ guards the rules below
```

Checked by `tests/tooling/`, with pips-engine's rules (`testing/code-rules.js`, `page-rules.js`):
- `core/` and `shared/` import only themselves.
- A tale imports no other tale. `render/`, `ui/`, `audio/`, `core/` and `app/` import no tale; only `tales/index.js` does, with `import()`.
- `render/`, `audio/` and `platform/` do not import each other. Only `main.js` and `app/` import everything.
- No file in `src/` over 400 lines. No button under 44 px.

**A figure moves to `render/figures/` when a second tale needs it,** with its test, in a commit of its own. Everybody comes back at the feast (T08), so a figure is made so that it can also sit at a table.

## 4. What is loaded, and when
- **At the start:** the start screen, the wood, Pip, the wolf. At most 1.5 MB compressed; with the three painted pictures it is about 1.1 MB.
- **The first picture waits for the painted wood,** at most 6 seconds. A picture that did not come leaves the floor bare there, the houses stand on it, and it is fetched again when the child goes on or the connection returns.
- **When a house is tapped:** that tale, while Pip walks there: its code, and the sound of page 1. The rest of the sound comes while page 1 is read. If it takes longer than the walk, Pip sniffs at the door; never a bare spinner. Without a connection and not yet fetched: Pip says that this house needs a connection once.
- The code of the tales is in the first download (the worker stores it with the app); the sound is not. Two minutes of voice is about 1.1 MB (64 kbit/s, mono), so six tales are about 7 to 12 MB.
- **The sound of a tale is kept from the first time it is opened** (`app/library.js`, in the cache `shared/voice-cache.js` names): the page it opens at first, the others after it. Each address carries a mark of the recording's times (`?v=`), so a new recording is fetched anew and the old one is let go. The worker answers from the same cache. "Keep all tales on this device" (`keepAll`) fetches every page of every tale that has a voice into that cache. Its button stands in the settings under The game (`ui/settings/game-more.js`), with the way of reading.
- Sound asked for in pieces (`Range`) has to work from the cache too: iOS asks for it like that. `tests/e2e/offline.e2e.mjs` plays a tale without a connection.
- A tap on a house primes the voice (`audio/voice.js`, `prime`): iOS lets an element play later only when a finger started it once.
- **A file that is fetched later is the trap of the series.** iOS can stop a hidden page between two versions; the old page then runs on under new files. Call `makeRoom()` of the engine (`platform/pwa-core.js`) on the tap that opens a tale and open nothing when it says true, and give a file that changes its form a new name. See "A game takes the platform and app parts" in the engine's how-to. Test it with the old page still running.

## 5. The save
Key `pip-fairy-feast.v1`, by the engine's store. `src/platform/store.js` says what is in it.

| Field | |
| --- | --- |
| `read: string[]` | Tales read to the end. Never taken away. From this follow what Pip has with him, how the houses look and who sits at the feast (`core/journey.js`); none of that is stored |
| `at: { tale, page } \| null` | Where the child stopped |
| `way` | `aloud`, `self` or `evening` |
| `face: number[]` | The eyes and mouth that the child cut out of the pumpkin (tale 5), a few numbers |
| the rest | The settings, play time and play log of the engine |

Two tabs: `read` is put together, the rest goes to the tab that changed it.

## 6. Budgets
The floor is Safari/iOS 15 on an iPad Air 2.

| Quality | Draw calls | Triangles per frame | Pixels | Shadows, lines |
| --- | --- | --- | --- | --- |
| High | 80 | 200,000 | ratio up to 2 | both |
| Balanced | 60 | 100,000 | ratio up to 2, at most 1.2 million pixels | shadows; lines on figures only |
| Battery saver | 40 | 40,000 | ratio 1, at most 0.8 million pixels | no shadows |

- Counted with shadow and line passes, at the fullest moment of a page. The same table as Pip's Penguins.
- **The trial was over it** (64 to 109 calls and up to 178,000 triangles without shadows). The game is within it (`docs/progress/T02.md`): what stands still is one mesh, round things have fewer faces on the lighter qualities (`render/figures/shapes.js`, `setDetail`), and only High draws a line round the scenery. `tests/e2e/budget.e2e.mjs` guards every page.
- **The wood** costs 20 to 32 draw calls, and about 161,000 triangles on High, 80,000 on Balanced and 37,000 on Battery saver, at rest and while Pip walks. Battery saver leaves hardly rounded edges sharp. Trees, plants and the ground are painted pictures: `tools/wood` paints them (`npm run paint`) into `public/wood/`, one sheet of plants and one ground for each layout, and all plants are one mesh. After moving a house, a path or a tree, paint the ground again: the shade and the paths are in it. Houses, Pip and the animals are real shapes. A painted plant looks as if it leans back towards the camera, but hides and is hidden as if it stood upright on its foot, so Pip walks behind it and not through it. Of the ground only the picture of the current layout is on the graphics chip: the two pictures there take about 38 MB.
- The feast is the hardest: about fifteen figures at one table. Who sits still at the back is one merged mesh (T08).
- No step over 50 ms on the page while the voice reads. Prepare a page's shapes and shaders during the page before.
- Nothing moves: 30 pictures a second are enough for breathing and blinking.
- The build machine has no graphics chip. It counts calls, and says nothing about frames per second.

**The look** (`render/look.js`, on pips-engine's `rich-light`, `contact` and `motes`):

| What | High | Balanced | Battery saver, and any old iPad |
| --- | --- | --- | --- |
| Thinner coloured line, soft shade under who stands | yes | yes | yes |
| Tinted shade, dark foot with the ground's colour (pips-engine's `rich-light`) | yes | yes | no |
| Rim of sky | yes | yes | no |
| Blades of grass in a land (one triangle each, one draw) | 5,200 | 2,200 | none |
| The same in a crowded land (`createLand`, `crowded`: the pigs' yard) | 4,400 | none | none |
| Motes of dust (one draw; not at night), a gust over the grass, sun on the tops of low plants | yes | yes | no |

- What the ground throws up is green in a land and brown in a painted room. A place with a floor or bare earth inside a land says where no grass grows (`createLand`, `mown`); where the story happens (`free`) it stays half as high.
- The last coat over the painted pictures (shade towards blue, sun towards gold) is in the painting, not in a shader: `tools/wood/grade.js`. The painted rooms do not get it.
- Calm motion: the grass and the motes stand still.
- An old iPad (`isOld` of pips-engine) starts on Balanced and gets the frugal form of the last column all the same.
- The frugal form does not put the rich light on at all: a material that wears it is a few per cent slower to draw, also with every part switched off. One that already wears it, because the quality stepped down in the middle of a visit, keeps it without the rim.

## 7. Where code comes from
- **pips-engine**, commit `f41ee35eac914fe8362ffcad1c14898ad063d3de` (version 0.52.0); the plan began on 0.46.0, moved for the knees and elbows of Pip and the wolf, for the richer look, and for the whole screen. Its `docs/how-to.md` has a section for each part.
- **[Pip's Post](https://github.com/taurgis/pips-post)** (MIT, same author), commit `727ba83331bf7e7578820983ad62661dd98709c1`: the youngest game, so its scaffolding is the one to copy. Nothing of its sums, houses or letters.
- **`docs/reference/`** here: the trial and the sketches.
