# Audit of the pictures: Little Red Riding Hood (`red`)

37 findings: 12 a child or a parent sees at once, 21 that make it look unfinished, 4 small. Read [`pictures.md`](pictures.md) first: it says how this was looked at, which package does what, and how a mended finding is checked.

The bold word is the package. Seconds are since the page opened, and can shift by a few tenths. A likely cause comes from reading the code: check it before you build on it, and look up a line by its name when the number no longer fits.

## Seen at once

### R1. The wolf walks in before grandmother says "come in"
Mended in 75b6543.
**RED-B** · rank 1 · Page 5 (knock), 3.5–9.5 s, "Wie is daar?" to "Kom maar binnen, kindje". Tablet, phone, calm.

- See it: `npm run film -- red 5 --from 4.2 --to 9.5 --every 0.9 --cols 3 --rows 2 --cell 500 --crop 0,0.1,1,0.9`
- Wrong: The door opens at 3.5 s, the wolf is in the room while he says "Roodkapje" (5–6 s) and sits waving before her bed at 7.8 s. She has her glasses on, looks straight at him and smiles, and only then (about 9.5 s) says "Kom maar binnen". The trick with the high voice makes no sense when she sees him.
- Should be: He stays behind the shut door while he knocks and speaks (show only his ear tips or his nose in a narrow crack). The door opens and he comes in on "Kom maar binnen". She looks at the door, and only at him when he is already leaping.
- Likely cause: src/tales/red/sheets-inside.js:31 (`later(L(3,-1.6)` opens the door) and :35 (`L(3,-0.9)` walks him in). Move both to after `L(5)`; the walk and the leap of `L(5,-0.9)` and `L(6,-1.45)` must then be made shorter, or the gulp later.

### R2. The hunter's legs float loose under his coat
**RED-C** · rank 1 · Page 10 from 9 s, page 11 the whole page, page 12 whenever he stands upright. Tablet, phone, calm.

- See it: `npm run film -- red 11 --full 2`
- Wrong: There is a clear gap between the green coat and the brown legs: wall and floor are seen through it. His body hangs in the air above two loose boots.
- Should be: Legs that run up into the coat, or short breeches under the hem, so that no background is seen from any side, standing, walking and bowing.
- Likely cause: src/tales/red/props.js:16 (`short: true`) with src/render/figures/people.js:60: the short coat ends above the top of the thighs. Add a pair of breeches to `wear.torso`, or start the thighs higher for `short`.
- Shared: yes (people.js), or mended for the hunter alone in props.js.

### R3. The inside of his mouth comes out through the top of his snout
Mended in d1a7ddd.

**FIG** · rank 1 · Page 9, 31.35–31.40 s, when the big mouth of "wat heb je een grote mond" shuts. Tablet (calm shows him from the front there).

- See it: `npm run film -- red 9 --full 31.4`
- Wrong: A dark red strip and a white strip of teeth lie on top of his nose, right under his eye, while his real mouth is shut below.
- Should be: Throat and teeth never come out of the head. They shrink along with the closing mouth and are gone before it is shut.
- Likely cause: src/render/figures/jaw.js:62–74: while shutting, `jaw.scale` stays full until `gape` is almost 0. Let scale go along with `gape`. Every figure with this jaw has it.
- Shared: yes.

### R4. Ears, eyes, hands, mouth: four times the same picture
Mended in 2a7685e.
**RED-B** · rank 1 · Page 9, 13.5–32 s, the four questions. Tablet, phone, calm.

- See it: `npm run film -- red 9 --from 13.8 --to 32 --every 1.6 --cols 4 --rows 3 --cell 440`
- Wrong: These are the best known lines of the tale, and the picture barely answers them. He sits there the same way each time. "Grote ogen" are his ordinary eyes, "grote handen" is one small grey paw before a grey chest. Without sound nobody can tell which question is being asked.
- Should be: One clear picture per question, each bigger than the last: ears shoot up and swell; eyes grow to saucers and he leans forward; two big paws come up over the blanket, spread, toward Red; the mouth opens wide. Come closer each time, and let Red lean back a little more each time.
- Likely cause: src/tales/red/sheets-inside.js:159–196: only `wolf.perk()`, a look and `setPose('wave')`; Red has `do('big')` four times.
- Taste: partly: how far to exaggerate. See "Choices" in [`pictures.md`](pictures.md).

### R5. "Snip, snip": no scissors, and the hunter's head hides it
Mended in 614007d.
**RED-C** · rank 1 · Page 10, 13.8–16.6 s, "Hij nam een schaar. Knip, knip". Tablet, phone, calm.

- See it: `npm run film -- red 10 --from 13 --to 17.4 --every 0.4 --cols 4 --rows 3 --cell 440`
- Wrong: The scissors are never readable: a brown sliver at his hip, mostly behind the bedpost. During the snip his hat and head lie over the tummy, so the child sees a man bending over and then a thinner wolf.
- Should be: He holds up a large pair of scissors on "schaar", open and shut, free against the wall. At "knip, knip" he stands beside or behind the bed, head out of the way, and the scissors run along the tummy in sight while the seam opens.
- Likely cause: sheets-end.js:73 (given at `L(6,0.2)`, hand hangs down), the `cut` at `L(7,-0.05)` from [-0.92,-0.7]; props.js `scissors` is only 0.22 long. Make it about three times as large and give him a place at the other side of the tummy.

### R6. The blanket goes up seven seconds too early, and is down again on page 9
Mended in 75b6543.
**RED-B** · rank 1 · Page 6, 7–8 s (during the sentence about the ears) and 13–15 s ("Toen trok hij de deken op tot aan zijn neus"); page 9 from 0 s. Tablet, phone, calm.

- See it: `npm run film -- red 6 --full 8,13.5`
- Wrong: At the sentence itself nothing moves: the blanket has been up since the end of the cap game, and it reaches his neck, not his nose. When Red comes in (page 9) it lies in his lap, with bare grey chest and both big ears standing free. He no longer hides, so the page before was for nothing.
- Should be: After the cap game the blanket stays low. On "trok hij de deken op" he pulls it up with his paws, to just under the nose. On page 9 he starts like that, and it slips down question by question, so that ears, eyes, hands and mouth come out one after the other.
- Likely cause: src/tales/red/games/cap.js (`room.cover(cast.lumps.sitting, 1)` right after the fifth push); sheets-inside.js:119–122 does the same again without effect; page 9 `inBed(true)` lays it low.

### R7. The bottle of juice: not in the basket, and never drunk
Mended in 614007d.
**RED-C** · rank 1 · Page 2 from the start, "een mandje met koek en een flesje sap"; page 12, 33–38 s, "En de jager kreeg het sap". Tablet, phone, calm.

- See it: `npm run film -- red 12 --full 33`
- Wrong: There is only a cake in the basket. On page 12 something like an orange pear hangs at the hunter's hip while he lifts the other, empty hand to his mouth, half behind grandmother.
- Should be: A small bottle with a neck and a cork stands next to the cake in the basket on every page. On page 12 he stands free, holds that same bottle and really brings it to his mouth.
- Likely cause: src/tales/red/places/parts.js `basket()` has no bottle; props.js `bottle` is a ball with a stem; sheets-end.js:290: `cast.give` puts it in one hand, `hunter.do('eat')` lifts the other.

### R8. "Even the wolf got a piece" is told when all the cake is gone
Mended in 614007d.
**RED-C** · rank 1 · Page 12, 28–32 s. Tablet, phone, calm.

- See it: `npm run film -- red 12 --from 28 --to 34 --every 0.6 --cols 4 --rows 3 --cell 440`
- Wrong: All four pieces, the wolf's too, are eaten during the game (28–30 s). The large plate vanishes from one picture to the next (30.4 to 31 s). Then comes the sentence, over an empty floor.
- Should be: The game ends with Red, Pip and grandmother holding their piece, and one left on the plate. On "Zelfs de wolf" grandmother pushes the plate to him; he looks at her, and eats. The plate stays.
- Likely cause: src/tales/red/games/cake.js hands out all pieces; src/tales/red/cast.js:203–206 hides the plate when it is empty. Nothing in sheets-end.js hangs on `L(10)` but the camera.

### R9. "Something is moving": nothing moves
Mended in d1a7ddd (the bumps and the rocking head). The hunter whole in the picture and his pointing: 614007d.

**FIG** · rank 1 · Page 10, 10.4–12.6 s, "Er beweegt iets". Tablet, phone, calm.

- See it: `npm run film -- red 10 --from 10.4 --to 12.6 --every 0.2 --cols 4 --rows 3 --cell 440`
- Wrong: Ten pictures in a row show the same round tummy. The hunter who says it is cut in half by the right edge.
- Should be: Clear bumps: a hand or a head pushes out the tummy left, then right, about a fifth of its width, and the wolf's head rocks along. The hunter stands whole in the picture and points.
- Likely cause: sheets-end.js:65 `belly.wiggle(2.4)`; src/render/figures/belly.js: the push is a fast shiver of 0.09 that nobody sees. Two slow bumps would do.
- Shared: yes (belly.js)

### R10. "Outside it grew dark": it has been night since the page began
Mended in 614007d.
**RED-C** · rank 1 · Page 13, 0–6 s. "Buiten werd het donker" 4.2 s, "De sterren kwamen kijken" 5.4 s. Tablet, phone, calm.

- See it: `npm run film -- red 13 --from 0 --to 5.5 --every 0.5 --cols 4 --rows 3 --cell 440`
- Wrong: Moon and stars stand in the window from the first picture and the room is dark after a second. At the two sentences nothing changes.
- Should be: Start in warm evening light with a pink sky. On "werd het donker" the sky and the room darken over about two seconds and the lamp takes over; on "de sterren" they come on one by one, moon last.
- Likely cause: sheets-end.js:299 `here.night(1)` at the start. Move it to `L(2)`; room.js `night()` shows sky, moon and stars as one picture, so the stars need their own switch.

### R11. Red asks where the path is, and it lies right before her
Mended in e8272af.

**RED-A** · rank 1 · Page 8, 0–12 s, "Maar waar is het pad?" at 6 s. Tablet, phone, calm.

- See it: `npm run film -- red 8 --full 6.5`
- Wrong: The path starts at her feet and runs between the branches to a house with roof and door in sight. The third branch ("achter de derde tak was het pad!") reveals what the child has seen for ten seconds.
- Should be: The branches and ferns hide path and house until the third is pushed away. Then it is a real surprise.
- Likely cause: src/tales/red/sheets-wood.js `branches` (from :69) and its place: the third branch hangs over the house, not over the path. Lower and denser leaves in the middle, or let the path show only after branch three.

### R12. Her arms full of flowers: three in the basket, and gone at the bedside
Mended in 75b6543 for pages 8 to 10. The flowers in the jug: 614007d.
**RED-B** · rank 1 · Page 8, 0–3 s, "Haar armen waren vol bloemen"; page 9 from 0 s to the end of the tale. Tablet, phone, calm.

- See it: `npm run film -- red 9 --full 7.8`
- Wrong: The child picked those flowers on page 4. Page 8 speaks of arms full and shows three blooms. On page 9 the basket has none, and grandmother never gets them.
- Should be: Page 8: a large bunch in her free arm. Page 9: the three flowers still in the basket, also when it lies on the floor. Page 12 or 13: they stand in the blue jug.
- Likely cause: sheets-inside.js:130 `bed` calls `held(red)` but not `basket.flower(0..2)`, as pages 7 and 8 do; the same for `dropped()` and page 10.

## Looks unfinished

### R13. Three big stones, and his tummy stays slim
Mended in d1a7ddd for the tummy: fuller with each stone, round stones in the fur, a flat opening. Red fetching the stones and the camera: 614007d.

**FIG** · rank 2 · Page 11, 8–20 s, "Toen wilde de wolf opstaan. Maar plof!" Tablet, phone, calm.

- See it: `npm run film -- red 11 --full 2,19`
- Wrong: With three stones in him he sits up with a narrow chest and a small crumpled ring on it, so that his fall has no reason. The open tummy itself looks like a cup or the end of a pipe stuck on him. The stones (6.9–7.9 s) pop up out of nothing while Red, who "fetched" them, only points. At 19 s his ears are cut off by the top edge.
- Should be: Each "bonk" makes the tummy fuller, with three round stone shapes in the fur. The opening is a flat seam with two soft flaps. Red comes in from the left and rolls or carries the stones. A camera box 10% higher at 18–20 s.
- Likely cause: src/render/figures/belly.js (`gap`, `pouch`, LUMPS of `stones(n)`); sheets-end.js:117 `stones`: `belly.set(0.6)` never grows; `bone.scale.setScalar(1)` at `L(3)`; box at `L(7,-0.05)`.
- Shared: yes (belly.js)

### R14. The world outside the front door is upside down, with a plank across it
Mended in 614007d.
**RED-C** · rank 2 · Page 5, 3.5–7.5 s; page 9, 0–13 s; page 10, 0.5–9 s. Tablet, phone, calm.

- See it: `npm run film -- red 9 --full 7.8`
- Wrong: Through the open door green is above and sky blue below. The brown rail of the wall runs on straight across the opening.
- Should be: Grass and path below, trees, sky on top: a small piece of the wood of page 8. The rail stops at the door frame.
- Likely cause: src/tales/red/places/room.js:200: the colours of `backdrop()` run from top to bottom (src/render/scenery.js:35) and are given the other way round. Reverse the list. For the rail: the wall pieces of the same file (not sure which).

### R15. The wolf turns round with his snout through grandmother
Mended in 614007d.
**RED-C** · rank 2 · Page 13, 15.4–19.4 s, "De wolf gaapte" to "En Pip ging liggen". Tablet, phone, calm.

- See it: `npm run film -- red 13 --from 15.2 --to 19.6 --every 0.4 --cols 4 --rows 3 --cell 440`
- Wrong: While he turns three times his snout sweeps through her chest and face (15.6, 16.4 and 18.0 s) and through the arm of the chair (19.2 s). House rule: nobody passes through anybody.
- Should be: He turns on the free half of the rug, at least a head and a snout away from the chair.
- Likely cause: sheets-end.js:323 `circle(1.48, 0.5, 0.28)` beside the chair at [2.9, -0.68]. Move the middle about 0.7 to the left and forward, and his sleeping place along with it.

### R16. Mother's head pushes into Red's face
Mended in e8272af.

**RED-A** · rank 2 · Page 2, 2.4–9.4 s. Tablet, phone, calm.

- See it: `npm run film -- red 2 --full 2.9,8`
- Wrong: When mother bows, her fringe cuts into the hood and the side of Red's face. They stand there for seconds with their heads melted together. What she does (tying the hood, giving the basket) cannot be seen.
- Should be: Two hands of space between the faces. Mother holds out the basket at arm's length, and Red takes it.
- Likely cause: src/tales/red/sheets.js:58 `basket`: the places of `go.mother` and `go.red` are too close for her bow. Move her 0.4 to the left.

### R17. The basket flies up before her face with every gesture
Mended in 66fa52b.

**FIG** · rank 2 · Page 2, 2.8–3.3 s; page 3, 4–5 s; page 4, 14.7–16.2 s (on phone it is out of sight for a second); page 7, 19.5–20.5 and 24.5–26 s; page 8, 11–12 s. Tablet, phone, calm.

- See it: `npm run film -- red 4 --from 10.2 --to 17.2 --every 0.5 --cols 5 --rows 3 --cell 380`
- Wrong: When she gasps, laughs or smells, the hand with the basket goes along: it covers her mouth or sinks into her chin and plaits. Where she smells the flowers, no flowers are to be seen.
- Should be: With a basket on the arm, only the free hand makes the gesture; the basket arm stays low. When smelling she bends over the basket, held at chest height, blooms in sight.
- Likely cause: src/render/figures/gestures.js: the two-handed gestures (`gasp`, `smell`, `take`) know nothing of `held()`. Give a figure with something in its hand a one-handed version.
- Shared: yes.

### R18. "How odd," says Pip, and turns his back on it
Mended in e8272af.

**RED-A** · rank 2 · Page 8, 23–27.5 s, "En de deur was open. Dat is gek, zei Pip". Tablet, phone, calm.

- See it: `npm run film -- red 8 --full 24.5`
- Wrong: On his own line he sits with his back to the child and looks into the leaves on the right, paw up at nothing. The open door is at the other side. The owl seems to stand on Red's head, and the squirrel is half behind a leaf or cut by the top edge.
- Should be: Pip half turned to us, looking at the open door, head tilted, pointing there. The owl a hand to the left of Red, the squirrel whole in the picture.
- Likely cause: sheets-wood.js:101 `go.pip.face(1.7)` at `L(8,-0.2)`: wrong side. Owl and squirrel: height of the first two branches and the last box.

### R19. The butterfly on your finger sits on nothing
Mended in e8272af.

**RED-A** · rank 2 · Page 7, 17.5–23.5 s, the game. Tablet, phone, calm.

- See it: `npm run film -- red 7 --from 14 --to 23.9 --every 0.9 --cols 4 --rows 3 --cell 450`
- Wrong: It "lands" a good way above the finger and stays there in mid-air when the finger is gone. With shut wings it is a flat dark brown blob. The ring of petals that shows where to hold is almost invisible on the grass.
- Should be: It lands on the fingertip, or on a flower that opens under the finger and stays. Underside of the wings lighter with a pattern. The ring clearly lighter than the grass.
- Likely cause: src/tales/red/games/butterflies.js: `hand()` gives y + 0.3; after lifting `land()` falls back on `HERE` + 0.25. Wing underside: src/tales/red/flutter.js.

### R20. A hard dark brown shade over half her face
**BOOK** · rank 2 · Page 11 the whole page, page 10 24–28 s, page 12 9–23 s, and on page 2 (12–21 s) Red and mother. Strongest on the phone.

- See it: `npm run film -- red 11 --size phone --full 13`
- Wrong: Turned to the right, the lower half of Red's face is one dark brown patch with a sharp edge, as if she had mud on it. On the same page the hunter and grandmother have clean faces.
- Should be: The same soft, warm shade as elsewhere, the mouth and cheek always clearly readable.
- Likely cause: Main light from the left and the step of the toon shade (src/render/look.js:13–17, `shade.k`); perhaps the hood throws its own shadow (not sure). A lighter shade colour for skin would do.
- Shared: yes.
- Taste: partly. See "Choices" in [`pictures.md`](pictures.md).
- Mended in dd8d775: the head's shade is worked out as if the face looked up a little; the owner saw before and after.

### R21. The cake comes out of nothing and the knife cuts by itself
Mended in 614007d.
**RED-C** · rank 2 · Page 12, 21.5–25 s, "En ze sneed de koek in vier stukken". Tablet, phone, calm.

- See it: `npm run film -- red 12 --from 23 --to 29.6 --every 0.6 --cols 4 --rows 3 --cell 440`
- Wrong: A white layered cake as wide as Red is tall pops up on the rug: not the small orange-brown cake that the whole tale was about. Grandmother bows beside it with empty hands while the knife floats.
- Should be: The basket is put down and the same cake comes out of it, larger but in the same colours, on a plate that grandmother sets down. Her hand is on the knife, or she clearly lets go of it for the child.
- Likely cause: sheets-end.js `cake` has no basket (`basket.visible = false`); cast.js:155 `cake(true)` and games/cake.js:106–109 simply show plate and knife; cake colours in the model against places/parts.js `basket()`.
- Taste: partly: the big cake is nice to cut. See "Choices" in [`pictures.md`](pictures.md).

### R22. Pip gallops on the spot, head in Red's sleeve
Mended in 614007d.
**RED-C** · rank 2 · Page 12, 31–38 s, the last sentence and after it. Tablet and phone.

- See it: `npm run film -- red 12 --from 30.4 --to 37 --every 0.6 --cols 4 --rows 3 --cell 440`
- Wrong: Pip bounces between the bed and Red: his tail goes into the bedstead and his snout into her arm, again and again. The wolf does the same with his tail before her. It goes on until the page turns.
- Should be: One jump for joy, then sitting and chewing. Pip half a body to the front, free of bed and Red.
- Likely cause: The joy after eating (cast.js, `bites`, or the end of games/cake.js; not sure) is repeated without end; Pip's place [-1.6, 1.65] in sheets-end.js `L(2,-1.6)` is too narrow for a gallop.

### R23. The hood jumps to the bedpost, and her face is gone for the last words
Mended in 614007d.
**RED-C** · rank 2 · Page 13, 18 s, and 24 s to the end, "Slaap lekker, Roodkapje". Tablet, phone, calm.

- See it: `npm run film -- red 13 --full 17.6,18,30`
- Wrong: The hood is on her head in one picture and a limp red lump on the bedpost in the next; it looks like a boxing glove. She goes to bed in cape and apron. Then the quilt covers her face: at the last words the heroine is a tuft of hair.
- Should be: She pushes the hood back and hangs it up with her hand (half a second), or it is hanging there from the start. Its shape: hood with opening and a bit of cape. The quilt ends under her chin, both shut eyes and a smile in sight.
- Likely cause: sheets-end.js:330–338 (`red.bare`, `things.hood`, no movement) and `here.cover(cast.lumps.red, 0.22)` at `L(8,-0.4)`: too high.

### R24. The handkerchief is a grey tile
Mended in 614007d.
**RED-C** · rank 2 · Page 13, 8.5–13 s, "een zakdoek mee, een grote met een bloemetje". Tablet, phone, calm.

- See it: `npm run film -- red 13 --full 9`
- Wrong: While grandmother holds it, and while Pip carries it, it is a stiff grey square, smaller than her head. It looks like a tile or a letter. This is the gift that the next tale needs.
- Should be: Cream white, soft, hanging in two or three folds from both her hands, as wide as her lap, the red flower in the corner. Pip carries it hanging from his mouth.
- Likely cause: src/tales/red/handkerchief.js: a flat plate turned away from the light. Bend it, give it some light of its own, 1.5 times as large.

### R25. Grandmother comes out with her foot in the basket, before the hunter
Mended in 614007d.
**RED-C** · rank 2 · Page 10, 22.5–28.5 s, "En daar kwam grootmoeder". Tablet, phone, calm.

- See it: `npm run film -- red 10 --full 24.5`
- Wrong: She lands on the basket with the cake: it sticks out around her legs. She also stands right before the hunter, who saved her and is now a hat and half a beard.
- Should be: She lands on free floor, left of the basket, with the hunter whole in the picture beside her.
- Likely cause: sheets-end.js:106 `hopOut('grandma', TUMMY, [-0.35, 0.7])`, while `dropped()` puts the basket at about (-0.45, 0.95). Put the basket on the rug further right, or her at [-0.2, 0.2] and the hunter further back left.

### R26. The wolf leaps through the lamp and eats standing on the little table
Mended in 75b6543.
**RED-B** · rank 2 · Page 5, 10–12.6 s. Tablet, phone, calm.

- See it: `npm run film -- red 5 --from 9.6 --to 12.6 --every 0.2 --cols 5 --rows 4 --cell 380`
- Wrong: He passes through the lamp, and during the gulp his hind legs stand on and in the bedside table, the lamp gone inside him. At 11.2 s the band of grandmother's cap is over her glasses like a blindfold.
- Should be: He lands on the foot of the bed, all four paws on the quilt. The cap flies off upward before she goes.
- Likely cause: sheets-inside.js:54 `leap(-1.58, -1.5, …)`: he is longer than the bed is free; the table stands at x -0.75 (places/room.js:24, :122). Come from the front, or move the table.

### R27. The cap floats, turns round, and lets an ear through
Mended in 75b6543 for the game on page 6. Page 12: 614007d.
**RED-C** · rank 2 · Page 6, 2.6–7.8 s (the game); page 12, 10–12.5 s and 17.5 s. Tablet, phone, calm.

- See it: `npm run film -- red 6 --from 1.8 --to 7.8 --every 0.4 --cols 6 --rows 3 --cell 310`
- Wrong: With one ear out the cap hangs clear above his skull on that ear. At the last push the bow is suddenly at the back; on page 9 it is in front again. From the front his snout becomes an elephant's trunk (4.6–6.6 s). On page 12 his drooping ear comes through the cloth: a black hole with a spike. At 17.5 s the cap blinks away; grandmother, whose cap it is, never gets it back.
- Should be: The cap always touches his head, bow in front. When the ears droop they fold out under the rim. At the end he takes it off and gives it to her, and she wears it on page 13.
- Likely cause: src/tales/red/games/cap.js (`jump`, turn of the cap; head `headX -0.28`); ears of `wolf.feel('sulk')` with the cap on; sheets-end.js:279 `wolf.cap(false)`.

### R28. The smell: prints and little cakes pasted over Red
Mended in 75b6543.
**RED-B** · rank 2 · Page 9, 4–13 s, the scent game. Tablet, phone, calm.

- See it: `npm run film -- red 9 --full 7.8`
- Wrong: Flat brown paws, tiny cakes and a green ribbon lie over her basket, skirt and shoes, without depth. It is crowded, and it does not read as a smell that leads from the door to the bed.
- Should be: The trail runs over free floor, before or beside her, up to the bed: a soft ribbon of scent in two colours (cake, wolf). At most three signs at a time.
- Likely cause: src/tales/red/games/scent.js: the trail is drawn over everything at a fixed place, and Red waits in it at [0.1, 0.55]. Let her wait further right.
- Taste: partly. See "Choices" in [`pictures.md`](pictures.md).

### R29. A row of grey rivets on his flank
Mended in d1a7ddd.

**FIG** · rank 2 · Page 5, 12–18 s, and pages 6, 9 and 10 whenever his full tummy is seen from the side. Tablet, phone, calm.

- See it: `npm run film -- red 5 --full 14.95`
- Wrong: The tufts of fur round the full tummy are round knobs in a straight line, like the rivets of a boiler. On the phone they are the clearest thing about him.
- Should be: Pointed little tufts that lie back along the fur, uneven in size and place, or none at all.
- Likely cause: src/render/figures/belly.js:38 `tufts()`: 18 equal balls on a ring.
- Shared: yes.

### R30. Grandmother sews without needle and thread
Mended in 614007d.
**RED-C** · rank 2 · Page 12, 0–6.5 s, "nam naald en draad". Tablet, phone, calm.

- See it: `npm run film -- red 12 --full 1,2.6`
- Wrong: Her back is to us and her hand hangs low. A speck of blue is all that is seen of the needle. The stitches appear on his chest by themselves, as little blue bows, and she reaches nowhere near them.
- Should be: She stands at the side of the bed, half turned to us, a big needle with a blue thread in her raised hand. The hand goes to the seam with every stitch, and the thread runs along.
- Likely cause: sheets-end.js:217–235: her place [-0.95, -0.35] with her back to us; the gesture is `cut`; props.js `needle` is 0.3 long and thin as wire.

### R31. Phone: grandmother is cut in half, or not there at all
Mended in 75b6543 for page 5. Page 11: 614007d; in the close view of the stones game only the edge of her chair shows.
**RED-B** · rank 2 · Page 5, 1–10 s, while she asks and says "kom maar binnen"; page 11, the whole page. Phone.

- See it: `npm run film -- red 5 --size phone --from 0 --to 11 --every 1 --cols 4 --rows 3 --cell 510`
- Wrong: On page 5 the left edge cuts through her face while she speaks. On page 11 she sits in her chair outside the picture all the time, also at "Wat moesten ze lachen!", and Red is cut by the left edge.
- Should be: Page 5: bed and door both whole, or first her, then a pan to the door when it opens. Page 11: chair closer to the bed, and the hunter less far to the front.
- Likely cause: sheets-inside.js:28 (tall box [1.3, 1.9, 8.2, 4.6]: middle too far right); sheets-end.js `stones` (tall box [-1.5, 1.65, 5.6, 4] with the chair at x 2.9).

### R32. Pip has left when his friend is swallowed
Mended in 75b6543.
**RED-B** · rank 2 · Page 9, 15.5 s to the end. Tablet, phone, calm.

- See it: `npm run film -- red 9 --from 30 --to 41 --every 1 --cols 4 --rows 3 --cell 510`
- Wrong: Pip smells that something is wrong, then walks out of the picture at the front, and is not there for the four questions, the gulp and after it. The child misses its own friend at the most exciting moment.
- Should be: He sits in the corner of the picture, right at the back by the wardrobe or behind the bedpost: uneasy, tugging at her cape, and with a great "oops" when she is gone. His run on page 10 then starts from there.
- Likely cause: sheets-inside.js:154 `go.pip.go([…, [3.6, 1.6]])`; the pose `oops` in `down()` plays outside the picture. A wider box at `L(11)` and a place for him at about [1.9, -0.2].
- Taste: yes: it was done on purpose, for the close frames. See "Choices" in [`pictures.md`](pictures.md).

### R33. Butterflies sit as masks over their eyes
Mended in e8272af.

**RED-A** · rank 2 · Page 1, 2–8 s (Pip); page 7, 6–16 s (Red) and 22–23.5 s (Pip). Worst in calm: there it stands still on her face for nine seconds.

- See it: `npm run film -- red 7 --calm --from 6 --to 15 --every 1 --cols 4 --rows 3 --cell 510`
- Wrong: The red butterfly hangs exactly before Red's cheek and eye, and before Pip's face on page 1. And where one should sit on Pip's nose, the white one covers both his eyes: his cross-eyed look, the joke, cannot be seen.
- Should be: They fly beside and above the heads. On the nose: small, on the tip, wings up, his eyes free.
- Likely cause: src/tales/red/flutter.js:12 `HOMES` (the first, [-0.9, 1.9, 1.5], is right before her head); games/butterflies.js `onNose` uses the mouth bone; sheets.js:19 `near(0, over, 0.7)`.

## Small

### R34. His nose comes out at the wrong side of the tree
Mended in e8272af.

**RED-A** · rank 3 · Page 3, 1.8–2.7 s. Tablet, phone.

- See it: `npm run film -- red 3 --from 1.5 --to 3 --every 0.3 --cols 3 --rows 2 --cell 420`
- Wrong: A loose black ball floats at the left of the trunk while his ear and back show at the right. Then he looks out at the right.
- Should be: Only at the right: first an ear, then an eye, then the nose.
- Likely cause: sheets.js:119 `wood`: behind the tree he looks to the left and his snout is longer than the trunk is wide. Turn his head to the right, or stand him further right.

### R35. Hair through the hat, and arms that sink into the dress
Mended in 66fa52b.

**FIG** · rank 3 · The hunter on pages 10–12; Red on nearly every page, grandmother on page 12, mother on page 2. Tablet, phone, calm.

- See it: `npm run film -- red 12 --full 2.6,33`
- Wrong: The hunter's fringe comes through the front of his hat as a brown patch. A hanging arm sinks into the apron: a red or purple sausage ends in the cloth, with a loose spot of skin below it.
- Should be: Hat over the hair. The hanging arm lies just outside the skirt, hand whole.
- Likely cause: props.js:16 (hat ball and brim against the fringe of people.js); src/render/figures/people.js: rest angle of the arm too close to the body for the wide skirt.
- Shared: yes (people.js)

### R36. She leaves the path without leaving it, and a flower stands before the basket
Mended in e8272af.

**RED-A** · rank 3 · Page 4, 7–14 s, "Roodkapje stapte van het pad". Tablet, phone, calm.

- See it: `npm run film -- red 4 --play none --full 9`
- Wrong: She stays on the path and picks what grows at its edge, while this is the step that everything comes from. A large orange flower in the foreground hides half the basket in which the picked flowers land.
- Should be: Two real steps into the grass on that sentence. No foreground flower within a hand of the basket.
- Likely cause: src/tales/red/games/flowers.js:13 and `RED_AT` [-1.75, 1.05] lie on the path; the foreground flowers are in places/wood.js.

### R37. A cloud lies on the path in the first picture
Mended in e8272af.

**RED-A** · rank 3 · Page 1, 0–0.5 s. Tablet, phone.

- See it: `npm run film -- red 1 --size phone --from 0 --to 2 --every 0.5 --cols 4 --rows 1 --cell 510`
- Wrong: The very first picture of the tale has a white cloud lying on the path. A moment later it is in the sky.
- Should be: Smoke and clouds start where they belong, or unseen.
- Likely cause: src/tales/red/places/house.js:72: a puff of chimney smoke is drawn once at its zero place before the first update (not sure).

## Continuity card
As the audit found it; what changed since stands under each finding.
- **Red:** red hood and cape, red sleeves, cream apron dress, brown plaits with turquoise bands, brown fringe, cream legs, brown-red shoes. About 1.3 times as tall as Pip sitting. Wears hood and cape until page 13, 18 s.
- **Pip:** orange fox, white cheeks and belly, black socks, teal scarf on every page.
- **Wolf:** grey, pale chest and tummy, pink cheeks, dark teal ear tips, no scarf. Sitting, taller than Red. Tummy: normal on 3–5, one round after grandmother (5–9), very round after Red (9–10), open on 10–11, sewn on 12, normal from 12 on.
- **Mother (1–2):** teal green dress, cream apron, brown hair in a bun, brown shoes. A head taller than Red.
- **Grandmother:** white-grey hair in a bun, round brown glasses, purple shawl, pale lilac nightdress, pink slippers. Wears the cap only on page 5; afterwards bare-headed.
- **The cap:** white with a pink band and a pink bow in front. On grandmother until 11 s of page 5, on the wolf from the end of page 5 to page 12, 17.5 s, then gone (R27).
- **Hunter (10–12):** green hat with gold band and orange feather, brown hair, beard and moustache, green coat, brown belt with gold buckle, brown legs and boots. The tallest. Gone on page 13.
- **Basket:** brown with a hoop; orange-brown cake, white icing, cherry. Three blooms (pink, purple, orange) from page 4 to 8, missing from page 9 (R12). On the floor by the rug from the gulp of page 9 to the end of page 10; gone on 11–13. No bottle (R7).
- **Big cake (12):** cream icing, red layer, orange-brown base, cherry, on a cream plate (R21).
- **The room:** bed with patchwork quilt and carved foot, oval portrait of Red, windmill picture, cuckoo clock, table with yellow lamp right of the bed, window with pink curtains, wardrobe with a hatbox and three folded blankets, door at the far right, round braided rug, shelf with plates, blue jug and jars on the left. Teal armchair only on 11–13, from nowhere.
- **Grandmother's house (8):** thatched roof, teal door standing open, green garland, red window. **Red's house (1–2):** thatched roof, teal door, flower box.
- **Light:** day on 1–12, night from the first picture of 13 (R10).
- **Handkerchief (13):** cream with a small red flower; on the floor before Pip at the end.

## Good, keep
- Page 12, the cutting: the knife follows the finger, the cut opens, crumbs jump. The best touch of the tale.
- Page 8: owl and squirrel peeping out from behind the branches, and how heavy the branches feel.
- Page 11: dragging the stones. They lag behind the finger and every "bonk" has weight.
- Page 9: the gulp itself, quick and funny, not frightening. And Pip as a bump under the rug.
- Page 13: the calm last picture, lamp light, wolf and Pip curled up before the bed.

## Not looked at
- Sound, and whether the voice falls together with the pictures: the camera reads in silence, by its own clock.
- The sizes `side` and `small` (667x375, 320x568), evening mode, other languages than Dutch.
- All sheets of tablet, phone and calm were seen; full-size pictures only of the moments above.
- Doing nothing was tried on pages 4, 6, 7, 8, 9, 11 and 12 (rings and a hand show what to do: fine). Wrong touches only on 4 and 11, both harmless. Page 6 untouched was followed for 32 s, not to its end.
- Fat tummy, throat strip and night window in the very first frame of some pages were dropped: in the normal order of pages they did not show on the page checked (4).
- Real phone, real finger, real child. The causes come from reading the code; nothing was changed to prove them.
