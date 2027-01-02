# Audit of the pictures of all six tales

Of 2027-01-02, at commit `88e6414` of `develop`. The owner asked for a second look at the tales, as strict as can be. Nothing was mended here: this says what is wrong, and cuts the mending into packages.

**How it was looked at.** All 77 pages, one reviewer a tale, as an art director and as a child of seven: on a tablet (1024x768), on a phone (375x667) and in the calm version, with the times of the voice. A picture every half second, and ten a second where something moves. The sentence that was said stood beside every picture. Each of the 217 findings was then looked at a second time by somebody else. `npm run film` shows every one again.

**Not seen on a real device.** See "Not checked" at the end.

## The verdict
The book is rich, warm and nobody gets stuck. What fails is what the voice says and the picture does not do. Of 217 findings, 64 are seen at once by a child or a parent, and most of those are the same six mistakes:

1. **The picture does not do what is told.** "The witch bent deep into the oven", and she bends beside it. "Snip, snip", and no scissors. "He put his tail over his nose", and the tail lies behind him. "When the moon shone", and no moon.
2. **Things act by themselves.** Hammer, handkerchief, spoons, barrel, pumpkin, knife, pearls and bowl fly, grow and turn without a hand. These are the presents that carry Pip from tale to tale.
3. **The great moment is hidden.** Behind a back, a hat or a chair, outside the picture, or too soon: the barrel that frightens the wolf, the sorry of the stepmother, the slipper that fits, papa at the door.
4. **Figures go through doors and roofs**, or pop up in one picture: the wolf at the feast, the witch at the end, the cock through the tiles.
5. **The faces do not feel it.** Goldilocks smiles when the chair breaks, the sisters smile when they are sorry, papa looks over the heads of his children, the robbers grin at the din.
6. **On a phone** the one who speaks, or Pip, is cut by the edge.

## What to mend first
The worst, over all tales. Each is described in the file of its tale: [red](red.md), [pigs](pigs.md), [bears](bears.md), [cake](cake.md), [band](band.md), [feast](feast.md).

| | Finding | What one sees |
| --- | --- | --- |
| 1 | F1, C1 | The wolf at the feast and the witch come through a door that is still closed |
| 2 | F8, F4 | The glass slipper is never on a foot, and the second one comes out of nothing |
| 3 | C2 | The witch does not bend into the oven but beside it |
| 4 | R5, R9, R2 | Nothing moves in the tummy, no scissors are seen, and the hunter's legs are loose from his coat |
| 5 | R1 | The wolf stands in the room before grandmother says "come in" |
| 6 | C11, C5 | Papa does not hug his children, and Hansel and Gretel never take each other's hand |
| 7 | P4, P5 | The wolf cannot be found, and the barrel frightens him outside the picture |
| 8 | F2 | Cinderella steps into the coach and is gone |
| 9 | B1, B5 | Goldilocks "runs into the wood" and stands still; the chair that must be mended is whole |
| 10 | P6, P8, M7, C32 | Handkerchief, hammer, spoons and pumpkin: nobody gives them, they fly |
| 11 | M1, M5 | Stump and pumpkin glide through Pip; the window breaks before anybody touches it |
| 12 | R10, C8 | "It grew dark", and it was night already; "the moon shone", and there is none |
| 13 | F11, F5 | The sorry is said from behind a chair; the prince sits on nothing |
| 14 | P1, P2 | Three pigs in a row are two, and the third floats into bed |
| 15 | C6, F10 | The tail is not over the nose, also in the last picture of the book |

## What the tales show beside each other
No tale alone shows these. The number in the last column does it, or every tale does its own.

| | Seen | Should be | Who |
| --- | --- | --- | --- |
| X1 | The portrait of Little Red hangs at grandmother's, where it belongs, but also in the attic of the bears (`bears/places/home.js`) and at Hansel's (`cake/places/cottage.js`) | A small bear's drawing of his family; a drawing of two children and a duck. No picture in two houses | BEAR-A, CAKE-C |
| X2 | The same clock, shelf with plates and round rug in nearly every house, also of a witch and of Cinderella | Another colour or another thing on the shelf in each house. Small, and only where the package is there anyway | each tale |
| X3 | For up to half a second a page shows figures that still drop into place (M24, B27) | `settle()` on everybody who lies, sits or bends at the start of a page, as `tower()` in `band/sheets-house.js` does | each tale: look at 0.1 to 0.6 s of every page |
| X4 | Sparks and stars are little squares on a point (M22, P35; also the chair of the bears and the cake) | One star and one round spark for all, from `render/stage/particles.js` | BOOK makes them, each tale takes them |
| X5 | Smoke, steam and dust are flat balls and ovals (P22, M38, B25, R37), while `render/cloud.js` has a cloud with bumps that grows and thins out | `cloudShape()` everywhere | each tale |
| X6 | A present floats to Pip | See "Three recipes" below. What Pip gets is on him at the start of the next tale that needs it | each tale |
| X7 | In the last picture not everybody sleeps, though the voice says "sleep well, everybody" (P1, R23, M25, C33, F13) | In the last three seconds of a tale all eyes are shut, and everybody lies or leans | each tale |
| X8 | Trees close by are a cone or a flat green shape, where the wood behind them is painted and rich (B15, C35, P15) | The same leaves and colours as the wood behind | each tale, the flower clump in BOOK |

## Three recipes
Most of rank 1 is one of these. Do them the same way in every tale.

- **Giving.** 1. The giver holds the thing (`hold()` of the cast), and looks at it. 2. The giver looks at the other and stretches the arm or the neck. 3. The other reaches, and hand and hand, or mouth, are on it together for 0.3 s. 4. The giver lets go, and the thing stays in the other hand or goes where it belongs. At no moment is it held by nobody, and it never changes size. When the child lifts or turns it, it lies or is held first, and it goes back to a hand.
- **A door.** Until the leaf is half open, whoever comes is not there at all. Then the whole figure stands free of wall, leaf and painted background, and only then steps in. Look at ten pictures a second.
- **A sentence and its picture.** What is told happens **while** it is told: not earlier, not later. The one who does it is whole in the picture with the face to us, on the phone too, and nobody stands before it. A feeling is on the face and in the body: eyes, mouth, shoulders, ears.

## Packages
**One thread a tale, and its packages one after the other.** A tale touches only `src/tales/<tale>/`, so six tales can go side by side. The three shared packages are one more thread, and the only one that touches `src/render/`, `src/core/`, `src/ui/` and pips-engine. A number in two packages: each does the part of its own pages.

### Shared
| Package | Findings | Where | Remarks |
| --- | --- | --- | --- |
| **FIG** figures | R3, R9, R13, R17, R29, R35 (arms), P6 (the cloth hangs in folds), C12, C15 (cheeks), C36, M23, M37 | `src/render/figures/`: `jaw`, `belly`, `gestures`, `people`, `wolf-cloth`, `cake-people`, `pumpkin`, `farm/donkey` | First. Look at every tale that uses the figure, before and after |
| **BOOK** book, light, particles | B28, P32 with B21, R20, B15 (the flower clump), X4 (a star and a round spark) | `src/core/reader.js`, `src/ui/book/`, `src/render/look.js`, `src/render/land/`, `src/render/stage/particles.js` | R20 changes every page: shown to the owner first |
| **ENGINE** pips-engine | C6 with F10 (the tail comes round to the nose), M14 (glad in the calm version is not a frozen crouch) | pips-engine `src/fox/`, by pull request there; then the pin here | **Suits every Pip game** that lets him sleep or be glad. Looks change: shown to the owner first |

### Little Red Riding Hood
| Package | Findings | Where |
| --- | --- | --- |
| **RED-A** outside, pages 1 to 4, 7, 8 | R11, R16, R18, R19, R33, R34, R36, R37 | `sheets.js`, `sheets-wood.js`, `flutter.js`, `games/butterflies`, `branches`, `flowers`, `places/wood`, `house` |
| **RED-B** the wolf in the bed, pages 5, 6, 9 | R1, R4, R6, R12, R26, R27 (page 6), R28, R31 (page 5), R32 | `sheets-inside.js`, `games/cap`, `scent`, `places/room` |
| **RED-C** the hunter and the evening, pages 10 to 13 | R2, R5, R7, R8, R10, R14, R15, R21 to R25, R27 (page 12), R30, R31 (page 11), R35 (hat). After FIG: R9, R13 | `sheets-end.js`, `cast.js`, `props.js`, `handkerchief.js`, `games/cake`, `places/room`, `parts` |

### The three little pigs
| Package | Findings | Where |
| --- | --- | --- |
| **PIG-A** building and turnips, pages 1 to 4, 6, 7 | P7, P18, P19, P26 to P29, P31 (pages 2, 6, 7), P33 (hen and hats), P34 | `sheets.js`, `sheets-turnips.js`, `bricks.js`, `lift.js`, `turnips.js`, `houses/brick` |
| **PIG-B** the stone house, pages 5, 11 to 13 | P1, P2, P6, P8, P10 to P14, P20 to P22, P24, P25, P29 (page 5), P33 (red head, three prints) | `sheets-brick.js`, `pot.js`, `fx.js`, `water.js`, `blow.js`, `wolf-tricks.js`, `places/house`, `yard`. P14 after PIG-A: it touches `houses/brick` |
| **PIG-C** apples, fair, barrel, pages 8 to 10 | P3, P4, P5, P9, P15 to P17, P23, P30, P31 (page 9), P35 | `sheets-apples.js`, `sheets-fair.js`, `sheets-barrel.js`, `apples.js`, `ride.js`, `roll.js`, `places/hill`, `orchard`, `fair`, `carousel` |

### Goldilocks and the three bears
| Package | Findings | Where |
| --- | --- | --- |
| **BEAR-A** pages 1 to 7, and the house | B3, B4, B8, B9, B11, B15 to B17, B19, B23 (pages 3, 4, 7), B25, B26, B29 to B32, X1 | `sheets.js`, `cast.js`, `fx.js`, `rock.js`, `taste.js`, `peek.js`, `things.js`, `places/front`, `home`, `path`, `land` |
| **BEAR-B** pages 8 to 13 | B1, B2, B5 to B7, B10, B12 to B14, B18, B20, B22, B23 (page 13), B24, B27 | `sheets-late.js`, `sheets-end.js`, `who.js`, `dream.js`, `mend.js`, `stir.js` |

### Hansel and Gretel
| Package | Findings | Where |
| --- | --- | --- |
| **CAKE-A** the wood, pages 1 to 6 | C4, C5, C7 to C9, C15 (the shutter), C16 to C22, C34, C35 | `sheets.js`, `sheets-house.js`, `things.js`, `birds.js`, `games/pebbles`, `leaves`, `break`, `places/path`, `wood`, `sweet` |
| **CAKE-B** the kitchen, pages 7 to 10 | C2, C3, C14, C23 to C26 (page 10), C37 | `sheets-kitchen.js`, `games/pancakes`, `bone`, `push`, `key`, `places/kitchen` |
| **CAKE-C** home, pages 11 to 13 | C1, C10, C11, C13, C26 to C33, X1 | `sheets-home.js`, `cast.js`, `duck.js`, `games/duck`, `back`, `places/cottage`, `water` |

### The Bremen town musicians
| Package | Findings | Where |
| --- | --- | --- |
| **BAND-A** the road, pages 1 to 4 | M4, M10, M11, M13 (page 2), M20, M21, M27 to M29 | `sheets-road.js`, `spots.js`, `games/practise`, `weathercock`, `calls`, `places/tree`, `road` |
| **BAND-B** the house, pages 5 to 8 | M1, M2 (page 8), M3, M5, M8, M12, M13 (page 7), M17 (page 7), M18, M19, M24 (page 5), M31, M33, M34, M35, M36, M38 | `sheets-house.js`, `robbers.js`, `games/tower`, `louder`, `face`, `places/window`, `yard`, `inside` |
| **BAND-C** the night, pages 9 to 12 | M2 (pages 10, 11), M6, M7, M9, M13 (pages 11, 12), M15 to M17 (page 9), M22, M24 (page 10), M25, M26, M30, M32, M34 (pages 11, 12) | `sheets-night.js`, `cast.js`, `things.js`, `games/straws`, `wake`, `shadows`, `places/bush` |

### Cinderella and the feast
| Package | Findings | Where |
| --- | --- | --- |
| **FEAST-A** to the ball, pages 1 to 5 | F2, F20 to F24, F27, F32 (page 2), F34 | `sheets.js`, `coach.js`, `figures.js`, `props.js`, `games/hair`, `crumbs`, `circles`, `drive`, `places/chamber`, `hearth` |
| **FEAST-B** the ball, pages 6 to 8 | F3, F5, F15 to F18, F25, F26, F32 (pages 6, 7), F35 to F38 | `sheets-ball.js`, `seats.js`, `waltz.js`, `games/oranges`, `dance`, `count`, `places/stairs` |
| **FEAST-C** the slipper, pages 9, 10 | F4, F6, F8, F9, F19, F28, F29 | `sheets-end.js`, `feet.js`, `games/slipper`, `fits`, `places/curtain` |
| **FEAST-D** the feast and the last night, pages 11 to 13 | F1, F7, F10 (the lantern), F11 to F14, F30, F31, F32 (pages 11, 12), F33 | `sheets-end.js`, `games/spoons`, `lights`, `places/hall`, `night` |

FEAST-C and FEAST-D both work in `sheets-end.js`: the one after the other. The feast comes last of all where a figure of another tale sits at the table.

## How a package is done
1. Read this page, the findings of your package in the file of the tale, its continuity card (who wears and carries what, page by page), and `docs/motion.md`.
2. `npm run build`, then the command of the finding, before you change anything. See it with your own eyes first. What you cannot see, you do not mend: say so.
3. Rank 1 first, then 2, then 3. Small commits, a few findings each.
4. **The picture follows the words, never the other way round.** A text was approved and has its voice. When a finding cannot be mended without another sentence, stop and ask the owner.
5. The cause in a finding was read from the code and not tried. When it is wrong, look for the real one and write it down.

**Done when**
- the same command, after the change, on the tablet, with `--size phone` and with `--calm`, shows what stands at "Should be". Look at ten pictures a second (`--every 0.1`) for whatever moves;
- the sentence before and the one after it still look right, and so does the next page (the continuity card);
- `npm run moves -- <tale>` finds nothing new. The clip test of the tale is green with a few other values of `SEED`, after somebody was moved. No limit in a test was made wider;
- the triangle budget holds. The wood and page 12 of the musicians have almost nothing left;
- `npm run verify` is green, and the browser tests of the tale;
- under the title of the finding in the file of the tale stands `Mended in <commit>`, or why not. The finding itself stays;
- the report says what was not checked.

## Choices
These change the taste of a page more than they mend it. What stands here holds until the owner says otherwise. **Shown to the owner** means: pictures first, live after.

| Finding | What is done | |
| --- | --- | --- |
| B10 where Goldilocks sleeps | A small lit house close by, where she waves from the window and the light goes out | chosen by the owner, 2027-01-02 |
| F15 the magic that breaks | In the hall only her gown loses something at each stroke. The coach changes once, outside, before the castle | chosen by the owner, 2027-01-02 |
| C12 the witch with soot | Large smudges on face and hands, with clean rings where her glasses were. Never one even dark skin | chosen by the owner, 2027-01-02 |
| R4 the four questions | Ears, eyes, hands and mouth really grow, one by one, funny and not frightening | shown to the owner |
| F14 the last page | Starts outside, with lit castle windows, shadows that dance behind them, and Pip and the wolf who come down the path | shown to the owner |
| R20, C6, F10, M14 | Shade on the faces; Pip's sleep and his calm gladness | shown to the owner |
| M2 the cock | On the roof. The voice says so | settled by the text |
| M9 the fourth shadow | Stays Pip, and stands free of the other three | |
| R32 Pip when Red is swallowed | Sits small and uneasy in the corner of the picture, and does not walk off | |
| F21 the mirror | A soft painted picture of the three, no real mirror image | |
| F30 the big spoon | Stays, as a joke, at one and a half times the others | |
| M32 donkey and dog | The dog in the open door, the donkey with his head inside | |
| P30, C23, C37, R21, R28, M20, M35, F35 | As "Should be" says | |

## Dropped
- **The wolf with the handkerchief** after the second tale, and with a bow at the feast; Pip without it. The owner chose that.
- **The very first picture of a page**, before the first step of time. Nobody ever sees it.
- **Pip is a little smaller with the musicians** (1.0) than with the bears (1.05) and elsewhere (1.12). Within a tale the sizes are right, and nobody sees two tales beside each other.
- **New sentences.** Every finding can be mended in the picture.

## Not checked
- A real phone or iPad, Safari, and how smoothly it runs. Playwright's Chromium only.
- Sound: the times of the voice were used, nothing was heard.
- A phone on its side (667x375), the smallest phone (320x568) and the evening version.
- A child. That something is seen at once is a judgement, not a measurement.
- No cause was tried out. The wood, the start screen and the settings were not part of this.
