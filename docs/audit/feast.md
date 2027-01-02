# Audit of the pictures: Cinderella and the feast (`feast`)

38 findings: 11 a child or a parent sees at once, 22 that make it look unfinished, 5 small. Read [`pictures.md`](pictures.md) first: it says how this was looked at, which package does what, and how a mended finding is checked.

The bold word is the package. Seconds are since the page opened, and can shift by a few tenths. A likely cause comes from reading the code: check it before you build on it, and look up a line by its name when the number no longer fits.

## Seen at once

### F1. The wolf comes through the closed door
**FEAST-D** · rank 1 · p12 door, 11.9 to 13.1 s, end of "Klop, klop, klop" and "Daar stond de wolf, met een strik om". Tablet, phone and calm.

Mended in 8fb7123.
- See it: `npm run film -- feast 12 --from 11.9 --to 12.9 --every 0.5 --crop 0.5,0.1,0.35,0.7 --cols 3 --rows 1 --cell 560`
- Wrong: At 11.9 his black nose pokes through the wood of the closed door. While the door swings (12.3 to 12.5) there is half a head and one paw without a body. At 12.9 there are a head, a red bow and two feet; the belly and legs between them are cut away by the purple and orange evening behind the door. This is the biggest moment of the whole book.
- Should be: Door closed: nothing of him to be seen. Door fully open: he stands complete in the opening, whole from ears to feet, and only then steps in.
- Likely cause: src/tales/feast/sheets-end.js `door()`: `go.wolf.put(DOOR.x, DOOR.z - 0.9, 0)` at `L(7, -0.2)` while the door only starts to open at `L(6, 1.1)`; he is long enough to reach through the leaf. The evening in the doorway is a flat panel in the wall (`places/hall.js`, `evening(DOOR.x, ..., BACK + 0.095)`), so whoever stands at DOOR.z - 0.9 is partly behind it. Put him farther back, show him only when the leaf is past half open, and move the panel well behind him.

### F2. Cinderella steps into the coach and is gone
**FEAST-A** · rank 1 · p4 coach, 22.8 s to the end (25.5), after "Vergeet dat niet!". Tablet, phone and calm.

Mended in 9607a2d.

- See it: `npm run film -- feast 4 --from 21.6 --to 24 --every 1.2 --crop 0.2,0.1,0.6,0.9 --cols 3 --rows 1 --cell 560`
- Wrong: She turns into a puff of white discs; then the camera moves to the coach window for the last two seconds, and it is a blank opaque plate. The page ends on "where is she?". On page 5 she is suddenly in it.
- Should be: The camera closes in on her face in the window, looking out at us. The window before that should be dark glass or an opening, not a cream lid.
- Likely cause: src/tales/feast/games/circles.js line 118: `update()` calls `car.seat(false)` on every frame, also after the game is over, and so undoes `car.seat(true)` of sheets.js line 333. Call it once in `start()`, or stop when the game is done.

### F3. The glass slipper lies in the wood
**FEAST-B** · rank 1 · p8 clock, 28.7 s to the end, "De koets was weer een pompoen", "De paarden waren weer muizen". Tablet, phone and calm.

Mended in 7ebb407.

- See it: `npm run film -- feast 8 --from 30 --to 31 --every 2 --crop 0.25,0.3,0.55,0.65 --cols 1 --rows 1 --cell 1200`
- Wrong: Two seconds after the camera showed the slipper on the lowest stair, the picture cuts to the wood and the slipper lies in the grass under the sign post, big and bright. On the phone it is just as plain.
- Should be: No slipper in the wood. It stays on the stairs.
- Likely cause: src/tales/feast/sheets-ball.js `clock()`: `items.slipper.visible = true` at `L(15, -0.3)` (line 128) and then `cut('road')` (line 146) without hiding it. Set it to false just before the cut.

### F4. The second slipper does not come out of her pocket
**FEAST-C** · rank 1 · p10 fits, 17.2 to 21 s, sentence 9. Tablet, phone and calm.

Mended in 447254b.

- See it: `npm run film -- feast 10 --from 17.6 --to 18.4 --every 0.4 --crop 0.2,0.05,0.5,0.95 --cols 3 --rows 1 --cell 560`
- Wrong: She puts an empty fist to her shoulder. At 18.0 slipper two appears from nothing beside slipper one on the floor. Nobody looks at it: the sisters smile at us. This is the proof of the whole story and the picture leaves it out.
- Should be: Hand into the apron pocket (the other hand may hold the apron), the slipper comes out in that hand, she holds it up beside her face for a second, all eyes go to it, and then she puts it on the floor beside the first or steps into it.
- Likely cause: src/tales/feast/sheets-end.js `fits()` at `L(8, 0.6)`: `cinders.do('search')`, and at +1.6 `items.other.visible = true` with a fixed place on the floor. Use `cast.hold('cinders', items.other, ...)` as is done with the cheese of the fairy on p3.

### F5. The prince sits on nothing
**FEAST-B** · rank 1 · p6 hall, the whole page (0 to 33 s). Tablet, phone and calm. Plainest 0 to 9.5 s.

Mended in 9475a73.

- See it: `npm run film -- feast 6 --from 4 --to 5 --every 2 --crop 0.45,0.35,0.4,0.55 --cols 1 --rows 1 --cell 1200`
- Wrong: Legs bent as on a chair, soles tilted, shadow lying loose to his right, no chair. He hides the king too: two crowns on top of each other. She walks past in front of him.
- Should be: He stands on both feet beside the table, with his shadow under him, where the king stays visible, and takes one step or a bow towards her when she comes in.
- Likely cause: src/tales/feast/seats.js line 6: `ROW` has `prince` as seventh, so `seatAll()` sets `actor.sit = true`; sheets-ball.js line 36 then moves him with `go.prince.put(1.5, -0.1, -0.6)` and does not clear it. Take him out of ROW (a null), or set `prince.sit = false; prince.settle()`. games/oranges.js moves him again at its start, still sitting.

### F6. The prince who speaks is not in the picture
**FEAST-C** · rank 1 · p9 shoe, 1 to 22 s, sentences 1 and 2 and the whole game. Phone: gone completely. Tablet: at the left edge, half behind flowers, half cut at 19.5.

Mended in 447254b.

- See it: `npm run film -- feast 9 --size phone --from 2 --to 6 --every 2 --cols 3 --rows 1 --cell 560`; `npm run film -- feast 9 --from 3 --to 4 --every 2 --cols 1 --rows 1 --cell 1100`
- Wrong: The page is about the prince who goes from house to house. After one second the camera leaves him and Pip and looks at an empty curtain for about four seconds, while he talks. On the phone he is not seen again, nor who holds the slipper.
- Should be: First a picture of the prince with the slipper on a cushion or in both hands, arriving, with Pip beside him, large on both sizes. Then pan to the curtain. During the game he stays at one side, whole, also on the phone; make the curtain narrower if needed.
- Likely cause: src/tales/feast/games/slipper.js lines 120 and 162: `theatre.box(0, ...)` centres on the curtain, with the prince outside the second (phone) frame; sheets-end.js `shoe()` line 64 begins right but leaves at `L(0, 0.2)`.

### F7. "And one for me": the spoon is in the air
**FEAST-D** · rank 1 · p11 table, 28.5 to 32 s, sentence 7; the hanging one 19 to 32 s. Tablet, phone and calm.

Mended in 8fb7123.
- See it: `npm run film -- feast 11 --from 24 --to 30 --every 6 --crop 0.1,0.3,0.5,0.7 --cols 2 --rows 1 --cell 800`
- Wrong: The joke of the page is that he keeps one. The spoon floats level at his throat, held by neither paw nor mouth. Left of the heap, one spoon hangs at a slant above the floor with nothing under it.
- Should be: He has the spoon in his mouth, handle sideways (a fox carries so), or holds it against his chest with one paw, and looks at it. The spoons that are left lie flat on the floor or are all gone.
- Likely cause: src/tales/feast/sheets-end.js `table()` lines 196 to 199: the spoon gets a fixed place next to Pip, tied to nothing; tie it to his mouth as other things he carries. games/spoons.js `heap()`: fixed heights per spoon; `lay()` takes them from the bottom (`items.spoons[has.size]`), so the upper ones stay up. Take them from the top, or let the rest drop.

### F8. The slipper never goes on a foot
**FEAST-C** · rank 1 · p9 shoe 5.4 to 16 s (each try); p10 fits 16.5 to 21 s, "Het paste". All sizes.

Mended in 447254b.

- See it: `npm run film -- feast 9 --from 8 --to 14 --every 3 --crop 0,0.3,0.7,0.6 --cols 3 --rows 1 --cell 560`; `npm run film -- feast 10 --from 17.4 --to 18 --every 2 --crop 0.28,0.5,0.3,0.48 --cols 1 --rows 1 --cell 800`
- Wrong: p9: the slipper lies sideways over or beside paws that point forward, so "too small", "too narrow", "too many toes" cannot be seen. p10: at "het paste" she stands in her brown shoes with the slipper crossways in front of them. A child of 7: "but she is not wearing it".
- Should be: Slipper and foot point the same way (toe to us). p9: the toes go in and the heel stays out, too small; the paw bulges over the sides, too narrow; toes stick out, too many. p10: brown shoe off, foot in the glass slipper, and she keeps both on to the end of the page.
- Likely cause: src/tales/feast/games/slipper.js line 15 `SIDE = Math.PI / 2` (the slipper is shown from the side, the feet of games/feet from the front); games/fits.js end of the game puts `items.slipper` at a place on the floor instead of hiding the brown shoe and tying the slipper to the foot.

### F9. The small sister has a wooden leg
**FEAST-C** · rank 1 · p10 fits, 3.5 to 21 s. Tablet, phone and calm.

Mended in 447254b.

- See it: `npm run film -- feast 10 --from 6.4 --to 10.4 --every 4 --crop 0.6,0.35,0.3,0.62 --cols 2 --rows 1 --cell 700`
- Wrong: A brown wedge (edge of the seat) sticks out of the front of her skirt and one stool leg stands under the middle, with both feet off the floor behind it. She reads as somebody standing on a peg leg.
- Should be: Skirt falls over the whole seat; of the stool only the legs are seen below the hem, or nothing. Her feet show in front of it, toes down.
- Likely cause: src/tales/feast/sheets-end.js `fits()`: `STOOL` [1.6, 0.3] and `small.sit`; the seat of `places.hearth.stool` is wider than the sitting skirt is deep. Make the stool smaller or lower, or move her back over it, or widen the sitting skirt. On p1 and p3 Cinderella on the same kind of stool is fine.

### F10. Tail not over his nose, lantern through his back
**FEAST-D** · rank 1 · p13 sleep, 21 to 36 s, sentence 4 and the last pictures of the book. Tablet, phone and calm.

- See it: `npm run film -- feast 13 --from 23.5 --to 24 --every 2 --crop 0.38,0.45,0.42,0.55 --cols 1 --rows 1 --cell 1200`
- Wrong: The sentence describes one picture exactly, and the camera is close. The white tip lies beside his forepaw, far from the nose. His pumpkin lantern, which stood behind him, now sits inside him.
- Should be: Head low on the paws, tail drawn round so that the white tip covers the nose. Lantern in the grass beside him, free on all sides, before he turns round and after.
- Likely cause: src/tales/feast/sheets-end.js `sleep()` `pip.setPose('tired')`: this pose of pips-engine does not bring the tail to the nose; give this page its own tail curl or extend the pose. Lantern: places/night.js line 20 `LANTERN` [0.75, 0, 1.4] against the lying place PIP_AT + [0.05, 0.35]: move it about 0.6 to the right.
- Shared: yes (the sleeping pose comes from pips-engine; the lantern is of this tale)

The tail is mended in 63dbb1e: the sleeping pose of pips-engine 0.53.0 draws it over his nose. The lantern is mended in 8fb7123: it stands in the grass beside him, free on all sides.

### F11. "We are sorry": nobody is sorry
**FEAST-D** · rank 1 · p12 door, 0 to 6 s, sentences 1 to 3. Tablet, phone and calm.

Mended in 8fb7123.
- See it: `npm run film -- feast 12 --from 3 --to 4 --every 1 --crop 0.5,0.15,0.4,0.6 --cols 2 --rows 1 --cell 800`
- Wrong: The chair back covers half of the stepmother's face and the giant spoon her arm. The sisters stand with a cheerful mouth and straight backs. The apology is what makes this tale end well, and it cannot be seen.
- Should be: The three stand free before the door, close together. Heads down, mouths small and brows up in the middle, hands folded; the small one peeps up. Cinderella looks at them. Then she waves them in and they smile.
- Likely cause: src/tales/feast/sheets-end.js `door()`: `go.stepmother.put(DOOR.x - 1.55, DOOR.z + 1)` is behind the last chair; `sorry(who)` is only done for `sisters()` and hardly changes the mouth; `items.spoons[last]` from `table()` lies there (see F30).

## Looks unfinished

### F12. Moon and stars hang in front of the trees
**FEAST-D** · rank 2 · p13 sleep, 2.5 to 4.5 s ("tot de sterren kwamen kijken") and 28.5 s to the end: the last picture of the book. Worst on the phone; also tablet and calm.

Mended in 8fb7123.
- See it: `npm run film -- feast 13 --size phone --from 3 --to 34 --every 31 --cols 2 --rows 1 --cell 800`
- Wrong: There is no sky. Thirty dots and a moon are stuck on a wall of trunks. Above the painted leaves is a flat blue bar.
- Should be: The trees end at about two thirds of the height; above them a night sky with moon and stars, a few behind the tree tops, without any edge.
- Likely cause: src/tales/feast/places/night.js lines 105 to 110 (moon z -8, stars z -9, both nearer than the painted backdrop); the backdrop comes from `createLand({ far: 'deep' })` and is too low for the camera that looks up (`slant(0.08)`, `box(0, 3.3 ...)`).
- Shared: yes (backdrop of src/render/land); the placing is of this tale.

### F13. Not everybody sleeps, not all lights are out
**FEAST-D** · rank 2 · p13 sleep, 15 to 36 s, from "de lichtjes gingen uit, huis voor huis". All sizes.

Mended in 8fb7123.
- See it: `npm run film -- feast 13 --from 30 --to 31 --every 2 --cols 1 --rows 1 --cell 1400`
- Wrong: The child has put out every light and the game says done, but the castle still shines. Donkey and dog stand and sit as by day; only the roof cat lies.
- Should be: Castle windows dark too (as a last light to put out, or together with the last). Donkey lies with folded legs, dog curled up, as soon as their house is dark.
- Likely cause: src/tales/feast/places/night.js lines 90 to 127: lights exist only for houses with `panes`, the castle has none, so it is not in `ids`; the animals are part of the painted house model `HOUSES.band("after")` and cannot move.
- Shared: perhaps (houses are shared with the wood); not sure.

### F14. "They danced and they ate" shows two sitting still
**FEAST-D** · rank 2 · p13 sleep, 0 to 2.5 s, sentence 1. All sizes.

Mended in 561b5c1.
- See it: `npm run film -- feast 13 --from 1 --to 2 --every 2 --cols 1 --rows 1 --cell 1200`
- Wrong: Where is the feast? A page ago twenty guests sat at the table. Now there is nobody, and the two who are left do nothing.
- Should be: Two seconds of feast first (the hall, all dancing, the wolf with a partner), then outside to the stars. Cheaper: start outside with lit castle windows, moving shadows in them and notes drifting out, Pip and the wolf coming down the path from there.
- Likely cause: src/tales/feast/sheets-end.js `sleep()`: begins at once in place `night` with `go.wolf.put`, `go.pip.put`.
- Taste: yes. See "Choices" in [`pictures.md`](pictures.md).

### F15. The magic breaks twice, and in the wrong place
**FEAST-B** · rank 2 · p8 clock, 2 to 28 s and 28.7 to 30 s. All sizes.

Mended in 7ebb407: the change happens once, outside before the castle (the owner's choice), and her gown loses a leaf at each stroke.

- See it: `npm run film -- feast 8 --from 3 --to 4 --every 2 --crop 0.6,0.4,0.4,0.6 --cols 1 --rows 1 --cell 700`; `npm run film -- feast 8 --from 3 --to 27.5 --every 12.25 --cols 3 --rows 1 --cell 700`; `npm run film -- feast 8 --from 28.9 --to 30 --every 2 --cols 1 --rows 1 --cell 700`
- Wrong: At the first stroke a wheel and one horse as high as a stool pop in at the foot of the stairs, without any reason. While counting they become a pumpkin and a mouse. Then the sentence "the coach was a pumpkin again" shows the whole coach again, now with its wheels splayed off, and far from the castle. Her gown stays a ball gown to the end, though that too should go at twelve.
- Should be: Show the waiting coach with the horses through the open door, or leave them out of the hall: let the child see her gown lose a seed or a leaf at each stroke instead. Then one change outside, before the castle gate: coach to pumpkin, horses to mice, and she in her old dress with one slipper beside it.
- Likely cause: src/tales/feast/games/count.js lines 127 to 129 (`horses[0].place(3.9, -1.3, -1.4)`, `room.wheel()`) and its steps at strokes 4, 7, 10; sheets-ball.js line 146 on: `cut('road')` and the coach at [0.2, 0, ROAD_Z], which is Red's house.
- Taste: yes. See "Choices" in [`pictures.md`](pictures.md).

### F16. "She ran down the stairs": she already stands below
**FEAST-B** · rank 2 · p8 clock, 21 to 27 s, sentences 14 to 16. All sizes.

Mended in 7ebb407.

- See it: `npm run film -- feast 8 --from 24.25 --to 25.5 --every 1.25 --cols 2 --rows 1 --cell 900`
- Wrong: The counting game has brought her down a step per stroke. At "ze rende de trap af" she walks the last metre away from us, and the slipper is suddenly on the stair. The prince up there does nothing, and from 23.5 on he and the clock are cut by the edge.
- Should be: At the twelfth stroke she is at most half way. Then she gathers her skirt and runs down; on the lowest step one foot comes out of the slipper, she looks back, and runs out on one bare foot. The prince comes to the rail with a hand out.
- Likely cause: src/tales/feast/games/count.js (stairs per stroke) and sheets-ball.js `clock()` at `L(15, -0.3)`: `items.slipper.visible = true` at the start of the run, only 2 points for her path; `go.prince` gets no order after the start.

### F17. The bell rope comes off its hook
**FEAST-B** · rank 2 · p8 clock, at every pull of the game (for instance 16.0 s). Tablet and calm; on the phone the gap is in full view.

Mended in 7ebb407.

- See it: `npm run film -- feast 8 --from 15.5 --to 16 --every 0.5 --crop 0.72,0,0.28,0.65 --cols 2 --rows 1 --cell 600`
- Wrong: The rope slides down as one stick and hangs on nothing.
- Should be: The top stays at the hook (or disappears above the picture), the rope gets longer or stretches, the bell or the hook dips with it.
- Likely cause: src/tales/feast/games/count.js line 141 and places/stairs.js line 216: only `rope.position.y` moves. Make the rope a good metre longer upward so that the end never shows, or scale it.

### F18. Everybody jumps at the start of the oranges
**FEAST-B** · rank 2 · p6 hall, 9.5 to 9.75 s, between sentence 4 and the game. All sizes; also in calm.

Mended in 9475a73.

- See it: `npm run film -- feast 6 --from 9.5 --to 9.75 --every 0.25 --cols 2 --rows 1 --cell 900`
- Wrong: She stands before the table; next picture she sits behind it. When the sentence "she sat down beside her sisters, and gave them an orange" comes (about 23 s) she has long done both.
- Should be: She walks round the end of the table and sits down, and a servant (the baker) puts down the dish. The sentence should come before the game, or the picture of her sitting down with it.
- Likely cause: src/tales/feast/games/oranges.js `start()` seats her (`sit(cast, 'belle', 3)`) and moves the prince to (2.2, 1.1); sheets-ball.js `L(4, -0.2)` seats her again. In tale.js the game stands before sentence 5; not sure if the order of sentence and game can change with the recorded voice.

### F19. The feet under the curtain belong to nobody
**FEAST-C** · rank 2 · p9 shoe, 5.3 to 5.4 s and 16.9 to 17.3 s; worst when no tale was read (`--read ""`). All sizes.

Mended in 447254b.

- See it: `npm run film -- feast 9 --from 5.3 --to 5.4 --every 0.1 --crop 0,0.2,0.6,0.7 --cols 2 --rows 1 --cell 800`; `npm run film -- feast 9 --from 16.9 --to 17.3 --every 0.2 --crop 0,0.1,1,0.8 --cols 3 --rows 1 --cell 640`; `npm run film -- feast 9 --read "" --from 15.5 --to 17.5 --every 2 --cols 2 --rows 1 --cell 900`
- Wrong: At 5.3 there is grass; at 5.4 there are six pairs of feet, and the slipper from the prince's hand hangs at the curtain about three times as big. Then bare paws of half a figure high turn out to belong to a little bear, and bare human feet to Gretel and Granny, who wear shoes. With no tale read, the mouse has a pink foot as big as the king's.
- Should be: The feet step in one after another from the side, under a moving curtain. Each pair is that of its owner: same colour, same size, shoes when they wear shoes (one shoe off). The mouse gets a tiny foot, a joke of itself. The slipper grows no more than 1.3 times, and travels from the hand.
- Likely cause: src/tales/feast/games/slipper.js line 19 `LARGE = 1.6`, line 18 `BIG = 1.8`; the feet are made in the constructor of the game and shown at its start; feet.js knows only bare feet per kind, not per person.

### F20. Nest, bird and candle float beside her hair
**FEAST-A** · rank 2 · p2 hair, 16.8 to 18.4 s and 29 to 33 s (also while she walks out). All sizes.

Mended in 9607a2d.

- See it: `npm run film -- feast 2 --from 17.6 --to 18 --every 2 --crop 0.3,0.05,0.42,0.6 --cols 1 --rows 1 --cell 1100`
- Wrong: A bird in a nest and a candlestick hang a hand away from the hair.
- Should be: They are stuck in the hair and tilt with it. When she laughs they wobble, still in it.
- Likely cause: src/tales/feast/sheets.js `hair()` line 180 (`hung`: offset from `go.tall.me`, the place of her feet) and games/hair.js, which place them in the world. Hang them on the head bone of the sister (`cast.hold` has the same need).

### F21. The mirror shows nothing
**FEAST-A** · rank 2 · p2 hair, whole page. All sizes.

Mended in 9607a2d.

- See it: `npm run film -- feast 2 --from 8 --to 9 --every 2 --cols 1 --rows 1 --cell 1100`
- Wrong: The sisters are busy with their looks, but they have their faces to Cinderella, and the glass is an even grey plate with two white stripes behind three heads.
- Should be: Real reflection is not needed: paint in the glass a soft back view or the colours of the three (red tower, rust scarf, black bow), which follow the hair as it grows; and let the sisters look in the mirror in turns.
- Likely cause: src/tales/feast/places/chamber.js `mirror()` lines 18 to 33: flat `glass` shapes.
- Taste: yes (how much) See "Choices" in [`pictures.md`](pictures.md).

### F22. The onlookers pop out of nothing, and nobody whispers
**FEAST-A** · rank 2 · p5 drive, 5.5, 8.5, 11, 14 and 17 s; "Wie is dat?, fluisterden ze. Niemand wist het" 24 to 29 s. All sizes.

Mended in c5489da.

- See it: `npm run film -- feast 5 --from 5.25 --to 5.5 --every 0.25 --cols 2 --rows 1 --cell 900`; `npm run film -- feast 5 --from 27 --to 28 --every 2 --cols 1 --rows 1 --cell 900`
- Wrong: Nobody opens a door or window: at 5.25 there is an empty window, at 5.5 Granny stands before it at full height. The coach then drives in front of them. At the sentence about whispering the picture shows the coach, the castle and a dog that looks away. With `--read red` there is nobody at all.
- Should be: Each window lights up, then a head comes up behind the sill, or the door opens and somebody steps out. They turn their heads after the coach. At the end two or three of them put their heads together, large in the picture, and point.
- Likely cause: src/tales/feast/games/drive.js line 41 `cast.go[who].put(at, DOORSTEP - 0.6, 0.2)` at a distance of 3.4 (line 121); sheets.js line 349: camera on coach and castle at `L(1, -0.4)`.

### F23. The face in the coach is another doll
**FEAST-A** · rank 2 · p5 drive, whole page; large at 24 to 29 s. All sizes.

Mended in 9607a2d.

- See it: `npm run film -- feast 5 --from 27 --to 28 --every 2 --crop 0.1,0.45,0.3,0.45 --cols 1 --rows 1 --cell 800`
- Wrong: All faces of this book have large shining eyes, brows, a nose and cheeks. This one has none of these, and no hairline, yellow leaf or bun. The page shows it for half a minute.
- Should be: The same head as on page 6, or at least the same eyes, brows, nose, cheeks, bun and leaf. She looks out and waves at the houses.
- Likely cause: src/tales/feast/coach.js `rider()` lines 55 to 66: a separate small head. Use the head of `belle` (dress.js / figures.js), or sit `belle` herself in the coach.

### F24. Wheel over her feet, and heads cut off for the slippers
**FEAST-A** · rank 2 · p4 coach, 5 to 9 s and 13.9 to 16.7 s ("twee muiltjes van glas"). All sizes.

Mended in 42f1066.

- See it: `npm run film -- feast 4 --from 6.6 --to 15.1 --every 8.5 --cols 2 --rows 1 --cell 900`
- Wrong: While the child makes the coach the wheel grows over her legs and she does not step aside; she, the fairy and Pip stand in a queue, one profile over the next. At the slippers the frame cuts off the heads of all three, and in return the slippers are two white lumps under sparks at the bottom, which then vanish under the hem. Nobody would know they are glass.
- Should be: She steps back with both hands up as the coach swells. For the slippers: a real close-up of the hem and the two feet only, toes to us, the blue glass and yellow stone of p8 to read, one foot turned a little; or the whole figure with skirt lifted.
- Likely cause: src/tales/feast/sheets.js lines 303 to 313 (`box(FROM - 1.58, 0.4, 3.4, 2.2)` is between the two) and games/circles.js, where she stands at FROM - 1.5; the sparks are white on white.

### F25. They dance without touching
**FEAST-B** · rank 2 · p7 dance, 4 to 26 s. All sizes.

Mended in 9475a73.

- See it: `npm run film -- feast 7 --from 5 --to 7 --every 1 --crop 0.3,0.33,0.35,0.6 --cols 3 --rows 1 --cell 700`
- Wrong: All three pairs turn round each other with half bent arms that end in the air, about a hand apart. The women slide on their skirts like chess pieces, the measured feet slide 2 to 2.8 metres. In the 12 pictures I looked at closely no hand meets another.
- Should be: Lead hand in hand, the other on her back or shoulder, arms bent to what the distance asks. Her skirt sways and she bobs on each "one". Closer together (about 0.7).
- Likely cause: src/tales/feast/waltz.js lines 10 to 14 (`apart` 0.96 to 1) and `HOLD` line 19: fixed arm poses, no reach to the other's hand.

### F26. "She forgot the time" is not in the picture
**FEAST-B** · rank 2 · p7 dance, 20.5 to 26 s, sentence 6. All sizes.

Mended in 9475a73.

- See it: `npm run film -- feast 7 --from 21 --to 25 --every 4 --cols 2 --rows 1 --cell 900`
- Wrong: The camera lifts to the wall while the two dance: first their legs are gone, then you see two heads at the bottom edge. What is shown instead is an empty wall. The sentence that prepares the next page has no picture.
- Should be: The camera lifts to something: the clock of page 8 on that wall, at five to twelve, while the two dance whole below it and do not look up.
- Likely cause: src/tales/feast/sheets-ball.js `dance()` at `L(5, 0)`: `box(0, 2.1, 5, 3.4, [0, 2.1, 3.4, 4.2])`; the hall has no clock.

### F27. The first sentence and the evening are not shown
**FEAST-A** · rank 2 · p1 home, 4 to 6.2 s (sentence 1) and 9.8 to 14 s ("'s Avonds zat ze bij de warme as"). All sizes.

Mended in 0caacb1.

- See it: `npm run film -- feast 1 --from 3.4 --to 6 --every 1.3 --crop 0.15,0.2,0.4,0.6 --cols 3 --rows 1 --cell 560`; `npm run film -- feast 1 --from 1 --to 12 --every 11 --cols 2 --rows 1 --cell 900`
- Wrong: At "poetsen, en strijken" she stands with empty hands beside the bucket. The window shows moon and stars from the first second, and the room is as bright at the start as in the evening; the ashes do not glow.
- Should be: On "poetsen" she is on her knees with a brush at the bucket, on "strijken" at the table with an iron. Morning light and a blue window at first; in the evening a dark room with a warm red light from the ashes on her face.
- Likely cause: src/tales/feast/sheets.js `home()`: `cinders.do('squat')` only comes at `L(0, 3.8)` within a later; there is no brush or iron in props.js; line 96 `dim(0.35)` is hardly seen; `places.hearth` has a `day` option which p10 uses.

### F28. Nobody pushes or pulls, then two planks fall
**FEAST-C** · rank 2 · p10 fits, 0 to 6 s, "De ene zus duwde. De andere zus trok. Maar het paste niet." All sizes.

Mended in 447254b.

- See it: `npm run film -- feast 10 --from 3.4 --to 4.8 --every 1.4 --crop 0.05,0.15,0.85,0.83 --cols 2 --rows 1 --cell 900`
- Wrong: The tall one makes an arm movement half a metre from the slipper; the foot of the small one is not in it. Then both lie straight out on the floor with open eyes, feet together. The stool has become a disc on its edge.
- Should be: The slipper on the small one's raised foot, toes in and heel out; the tall one holds it in both hands and leans back. It shoots off, they plump down on their seats with legs in the air, and the stool rolls away with its legs to be seen.
- Likely cause: src/tales/feast/sheets-end.js `fits()`: `tug()` moves the slipper over the floor at y 0.1; `who.lying = 1` turns the whole body; `topple()` turns the stool by a quarter so that you look at the seat.

### F29. A slipper that is let go hangs in the air
**FEAST-C** · rank 2 · p10 fits, in the game (from about 10 s), when the finger lets go too early. All sizes.

Mended in 447254b.

- See it: `npm run film -- feast 10 --finger "11.5:down@0.57,0.88;11.8:move@0.68,0.7;12.2:move@0.72,0.7;12.5:up;14:down@0.57,0.88;14.3:move@0.3,0.5;14.6:move@0.15,0.3;15:up" --from 13 --to 16 --every 3 --cols 2 --rows 1 --cell 900`
- Wrong: A child of five lets go half way, often. The slipper hangs still until the next touch.
- Should be: It drops softly to the floor below with a tinkle and lies there, or goes back to where it was.
- Likely cause: src/tales/feast/games/fits.js: nothing happens in the place of a drop at `hand.up()` when the slipper is not at her foot.

### F30. Giant spoon and giant wolf at the table end
**FEAST-D** · rank 2 · p11 from 22 s, p12 whole page; the wolf 19 s to the end. All sizes.

Mended in 8fb7123.
- See it: `npm run film -- feast 12 --from 22 --to 23 --every 2 --cols 1 --rows 1 --cell 1300`
- Wrong: The joke (the small sister wants the biggest spoon) is lost, because she is not there yet on p11; what is left is a brown thing that floats half over the edge and covers people. The wolf, three times as large as the sister, sits with four paws on a stool as big as one paw; his nose hangs over her and the donkey.
- Should be: A spoon of one and a half times the others, whole on the cloth, or in her hand once she sits. The wolf on a low broad bench or on the floor at the corner, with his head a little above the others, his own plate before him and free space round him.
- Likely cause: src/tales/feast/sheets-end.js line 215 `scale.setScalar(... 3.3 ...)`; places/hall.js `END_SEAT` and the leap at `L(10, 1)`.
- Taste: yes (the big spoon is meant as a joke) See "Choices" in [`pictures.md`](pictures.md).

### F31. How the three get to their chairs
**FEAST-D** · rank 2 · p12 door, 6 to 10.5 s, "Kom maar binnen", "Er is altijd plaats". All sizes.

Mended in 8fb7123.
- See it: `npm run film -- feast 12 --from 6 --to 7 --every 1 --cols 2 --rows 1 --cell 900`; `npm run film -- feast 12 --from 8 --to 9.5 --every 1.5 --cols 2 --rows 1 --cell 900`
- Wrong: At 6.0 and 6.5 she stands behind the corner, at 7.0 she sits between the others with no way there. The tall one takes four seconds across the picture, turns her back to us and covers the couple who speak.
- Should be: All three walk in behind one another along the back of the chairs, each to the nearest free chair, and sit down one after another. Nobody crosses in front of Cinderella while she speaks.
- Likely cause: src/tales/feast/sheets-end.js `door()` at `L(2, 0.1)`: paths to `chairs.stepmother` (two short steps at 1.5) and `chairs.tall` at the far left. Give the tall one the chair at the right end and the stepmother the next.

### F32. Pip cut in half by the edge
**FEAST-B** · rank 2 · Phone: p2 (0 to 28 s), p6 (24 to 33 s, and the prince at the other side), p7 (whole page), p11 (7 to 28 s). Tablet: p12 (6.5 to 10.5 s and 21 s to the end).

Mended in 9607a2d for page 2, in 9475a73 for pages 6 and 7 and in 8fb7123 for pages 11 and 12.

- See it: `npm run film -- feast 2 --size phone --from 12 --to 13 --every 2 --cols 1 --rows 1 --cell 600`; `npm run film -- feast 6 --size phone --from 26 --to 27 --every 2 --cols 1 --rows 1 --cell 600`; `npm run film -- feast 7 --size phone --from 12 --to 13 --every 2 --cols 1 --rows 1 --cell 600`; `npm run film -- feast 11 --size phone --from 16 --to 17 --every 2 --cols 1 --rows 1 --cell 600`; `npm run film -- feast 12 --from 7.5 --to 8 --every 2 --cols 1 --rows 1 --cell 900`
- Wrong: The cut goes through his eye or his body. On p11 he is the one who acts.
- Should be: Whole in the picture or not at all. On a phone he can stand nearer the middle, farther forward, or beside the table.
- Likely cause: The second frame (4th argument of `box`) in src/tales/feast/sheets.js, sheets-ball.js, sheets-end.js and the `theatre.box` calls of games/hair.js 88, dance.js 93, oranges.js 119, spoons.js 96; for p12 `go.pip.put(-4.35, 0.5)`.

### F37. The hint for the dance points at the page dots
**FEAST-B** · rank 2 · p7 dance, 6 to 20 s, whenever the hint shows. Worst on the tablet; on the phone the ring is inside and only the hand falls below the picture.

Mended in 9475a73.

- See it: `npm run film -- feast 7 --play none --full 7`; `npm run film -- feast 7 --play none --size phone --full 7`
- Wrong: On the tablet half of the ring and the whole hand lie outside the scene, over the dots of the book. A child who does what the hand shows taps the dots, not the dance floor.
- Should be: Ring and hand lie round the dancing pair, on the carpet at their feet, whole inside the picture at every size.
- Likely cause: src/tales/feast/games/dance.js line 83 `middle = () => [0, 0.05, 2.1]` lies at the lower edge of the frame; take z near the pair, or its place at that moment.

## Small

### F33. On a phone the hint points at the wolf
**FEAST-D** · rank 3 · p13 sleep, from about 10 s when the child waits. Phone.

Mended in 8fb7123.
- See it: `npm run film -- feast 13 --size phone --full 10`
- Wrong: The child taps the wolf and expects something of the wolf; the house of the pigs is behind him.
- Should be: The wolf sits farther left or lower, so that all six windows are free.
- Likely cause: src/tales/feast/sheets-end.js `sleep()`: `go.wolf.put(PIP_AT[0] - 2.3, ...)`; games/lights.js box for the phone.

### F34. She smiles at "Cinderella cried"; a lump of cheese stays behind
**FEAST-A** · rank 3 · p3 fairy, 0 to 1.5 s, sentence 1; 31 to 36 s. All sizes.

Mended in 0caacb1.

- See it: `npm run film -- feast 3 --from 0.5 --to 1 --every 2 --crop 0.1,0.25,0.5,0.6 --cols 1 --rows 1 --cell 1000`; `npm run film -- feast 3 --from 34 --to 35 --every 2 --crop 0.2,0.5,0.5,0.5 --cols 1 --rows 1 --cell 900`
- Wrong: She looks content, and the tears that follow fall at chest height beside her braid, not from the eyes. In the row of six mice one has something yellow on its back.
- Should be: Head down, face in both hands, shoulders shaking, tears from under the hands. The mice have eaten all.
- Likely cause: src/tales/feast/sheets.js line 207 to 212 (tears at a fixed point `x + 0.28, 0.92, z + 0.32`; the sad face only starts at +0.1 s, set it before the page opens). Lump: one of `items.crumbs` in games/crumbs.js that is left visible; not sure which step leaves it.

### F35. She does not come in through the door, and there are no violins
**FEAST-B** · rank 3 · p6 hall, 0 to 5 s, sentences 1 and 2. All sizes.

Mended in 9475a73.

- See it: `npm run film -- feast 6 --from 1 --to 2.5 --every 1.5 --cols 2 --rows 1 --cell 900`
- Wrong: "Toen Assepoester binnenkwam" with a closed door in plain view. "Zelfs de violen hielden op" without a violin: coloured notes appear round the heads of Red and Granny and are gone.
- Should be: The door of the hall opens and she stands in it. One of the guests (the baker, or a pig) has a small violin and lowers it at sentence 2.
- Likely cause: src/tales/feast/sheets-ball.js `hall()`: `go.belle.put(5.4, 1.5)` and notes at [-2.6 + i * 0.3, 2.2, -1.6]; `places.hall.open()` exists and is used on p12.
- Taste: yes (who plays) See "Choices" in [`pictures.md`](pictures.md).

### F36. Oranges sunk in the tablecloth
**FEAST-B** · rank 3 · p6 hall, 16.5 to 33 s, in the game and after. All sizes.

Mended in 9475a73.

- See it: `npm run film -- feast 6 --from 17 --to 24 --every 7 --crop 0.35,0.3,0.4,0.4 --cols 2 --rows 1 --cell 900`
- Wrong: You see flat orange buttons instead of oranges, without plates. At 17 s the tall sister's chin is in the table.
- Should be: The orange lies on the cloth with its shadow, or on a small plate. Bow not deeper than the table edge.
- Likely cause: src/tales/feast/games/oranges.js line 30 `plateAt` and line 66 use `TABLE.y`; add the radius of the orange. Bow: depth of `do('nod')` for who sits at the table.

### F38. With no touch the dance hardly ends
**FEAST-B** · rank 3 · p7 dance, 7 to 110 s with no touch. Tablet.

Mended in 9475a73.

- See it: `npm run film -- feast 7 --play none --from 44 --to 110 --every 6 --cols 4 --rows 3 --cell 480`
- Wrong: Pip helps, but so slowly that the text still stands at sentence 2 after 110 s. Filmed no further, so the real end is not known.
- Should be: After two or three helps the dance goes on by itself to the end, like the other pages.
- Likely cause: src/tales/feast/games/dance.js: the game wants `TAPS = 9`, and every help seems to give one tap (`byItself: tap`, line 109). Let one help give three.

## Continuity card
Heights are against Pip, who mostly sits; sitting he is about as high as the grown-ups stand (ears included). Heights in metres are from figures.js and court.js.

- **Pip**: teal scarf on every page, no handkerchief. Beside him on p13 his pumpkin lantern with the cut face. Same size on all pages.
- **Cinderella, old dress** (p1 to p4, p10): rust-red headscarf, dark brown fringe, one long brown braid with a rust ribbon, brown patched dress, cream apron with a green twig, bare legs, brown shoes. Comes to about Pip's eyes (1.16).
- **Cinderella, ball gown** (end of p4 to p8, and p11, p12 as bride): brown hair in a bun with a yellow leaf, orange-yellow gown with pumpkin seeds, puffed sleeves, green ring belt, slippers of pale blue glass with a yellow stone. In the window of the coach on p5 she has another face (F23). p11 and p12: no veil or other sign of the wedding.
- **Tall sister** (p1, p2, p6, p7, p10 to p12): orange hair in a spiral tower, yellow earrings, coral dress with white dots at the hem. On p2 the tower grows and gets a comb, nest with blue bird and candle; on p6 all of that is gone.
- **Small sister** (same pages): black hair with bun and ringlets, yellow bow, dark green dress with yellow buttons and white lines. On p2 the bow becomes very large; on p6 small again.
- **Stepmother** (p1, p12): dark hair in a bun, purple dress, no jewels. Not at the ball (p6, p7), not at the slipper (p10).
- **Prince** (p6 to p12): brown hair, gold crown, wine-red coat with gold shoulders, green sash, blue trousers, brown boots. Crown also at the wedding.
- **King** (p6, p7, p11, p12; p9 and p5 as stand-in): bald, white beard and moustache, gold crown, blue suit, red cape.
- **Baker** (stand-in and guest): white cap, brown moustache, cream clothes. **Girl with the straw hat**: two braids, blue dress.
- **Fairy** (p3, p4; p9 when nothing was read): white curled hair, acorn cap, dress of green and autumn leaves, cream legs, brown shoes, small wings; as high as Cinderella.
- **Wolf**: p5 and p9 flowered red-white handkerchief; p12 and p13 red bow tie, no handkerchief. Grey, white chest. Sitting about 1.5 times Pip.
- **Guests** (p6, p11, p12, when all tales were read): Red with red hood, Granny with glasses and lilac, two or three pink pigs, Father Bear in a green waistcoat, Mother Bear with pink bow, little bear in blue, Gretel in the green headscarf, Goldilocks, Hansel with red hair, the woodcutter with red cap and beard, donkey, dog, cat, cock.
- **Coach**: orange pumpkin with the face the child cut (yellow eyes and mouth), gold roof, round gold window, brown wheels with yellow hubs, one gold lamp. p4 and p5 the same; back to a pumpkin on p8.
- **Horses**: six, cream-white, mouse tails, each a plume of another colour; to Cinderella's waist. Mice: grey, pink ears.
- **Slippers**: two; p4 on her feet; p8 one left on the lowest stair; p9 with the prince; p10 both on the floor before her; not seen on p11 and p12 (long gown).
- **Kitchen** (p1, p3, p10): brick hearth, black kettle, round rug in red, blue and cream, table, broom, bucket. Moon in the window on p1; day with a castle in it on p10.
- **Hall** (p6, p7, p11, p12): pink walls, red banners with a gold leaf, night behind the windows on p6 and p7, evening sun on p11 and p12, with green garlands. Seats p6 from left: straw hat, baker, tall, Cinderella, small, king. p11: empty, baker, king, Cinderella, prince, two empty. p12 end: tall, baker, king, Cinderella, prince, stepmother, small, wolf on the stool. Since 8fb7123: on p11 baker, king, prince, Cinderella and three free chairs by the door; on p12 the stepmother and the sisters take those, and the wolf sits on a low bench.
- **Time of day**: p1 moon (should be day first), p2 indoors, p3 kitchen bright, p4 and p5 night, p8 clock runs from eleven to twelve in twelve strokes (five minutes each), p9 day, p10 day, p11 and p12 sunset, p13 night.

## Good, keep
- Six mice that run to where the finger let the crumb fall, and the drawing of circles that makes the coach swell.
- Who sits in the hall and who looks out on p5 follows from the tales read before; the pages also work with `--read ""` and `--read red`.
- The lights that go out one by one, each with its z's, and the wolf asleep beside Pip.
- The wolf, shy in the open doorway with his red bow (p12, 15 to 17 s), once he is whole.
- The fairy with acorn cap and leaves, the pumpkin gown, and that Pip quietly does a step himself after about 15 to 20 s when the child does nothing (except p7, see F38).

## Not looked at
- No real phone or tablet, no sound, no frame rate. Sizes `side` and `small`, and `--evening`, not at all.
- With `--play none`: p7 not past 110 s. Wrong touches only on p2, p5, p10, p11 and p13.
- With `--read red`: only p5, p6, p7, p9, p11, p12 and p13. Combinations of two to four tales not tried.
- The text panel and buttons only on p2, p7, p8, p9, p10 and p13. Causes come from reading the source; none was tried out.
