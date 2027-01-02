# Audit of the pictures: Hansel and Gretel (`cake`)

37 findings: 13 a child or a parent sees at once, 21 that make it look unfinished, 3 small. Read [`pictures.md`](pictures.md) first: it says how this was looked at, which package does what, and how a mended finding is checked.

The bold word is the package. Seconds are since the page opened, and can shift by a few tenths. A likely cause comes from reading the code: check it before you build on it, and look up a line by its name when the number no longer fits.

## Seen at once

### C1. The witch comes through a closed door
**CAKE-C** · rank 1 · page 13 (feast), 21.3–21.7 s, "En toen kwam ze eruit, zwart van het roet" (just before it). Tablet, phone, calm.

- See it: `npm run film -- cake 13 --from 21.3 --to 21.7 --every 0.2 --crop 0.2,0.1,0.45,0.9`
- Wrong: The door is still shut, but the brim of her hat, her glasses and her nose already poke out through the wood.
- Should be: Nothing of her to be seen until the door is at least half open. Then she steps out of the dark doorway.
- Likely cause: src/tales/cake/sheets-home.js:173-176. `go.soot.put(DOOR[0], DOOR[1] - 0.25, ...)` is called in the same moment as the door starts its swing of 0.8 s. Put her about 0.8 further inside (z DOOR[1] - 1.05), or put her 0.5 s later. Page 6 is built the same way (sheets-house.js:96-99) but looked right.

### C2. The witch does not bend into the oven
**CAKE-B** · rank 1 · page 9 (oven), 15.5–19.5 s, "En de heks boog zich diep in de oven". Tablet, calm; on the phone her head and hat are also cut off by the right edge.

Mended in d1a6630.

- See it: `npm run film -- cake 9 --from 16 --to 19 --every 1.5 --crop 0.5,0.25,0.5,0.75`
- Wrong: She folds over with her back to us and her head against the right pillar, outside the opening. Only at the first push does she jump into the mouth of the oven. This is the one sentence the whole page is built for.
- Should be: The hat bumps against the rim and falls to the floor (that is meant, and good). Head and both arms disappear into the dark mouth of the oven; only her back, frilly behind and legs stay outside, seen half from the side. The push then only has to slide her further in. On the phone the whole oven mouth is in the picture.
- Likely cause: src/tales/cake/sheets-kitchen.js:10-12 (AT_OVEN is 1.55 in front of the oven, BENT = pi - 0.7 turns her past the mouth) and :147-150 (pitch 1.35). Bring her nearer (z about +1.0) and turn her so that the bent head ends at OVEN.x. Check against SHOE and the start of games/push.

### C3. The bone floats
**CAKE-B** · rank 1 · page 8 (bone), 15.4–24 s, "Bah... Nog veel te mager!" and "En zo ging het elke dag". Tablet, phone, calm.

Mended in d1a6630.

- See it: `npm run film -- cake 8 --from 18 --to 23 --every 2.5 --crop 0,0.1,0.6,0.9`
- Wrong: The bone is stuck in the air through the bars. Hans has his hands at his chest, later he even holds a pancake, and nobody touches the bone.
- Should be: Hans's hand is on the back end of the bone as long as it is out. After "Bah" he pulls it back and it is gone, so his hands are free for the pancake.
- Likely cause: src/tales/cake/games/bone.js, `update()`: once `pushed` is set, `bone.position.set(...at(1))` runs forever, and the bone was let go at the start of the game. Either move his arm to `at(1)` and keep it there, or draw the bone back after "Bah" and hide it.

### C4. The witch hides the boy in the cage
**CAKE-A** · rank 1 · page 6 (witch), 12.1–18.4 s, "Maar de volgende ochtend zat Hans in een hok". Tablet, phone, calm.

Mended in 6bd6e3d.

- See it: `npm run film -- cake 6 --from 12.6 --to 17.6 --every 2.5 --crop 0,0,0.6,1`
- Wrong: The news of the sentence cannot be seen: her hat and head cover Hans. He is also in the cage from one picture to the next with no night in between, and Gretel smiles with her eyes shut while she stands beside the cage.
- Should be: Hans in the cage, whole and free in the picture, holding the bars, looking sad or cross. The witch beside the cage, not before it. Gretel startled. One short dark moment between evening and morning would tell "de volgende ochtend".
- Likely cause: src/tales/cake/sheets-house.js:134 (witch put at CAGE.x + 0.7) and :143 (walks to CAGE.x + 0.45, z 0.45, between camera and cage). Stand her to the right of the cage door at the depth of the bars, and give Gretel a worried face at :132.

### C5. No hand is given
**CAKE-A** · rank 1 · page 2 (crumbs), 17–21.5 s, last sentences. Tablet, phone, calm.

Mended in 6bd6e3d.

- See it: `npm run film -- cake 2 --from 18 --to 21 --every 1.5 --crop 0.05,0.15,0.75,0.85`
- Wrong: Both lift an arm a little; a wide gap stays between the hands. Hans is turned away from Gretel and looks the other way.
- Should be: Hand in hand: the two hands overlap, they look at each other, then walk off together. Hold it until the page turns.
- Likely cause: src/tales/cake/sheets.js:149-158. Gretel walks to x -0.45 and both get a fixed arm angle (`upLz`/`upRz` 0.75) that does not reach. Put her about 0.25 nearer, turn both towards the middle, aim both hands at one point, and let them look at each other instead of `look(null)`.

### C6. The tail is not over the nose
**ENGINE** · rank 1 · page 3 (tree), 20–23 s, last sentence. Tablet, phone, calm.

- See it: `npm run film -- cake 3 --from 20 --to 23 --every 3 --crop 0.4,0.3,0.6,0.7`
- Wrong: Pip lies down with his tail stretched out behind him. The sentence says exactly the opposite, and it is the last picture of the page.
- Should be: Curled up like a real sleeping fox: body round, tail forward along the flank, white tip over the nose, eyes shut.
- Likely cause: src/tales/cake/games/leaves.js:82 `pip.setPose('tired')`. In pips-engine src/fox/gestures.js:251 the comment promises "tail round to his nose", but in the picture it does not come round; not sure whether the calm lying pose in src/fox/mood.js:116 wins over it. Check first if another tale shows the curled pose properly.
- Shared: yes (pose of Pip in pips-engine)

Mended in 63dbb1e: the sleeping pose of pips-engine 0.53.0 draws the tail over his nose.

### C7. The bird does not sit on the roof
**CAKE-A** · rank 1 · page 4 (bird), 22.5–25.5 s, last sentence. Tablet, phone, calm.

Mended in 6bd6e3d.

- See it: `npm run film -- cake 4 --from 22.5 --to 25 --every 1.25 --crop 0.4,0,0.45,0.6`
- Wrong: The bird stops flying and stands on nothing, to the left of and above the ridge.
- Should be: Its feet on the ridge (or on the chimney), wings folded, looking back at the children.
- Likely cause: src/tales/cake/sheets.js:217, third target: ROOF[0] - 0.2, ROOF[1] + 0.4, ROOF[2] + 0.4. ROOF is a guess by hand ([4.4, 2.3, -6], places/wood.js:19) while the house is scaled and turned. Measure the ridge point of the scaled house and land there.

### C8. Moonlight without a moon
**CAKE-A** · rank 1 · page 1 (home), 25.5–32.5 s, "Toen de maan scheen, blonken ze allemaal". Tablet, phone, calm.

Mended in 6bd6e3d.

- See it: `npm run film -- cake 1 --from 27.5 --to 30.5 --every 1.5`
- Wrong: The picture turns blue, but the moon is missing (only a scrap of it touches the top edge at about 26–27 s). The children look up at nothing.
- Should be: A full moon clearly in the sky above the wood from "Toen de maan scheen" to the end of the page, free of the trees, with its light falling on the pebbles.
- Likely cause: src/tales/cake/sheets.js:76-80 and :99: the camera box does not reach as high as the moon. Lower the moon or lift the top of the box for this sentence.

### C9. Eating without food
**CAKE-A** · rank 1 · page 5 (house), 6.5–11.5 s, "Hans nam een hapje. Grietje nam een hapje. En nog één. En nog één." Tablet, phone, calm.

Mended in 6bd6e3d.

- See it: `npm run film -- cake 5 --from 7 --to 10 --every 1.5 --crop 0,0.2,1,0.8`
- Wrong: The children stand before the house with empty hands and turn their faces away from it. Only their cheeks swell. The house loses nothing.
- Should be: Hans breaks a tile or a piece of icing off and bites into it; Gretel does the same at the window sill. The piece is in the hand, gets smaller, and the gap in the house stays.
- Likely cause: src/tales/cake/sheets-house.js:42-61: `do('eat')` with nothing held. Give each a `cast.hold` of a small piece of cake, turn them to the wall first, and shrink the piece with every bite.

### C10. Pip's tail is not up
**CAKE-C** · rank 1 · page 11 (duck), 20–23 s, "En dan Pip, met zijn staart omhoog". Tablet, phone, calm.

Mended in 7feb893.

- See it: `npm run film -- cake 11 --from 21 --to 22 --every 0.5 --crop 0.1,0,0.65,0.8`
- Wrong: On the duck Pip's tail hangs down behind him, towards the water. He also lands before the sentence is finished.
- Should be: The tail straight up like a flag, white tip on top, from the moment he steps on until he is across; the crossing lasts as long as the sentence.
- Likely cause: src/tales/cake/games/duck.js, `boards()`/`rides()`, and `ride` in src/tales/cake/cast.js: no tail pose is ever set for Pip. Set one when he boards and take it off when he lands.

### C11. The reunion is cold
**CAKE-C** · rank 1 · page 13 (feast), 1–5 s, "Daar stond papa! Hij had overal gezocht." Tablet, phone, calm.

Mended in 7feb893.

- See it: `npm run film -- cake 13 --from 2 --to 5 --every 1.5 --crop 0.05,0,0.9,1`
- Wrong: The children run in and stop at a distance. Father stands like a post and looks over their heads. This is the moment the child has waited for through twelve pages.
- Should be: Father goes down on his knees with open arms, both children end against his chest, his arms come round them; he looks down at them, eyes closed for a moment. Faces of the children to us.
- Likely cause: src/tales/cake/sheets-home.js:117-133. End the run of the children beside him, use his `squat` with both arms wide and then closing, and let him `look` at them.

### C12. The sooty witch is clean
**FIG** · rank 1 · page 13 (feast), 22–25 s, "En toen kwam ze eruit, zwart van het roet". Tablet, phone, calm.

Mended in 026406d.

- See it: `npm run film -- cake 13 --from 24.5 --to 25 --every 0.5 --crop 0.28,0.1,0.25,0.65`
- Wrong: Clothes and hair are dark, but face and hands are fresh peach with a few small pale-grey smudges. "Black with soot" is not what a child sees.
- Should be: Large dark smudges over forehead, cheeks, chin and hands, with clean rings where her glasses were: clearly dirt on a face. Not one even dark skin.
- Likely cause: src/render/figures/cake-people.js:222-225 (`skin = clean`, a deliberate choice, see its comment) and the smudges from :334. Make the smudges about three times as large and much darker, and add them to the hands.
- Shared: yes (src/render/figures, the feast may use this figure too)
- Taste: yes. See "Choices" in [`pictures.md`](pictures.md).

### C13. The find and the surprise are both given away
**CAKE-C** · rank 1 · page 12 (back), 0–5 s, "Aan de overkant blonk er iets in het gras"; and the last sentence "En daar, achter de bomen, stond hun eigen huis". Tablet and calm; on the phone the pebble is whole.

Mended in 7feb893.

- See it: `npm run film -- cake 12 --from 1.5 --to 3 --every 1.5`; `npm run film -- cake 12 --full 3`
- Wrong: The glowing pebble is half below the lower edge of the picture and lies on bare path, not in grass. Their own house stands in full view from the first picture, so the last sentence has nothing left to show.
- Should be: The pebble a good way inside the picture, between blades of grass, glowing. The house hidden behind trees until the last sentence; then the camera moves on, or the trees are passed, and there it is.
- Likely cause: src/tales/cake/sheets-home.js:79-90, the camera box at :85. Move the box down or the first pebble up, and frame the start so that the house falls outside it.

## Looks unfinished

### C14. The witch covers the game
**CAKE-B** · rank 2 · page 8 (bone), 12–15 s, game. Tablet, phone, calm.

Mended in d1a6630.

- See it: `npm run film -- cake 8 --from 12.5 --to 14.5 --every 1 --crop 0,0,0.75,1`
- Wrong: She bends forward to measure and her hat and face slide over the bone and the face of Hans. The joke (a bone for a finger) cannot be seen just when the child makes it.
- Should be: Bone, ruler and the face of Hans free in the picture; the witch on the right, bent over the end of the bone with her nose close to it.
- Likely cause: src/tales/cake/games/bone.js:44 (`pitch: 0.45, headP: 0.15`) and her place in sheets-kitchen.js:84. Put her about 0.4 further right and bend less.

### C15. The shutter passes through Hans
**FIG** · rank 2 · page 5 (house), 16–34 s, game and after it. Tablet, phone, calm.

Cheeks mended in 640c0ee, the shutter in 6bd6e3d.

- See it: `npm run film -- cake 5 --from 16 --to 16.6 --every 0.3 --crop 0.62,0.25,0.38,0.75`
- Wrong: The shutter flies straight through his face at 16.0 s, then hangs beside his arm and through his thigh and pouch until the end of the page. His full cheeks are two stuck-on balls with a line round them.
- Should be: The piece arcs in front of him and lands in his hand, held before his belly with both hands, clear of the body. Full cheeks grow out of the face without a seam.
- Likely cause: src/tales/cake/games/break.js:97-109 (arc to the height of 1.1, then `cast.hold(who, piece, [0, -0.05, 0.1])`, offset far too small for a shutter). Cheeks: src/render/figures/cake-people.js.
- Shared: cheeks yes, shutter no.

### C16. The pan is not given
**CAKE-A** · rank 2 · page 1 (home), 14.9–16.5 s, "Zijn pan pap gaf hij aan papa". Tablet, phone, calm.

Mended in 6bd6e3d.

- See it: `npm run film -- cake 1 --from 14.9 --to 16.5 --every 0.8 --crop 0.3,0.05,0.35,0.75`
- Wrong: Pip and father stand behind Gretel and Hans when it happens. Then a pan sticks out of the side of father's hand, edge-on, not held. The pan matters: it comes back on page 13.
- Should be: Pip at the front, holding the pan up; father bends and takes it by the handle with one hand. Both hands and the pan free in the picture for at least one second.
- Likely cause: src/tales/cake/sheets.js:52-57 and :63. Let the children step aside first, and turn the pan in his hand so that the handle lies in the fist.

### C17. The count is wrong in the picture
**CAKE-A** · rank 2 · page 1 (home), 24–25 s, "...vijf, zes". Tablet, phone; calm at 30 s shows three in a heap.

Mended in 6bd6e3d.

- See it: `npm run film -- cake 1 --full 24.8`
- Wrong: One pebble lies behind Gretel's legs, two lie on top of each other, others are hidden. A child of six points and counts four.
- Should be: Six separate white pebbles on the path, each at least its own width from the next, none behind a leg. At "zes" the children stand beside the row.
- Likely cause: src/tales/cake/games/pebbles.js:12 (`APART 0.85`) with TRAIL in places/path.js:24, and where the walkers stop. The foreshortened path brings them together: spread them over the width of the picture.

### C18. Birds pass through the figures
**CAKE-A** · rank 2 · page 2 (crumbs), 10.5–13.5 s, "Pik, pik, pik" and "De kruimels zijn weg!" Tablet, phone, calm.

Mended in f293b84.

- See it: `npm run film -- cake 2 --from 11.3 --to 13.5 --every 1.1 --crop 0.15,0.15,0.65,0.85`
- Wrong: One bird pecks with its body in Pip's front paw. On leaving, one flies through the ear of Hans and the braid of Gretel. This breaks rule 8 ("Nobody passes through anybody").
- Should be: The birds peck on a free bit of ground at least half a metre from everybody, and fly off up and away behind the children or to the left.
- Likely cause: src/tales/cake/sheets.js:122-129 (landing places) and :146 (all three fly to [3.., 3.4, -3], a straight line through the children). Land them further left and let them leave to the left.

### C19. Hans has no bread
**CAKE-A** · rank 2 · page 2 (crumbs), 3–7 s, "Hij strooide kruimels, van zijn laatste stukje brood"; page 1 (home), 5.5–8 s, "Maar brood hadden ze bijna niet meer". Tablet, phone, calm.

Mended in f293b84.

- See it: `npm run film -- cake 2 --from 4 --to 6 --every 1 --crop 0.3,0.25,0.5,0.75`
- Wrong: On page 2 his hands are empty and brown things like acorns fall from his side. On page 1 the last bread is an orange lump half behind his hip.
- Should be: A crust of bread you recognise (brown crust, pale inside with a bite out of it), held before his chest on both pages. On page 2 he pinches pieces off it, it gets smaller, and the crumbs are small, pale and uneven.
- Likely cause: src/tales/cake/sheets.js:114-121 (no `cast.hold` of a loaf; crumbs start beside his body) and the crumb model in things.js:62-68.

### C20. Children without thighs
**CAKE-A** · rank 2 · page 3 (tree), 7–9.5 s, "Dan slapen we hier". Tablet, phone, calm.

Mended in 9a05097.

- See it: `npm run film -- cake 3 --from 7.5 --to 8.5 --every 1 --crop 0.28,0.3,0.45,0.65`
- Wrong: Seen from the front, loose lower legs stand under the tunic with a gap of grass above them, and the forearms are folded to stubs. They neither stand nor sit.
- Should be: Sitting on the ground against the trunk: seat on the grass, legs stretched out towards us or tucked to one side, hands in the lap or round the knees.
- Likely cause: src/tales/cake/sheets.js:177-185 (SLEEP.y -0.22, sit pose, elbow 1.5). The sit pose is made for a chair and seen from the side. Lower the seat to the ground with the legs forward, and turn them about 0.5 away from the camera.

### C21. The curtain of bushes is broken
**CAKE-A** · rank 2 · page 4 (bird), 7–16.5 s. Tablet, phone, calm.

Mended in e81d8d0 and e483027.

- See it: `npm run film -- cake 4 --from 12.5 --to 15.5 --every 1.5 --crop 0.5,0,0.5,0.6`
- Wrong: The bush shows a grid pattern (layers fighting), and scraps of the white house and the chimney show through long before the bird gets there. At 14 s the bird is also cut off by the top edge.
- Should be: A closed, still bush. Nothing of the house to be seen until the bird lands on it.
- Likely cause: src/tales/cake/places/wood.js:98-109 `thicket`: its layers stand only 0.01 apart. Put them 0.1 apart or give them a fixed draw order, and hide the house until it is wanted.

### C22. A loose branch in the air
**CAKE-A** · rank 2 · page 4 (bird), whole page. Tablet, phone, calm.

Mended in e81d8d0.

- See it: `npm run film -- cake 4 --from 12.5 --to 19.5 --every 3.5 --crop 0.45,0.25,0.55,0.55`
- Wrong: The cut end of a branch floats in the open air, later right in front of the cake house, and crosses the ears of Pip.
- Should be: A branch that tapers to twigs and leaves and clearly grows out of the tree on the left, above all heads. Out of the picture when the house comes.
- Likely cause: src/tales/cake/places/wood.js:56-63 `bough`.

### C23. Pancake through the face
**CAKE-B** · rank 2 · page 7 (cook), 11.0–12.2 s, "En nog één voor Hans", game. Tablet, phone, calm.

Mended in d1a6630.

- See it: `npm run film -- cake 7 --from 11 --to 12.2 --every 0.4 --crop 0,0.1,0.45,0.9`
- Wrong: The pancake slices through the bars and his face and ends as a huge collar, larger than his body, half outside the cage.
- Should be: It sails in over the top or through the open window of the cage and flops on his head like a beret, about as wide as his hair, all inside the bars.
- Likely cause: src/tales/cake/games/pancakes.js:84-94. It falls from y 1.95 to 1.42 (neck height) at the bars and grows by 0.3. Stop at the top of his hair and do not let it grow.
- Taste: partly (the joke on his head is meant) See "Choices" in [`pictures.md`](pictures.md).

### C24. Nobody is spoken to
**CAKE-B** · rank 2 · page 9 (oven), 0–11 s, "Grietje, kijk eens of de oven al warm is" up to "Doe jij het eens voor". Tablet, phone (the cage looks empty), calm.

Mended in d1a6630.

- See it: `npm run film -- cake 9 --from 2 --to 8 --every 3`
- Wrong: The witch looks at the oven while she speaks to Gretel behind her. Hans is cut off at the left edge.
- Should be: The two face each other, seen from the side, with the oven between or just behind them. Hans either whole in his cage, watching, or not in the picture.
- Likely cause: src/tales/cake/sheets-kitchen.js:135-143 (places, looks and camera box at the start of the page).

### C25. The lock appears from nowhere
**CAKE-B** · rank 2 · page 10 (key), 0–8.5 s, game. Tablet; worse on the phone (the bolt is against Gretel's forehead); calm.

Mended in d1a6630.

- See it: `npm run film -- cake 10 --from 0 --to 3 --every 1.5 --crop 0.05,0.1,0.75,0.85`; `npm run film -- cake 10 --from 7 --to 8 --every 0.5 --crop 0.05,0.1,0.75,0.85`
- Wrong: Between 0.0 and 0.5 s the whole lock pops onto the cage; between 7.5 and 8.0 s it is all gone. Nobody ever holds the key. For two or three seconds the ring of the key is behind Gretel, just when the child has to turn it. Pip is cut off at the right edge.
- Should be: The lock hangs on the cage from page 6 on. Gretel brings the key in her hand and puts it in. She stands right of the door, clear of the whole circle of the key. When it opens, chain and lock fall to the floor and stay there.
- Likely cause: src/tales/cake/games/key.js:59-69 (all shown at once) and :117-119 (all hidden at once); the place of Gretel in sheets-kitchen.js:196.

### C26. The pearls come and go
**CAKE-C** · rank 2 · page 10 (key), 22–25 s, "En hij stopte al zijn zakken vol"; page 11 and 12 from the start; page 13 (feast), 7–10 s, "En met al die parels...". Tablet, phone, calm.

Mended in 7feb893.

- See it: `npm run film -- cake 10 --from 24 --to 25 --every 0.5 --crop 0.15,0.1,0.35,0.9`; `npm run film -- cake 11 --from 1 --to 1.5 --every 0.5 --crop 0.1,0.1,0.35,0.9`; `npm run film -- cake 13 --from 7.7 --to 8.1 --every 0.4 --crop 0.25,0.3,0.75,0.7`
- Wrong: At the end of page 10 both pouches are heaped with pearls. One page on they are empty, and stay so. On page 13 pearls fly through the air to the table, past the belly of father, while Hans stands still with his arms down.
- Should be: Full pouches on pages 11 and 12 and at the start of 13. Hans puts pearls in with his hand on page 10, and on page 13 pours them on the table from his two hands; after that the pouches are empty.
- Likely cause: src/tales/cake/sheets-kitchen.js:226-236, sheets-home.js:141-149. `cast.pocketed` (cast.js:158) is only called on page 10: call it for every pearl at the start of pages 11, 12 and 13 too.

### C27. The duck cannot be seen
**CAKE-C** · rank 2 · page 11 (duck), 0–9 s, "Eendje, eendje, mogen we op je rug?" and "Eén voor één". Tablet, phone, calm.

Mended in 7feb893.

- See it: `npm run film -- cake 11 --from 1 --to 7 --every 3`
- Wrong: We see three backs. The white duck is behind Gretel, only its tail sticks out, and it faces away while it speaks.
- Should be: The duck alone on the water in the middle, side-on or turned to us, beak moving; the children at the left edge in half profile, looking at it.
- Likely cause: src/tales/cake/sheets-home.js:13-19 (places) and :46-51.

### C28. A weak ending on the far bank
**CAKE-C** · rank 2 · page 11 (duck), 23.5–29 s, after the last crossing. Tablet, phone, calm.

Mended in 7feb893.

- See it: `npm run film -- cake 11 --from 25 --to 27 --every 2`
- Wrong: Everybody is small at the top, the duck covers Gretel and Pip, and the lower half is empty grass and water. On the way an orange foot of the duck also pokes through the stones of the bank (14.5 and 19.5–20.6 s).
- Should be: Closer: three friends side by side on the bank, waving, the duck on the water before them at the side, covering nobody.
- Likely cause: CROSS.landed in src/tales/cake/sheets-home.js:18, and the camera in games/duck.js `finishes()`.

### C29. Flying through Gretel
**CAKE-C** · rank 2 · page 12 (back), 7.5–14.4 s, "Zes, vijf, vier...", game. Tablet, phone, calm.

Mended in 7feb893.

- See it: `npm run film -- cake 12 --from 8.9 --to 10.7 --every 0.9 --crop 0.2,0.1,0.75,0.9`; `npm run film -- cake 12 --from 13.8 --to 14.8 --every 0.1 --crop 0.25,0.1,0.6,0.7`
- Wrong: The paths of the pearls and pebbles go through the back and the braid of Gretel. At 14.3 s there is a cloth with pearls, at 14.4 s there is none.
- Should be: The things fly in front of or above her. At the end Hans folds the cloth and puts it in his pouch.
- Likely cause: src/tales/cake/games/back.js:28-42 and :52-54 (arcs), :143-144 (cloth hidden at once).

### C30. The homecoming is hidden
**CAKE-C** · rank 2 · page 12 (back), 17–21.5 s, "En daar, achter de bomen, stond hun eigen huis". Tablet, phone, calm.

Mended in 7feb893.

- See it: `npm run film -- cake 12 --from 18 --to 20 --every 2`
- Wrong: The children and Pip stand in one clump before the house, heads at the edge of the roof, door covered. The lit window does not belong to the light of the day.
- Should be: The house free on one side with its door in sight, the three on the other side, Pip and one child with their face half to us, pointing. Either dusk with a lit window or day with a dark one.
- Likely cause: src/tales/cake/sheets-home.js:95-107.

### C31. The wolf does nothing, the house has healed
**CAKE-C** · rank 2 · page 13 (feast), 12–25 s, "En de heks? Die riep tot de wolf voorbijkwam" up to "Dat beloofde ze". Tablet, phone, calm.

Mended in 7feb893.

- See it: `npm run film -- cake 13 --from 12 --to 20 --every 4`; `npm run film -- cake 13 --from 21.6 --to 24 --every 1.2`
- Wrong: He comes in half cut off, then stands still with the same outline while he asks his question and she promises. The door then opens by itself. The knob, shutter and roof corner that were broken off on page 5 (and still gone on page 6) are back.
- Should be: He comes in whole, puts his ear to the wall, tilts his head at the question, waits, nods, and pulls the door open with his paw or teeth. The house keeps its gaps.
- Likely cause: src/tales/cake/sheets-home.js:151-184. `sweet.reset('dawn')` is not followed by `sweet.eaten()`, as it is in sheets-house.js:89-90. That one line mends the house.

### C32. The pumpkin inflates
**CAKE-C** · rank 2 · page 13 (feast), 25.5–26.1 s, "Uit de tuin van de heks kreeg Pip een pompoen, bijna zo groot als hijzelf". Tablet, phone, calm.

Mended in 7feb893.

- See it: `npm run film -- cake 13 --from 25.5 --to 26.1 --every 0.2 --crop 0.15,0.05,0.7,0.95`
- Wrong: A pumpkin grows from a dot to full size beside Pip in 0.6 s, with no giver near. Later his muzzle is in it. This is the thing he needs in the next tale.
- Should be: Father (or the two children together) rolls or carries it in from the left and sets it down before Pip. Pip sniffs at it and cheers, without touching its skin.
- Likely cause: src/tales/cake/sheets-home.js:200-208 (`scale.setScalar(0.01)` and growing).

### C33. Not everybody sleeps
**CAKE-C** · rank 2 · page 13 (feast), 31–42 s, "Slaap lekker, Hans... En jij ook. Slaap lekker." Tablet, phone, calm.

Mended in 7feb893.

- See it: `npm run film -- cake 13 --from 34 --to 41 --every 3.5`
- Wrong: The children sleep, but father stands awake in the middle with open eyes. Of Pip only ears and a bit of back show behind the pumpkin. Rule 4 of the project: "Every tale ends calmly, with everybody asleep".
- Should be: Father sits on the floor or a stool between the beds, head on the edge of a bed, eyes shut. Pip curled up in front of or beside the pumpkin, whole, nose under his tail.
- Likely cause: src/tales/cake/sheets-home.js:219-237: places at :216-220, pose `hush` at the end. Swap Pip and the pumpkin (Pip z 0.85, pumpkin behind), and give father a sitting sleeping pose.

### C34. Father and his doll's house
**CAKE-A** · rank 2 · page 1 (home), whole page; best at 6–9 s and 27–32 s. Tablet, phone, calm.

Mended in 6bd6e3d.

- See it: `npm run film -- cake 1 --from 6 --to 9 --every 3 --crop 0.05,0,0.7,1`
- Wrong: The door comes to his chest and his cap is above the gutter, nearly at the ridge. He also stands unmoved with the pan from day to night, and does not look up when the children come home.
- Should be: A door he could walk through (at least his own height), house further back or larger. At night he sits in the doorway or stands at the lit window, and waves when they come.
- Likely cause: src/tales/cake/places/path.js:26-28 (cottage 2.5 x 1.9, door 1.4) against the height of father; sheets.js:22 and :63 (put once, never moved).

## Small

### C35. The tree and the bell flowers
**CAKE-A** · rank 3 · pages 2, 3 and 4; flowers in the game of page 4 (bird), 4–12 s. Tablet, phone, calm.

Mended in e81d8d0.

- See it: `npm run film -- cake 4 --from 6 --to 6.5 --every 0.5 --crop 0,0,0.6,1`
- Wrong: The trunk is a six-sided box with a visible seam and a cone on top, a knot like an ear beside the face of Gretel, and a root like a tail behind her. The bell flowers are closed knobs like gumdrops, with the stems cut at the lower edge. Beside the richly painted wood this looks unfinished.
- Should be: A round trunk that widens into roots, bark lines, a crown that closes over the top of the trunk. Flowers with an open bell hanging down, a clapper, and leaves, whole in the picture.
- Likely cause: src/tales/cake/places/wood.js:23-53 (tree) and :66-92 (flowers).

### C36. The backs of the heads
**FIG** · rank 3 · page 11 (duck), 0–9 s is the clearest; also pages 3, 4, 5, 12. Tablet, phone, calm.

Mended in 5720853 and b22de94: new bodies (K2 of [`research/figures.md`](../research/figures.md)), with locks behind for both and the dots of the kerchief on to the back.

- See it: `npm run film -- cake 11 --from 5 --to 5.5 --every 0.5 --crop 0.15,0.05,0.5,0.6`
- Wrong: Two smooth shells. In this tale the children often turn their back to us.
- Should be: A scarf with its point and folds at the neck and the dots carried on to the back; hair with a few locks, a crown and an uneven lower edge.
- Likely cause: src/render/figures/cake-people.js (head of Gretel and of Hans).
- Shared: yes (src/render/figures; only matters where these two appear)

### C37. Syrup or snot
**CAKE-B** · rank 3 · page 7 (cook), 16–26 s, "Wie deed dat?" Tablet, phone, calm.

Mended in d1a6630.

- See it: `npm run film -- cake 7 --from 17 --to 20 --every 1.5 --crop 0.65,0.1,0.35,0.6`
- Wrong: An orange-brown drop hangs exactly from her nose for ten seconds.
- Should be: The syrup runs from the pancake over the brim of her hat and drips from there, in front of her glasses.
- Likely cause: src/tales/cake/games/pancakes.js:148-154.
- Taste: yes. See "Choices" in [`pictures.md`](pictures.md).

## Small things, seen in passing (no findings of their own)
- Page 13: corners of the tunic poke through the blue quilt of Hans; the face of father is burnt yellow by the lamp at 27–30 s; the clock on the wall stands behind his cap like two horns.
- Page 9 to 10: her hat lies on the floor at the end of page 9 and is gone on page 10 (the shoe is still there).
- Page 7, 2–3 s: the plate is empty at "Voor Hans waren er pannenkoeken".
- Page 6: no bed to be seen at "zachte bedden"; Pip is missing from 0 to 12 s.
- Page 1: the path ends in a straight cut at the right.
- The kitchen of the witch and the cottage of father have the same shelf, rug and clock.

## Continuity card
Heights are measured by eye in the pictures, beside a sitting Pip.

| Who or what | Looks | Height | Carries, and from page to page |
| --- | --- | --- | --- |
| Hans | red-brown hair with a quiff; green tunic, cream collar, brown belt with two green pouches; brown trousers with an orange patch; brown shoes | a little taller than sitting Pip | six white pebbles p1; crumbs without bread p2; shutter p5; in the cage p6–10; bone p8; pouches heaped with pearls at the end of p10, empty on p11–12 (C26) |
| Gretel | brown hair, two braids with red ties; teal headscarf with small dots, tied under the chin; ochre dress, cream apron, red belt, orange patch on the sleeve; cream stockings, dark-red shoes | slightly shorter than Hans | scarf is on all through, also in bed on p13 |
| Father | flat red cap with a cream bobble; full brown beard; brown jumper, grey trousers, brown boots | about 1.5 to 1.7 times the children | pan of porridge from p1 |
| Witch | purple pointed hat with a bent tip and pink band; grey-white hair; round brown glasses; hooked nose; purple dress, pale-pink apron with cream lace; green-and-white striped stockings; dark shoes with a gold buckle | a head taller than Gretel | pancake on the hat p7; ruler p8; hat and one shoe off p9; the shoe stays outside the oven p9–10 |
| Witch with soot (p13) | dark grey-purple clothes, black spiky hair, clean face with small grey smudges, glasses | the same | nothing |
| Pip | orange fox, teal scarf; no handkerchief | the measure | gives the pan away p1; gets the pumpkin p13 |
| Wolf (p13 only) | grey, with the flowered red-white handkerchief | taller than Pip | nothing |
| Duck (p11) | white, orange bill and feet, curled tail | size of a goose; carries a child | |
| White bird (p4, in sight on p5) | white with a yellow crest | small | an owl sits on the branch p2–4 |
| Pan | dark grey, with porridge | | Pip to father p1; on the table with the blue-and-cream striped cloth p13, all evening |
| Pumpkin | orange, ribbed | nearly as tall as sitting Pip | beside Pip at the end of p13 |
| House of cake | brown roof tiles with coloured sweets, white icing, red-and-white pillars, brown door with a green sweet and a toffee knob, two orange shutters, yellow sugar window | | p5 loses a roof corner, a shutter and the knob; still gone on p6; whole again on p13 (C31) |
| Own house | logs, grey tiles, brown door, window with a box of herbs; inside two beds: Hans left under a blue quilt, Gretel right under a red one | door to the chest of father (C34) | |
| Pearls | white, size of a marble | | chest on p10, pouches, cloth on p12, a row on the table p13 |

Time of day: p1 day to night; p2 day; p3 dusk to night; p4 dawn to day; p5 day; p6 day, then the next morning inside; p7–10 inside by day; p11 day; p12 early light; p13 evening to night with a moon.

## Good, keep
- The pancake on the witch's hat and her puzzled face (p7): the funniest picture of the tale.
- The heap of leaves with two sleeping faces (p3).
- The push, and the one shoe left outside the oven (p9): funny, not frightening.
- The painted wood and the house of cake: rich, and you want to eat it.
- The cottage at night, with the moon in the window and two sleeping children (p13).

## Not looked at
- A real phone or tablet, and the sound: only pictures from a browser on a server.
- The sizes `small` (320x568) and `side` (667x375), and the evening setting.
- Games with the space bar, and wrong touches on other pages than 1. On page 1 wrong taps simply lay the next pebble, which is fine. Doing nothing was tried on pages 1, 8, 9 and 11: Pip helps after a while and no page gets stuck.
- Other languages than Dutch.
- Likely causes come from reading the source; no mend was tried out.

## Rows of the cross-tale table that are this tale's

- X1, the portrait on his wall: mended in 7feb893, a child's drawing of two children and a duck.
- X2, the same things in every house: mended in 676f756, sweet jars, a lollipop and a peppermint rug in her kitchen.
- X3, figures that drop into place: looked at the first 0.7 s of all thirteen pages; every page already opens in pose.
- X4, stars: this tale already used the shared star.
- X5, smoke and dust: mended in 676f756, the cloud with bumps.
- X6, a present that floats to Pip: mended in 7feb893 (C32), their father rolls the pumpkin in.
- X7, everybody asleep at the end: mended in 7feb893 (C33).
- X8, the trees close by: mended in e81d8d0 (C35).

Of the small things seen in passing: the pancakes lie on the plate from the start (676f756). Not mended: no bed is to be
seen at "soft beds" on page 6, and her hat and shoe lie just outside the picture on page 10.

