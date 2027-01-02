# Audit of the pictures: The Bremen town musicians (`band`)

38 findings: 11 a child or a parent sees at once, 21 that make it look unfinished, 6 small. Read [`pictures.md`](pictures.md) first: it says how this was looked at, which package does what, and how a mended finding is checked.

The bold word is the package. Seconds are since the page opened, and can shift by a few tenths. A likely cause comes from reading the code: check it before you build on it, and look up a line by its name when the number no longer fits.

## Seen at once

### M1. Pumpkin and stump glide through Pip

Mended in 133c806.
**BAND-B** · rank 1 · page 6 (plan), 11.0 to 12.5 s, sentence 5 ("Pip rolde zijn pompoen naar voren"); tablet, phone (12 s) and calm.

- See it: `npm run film -- band 6 --full 11,11.2,11.6`
- Wrong: At 11.1 s a tree stump with the pumpkin on it appears out of nothing at the left edge, exactly where Pip sits. Stump and pumpkin then slide over the grass together, straight through his body, tail and head, to the middle. Nothing rolls, and Pip does not touch it. Before this moment he had no pumpkin on his back on this page (on pages 2 to 5 he had).
- Should be: The pumpkin is with Pip from the first picture of the page (on the grass beside him). On sentence 5 he puts his nose or forepaws against it and walks behind it, and the pumpkin really turns round as it rolls. The stump stands in its place from the start of the page and does not move; the pumpkin hops onto it at the end. At no time does anything overlap Pip.
- Likely cause: games/tower.js `roll()` lines 119 to 141: stump and lantern are dropped at x -3.6, z 0.75 and both slid to CARVE in 1.7 s, while WAIT.pip = [-3.15, 0.65] (spots.js) is on that line and Pip walks the same way. The turning is only a rocking of 0.09 (line 134).

### M2. The cock goes up through ceiling and roof, and on the next pages he sleeps indoors

Mended in 133c806 for page 8: he flies up from the grass to the ridge. Pages 10 and 11: mended in f37b9d9.
**BAND-B** · rank 1 · page 8 (feast) 14.3 to 14.9 s, sentence 7 ("En de haan op het dak"), phone 14.0 s (his head sticks through the outer wall under the window); page 10 (midnight), whole page; page 11 (witch) 22.5 s to the end.

- See it: `npm run film -- band 8 --full 14.3,14.7,16` and `npm run film -- band 10 --full 0.6` and `npm run film -- band 11 --full 24`
- Wrong: Page 8: he starts inside the room, flaps, vanishes behind the ceiling and comes up through the closed tiles. Then he sleeps on the roof. Page 10: he sleeps inside the room, a little above a beam and not touching it. Page 11: the words ask about "die ene op het dak" and he crows inside, under no roof at all.
- Should be: Page 8: he flies out through the open window or from the grass in front of the house, in front of the wall, over the edge of the roof and onto the ridge. Pages 10 and 11: he is outside on the roof. Show it: for "Kukeleku!" cut to the roof at night (as at the end of page 8), or show him in the window against the sky. He must never be seen in the room after page 8. His feet touch what he stands on.
- Likely cause: sheets-house.js `feast()` line 293: `go.cock.put(RIDGE[0] - 1.6, RIDGE[2] + 0.5, 0, 0)` is a spot inside the house, and the arc goes straight up to RIDGE. sheets-night.js `asleep()` line 37 puts him on BEAM (places/inside.js line 20); the crow in `witch()` lines 156 to 167 uses BEAM too.
- Taste: yes (beam or roof: the choice of where he sleeps) See "Choices" in [`pictures.md`](pictures.md).

### M3. Cat and Pip are gone after the page turn

Mended in 133c806.
**BAND-B** · rank 1 · page 5 (window), 0 to 5 s, sentences 1 and 2; both are also missing before the house for the rest of the page; tablet, phone, calm.

- See it: `npm run film -- band 4 --full 22.5` and `npm run film -- band 5 --full 0.1`
- Wrong: Page 4 ends with five friends under the tree: cat on the right-hand branch, Pip below it. Page 5 opens on the same tree with the branch empty and Pip gone. They come back on page 6 as if nothing happened.
- Should be: The first picture of page 5 is the last of page 4: cat sitting on her branch, Pip at his place, donkey and dog lying down. Before the house Pip and the cat walk along or sit at the left, so that all five are there.
- Likely cause: sheets-house.js `window()` lines 93 to 153: only cock, donkey and dog are put down; `cat` and `pip` have no `put` at all.

### M4. The lute stands by itself and nobody plays

Mended in 686dcc7.
**BAND-A** · rank 1 · page 3 (practise), 2 to 28 s, sentences 2 and 3 ("De ezel speelde op de luit. De hond sloeg op de trommel") and the whole game; tablet, phone, calm.

- See it: `npm run film -- band 3 --full 3.3,5.4`
- Wrong: The lute stands upright on its round point in the sand, held by nobody, as tall as the donkey. He is behind it, and at each stroke only a loose dark hoof comes out through the belly of the lute. The dog sits behind the drum; his paw comes down behind or beside it and never on the skin.
- Should be: The lute leans slantwise against the chest of the sitting donkey, neck over his shoulder, its belly resting on his thigh or on a sack. His foreleg is in front of the strings and strokes them, leg and hoof in one piece. The drum stands between the dog's forelegs, close enough and low enough that a paw lands on the white skin at every beat.
- Likely cause: sheets-road.js `practise()` lines 137 to 142: lute dropped at BAND.lute, nearly upright (`rotation.set(-0.1, 0.1, -0.1)`), not tied to the donkey; places in spots.js line 12. The gestures `strum` and `drum` are in src/render/figures/farm/quad-gestures.js; they do not know where the instrument is.
- Shared: no (the gestures are shared, the placing is not)

### M5. The window breaks by itself; the friends arrive when the robbers have left

Mended in 133c806.
**BAND-B** · rank 1 · page 7 (noise), 17.5 to 21 s, sentences 8 to 10 ("Rinkeldekinkel, daar vielen ze door het raam!", "Een spook!"); tablet, phone, calm.

- See it: `npm run film -- band 7 --full 17.6,18.4,19.2`
- Wrong: The cross of the window folds inward while the tower still stands quietly by the door, a metre away. Nobody has touched it and no glass is seen. Only 1.3 s later the animals hop in, neatly, one by one, the last at about 21 s. By then the robbers are already leaving: when "Een spook!" is cried, two of the three are outside and only the back of the third is in the window.
- Should be: In this order: the tower sways, leans over and comes down towards the window; at the moment the first one touches the bars, they break and a few pale pieces of glass (round, soft) fly inward; all four tumble in quickly, overlapping in time (0.15 s apart); then the robbers see them, throw up their arms and cry "Een spook!" in full view; then they run.
- Likely cause: sheets-house.js `noise()` lines 203 to 231: `shatter()` at L(7), `tumbles()` only from L(7, 1.3) with 0.55 s between them, robbers sent off from L(7, 0.1). places/window.js `shatter()` has only the two bars.

### M6. Hands without arms hang before the bush; the thin robber has three

Mended in f37b9d9. The fists come over the bush under the chin of their owner, the thin one holds one fist with the straws, and the small one comes out at the end with the short straw before his jacket.
**BAND-C** · rank 1 · page 9 (bush), 10.5 to 16 s, the straw game and sentence 6; tablet, phone, calm.

- See it: `npm run film -- band 9 --full 12,15.3`
- Wrong: Four fists on short sleeve stumps float in front of the leaves, joined to nobody. Two of them wear the green sleeve of the thin robber, whose own arms are behind the bush. The stump of the sleeve ends like a cut sausage. The grip of the small one is beside his face, far from his shoulder. The small one, whom the page is about, shows no more than hat and eyes until 16 s, and the short straw he ends with is hardly seen.
- Should be: Every hand comes out of or over the bush, with the sleeve running into the leaves so that the cut end is never seen, under the chin of its owner. The thin one has one fist with the straws and nothing else. When he draws his own, it is the last straw left in that same fist. The small one sits higher, so that his mouth shows, and at the end he holds up the short straw in front of his jacket, big enough to compare with the two long ones.
- Likely cause: games/straws.js: `items.fist` at FIST (line 94) and `items.grips[n]` at HELD[n] (line 44) are loose things in the scene, in front of the bush; the grips disappear in one picture at line 77. Models `fist` and grips in things.js. HIDERS and CROUCH in sheets-night.js for the height of the small one.

### M7. The spoons fall out of the sky and stand on their tail

Mended in f37b9d9. The donkey brings the spoons in his mouth and lays them flat beside Pip.
**BAND-C** · rank 1 · page 12 (sleep), 9.5 s to the end, sentence 5 ("Pip kreeg alle lepels..."); tablet, phone, calm.

- See it: `npm run film -- band 12 --full 9.7,11,30.5`
- Wrong: A bunch of spoons appears in the air before the face of the cat and the lamp, drops, and lands on the grass standing upright on its red ribbon, like a shuttlecock. It balances so to the end of the page. Nobody gives it, and Pip does not take it. This is the thing Pip needs in the last tale.
- Should be: The donkey carries the bunch in his mouth (or the cat pushes it over the sill) and holds it out to Pip. Pip takes it in his mouth or paw, is glad, and lays it beside him: flat on the grass, bowls to one side, with a shadow.
- Likely cause: sheets-night.js `sleep()` lines 204 to 207: `cast.drop(items.spoons, [-0.75, 1.8, 0.65])` and an arc to [-0.95, 0, 0.75], no rotation, no giver.

### M8. Nobody sits at the table and the food stays whole

Mended in 133c806.
**BAND-B** · rank 1 · page 8 (feast), 0 to 9 s, sentences 1 and 2 ("De muzikanten gingen aan tafel. Ze aten alsof ze vier weken honger hadden"); food also 14 to 20 s and on pages 10 and 12.

- See it: `npm run film -- band 8 --full 3.5,9.5`
- Wrong: Cat and cock stand on the floor in front of the table, lower than its top, with their backs to us; they cannot reach the food. Their heads nod at the air. Donkey and dog stand at the two ends. There is no stool or bench. Ham, bread, pan and cheese are exactly the same after the feast, in the night and on page 12.
- Should be: The cat and the cock are up on the bench or on the table itself beside the plates, donkey and dog with their mouths in the food. The food goes down in two or three steps: bite out of the bread, ham to the bone, empty pan, cup on its side. After the feast only bones and crumbs, and so on pages 10 and 12.
- Likely cause: sheets-house.js `feast()` lines 236 to 262: `go.cat.put(0.2, 0.25)` and `go.cock.put(1.75, 0.3)` at floor height; the eating is only `want` of head and neck and `fx.bits`. The food is part of the fixed model in places/inside.js (and of the yard seen through the window in places/yard.js).

### M9. The four shadows run into one dark mass, and two stand in the wrong place

Mended in f37b9d9. Four places with wall between them and the door in the picture; Pip stays the fourth shadow, up on the beam, where the cock then is.
**BAND-C** · rank 1 · page 11 (witch), 7.5 to 20 s, sentences 3 to 6 and 13; tablet, phone, calm.

- See it: `npm run film -- band 11 --full 9.8,24`
- Wrong: The arm and head of the giant lie over the tongs and half of the man, and his other hand over the fourth shadow. The tongs, by which a child must know him, cannot be read. All four stand in a row on an empty wall, though the words say "bij de deur", "in het stro" and "op het dak". The fourth, "op het dak", stands on the floor and turns out to be Pip, while the words answer with the cock. Door, table, window and clock of this same room are gone from the wall.
- Should be: Four shapes with wall between them, no overlap. The tongs are held out to the free side, open, as large as the head of the man. The man stands beside the door, the giant above the straw, the witch by the fire, the fourth up by the beam or on the roof, where the cock then is. Keep the door in the picture.
- Likely cause: sheets-night.js line 15 `WALL.x = [-1.5, -0.2, 1.15, 2.45]`: 1.3 apart, the giant is wider than that; shapes in things.js `SHADOWS`. games/shadows.js `CAST` has `who: "pip"` for the fourth. places/inside.js `bare()` hides the things on the wall.
- Taste: yes (whether Pip stays the fourth shadow) See "Choices" in [`pictures.md`](pictures.md).

### M10. The cat floats up to her branch

Mended in 686dcc7.
**BAND-A** · rank 1 · page 4 (night), 6.45 to 7.2 s, sentence 3 ("De kat kroop op een tak"); tablet; phone 7.0 s she hangs above the branch.

- See it: `npm run film -- band 4 --full 6.5,6.7` (or --from 6.3 --to 7.4 --every 0.1)
- Wrong: The cat goes up through the air standing on four straight legs, like a toy on a string, and half backwards. Words say she crept.
- Should be: She crouches, looks up, leaps with forelegs stretched and body long, lands on the branch with the forepaws first, pulls up the hind legs and sits. Or she climbs the trunk, paw after paw, and walks out along the branch ("kroop").
- Likely cause: sheets-road.js `night()` lines 199 to 211: only `cast.arc` on the position, no gesture of the legs; `go.cat.face(-0.5)` turns her away from where she is going.

### M11. "Niets" is said while the light shines in the middle of the picture

Mended in 686dcc7.
**BAND-A** · rank 1 · page 4 (night), 0 to 25 s, sentences 5 to 8 ("Hij keek naar links. Niets...") and the looking game; tablet, phone, calm.

- See it: `npm run film -- band 4 --full 0.5,12.6`
- Wrong: The little house with a yellow light and a flashing star round it is there from the first second, the brightest thing in the picture, between owl and donkey, even in daylight. A child points at it before the cock has looked anywhere. "Niets" is wrong and the search is no search.
- Should be: Until the cock looks the right way there is only dark wood at that spot. When his look reaches it, the window lights up small, then the glow, then the twinkle. It lies clear of bough and tree, further off.
- Likely cause: places/tree.js `far()` lines 82 to 105 and `reset()`: the house, its halo and the rays are always visible; the found state only makes the twinkle stronger (line 153, 176).

## Looks unfinished

### M12. The robbers run through the open door and through the donkey

Mended in 133c806.
**BAND-B** · rank 2 · page 7 (noise), 19.3 to 20.6 s, sentences 8 and 9; tablet, phone.

- See it: `npm run film -- band 7 --full 19.4,19.75,20.55`
- Wrong: The door stands open to the outside. All three robbers go through its wood: a head and a belly come out of the plank. The big one also brushes through the rump of the donkey, who blocks the doorway. Their feet go over the log and the bush.
- Should be: The door swings wider, flat against the wall, or opens inward. The robbers come straight out of the opening, turn only when they are past the edge of the door, and run along the path, clear of donkey, log and bush.
- Likely cause: sheets-house.js line 222: path [[0.85,-2.75],[1.85,-2.1],[1.85,-1.3],[3.3,-1.3],...]; the leaf of `yard.door()` (places/yard.js) stands across it between x 1.9 and 2.6; TOWER in spots/tower is before the same opening.

### M13. Pip's leap of joy goes into others

Mended in 686dcc7. One leap is left, on page 1; elsewhere Pip is glad on the spot.
**BAND-A** · rank 2 · page 2 (38 to 46.5 s, head and chest in the rump of the donkey, and he is half hidden behind the donkey from 2 s on); page 7 (25 to 28 s, muzzle and forelegs in stump and pumpkin); page 11 (20 to 28.5 s, tail across the mouth and flower of the donkey); page 12 (10 to 12.5 s, over the pumpkin)

- See it: `npm run film -- band 2 --full 40.5` and `npm run film -- band 7 --full 26.4` and `npm run film -- band 11 --full 20.5`
- Wrong: The leap takes more room than sitting: he stretches forward, comes down and starts again, each time into whoever is beside him. The same leap comes on seven of the twelve pages and two or three times after each other.
- Should be: Either he has an empty body length before him before he leaps, or he is glad on the spot (tail, a small hop, a nod). At the most one or two leaps in the tale. On page 2 he stands beside the donkey, not behind him.
- Likely cause: `pip.setPose("cheer")`: sheets-house.js 171 and 229, sheets-night.js 207, sheets-road.js 71, games/calls.js 72, practise.js 82, shadows.js 96, tower.js 94. In the engine cheer is the pose `jump` (pips-engine/src/fox/Pip.js line 16), with at least two leaps. Places: MEET, LANTERN in spots.js.
- Shared: yes for the pose, no for the places.

### M14. Calm version: Pip freezes in the crouch before a leap
**ENGINE** · rank 2 · calm only: page 3 (17 to 19 s), 4 (18.5 to 23), 6 (17 to 24), 7 (25 to 29), 11 (20 to 24), 12 (10 to 13)

- See it: `npm run film -- band 7 --full 1,26,28 --calm`
- Wrong: Rump and tail up, chest on the ground, forelegs stretched, and he stays like that for seconds without moving. On page 7 his forelegs and muzzle are in the stump all that time; on page 11 his tail lies over the mouth of the donkey.
- Should be: In the calm version glad Pip sits or stands upright, smiles, and wags his tail slowly.
- Likely cause: pips-engine/src/fox/Pip.js line 16 (`cheer` becomes `jump`) and its calm handling: the first key of the leap is held. Not read further.
- Shared: yes.

Mended in 63dbb1e: with calm motion pips-engine 0.53.0 shows one glad sit instead of the leap held still.

### M15. The robber walks in through the wall while the door stays shut

Mended in f37b9d9.
**BAND-C** · rank 2 · page 10 (midnight), 1.5 to 4.5 s, sentence 1 ("kwam er een rover terug"); tablet, phone, calm.

- See it: `npm run film -- band 10 --full 2.2,3`
- Wrong: The small robber comes into the picture at the right, out of the log wall. The door, in plain view beside him, is closed and nobody looks at it. At the end of the page he does leave by the door.
- Should be: The door opens a little, a strip of moonlight falls in, first the red hat comes round the edge, then he tiptoes in and past the sleeping dog.
- Likely cause: sheets-night.js lines 95 to 101: `go.small.put(5, 0.6, -1.6)` and a path from x 3.5; the wall is at about x 4.4, the door at x 2 to 3. games/wake.js has the opening door at the end, which can be used here.

### M16. Two robbers are missing and the page ends on an empty wood

Mended in f37b9d9.
**BAND-C** · rank 2 · page 10 (midnight), 26 to 31 s (calm to 32 s); tablet, phone, calm.

- See it: `npm run film -- band 10 --full 27,30`
- Wrong: The small one runs to the bush where the two others were waiting (page 9) and where they are again on page 11. Here nobody is behind it. The bush is torn in two halves with a hole between, he runs off to the left, and for 3 to 4 s there is only wood.
- Should be: The same bush, whole, with the big and the thin one peeping over it. The small one dives in beside them and the three sit there shaking. That is the last picture, and page 11 begins with it.
- Likely cause: games/wake.js `last()` lines 249 to 258: cut to the bush without putting big and thin there; the small one runs "straight through the bush and towards us" and on to x -6.5. That the bush then stays parted: places/bush.js, not sure.

### M17. The robbers smile where they should be startled

Mended in 133c806 for page 7. Page 9: mended in f37b9d9, they quiver from hat to bush.
**BAND-C** · rank 2 · page 7 (9 to 17 s, sentences 4 to 7, during the din); page 9 (3 to 5 s, sentence 2 "Ze bibberden van kop tot teen"; 20 to 23 s, sentence 7)

- See it: `npm run film -- band 7 --full 9.5` and `npm run film -- band 9 --full 4`
- Wrong: During the din two of them sit with laughing closed eyes and rosy cheeks. Behind the bush, "shivering from head to toe", the heads stand dead still and smile; only some leaves move a little.
- Should be: From the first "I-a!" their heads go up, eyes wide, mouth a small o, and with each call they move closer together. On page 9 hats, heads and leaves tremble together, quickly and small, teeth or mouth wavy, eyes wide: comic, not afraid to the bone.
- Likely cause: No look or gesture is asked of them in `noise()` between L(3) and L(7). In `bush()` line 59 `do("gasp")` gives no trembling; `bush.shiver(1)` moves the leaves only. Faces in robbers.js; not read whether it has an unhappy mouth.

### M18. Window bars over the eyes and white scratches on the faces

Mended in 133c806.
**BAND-B** · rank 2 · page 5 (8 to 20 s), page 6 (whole page), page 7 (0 to 17 s); tablet, phone, calm.

- See it: `npm run film -- band 5 --full 8.6,15`
- Wrong: The cross bar runs exactly through the eyes of the thin robber (and of the big one when the camera moves), just when we are to see "drie rovers". The shine on the glass is four pairs of white stripes that look like feathers in the hats or scratches on the face. The third robber is half behind the frame.
- Should be: The three faces each sit free in a pane: bar above the hats or under the chins. One faint shine in an upper corner where no face is. All three whole.
- Likely cause: places/window.js `shine()` line 34 (one pair per pane) and the bars above it; SEATS and ROBBER_SIZE used in sheets-house.js `supper()` lines 23 to 29.

### M19. Dragging the dog pulls him through the neck of the donkey

Mended in 133c806.
**BAND-B** · rank 2 · page 6 (plan), 3.55 to 4.15 s, the tower game played by dragging; tablet, phone.

- See it: `npm run film -- band 6 --full 3.95` (or --from 3.5 --to 4.8 --every 0.1)
- Wrong: While the finger drags him to the back of the donkey, the dog is half inside the neck: tail on one side, head on the other. He keeps his stiff standing pose as he is lifted.
- Should be: What is held hangs in front of everybody (closer to the child), legs dangling, and only goes back to the depth of the donkey above his back.
- Likely cause: games/tower.js `update()` lines 280 to 287: the held one is pulled to depth TOWER.z, the same as the donkey. The flight by tap (`fly`) has a bow in front; the drag has not.

### M20. The beam of the cock's look is a hard lampshade

Mended in 686dcc7.
**BAND-A** · rank 2 · page 4 (night), 10.5 to 33 s, the looking game; tablet, phone, calm.

- See it: `npm run film -- band 4 --full 12.6,16`
- Wrong: A milky yellow cone with a sharp round edge and an open end, over sky, hill and the face of the owl. It ends in the air. While it waits it is a pale disc round the cock.
- Should be: A soft strip of light that begins narrow at his eyes, fades to nothing at the far end and has no edge. It reaches what he looks at (owl, moon) and lights that up. Nothing drawn when it points at the child.
- Likely cause: games/weathercock.js lines 26 to 30: an open `ConeGeometry` in one flat colour, opacity 0.32, both sides. A gradient to transparent and `glow` of things.js would do.
- Taste: yes (light) See "Choices" in [`pictures.md`](pictures.md).

### M21. Big coloured notes cover the faces of who makes the music

Mended in 686dcc7.
**BAND-A** · rank 2 · page 3 (5 to 6 s dog, 11 to 12 s donkey); page 7 (7.5 to 10 s dog, cat and cock); page 12 (21.5 to 23.5 s, white notes on the nose of the wolf)

- See it: `npm run film -- band 3 --full 5.4` and `npm run film -- band 7 --full 9.5` and `npm run film -- band 12 --full 22`
- Wrong: Just when somebody sings or plays, a blue or orange note as large as the head of the dog lies over eyes and mouth. Those of the wolf are small white scratches on his black head.
- Should be: Notes start beside or above the head, on the side away from the camera line to the face, rise away from it, and are about a third smaller. The first note of the wolf starts beyond his nose, in the dark sky.
- Likely cause: sheets-road.js line 155 and games/practise.js line 52: note at y 0.6 above the drum, which is where the face of the dog is. games/louder.js for page 7; sheets-night.js lines 238 to 241 for the wolf.

### M22. Sparks and crumbs are hard square blocks

Mended in f37b9d9 (the star and the round spark of every tale); the dust of a scratch and a kick is the cloud with bumps since b150c42.
**BAND-C** · rank 2 · page 10 (13 s scratch, 21.5 s kick) worst; page 11 at each reveal; also pages 6, 7 and 8.

- See it: `npm run film -- band 10 --full 13,21.5`
- Wrong: White and yellow squares, like sugar cubes, fly over the face and jacket of the robber and over the dog. They look like paper stuck on the picture, full white in a dark room, not like sparkle, crumbs or dust.
- Should be: Small four-pointed stars with round points or round dots, half this size, tinted by the night. For a scratch and a kick: two curved lines or a puff of dust in place of stars. Never over a face.
- Likely cause: cast.js lines 92 and 93: `OctahedronGeometry(0.07)` for sparks and `(0.06)` for bits: from the front an octahedron is a square. Other tales were not compared.
- Shared: not sure (this pool is in the band's own cast.js, the class `pool` is shared)

### M23. There is no light in the pumpkin
**FIG** · rank 2 · page 6 (17 s to the end, sentence 6 "en een lichtje erin"), page 7 (0 to 17 s), page 11.

Mended in 3c88e15.

- See it: `npm run film -- band 6 --full 21`
- Wrong: Eyes and mouth are flat pale yellow shapes stuck on the skin. No depth, no glow, no light on the stump or the grass. docs/games/band.md asks for light on the grass.
- Should be: The cuts show a thick orange rim and a deep yellow inside, brighter below; a soft warm glow before the face and a yellow patch on stump and grass, flickering softly (still in calm).
- Likely cause: src/render/figures/pumpkin.js `eyeCut` and `mouthCut`; games/face.js puts them on and adds no light. things.js `glow` exists.
- Shared: yes (pumpkin.js)

### M24. Figures stand in the first picture and then drop down

Mended in 133c806 for page 5. Page 10: mended in f37b9d9.
**BAND-C** · rank 2 · page 5 (0 to 0.5 s donkey and dog), page 10 (0 to 0.5 s donkey, dog and cat, asleep on their feet), page 7 (0 s Pip)

- See it: `npm run film -- band 5 --full 0.1,0.6` and `npm run film -- band 10 --full 0.1,0.6`
- Wrong: Right after the page turn they stand with straight legs and sink down within half a second. On page 5 they lay at the end of page 4; on page 10 they stand asleep.
- Should be: The first picture already shows them lying.
- Likely cause: sheets-house.js `window()` lines 103 to 104 (`want = { lie: 1 }`) and sheets-night.js `asleep()` line 38: no `settle()` after it, as `tower()` in sheets-house.js does (line 86).

### M25. "Heel ver weg" the wolf sits right beside the roof, and does not go to sleep

Mended in f37b9d9.
**BAND-C** · rank 2 · page 12 (sleep), 20 s to the end, sentences 9 to 12; tablet, phone.

- See it: `npm run film -- band 12 --full 22,30.5`
- Wrong: He is as tall as the chimney and part of the front wall together and his hill touches the roof edge. At the end, when everybody sleeps and the light goes out, he still sits up and scratches himself.
- Should be: The moon on a far, low, blue hill, the wolf a small black shape of about a third of this size, with trees between him and the house. On "Slaap lekker" he turns round, curls up and lies still in front of the moon.
- Likely cause: places/yard.js line 23 HILL [5.4, 2.2, -9]; sheets-night.js `sleep()` lines 221 to 245: no lying down for the wolf after L(9, 0.9).

### M26. The riddle of the two little lights is given away

Mended in f37b9d9. In the dark the cat is still a dark shape with two lights for eyes, so a sharp child can see her ears.
**BAND-C** · rank 2 · page 10 (midnight), 5 to 9 s, sentences 3 and 4 ("Hij zag twee lichtjes bij het vuur"); tablet, phone, calm.

- See it: `npm run film -- band 10 --full 7.5`
- Wrong: The whole cat is plain to see, with two flat green discs over her eyes that stick out past the lids. The room is light enough to count the planks. Nobody would take these for embers.
- Should be: For this sentence it is so dark by the fire that only the embers and two small yellow-green lights are seen; on "Maar dat waren de ogen van de kat!" the light comes up and there she is. The eyes have slit pupils and follow the shape of the eye.
- Likely cause: sheets-night.js lines 91 to 92 (`light(1, 0.12)`, `dim(0.72)`) and 109 to 114; `gleamAt` in cast.js line 215 puts one flat shape at [0, 0.118, 0.168] before the head.

### M27. Pip sits in a stone, and blue slivers hang in the air

Mended in 686dcc7 for the stone. The slivers were left: two cells of the shared picture of the land overlap (`src/render/land/cells.js`), which is not a file of this tale; the shared thread mended them in 088e2ae.
**BAND-A** · rank 2 · page 4 (night), from 5 s, and page 5 (0 to 5 s) for the slivers; tablet, phone, calm.

- See it: `npm run film -- band 4 --full 16,22.5`
- Wrong: A blue-grey stone fills the space between Pip's forelegs: he has sat down in it. Under the crown of the tree, left and right, four pale blue slivers hang in the air and belong to nothing.
- Should be: Pip sits on free grass, stone half a metre away. No slivers.
- Likely cause: places/tree.js line 119 puts `rocks` at [2.5, 0.8]; spots.js NIGHT.pip is [2.35, 0.85]. Slivers: probably edges of the painted crown or hanging leaves behind it, not sure (tree.js line 115 or the painted trees of src/render/land).
- Shared: slivers: not sure.

### M28. Birds come out of nothing, with the nest stuck to their feet

Mended in 686dcc7.
**BAND-A** · rank 2 · page 3 (practise), 9.9 to 12 s, in the game; tablet, phone.

- See it: `npm run film -- band 3 --from 9.6 --to 12 --every 0.15 --crop 0,0,0.5,0.4`
- Wrong: A bird appears in one picture in the middle of the open sky and slides along without beating its wings. Under it a brown double disc is glued, like the foot of a chess piece. The joke (they take nest and all and leave) cannot be understood.
- Should be: First we see the birds in their nest in the crown of the tree; they look at each other, take the edge of the nest in their claws and fly out of the leaves with beating wings, the nest hanging under them as a bowl of twigs.
- Likely cause: games/practise.js `leave()` lines 57 to 65: dropped at [-3.9, 2.3, -1.6], where no tree is, and one arc. Nest and bird are one solid in things.js `chick()` (from line 141), so wings and nest cannot move.

### M29. Pip's flower starts in the air and falls out of the picture

Mended in 686dcc7.
**BAND-A** · rank 2 · page 3 (practise), 16.45 to 28 s, end of the game; tablet, phone, calm.

- See it: `npm run film -- band 3 --full 16.5,22`
- Wrong: The red flower is already in the air above his back while he still sits. It flies over the friends and lands below the lower edge; half a red dot stays there to the end of the page.
- Should be: Pip has the flower in his mouth, tosses it with a swing of his head, and it lands in full view before the drum or on the donkey's head (he wears it on page 11).
- Likely cause: games/practise.js `bow()` lines 81 to 86: drop at pip x + 0.3, y 1; end at [-0.25, 0.1, 1.4], under the frame `box(0, 1.35, 5.6, 3)`.

### M30. Shadow game: the light bleaches the shadows, and a quick child loses the story

Mended in f37b9d9.
**BAND-C** · rank 2 · page 11 (witch), 13 to 20 s, sentences 7 to 12; tablet, phone.

- See it: `npm run film -- band 11 --full 14` and `npm run film -- band 11 --from 15.2 --to 16.8 --every 0.15 --cols 3 --rows 4 --crop 0,0.1,0.6,0.9` (the hand of the camera plays straight on, as a quick child does)
- Wrong: The light begins on the man, though the story asks for the witch first. Where the light falls the shadow gets paler, not sharper. Then it shrinks to a doll and a real animal appears a step further on in a ring of white squares. Going on at once cuts "Een man met een tang?" short, and "Dat was de hond" is never read.
- Should be: The light starts beside the witch, near the fire. In the light the shadow gets darker and sharper. Then it turns into the shadow of the animal (same place, feet on the floor), and the animal steps out of it. A new shadow answers only when the sentences of the last one are read.
- Likely cause: games/shadows.js: `let x = 0.3` (line 31) is beside WALL.x[1] = -0.2; the glow is drawn before the shadow without depth (lines 30, 172 to 174); `reveal()` line 57 sets `said` at once, which breaks off the running sentence; STAND_Z in `appear()`.

### M31. Who speaks or acts is cut off by the edge

Mended in 133c806. On a phone a robber who is running off is still cut by the edge for a moment on page 7.
**BAND-B** · rank 2 · phone page 7 (12 to 23 s, Pip and half the pumpkin), phone page 5 (8 to 11 s, the dog who asks "Wat zie je?"), tablet page 6 (14.5 to 24.5 s, half a donkey face at the right edge, rest of the tower gone)

- See it: `npm run film -- band 7 --full 15,19 --size phone` and `npm run film -- band 5 --full 8.5 --size phone` and `npm run film -- band 6 --full 21`
- Wrong: Of Pip only a nose and a tip of scarf stick out behind the pumpkin. The dog who asks is not in the picture as he begins. On page 6 half a grey face without a body looks round the edge.
- Should be: Pip and the pumpkin whole, or both out of it. Camera on the dog when he speaks. On page 6 the tower completely out, or completely in.
- Likely cause: The second array of `box()` in sheets-house.js: lines 191 and 208 (page 7), line 141 (page 5); games/face.js `theatre.box(CARVE[0] - 0.8, 1, 4, 2.7...)` (page 6).

### M32. Donkey and dog sleep on the path before the closed door

Mended in f37b9d9. The dog lies in the open doorway, the cat on the sill, the donkey dozes standing with his head at the window (da4715e), the cock is on the roof.
**BAND-C** · rank 2 · page 12 (sleep), 23 s to the end; tablet, phone, calm.

- See it: `npm run film -- band 12 --full 30.5`
- Wrong: They stay "because they like the house far too much", and page 8 gave each a place: straw, mat by the door, fire, roof. In the last picture donkey and dog lie outside on the ground, the door is shut, and the cat lies on the table among the food.
- Should be: Keep the view from outside, but the dog lies in the open doorway on his mat, the donkey has his head and forelegs in the window or doorway with straw under him, the cat on the sill with the glow of the fire behind her, the cock on the roof.
- Likely cause: sheets-night.js `sleep()` lines 181 to 183 (places) and 253 to 264 (they lie down where they stood).
- Taste: yes. See "Choices" in [`pictures.md`](pictures.md).

## Small

### M33. Loose roof tiles are flat purple squares

Mended in 133c806.
**BAND-B** · rank 3 · page 7 (noise), 6.5 to 17.5 s; tablet, phone (also when a child taps the roof)

- See it: `npm run film -- band 7 --full 9.5`
- Wrong: Six or seven squares in a cold, flat violet lie or float on the roof in another direction than the tiles. They look like a missing texture.
- Should be: The same tile as its neighbours: same tint and painted edge, lying in its row, hopping up a hand high and falling back in place.
- Likely cause: places/yard.js `hoppers()` lines 147 and on, drawn with their own flat colour.

### M34. The pumpkin comes and goes

Mended in 133c806 for pages 6 and 8, and in f37b9d9 for pages 11 and 12.
**BAND-B** · rank 3 · page 6 (not on his back before 11 s), page 8 outside (14 to 20 s, stump and pumpkin gone), page 11 (22 to 28 s, lower half cut off by the edge), page 12 (no stump, hidden behind Pip)

- See it: `npm run film -- band 8 --full 16` and `npm run film -- band 12 --full 11` and `npm run film -- band 11 --full 24`
- Wrong: Page 7 ends with the glowing pumpkin on its stump left of the house. On page 8 that spot is empty. On page 12 the pumpkin is on the grass without stump, mostly behind Pip, and its light does not show.
- Should be: From page 7 on stump and pumpkin stand at the same spot whenever the house is seen from outside, with the face to us. On page 12 Pip sleeps beside it, not before it; its small light is a good last light.
- Likely cause: sheets-house.js `feast()` from line 281 does not call `lantern(LANTERN)`; sheets-night.js line 180 calls its own `lantern` without the stump, and line 185 puts Pip at [-2.15, 0.6] before it.

### M35. The robbers' hats hang indoors while they wear them

Mended in 133c806.
**BAND-B** · rank 3 · pages 8, 10 and 11, whole page; tablet.

- See it: `npm run film -- band 10 --full 13`
- Wrong: A grey, a green and a red hat on nails: the same three colours as the hats the robbers ran off with. On page 10 the small one stands below "his" red hat with his red hat on.
- Should be: Coats, a rope, a sack or a ladle on the nails; or hats in clearly other colours.
- Likely cause: places/inside.js lines 112 to 120.
- Taste: yes. See "Choices" in [`pictures.md`](pictures.md).

### M36. Inside and outside of the house do not match

Mended in 133c806.
**BAND-B** · rank 3 · door and window on pages 5 to 7 and 12 against pages 8 and 10.

- See it: `npm run film -- band 5 --full 15` and `npm run film -- band 8 --full 3.5`
- Wrong: From outside: one large window, low, left of the door, and a door that is one blank brown board with a yellow pea for a knob (on page 5 the pea seems to sit on the back of the donkey). From inside: a small window, high, close to the door, with iron bands on the door. A shelf with plates runs across the opening of the window they jumped through.
- Should be: Outside door with planks, two iron bands and a larger ring or latch. Inside a window as wide and low as outside, broken cross in the frame, nothing hanging before it.
- Likely cause: places/yard.js `door()` line 53; places/inside.js `window_()` line 85 and the shelf at line 174.

### M37. The near ear of the donkey hangs over his cheek like a loose paddle
**FIG** · rank 3 · page 1 (donkey), 2 to 5 s, sentences 2 and 3; tablet, phone.

- See it: `npm run film -- band 1 --full 3.5`
- Wrong: When he lets his head hang, the near ear folds straight down from the top of the head, flat and stiff, past the eye, and looks broken off. The other stands up.
- Should be: Sad ears fall sideways and back, both alike, from a fixed root, with a soft bend, and leave the eye free.
- Likely cause: src/render/figures/farm/donkey.js lines 46 to 51 (the ears swing by themselves, each up to 0.55 further) on top of the hanging head; not sure which part folds it so far.
- Shared: yes (farm figure)
- Mended in d62740a: the ears lie back and out, both alike; carried on his back, the others have them out to the side only. No soft bend: bent back, an ear went through the dog on page 6.

### M38. Smoke is a row of hard ovals

Mended in 133c806.
**BAND-B** · rank 3 · page 8 (14 to 20 s), page 12 (20 s to the end); tablet, phone.

- See it: `npm run film -- band 8 --full 16`
- Wrong: Three grey ovals with a sharp edge, one above the other and far apart, like the bubbles of a thought in a comic.
- Should be: One soft, curling plume that touches the chimney, gets wider and fades out.
- Likely cause: places/yard.js lines 215 to 273: 5 spheres in one flat colour, opacity 0.42.

## Continuity card
Heights are beside sitting Pip (ears included), measured by eye in the pictures.
- **Pip:** orange, cream chest, dark legs, teal scarf on every page. Cotton wool in both ears on page 3 only. Small pumpkin on his back on pages 2 to 5; off his back from page 6. In the picture on pages 1 to 8, 11 (end) and 12. Not on pages 9 and 10, which fits the story there.
- **Pumpkin:** orange, green curled stem. Page 6 onto a brown stump, face cut by the child (left eye a triangle, the rest as the child draws). From page 7 on its stump left of the house whenever the house is seen from outside. Page 11 indoors on the floor, used as lamp.
- **Donkey:** grey, cream muzzle, dark short mane and hooves, no clothes. Standing, ear tips a little above those of Pip. A red flower at the mouth on page 11; the bunch of spoons in it on page 12. Lute (yellow-brown, four strings) on page 3 only, beside him.
- **Dog:** beige with brown patches and ears, red collar with yellow tag. About half of Pip. Red and cream drum on page 3 only.
- **Cat:** white with orange and dark grey patches, green eyes, striped tail. A little under half of Pip. Right-hand branch page 4; gone page 5; by the fire pages 8 and 10; on the table in the window page 12.
- **Cock:** red-orange, blue-green tail, red comb, yellow legs. About a third of Pip. Fence post pages 2 and 3; tree top pages 4 and 5; top of the tower pages 6 and 7; on the roof from the end of page 8 on, pages 10 to 12.
- **Big robber:** grey bowler with red band, brown moustache and sideburns, grey-blue coat.
- **Thin robber:** green hat with red feather, black moustache and pointed beard, green coat. Tallest.
- **Small robber:** red beret, orange-red beard, ochre jacket, blue-grey trousers, brown shoes. Match in the hand from page 10 (2 s); money bag beside him from page 10 (21 s).
- **House:** orange log walls, purple tiles, brown door with yellow knob right of a big window. The cross of the window is broken from page 7 (17.5 s) and stays so. Table with ham, bread, pan, cherries, cheese and grey cup: whole until the feast on page 8, eaten from then on.
- **Inside:** fireplace left (dark until 8.5 s on page 8, embers page 10, fire at the end of page 11), straw beside it, table in the middle, orange mat by the door, round red, blue and white rug. The five spoons hang by the fireplace on pages 8 and 10, an iron ring with three keys beside them; the bunch for Pip on page 12 is the same kind, tied with a red ribbon.
- **Red sock:** falls from the robber's fist on page 9 (left on the grass before the bush), not there on pages 10 and 11.
- **Wolf:** black silhouette before the moon on page 12 only, who lies down there at the end; no handkerchief can be seen in the silhouette.
- **Light:** day on pages 1 to 3, dusk to night on page 4, night from page 5 to the end.

## Rows of the cross-tale table that are this tale's

- X2, the same things in every house: mended in b150c42, the robbers' keys on an iron ring where the clock hung.
- X3, figures that still drop into place: mended in 133c806 and f37b9d9 (M24).
- X4, one star and one round spark: mended in f37b9d9 (M22).
- X5, smoke and dust as a cloud with bumps: the smoke in 133c806 (M38), the dust in b150c42.
- X6, a present that floats to Pip: mended in f37b9d9, the donkey brings the spoons (M7).
- X7, not everybody asleep in the last picture: mended in f37b9d9 (M25, M32).

## Good, keep
- The tower of four: clear shape, good sizes, and the slide off when it is the wrong turn is funny and harmless.
- Games answer every touch, also beside the target; help comes by itself after about 14 s; I found no dead end.
- The three robbers can be told apart by hat, beard and height alone.
- Night colours and painted wood and bushes: warm and not frightening. The sit-down after the kick is funny without pain.
- Most phone pages have a good frame of their own (pages 1, 2, 3, 9, 12).

## Not looked at
- Sizes `side` and `small`, `--evening`, WebKit, a real phone or tablet; sound and voice were not heard.
- The contact sheets of the calm version were partly seen in a reduced form (pages 1 to 3, 5, first halves of 11 and 12), and about a dozen of the phone sheets likewise. Small faults there may be missed.
- The game of page 2 (calls) was played only by the hand of the camera, not wrongly; the face game of page 6 was played wrongly once.
- Not read: games/calls.js, set.js, robbers.js and most of src/render/figures/farm. Where a cause lies there, it says "not sure".
- Whether the same sparks, pumpkin and smoke look alike in other tales was not compared.
