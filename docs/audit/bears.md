# Audit of the pictures: Goldilocks and the three bears (`bears`)

32 findings: 8 a child or a parent sees at once, 16 that make it look unfinished, 8 small. Read [`pictures.md`](pictures.md) first: it says how this was looked at, which package does what, and how a mended finding is checked.

The bold word is the package. Seconds are since the page opened, and can shift by a few tenths. A likely cause comes from reading the code: check it before you build on it, and look up a line by its name when the number no longer fits.

## Seen at once

### B1. "She ran into the wood as fast as she could": Goldilocks stands still on the moss, arms folded, to the end

Mended in af9cee1.
**BEAR-B** · rank 1 · p11 upstairs, 24.2–29 s, sentence 13 "En ze rende het bos in, zo hard ze kon". Tablet, phone and calm.

- See it: `npm run film -- bears 11 --from 24.4 --to 29 --every 1.5`
- Wrong: She lands on the moss cushion and then stays there with folded arms until the page is over. She never takes a step. The words say the opposite.
- Should be: After the landing she gets up, waves or looks back once (0.4 s), and runs out of the picture to the right, legs and arms going, hair flying, within about 2.5 s. Pip turns his head after her. In the calm version she trots the same way.
- Likely cause: src/tales/bears/sheets-late.js:294 starts the run at L(12,0.2), which comes before the landing at :282 L(11,2.55); there `go.goud.put(MOSS…)` (:290) cancels the run. Start the run after the landing, for example at the later of L(12,0.2) and L(11,2.95).

### B2. The blue bowl sinks into the small bear's head and hangs in the air while he turns

Mended in a94d9fd.
**BEAR-B** · rank 1 · p9 home, 13.4 s to the end, "Alles is op!". Tablet, phone, calm.

- See it: `npm run film -- bears 9 --from 14 --to 26 --every 4 --crop 0.42,0.4,0.25,0.4`
- Wrong: The bowl he tips over is half inside his head: a flat blue patch runs through his brow and eye. When he turns his head the bowl stays fixed in the air (at 16–18 s it sticks out beside his ear). The tipping itself takes under half a second, so the joke is not seen.
- Should be: The bowl sits upside down ON TOP of his head like a hat, rim above the eyes, no part inside the head, and moves with every turn of the head. The tipping takes about 1 s. After "Alles is op!" it goes back to the table, or stays as a well-fitting hat.
- Likely cause: src/tales/bears/who.js step() (from line 56; about :100–108): `onHead(b,[0,0.42,0.02])` is only set until u > 1.7, then the bowl is left at that place in the world; only b1 and b2 are put back. Hang it on the head bone, and raise the height.

### B3. "Kijk, een huisje!", and there is no house to be seen

Mended in 500b63a.
**BEAR-A** · rank 1 · p2 meet, 6–10.5 s. Tablet, phone, calm.

- See it: `npm run film -- bears 2 --from 6.5 --to 9.5 --every 1`
- Wrong: She says "look, a little house!" and there is only wood on the picture. Her arm hardly lifts and the two look at each other, not at anything.
- Should be: The cabin from page 3 is seen small between the trees at the right: green roof, smoke, a lit window. At "Kijk" she stretches her arm at it, both heads turn to it and stay there for about 2 s, then they walk that way.
- Likely cause: src/tales/bears/sheets.js:109–115 (the sentence has no house cue); places/path.js has no house in it.

### B4. "Goudlokje keek door het raam": she never stands at the window

Mended in dc61374.
**BEAR-A** · rank 1 · p3 peek, 0.4–2.4 s. Tablet, phone, calm.

- See it: `npm run film -- bears 3 --from 1.4 --to 3 --every 0.8 --crop 0.15,0.3,0.6,0.7`
- Wrong: She walks along the wall, stops between door and window with her back to us, and turns back to the door at once. The window stays empty while the sentence is said.
- Should be: She is at the window when the sentence begins (or within 0.5 s), on tiptoe, hands on the sill, face at the glass, for at least 1.5 s. Only then does she go to the keyhole.
- Likely cause: src/tales/bears/sheets.js:125 (walk speed 1.2, too slow for the way) and :131–133, L(1,-0.5) sends her to the keyhole before she arrives. Start her nearer and aim at the window x = 1.35.

### B5. The chair that must be mended stands there whole

Mended in d382f5b.
**BEAR-B** · rank 1 · p12 sorry, 16.1–18.5 s, "stoeltje maken / Pip had zijn hamer al klaar". Tablet, phone, calm.

- See it: `npm run film -- bears 12 --from 16.4 --to 18 --every 0.8 --crop 0.25,0.3,0.45,0.7`
- Wrong: After the cut to the room the small chair stands straight on four legs. On p9 it was a heap of planks. From 18.6 s it only leans a little. A child asks: what is there to mend?
- Should be: From the cut on, the chair is clearly broken: it lies tilted, one leg loose on the floor, the back hanging. Goldilocks picks up the leg and holds it in place; the blows put it right; then it stands straight.
- Likely cause: src/tales/bears/sheets-end.js:85 `cast.seats()` sets the whole chair; mend.js:90 sets rotation.z 0.13 only in start(). Use a "half broken" state from the cut on.

### B6. "There was enough for everyone": three bowls stand on the floor, nobody eats

Mended in e10940a.
**BEAR-B** · rank 1 · p13 supper, 12.2–17.5 s. Tablet, phone, calm.

- See it: `npm run film -- bears 13 --from 13 --to 14 --every 1`
- Wrong: The bowls fly to the FLOOR, at everybody's feet. There are three bowls for five. Nobody picks one up, nobody eats; the scene then cuts to bed.
- Should be: Five bowls (the design, docs/games/bears.md, says "Everybody has a bowl"), each in the hands or on the table in front of somebody, and for 2–3 s everybody takes a spoonful, with a full cheek or a smile.
- Likely cause: src/tales/bears/stir.js:17 SERVED (three places) and :62 (y 0.02 = the floor).

### B8. The chair breaks, and she keeps smiling; the pieces lie hidden under her skirt

Mended in a7262f1 and 22d29a6 (the fall no longer jumps).
**BEAR-A** · rank 1 · p6 chair, 16.4–28 s, "Krak / in stukken / Oei". Tablet, phone, calm.

- See it: `npm run film -- bears 6 --from 18 --to 27 --every 3 --crop 0.5,0.35,0.4,0.6`
- Wrong: The big moment of the page reads badly. Goldilocks sits on top of the heap, so only two or three planks are seen; her raised legs look like two brown eggs on her skirt; her face stays the same friendly smile, also at "Oei". Pip smiles too and turns his head away while he says it.
- Should be: The seat, back and four legs lie spread around her, clearly pieces of a chair, one still wobbling. She sits on the floor between them with a round "oh" mouth and raised brows, then sorry brows to the end of the page. Pip looks at the pieces.
- Likely cause: src/tales/bears/rock.js:40–48 (crack: she is seated on the middle of the heap), cast.js:153–166 breakSmall() (pieces within 0.4 of the middle), sheets.js:307–314 (no face set).

### B9. The same small chair stands whole outside the front door while it is inside, and while it is broken

Mended in a7262f1.
**BEAR-A** · rank 1 · All pages in front of the house: p3, p4, p11 (24 s on), p12 (9–16 s), p13 (20 s on). Tablet, phone, calm.

- See it: `npm run film -- bears 4 --from 1 --to 1`; `npm run film -- bears 3 --from 13.8 --to 13.8`
- Wrong: Beside the front door stands a small wooden chair just like the small bear's. On p3 we look through the keyhole and see that chair inside; on p11 and p12 it stands outside undamaged while the tale is about it being in pieces. On p4 the open door leaf also covers it.
- Should be: Outside stands something that cannot be taken for a chair: a log bench, a milk can, or flowerpots. Remove the chair from the front; on p13 at the earliest the mended chair may stand there.
- Likely cause: src/tales/bears/places/front.js:169 chair(), :202 (seat), :246–268 (chair on/mended); sheets-late.js:273, sheets-end.js:50 and :178.

## Looks unfinished

### B7. The blob of porridge sits between Pip's eyes, not on his nose, and is still there when he sleeps

Mended in e10940a.
**BEAR-B** · rank 2 · p13 supper, 14.6–29.6 s. Tablet, phone, calm.

- See it: `npm run film -- bears 13 --from 16 --to 24.4 --every 8.4 --crop 0.7,0.3,0.25,0.5`; `npm run film -- bears 13 --from 20.6 --to 24.6 --every 4 --crop 0.5,0.45,0.22,0.45`
- Wrong: The last joke of the tale is a blob on his nose. It lies as a beige pancake on the bridge between the eyes, and partly over an eye from some sides. It stays through two cuts: bedroom, evening outside, and asleep.
- Should be: The blob sits on the tip of the black nose. Pip squints at it, licks it off with his tongue within about 2 s, everybody laughs, and his face is clean before the cut upstairs.
- Likely cause: src/tales/bears/stir.js:150–154, offset (0, 0.07, 0.36) from the head; only hidden in stop().

### B10. "Slaap lekker, Goudlokje": she walks off alone into the dark wood and is never seen asleep

Mended in 3bf2fa2.
**BEAR-B** · rank 2 · p13 supper, 20.6–29.6 s. Tablet, phone, calm.

- See it: `npm run film -- bears 13 --from 24 --to 27 --every 3`
- Wrong: Everybody is in bed, Pip sleeps, and the little girl walks out of the picture alone, at night. The book's own rule is that every tale ends calmly with everybody asleep (AGENTS.md, rule 4).
- Should be: Show where she sleeps: a small lit house close by at the right where she waves from the window and the light goes out, or she is curled up against Pip, or under the quilt in the small bed.
- Likely cause: src/tales/bears/sheets-end.js:174–185.
- Taste: partly: where she sleeps is a choice for the owner. See "Choices" in [`pictures.md`](pictures.md).

### B11. Tasting: bowl and giant spoon float by themselves

Mended in 545daf2.
**BEAR-A** · rank 2 · p5 taste, 17 s to the end. Tablet, phone, calm.

- See it: `npm run film -- bears 5 --from 18.2 --to 19.1 --every 0.3 --crop 0.3,0.25,0.45,0.6`
- Wrong: The blue bowl leaves the table alone (18.2 s) and hangs before her mouth for over a second before her hands come up; it then hides her face to the end. At the same time a spoon longer than her arm, still with porridge on it, stands on the table by itself at a slant, though "everything was gone". Earlier (5.25 s) she holds a small spoon.
- Should be: Her hands reach the bowl first, then bowl and hands go up together. Drink, lower the bowl, show her face with a porridge moustache for 2 s. The spoon is one and the same small spoon; when the bowl is empty it lies flat on the table, clean.
- Likely cause: src/tales/bears/sheets.js:219–223; taste.js:196 (scale 1.5), :12 REST, :63.

### B12. The hammer jumps to about three times its size and floats; nobody holds it

Mended in d382f5b.
**BEAR-B** · rank 2 · p12 sorry, 18.6–24 s (the game). Tablet, phone, calm.

- See it: `npm run film -- bears 12 --from 17.8 --to 20.2 --every 1.2 --crop 0.45,0.15,0.5,0.8`
- Wrong: On Pip's belt hangs a small hammer. The moment the game begins a hammer about three times as big hangs in the air before his face and covers it. No paw is near it.
- Should be: Pip takes the hammer from his belt and holds it in his paw for the whole game; it may be up to about 1.3 times the size on the belt. The blow comes from his arm. His face stays free.
- Likely cause: src/tales/bears/mend.js:18 and :91–96.

### B13. The nail stands beside the chair, not in it, and stays standing after three blows

Mended in d382f5b.
**BEAR-B** · rank 2 · p12 sorry, 25–31 s. Tablet, phone, calm.

- See it: `npm run film -- bears 12 --from 26 --to 30 --every 2 --crop 0.38,0.45,0.25,0.5`
- Wrong: A thick grey nail stands in the air next to the corner of the seat, by the small bear's knee. After the third blow most of it still sticks up, and it stays so until the page ends, while the chair counts as mended.
- Should be: The nail stands in the wood of the seat, above the leg that is loose. With every blow a third of it goes in; after the third only the flat head is seen on the wood. It moves and turns with the chair.
- Likely cause: src/tales/bears/mend.js:14 NAIL and :16 SINKS (three times 0.058 is much less than the length of the nail); the chair is turned by 0.55 at sheets-end.js:109 but the nail stays in its old place. Make it a child of the seat.

### B14. Mending: the small bear's back hides the nail, and Goldilocks sits with the back of her head to us before the big bear

Mended in d382f5b.
**BEAR-B** · rank 2 · p12 sorry, 16–31 s. Tablet, phone, calm.

- See it: `npm run film -- bears 12 --from 21 --to 29 --every 8`
- Wrong: The thing the child must do, hitting the nail, is partly hidden by the small bear. We see only the back of Goldilocks' head, so her "eyes shut" joke is lost, and she covers the big bear's face to the end. The small bear also covers the middle bear's mouth.
- Should be: Chair and nail free in the middle; Pip at the right with the hammer; Goldilocks at the left of the chair, three quarters to us, holding the leg; the small bear at her other side; the two big bears behind, every face free.
- Likely cause: src/tales/bears/sheets-end.js:91–98 and :106 (places and directions).

### B15. Near plants and trees look like cut-out cardboard

Mended in e6f7455: the near trees are the painted ones of the wood, and the flower clumps are loose tufts.
The long grass in front, painted in one picture for every tale, has an uneven foot since 2f55c1e.
**BEAR-A** · rank 2 · p8 walk, 8–13 s on tablet and 8–23 s on phone (flowers); p2, p8, p12 (trees).

- See it: `npm run film -- bears 8 --from 9 --to 9 --crop 0.38,0,0.62,1`
- Wrong: A large clump of flowers in front ends in a dead-straight cut line at the bottom, with the path showing under it. The near trees have a plank for a trunk with a wedge on top, a crown with a flat bottom, and roots like sausages, right beside richly painted trees.
- Should be: The clump's foot is below the edge of the picture, or fades out in uneven grass. The near trees have a round trunk that goes up INTO the crown, a crown closed at the bottom, and roots that flow out of the trunk.
- Likely cause: Flowers: src/tales/bears/places/path.js:42 `more [4.6, 2.4, 1, 'verge']`; the cut is in the picture itself, src/render/land/cells.js:10 and land.js:30. Trees: path.js:18 sapling() and from :47 the great tree.
- Shared: YES for the flower clump, no for the trees.

### B16. After the keyhole Goldilocks stands with hanging head and black doll eyes

Mended in dc61374.
**BEAR-A** · rank 2 · p3 peek, 16.5–22 s. Tablet, phone, calm.

- See it: `npm run film -- bears 3 --from 17.4 --to 20 --every 2.6 --crop 0.3,0.45,0.35,0.5`
- Wrong: While she and Pip talk about what they saw she keeps the stoop of the peeking: head down, no white in the eyes. She looks sad or broken.
- Should be: When the game is over she stands up straight, turns to Pip and speaks with bright eyes.
- Likely cause: src/tales/bears/sheets.js:136 sets `pitch: 0.55` and nothing takes it off at :143–154. Add `goud.want = {}` there.

### B17. The door opens on a flat brown board

Mended in 2e9679c.
**BEAR-A** · rank 2 · p4 knock, 8 s to the end. Tablet, phone, calm.

- See it: `npm run film -- bears 4 --from 10 --to 14.8 --every 2.4 --crop 0.1,0.25,0.55,0.75`
- Wrong: The reward for knocking is an open door with one even grey-brown surface behind it; it looks like a second, closed door. Pip has his back to us, and the page ends on that.
- Should be: Through the door we see a bit of the room of p5: the wallpaper, a corner of the table with a steaming bowl, warm light falling on the step.
- Likely cause: src/tales/bears/places/front.js:207 (dark '#6b4a32'); sheets.js:162 (place of Pip).

### B18. Bowls, chairs and the broken chair are gone for one page

Mended in 5f9c3cf.
**BEAR-B** · rank 2 · p10 dream, whole page (the room below is in the picture). Tablet.

- See it: `npm run film -- bears 10 --from 2.5 --to 2.5`
- Wrong: On p9 the bears stand between three bowls, two chairs and a heap of planks. On p10 the room under the bedroom is empty. On p11 it is all about the same morning again.
- Should be: The room below is as p9 left it: bowls as they stood, big and middle chair, and the broken pieces.
- Likely cause: src/tales/bears/sheets-late.js:174 dream() does not call cast.set() and cast.seats('broken').

### B19. Bed: the quilt jumps in one frame, she sinks through it, and her hand leaves a star-shaped hole

Mended in 62efb87.
**BEAR-A** · rank 2 · p7 bed, 8.6–8.75 s and 9.3 s to the end. Tablet, phone, calm.

- See it: `npm run film -- bears 7 --from 8.6 --to 8.75 --every 0.15 --crop 0.6,0.3,0.4,0.5`; `npm run film -- bears 7 --from 9.3 --to 16 --every 0.8 --crop 0.5,0.35,0.5,0.6`
- Wrong: The flat quilt is a hump in the next frame, beside her, while she still sits. She then sinks through it. On top of the quilt a grey-white star shape (her hand coming through) stays to the end of the page.
- Should be: She sits, lies down on the sheet, and the quilt is pulled up over her from the foot in about 0.8 s. The hand is wholly under or wholly on top of the quilt, lying on it.
- Likely cause: src/tales/bears/sheets.js:368–369; places/home.js:202–217 (the hump).

### B21. On a phone the button "Opnieuw beginnen" covers half of the dream
**BOOK** · rank 2 · p10 dream, phone upright, 3–15 s.

- See it: `npm run film -- bears 10 --size phone --full 7,11`
- Wrong: The dream cloud, the whole point of the page, stands in the top right corner under the button: the wind boat (7 s) and the mouse (11 s) are half hidden.
- Should be: On a tall screen the whole cloud is free of the button: the cloud lower and more to the middle, or the camera higher.
- Likely cause: src/tales/bears/sheets-late.js:182 (tall box [0.75, 3, 4.4, 6.4]) and dream.js:15 CLOUD.
- Mended: the button leaves after six seconds since d9148bc, which the filmed clock does not show; since 99787df it leaves in calm mode too.

### B22. Who speaks shows the back of the head

Mended in 8607ff9.
**BEAR-B** · rank 2 · p11 upstairs: middle bear 6.8–8 s, small bear 9.2–15.5 s; p8: big bear 17.6–18.8 s. Tablet, phone, calm.

- See it: `npm run film -- bears 11 --from 7 --to 12 --every 5 --crop 0.15,0.1,0.75,0.8`
- Wrong: "Somebody slept in my bed" is said by a back of a head. With the small bear it lasts six seconds, just when he finds her: the best line of the old tale has no face.
- Should be: Each bear turns to the child, at least three quarters, when he speaks (docs/motion.md), and looks at the bed before and after. The small bear points at her while his face is to us.
- Likely cause: src/tales/bears/sheets-late.js:207–212 (face ±1.75) and :18 AT_BEDS.

### B23. Pip is cut in half by the edge of the picture

Mended in dc61374, 2e9679c, 62efb87 and d63c80b.
**BEAR-B** · rank 2 · Tablet: p7 0–8.9 s, p13 17.6–20 s. Phone upright: p3, p4, p7, p13.

- See it: `npm run film -- bears 7 --from 4 --to 4`; `npm run film -- bears 4 --size phone --full 3`; `npm run film -- bears 7 --size phone --full 8`; `npm run film -- bears 13 --size phone --full 10`
- Wrong: Upstairs only a nose and half a face look in from the right. On a phone he is half gone on four pages, also when he speaks.
- Should be: Pip is either whole in the picture or not there. Put him between two beds, or at the foot of the small bed.
- Likely cause: src/tales/bears/sheets.js:325 and sheets-end.js:169 (x 3.85 / 3.9, outside the UPSTAIRS box); sheets.js:162 (x −2.45 on the tall box).

### B26. The bears walk out behind the chairs, and the page ends with the big bear still in the room

Mended in 941ae06.
**BEAR-A** · rank 2 · p1 home, 12.8 s to the end, the bears go for a walk. Tablet, phone, calm.

- See it: `npm run film -- bears 1 --from 14.4 --to 16.4 --every 2`
- Wrong: The small chair stands right in front of the doorway, so each bear slides past behind a row of chair backs. When everything is read, the big bear is still by the chairs, and the door is open behind a chair.
- Should be: The doorway is free. The bears walk in front of the chairs, one after the other, and the last one pulls the door shut before or just after the words end.
- Likely cause: src/tales/bears/sheets.js:78–83; the chair of the small bear at [2.95, -0.4].

### B28. A child who only watches waits about a minute on five pages
**BOOK** · rank 2 · With `--play none`: p3 about 50 s, p4 about 47 s, p10 about 58 s, p12 over 60 s, p13 about 81 s before the story goes on.

- See it: `npm run film -- bears 13 --play none --from 38 --to 90 --every 4.5`
- Wrong: Pip does ONE step for the child every 15 s, and a game has three to five steps. On p13 the ladle stirs by itself from 10 to 80 s. docs/design.md section 4 says: after about fifteen seconds he does it himself and the story goes on.
- Should be: After 15 s without a touch the first step is done, and every next one follows after 2–3 s, as long as nobody touches. A touch gives the game back to the child.
- Likely cause: src/core/reader.js:10 ITSELF_AFTER = 15 and :122–126: idle starts at zero again after each step. Use a short wait for the steps after the first.
- Shared: YES (src/core, every tale)
- Mended in 8aa46e4 for every tale: after the first step of his own, Pip does the next after 2.5 s, until a finger touches the game.

## Small

### B20. The quilt jumps up over her face; the cloud is gone before the last dream is told

Mended in 5f9c3cf.
**BEAR-B** · rank 3 · p10 dream, 10.6–17 s. Tablet, phone, calm.

- See it: `npm run film -- bears 10 --from 10.6 --to 13 --every 1.2 --crop 0.52,0.1,0.25,0.4`
- Wrong: In one frame the quilt is higher and covers her face, and a boot sticks out at the foot board. The dream cloud shuts at 11.8 s while the sentence about the mouse is still being read.
- Should be: The cloud stays until that sentence has ended, then shrinks. The quilt stays under her chin; the boots stay under it.
- Likely cause: src/tales/bears/dream.js:147–155.

### B24. The big bear who speaks is seen from the back and cut by the left edge

Mended in e10940a.
**BEAR-B** · rank 3 · p13 supper, 0–17 s. Tablet; with --full the button also lies over his head.

- See it: `npm run film -- bears 13 --from 2 --to 10 --every 8`
- Wrong: He invites everybody, yet we see his back and side, and his arm and back are cut off.
- Should be: He sits whole in the picture, about 0.5 more to the right, three quarters to us.
- Likely cause: src/tales/bears/sheets-end.js:140.

### B25. Steam sticks as grey spots on the faces of the bears

Mended in 14736f2 and a393702.
**BEAR-A** · rank 3 · p1 home, 4.8–8 s. Tablet, phone.

- See it: `npm run film -- bears 1 --from 6.4 --to 8 --every 1.6 --crop 0.28,0.25,0.25,0.4`
- Wrong: The puffs from the bowls pass before the faces and look like grey-white dots on eye, nose and mouth.
- Should be: Softer, larger, more see-through puffs that rise straight up and are gone before they reach a chin.
- Likely cause: src/tales/bears/fx.js:69 steam(), cast.js:380, sheets.js:43.

### B27. The page opens while everybody is still changing pose

Mended in 1a95889.
**BEAR-B** · rank 3 · p8 0–0.4 s, p12 0–0.9 s. Tablet, phone, calm; also with --full.

- See it: `npm run film -- bears 8 --from 0 --to 0.4 --every 0.2`; `npm run film -- bears 12 --from 0 --to 0.9 --every 0.3`
- Wrong: On p8 three bears stand upright and fold down on four paws in under half a second. On p12 the text says the wolf SAT under the tree, and he stands and drops down.
- Should be: The first picture already has the right pose: bears on four paws in mid-walk, wolf sitting.
- Likely cause: src/tales/bears/sheets-late.js:90–93 and sheets-end.js:24–25: the pose is set but not settled before the first frame.

### B29. The slipper in the keyhole game cannot be read as a slipper

Mended in 494d199: one slipper that reads as one; it no longer goes on and on.
**BEAR-A** · rank 3 · p3 peek, 12.9 s, the slipper step. Tablet, phone.

- See it: `npm run film -- bears 3 --from 12.9 --to 13.8 --every 0.9`
- Wrong: It looks like a red puddle with a white blob, lying on a red rug.
- Should be: A slipper in a colour the rug does not have (blue, with a white fur edge), seen from the side, in its normal shape.
- Likely cause: src/tales/bears/peek.js:85 (stretched 4.6 × 1.5 × 1.5); things.js:158–168 ('#c9455a').

### B30. In bed the big bear lies on top of his quilt with his arm across his brow

Mended in d63c80b.
**BEAR-A** · rank 3 · p13 supper, 17.6–20 s. Tablet, phone, calm.

- See it: `npm run film -- bears 13 --from 18 --to 18 --crop 0,0.05,0.5,0.65`
- Wrong: His whole vest and upper body are above the quilt, and one arm is bent over his face. The others are tucked in.
- Should be: Quilt up to his chin, one paw on top of it, head on the pillow.
- Likely cause: src/tales/bears/cast.js:203 tuck() and the size of the hump, places/home.js:207.

### B31. The round window is at the far right inside and in the middle outside

Mended in 83bf454.
**BEAR-A** · rank 3 · p11 upstairs, 21–24 s, the jump out of the window. Tablet, phone, calm.

- See it: `npm run film -- bears 11 --from 21 --to 24 --every 0.5`
- Wrong: She goes out through a window at the far right wall and comes out of one in the middle of the gable. The open window outside is a flat brown disc.
- Should be: Both are in about the same place seen from the door, and through the open one we see a bit of wallpaper or a bear looking out.
- Likely cause: src/tales/bears/places/home.js:30 ATTIC_WINDOW (x 3.75) against places/front.js:18 UPPER (x 0.55).

### B32. The evening lamp is a yellow egg that gives no light

Mended in 9498ff8.
**BEAR-A** · rank 3 · p13 supper, 20–26 s; p12 9–16 s, at the door. Tablet, phone, calm.

- See it: `npm run film -- bears 13 --from 21 --to 21 --crop 0.3,0.1,0.45,0.6`
- Wrong: Under the round window hangs a plain yellow egg shape. Nothing around it gets lighter.
- Should be: A small lantern (frame, roof, hook) beside the door, with a soft warm glow on the wall and the step.
- Likely cause: src/tales/bears/places/front.js:201.

## Continuity card

- **Big bear**: dark brown, green vest, yellow buttons and watch chain. The tallest, about 1.1–1.3 times Pip sitting. Green things: bowl with 3 dots, chair with green seat, high bed.
- **Middle bear**: red apron with dots and a white band, purple neckerchief, red bow on the ear. Red things: bowl with 2 dots, chair with red seat, low bed.
- **Small bear**: light brown, blue dungarees with a yellow patch, tuft of hair, about half the big bear. Blue things: bowl with 1 dot, chair with blue seat. His bed has the yellow quilt, at the right.
- **Goldilocks**: blond curls, clip with a blue and a pink flower, white blouse, dark pink pinafore with coloured dots on the hem, brown shoes. A bit taller than the small bear. The same on every page.
- **Pip**: teal scarf, brown pouch on the belt with a small grey hammer (p2–p12). Gets the dark grey pan, which hangs on his back from p13 on.
- **Wolf** (p12): grey, red and white flowered handkerchief, bigger than Pip, sits under the great tree.
- **House**: log cabin, green roof, blue door, green shutters, round window above, moss cushion under the window on the right. Chair beside the door outside: B9.
- **Small bear's chair**: whole p1–p5, breaks p6, pieces p9, MISSING p10 (B18), looks whole p12 until 18.6 s (B5), mended p13.
- **Bowls**: full p1–p4, blue one empty from p5, blue one on his head p9 (B2), MISSING p10 (B18), on the floor p13 (B6).
- **Time of day**: day p1 to p12 (the talk with the wolf, to about 8.5 s), evening from p12 about 9 s (at the door) to the end of p13.

## Good, keep

- The keyhole game on p3, with the eye that blinks.
- The walk of the bears on four paws and the march on p8.
- The dream cloud on p10 that mixes the pictures of the day.
- The rich wood behind the scenes and the cut-open house with two floors.
- Colour AND size AND dots tell whose bowl, chair and bed it is.

## Not looked at

- The evening mode, and the sizes `side` and `small`.
- Sound, and whether voice and lips go together by ear.
- A real phone or tablet, and how smoothly it runs there.
- Playing wrong by finger on p3, p4, p8, p10 and p13 (there only played right and not played at all). On p5, p6, p9 and p12 a finger beside the thing or too early broke nothing.
- Several fingers at once.

## Rows of the cross-tale table that are this tale's

- X1, the portrait in the attic: mended in 7ae49ae, a small bear's drawing of his family.
- X2, the same things in every house: mended in 83545b2, a honey pot over the fire.
- X3, figures that drop into place: mended in 1a95889 (B27). The other pages already open in pose.
- X4, stars: mended in 1706e32, the shared star, its face to us.
- X5, smoke and steam: this tale already used the cloud with bumps.
- X6, a present that floats to Pip: mended in d62cbe6, the small bear holds the pan out and Pip takes it by the handle.
- X7, everybody asleep at the end: with 3bf2fa2 (B10) the bears are in bed, the lights go out and Pip lies down.
- X8, the trees close by: mended in e6f7455 (B15).
