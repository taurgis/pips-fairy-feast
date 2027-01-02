# Audit of the pictures: The three little pigs (`pigs`)

35 findings: 9 a child or a parent sees at once, 22 that make it look unfinished, 4 small. Read [`pictures.md`](pictures.md) first: it says how this was looked at, which package does what, and how a mended finding is checked.

The bold word is the package. Seconds are since the page opened, and can shift by a few tenths. A likely cause comes from reading the code: check it before you build on it, and look up a line by its name when the number no longer fits.

## Seen at once

### P1. Three pigs lay in a row, and one stands
**PIG-B** · rank 1 · page 13 `night`, 0 to 18 s, sentences 1 to 6; tablet, phone and calm.

- See it: `npm run film -- pigs 13 --from 1 --to 13 --every 6 --cols 3 --rows 1 --cell 640`
- Wrong: The voice says "Die nacht lagen er drie biggetjes op een rij". Two lie. The third, in red, stands in front of an empty bed with a hammer, and partly hides that bed. A child counts: two.
- Should be: During sentence 1 all three lie in their beds, heads on the pillows, blankets in yellow, green and red. Only when the hammer is given does the third sit up in bed (or get out at the foot end), and it lies down again afterwards.
- Likely cause: `sheets-brick.js`, `night()`: line 266 puts `p3` standing at [1.15, .95]; only `p1` and `p2` are laid down in lines 268-273.
- Mended in bbe68cb: all three lie in their beds from the first sentence; the third sits up only to give the hammer.

### P2. The third pig floats into bed
**PIG-B** · rank 1 · page 13, 18.5 to 19.75 s, sentence 7; tablet and calm. On the phone it happens outside the picture.

- See it: `npm run film -- pigs 13 --from 18.5 --to 19.75 --every 0.25 --cols 3 --rows 2 --cell 560 --crop 0,.05,.6,.85`
- Wrong: The pig rises straight up with hanging arms and legs, hangs upright about half a metre above the mattress for half a second, comes down standing, and then falls over sideways. It looks like a puppet on a string.
- Should be: If P1 is mended this way in, it only has to lie back: from sitting to lying, in about 0.6 s, with the blanket coming over it. If it must get in: hands on the edge, one knee up, roll onto the pillow. The feet never higher than the mattress.
- Likely cause: `sheets-brick.js` 334-342: `cast.arc(go.p3.me, ..., 0.9, 0.7)` moves the standing figure over an arc 0.7 high; the lying pose is set only afterwards.
- Mended in bbe68cb: from sitting the pig only lies back, and the blanket comes over.

### P3. Not high in the tree at all
**PIG-C** · rank 1 · page 8 `apples`, 5.5 to 33 s, sentences 3 to 9; every size.

- See it: `npm run film -- pigs 8 --from 6 --to 14.5 --every 4 --cols 3 --rows 1 --cell 640`
- Wrong: The words say "Ze klommen hoog in de boom". The sitting wolf's head is higher than the two lower pigs, and the tip of his nose is at the green pig's face. He only has to open his mouth. So there is no reason for the trick with the apple.
- Should be: All three clearly out of his reach: the seats of the two lower pigs at least one pig's height above the tips of his ears (when he sits), the third higher still, among the leaves. He looks steeply up. The camera goes a little higher, or back. The apples of the game then fall from above, which also makes the throw better to see.
- Likely cause: `spots.js`, `BRANCH`: seat heights .84 and .94, while the wolf is about 1.9 high; `WOLF_HOME` [1.3, .85] is beside the right branch. The branches are in `places/orchard.js` 32-34. `sheets-apples.js` `under()` and `climb()` use the same heights and must go along.
- Mended in cbc727c: a real apple tree, and the three sit high in its branches, well over the wolf.

### P4. The wolf comes, and you cannot find him
**PIG-C** · rank 1 · page 10 `barrel`, 0 to 7 s, sentences 1 and 2; every size.

- See it: `npm run film -- pigs 10 --from 1 --to 5 --every 2 --cols 3 --rows 1 --cell 640` (red ring: the wolf)
- Wrong: "Daar kwam de wolf!" is the fright of the page. He is about one fiftieth of the picture wide, grey on pale green, his body behind a blue cloth on the washing line. He hardly comes nearer. The pigs look frightened of nothing.
- Should be: At sentence 2 he comes round the bend in full view in the middle of the road, not behind the washing, at least a fifth of the picture high, and keeps trotting nearer until they jump into the barrel. Or a short closer picture of him before the camera goes back.
- Likely cause: `sheets-barrel.js` 118-128: `far` is `WOLF_AT` = 25 m down the road (`places/hill.js` line 18), with the washing line (`WASH`) in between.
- Mended in 03cb61b: a closer look at him as he comes round the bend, with nothing before him.

### P5. The great flight happens out of sight
**PIG-C** · rank 1 · page 10, 15 to 20.5 s, sentences 7 to 9; every size.

- See it: `npm run film -- pigs 10 --from 14.5 --to 20.5 --every 1 --cols 4 --rows 2 --cell 480`
- Wrong: Just as the barrel gets to the wolf a big green frog jumps through the middle of the picture (15.0 to 16.5 s) and takes the eye. The wolf turns to the side, and at 17.5 s he is behind a tree. While the voice says "Help! Een monster!" and "hij rende weg, zo hard hij kon" we look at a barrel on an empty road. This is the joke of the page.
- Should be: The wolf starts (ears up, all four feet off the ground), turns round and runs away in front of the barrel, down the middle of the road, tail between his legs, growing smaller but in sight until the end of sentence 9. The frog earlier (before 13 s) or not at all.
- Likely cause: `roll.js` 95-112: he leaves as soon as `WOLF_AT - s < FRIGHT - 1.3`, with a path `[me.x+2.2, ...], [me.x+5, me.z-9]` that goes aside into the trees. Frog: `places/hill.js`, `sights()`, the entry `d: 19`.
- Mended in 03cb61b: the frog is gone, and he runs off down the middle of the road in sight.

### P6. The handkerchief does everything by itself
**PIG-B** · rank 1 · page 12 `wet`, 6.5 to 17 s, sentences 3 to 6; every size.

- See it: `npm run film -- pigs 12 --from 6.25 --to 7.75 --every 0.25 --cols 4 --rows 2 --cell 480 --crop .35,.2,.6,.7` and the same with `--from 16.25 --to 17`
- Wrong: This is the kindest moment of the tale and it is told by a flying tile. 6.5 s: it comes out of the side of Pip's face. 7.0 s: it turns in the air between them. 7.25 s: it slides over the wolf's eye and cheek. 7.75 to 16.5 s: it hangs on the tip of his nose, stiff and flat, while he smiles and looks about; "De wolf snoot zijn neus" is not to be seen. 16.5 to 16.75 s: in one picture it has gone from his nose and is tied round his neck.
- Should be: Pip takes it from his chest with his mouth, stretches his neck and holds it out. The wolf bends down and puts his nose in it. At "snoot zijn neus": eyes shut, head back, then a jerk forward, cloth puffing, ears flapping. Then Pip ties it: the cloth goes down under his chin, a second of both heads close together, and it sits round his neck. The cloth hangs and folds, it is never a flat board.
- Likely cause: `sheets-brick.js` 228-254: a loose arc with a turn from [3.1, .85, 1.1] to [1.55, 1.6, 1.3], then `tricks.kerchief('nose')`, `tricks.honk()` (only a shake of the head) and `tricks.kerchief('neck')`, which shows the one and hides the other at once (`wolf-tricks.js` 189-192). The stiff cloth is `kerchief()` from `src/render/figures/wolf-cloth.js`.
- Shared: partly: the cloth is in `src/render/figures/wolf-cloth.js`.
- The cloth is mended in 05f3a25: it hangs and folds, in the air, at his nose and round his neck. The taking, the blowing and the tying are still to do (PIG-B).
- The rest is mended in bbe68cb: Pip takes it in his mouth and holds it out, the wolf puts his nose in it and blows, and Pip ties it under his chin.

### P7. Nobody takes anything
**PIG-A** · rank 1 · page 1 `home`, 19 to 33 s, sentences 6 to 13; every size.

- See it: `npm run film -- pigs 1 --from 18 --to 32 --every 5 --cols 3 --rows 1 --cell 640`
- Wrong: "Ik neem stro", "ik neem hout", "ik neem steen". The child has just lifted them. Now the three bundles lie in front, the pigs stand in a row behind them with their hands empty, and it stays the same picture for 14 seconds. Who chose what cannot be seen. In the game just before, the lifted straw hides mother's and the first pig's face (13.5 to 16 s) and the wood the second's.
- Should be: At each "ik neem" that pig steps forward, picks up its own bundle (straw over the shoulder, log under the arm, the stones hugged against the tummy, knees bent) and turns away with it. At the last sentence all three stand with their load, chin up, and mother waves. In the game, put the bundles a little more to the front and lower so that a lifted one stays under the chins.
- Likely cause: `sheets.js` 76-86: only `cheer` and a few steps; `WEIGHTS` in `spots.js` are never picked up. Heights of lifting: `KINDS.most` in `lift.js` 11-13.
- Mended in f1627a4.

### P8. Pip is never given the hammer
**PIG-B** · rank 1 · page 13, 11 to 35 s, sentences 4 to 11; every size.

- See it: `npm run film -- pigs 13 --from 11 --to 15 --every 0.5 --cols 4 --rows 2 --cell 480 --crop .35,.15,.65,.8` and `npm run film -- pigs 13 --from 9 --to 29 --every 10 --cols 3 --rows 1 --cell 640`
- Wrong: "Pip kreeg een hamer mee", and the next tale needs it. The hammer leaves the pig by itself, turns over in the air, and stands balanced upside down on its head in the grass, handle up. Pip looks past it and never touches it. From 20 s on, his snout is over the third pig's blanket, and from 27 s the gold knob of the night lamp sits on his forehead. At the end the handle stands at his cheek while he sleeps.
- Should be: The pig holds it out with two hands, Pip takes the handle in his mouth and lays it flat in the grass before his paws. He sits half a metre further to the right, clear of bed and lamp, and falls asleep with one paw on the hammer: that is the last picture.
- Likely cause: `sheets-brick.js` 316-322 (arc to [1.85, .36, 1.55]; the comment shows that standing on its head is meant) and 274 (Pip at [2.55, 1.35]). The lamp: `places/house.js` line 108, at [2.2, .78, -.9].
- Mended in bbe68cb: the pig holds it out, Pip takes it in his mouth and lays it in the grass by his paws, clear of bed and lamp.

### P9. The barrel sells itself
**PIG-C** · rank 1 · page 9 `fair`, 20.25 to 21.25 s, sentence 11 ("En ze kochten een ton"); every size.

- See it: `npm run film -- pigs 9 --from 19.5 --to 21.25 --every 0.25 --cols 4 --rows 2 --cell 480`
- Wrong: The pigs are still spinning round. A barrel jumps off the stall by itself, grows to nearly twice its size in the air and lands on the grass. Nobody stands at the stall, nobody pays, nobody takes it. That is not buying.
- Should be: First the ride ends and they tumble off. Then the third pig stands at the stall, lays down a coin (or the turnip they bring), and the three roll the barrel out from behind it. It needs somebody behind the counter; the hen or a goose would do. The barrel has one size.
- Likely cause: `sheets-fair.js` 58-72: `cast.arc(barrel.position, BOUGHT, 0.8, 1.4)` with a growing scale, started by the sentence and not by the end of the ride.
- Mended in a9d2a5f: the ride ends first, the third pig lays down a coin, the hen sells, and the barrel is rolled away at one size.

## Looks unfinished

### P10. Bare feet in the fire
**PIG-B** · rank 2 · page 11 `chimney`, 12.5 to 15.5 s, in the game; without touching it goes on for more than 20 s. Every size.

- See it: `npm run film -- pigs 11 --from 12.5 --to 15.5 --every 0.5 --cols 4 --rows 2 --cell 480 --crop .05,.2,.5,.7`
- Wrong: The wolf's legs hang on both sides of burning flames, toes level with the tips of them. A parent thinks: that hurts, and the tale promises no pain. At 14.5 s one leg swings out over the stone side of the hearth and the foot sits outside it. The legs are two grey stumps without knees.
- Should be: The feet stop a good hand above the flames and are pulled up, toes curling, whenever they come near. They stay between the stone sides. The fire is low (glowing wood), and the pot is on it before the feet come right down. Give the legs a knee and a heel.
- Likely cause: `pot.js`: line 15 and on (where the hips are and how long a leg hangs) and line 77 and on (where the feet want to be: "the legs reach and search").
- Mended in bbe68cb: the legs have a knee and a heel and stay between the stone sides, and the fire is low.

### P11. Water like blue knives
**PIG-B** · rank 2 · page 11, 13 to 16.5 s (a pig covered at 13.5, the whole hearth at 16 to 16.5); in calm motion a still heap of them at 15 s. Every size.

- See it: `npm run film -- pigs 11 --from 15 --to 16.5 --every 0.5 --cols 4 --rows 1 --cell 480`
- Wrong: At "Plons!" the picture fills with drops as long as a pig's head, hard-edged, with a thick dark line, pointing all ways. They cover the wolf, so the splash itself is not seen. They look like leaves or blades.
- Should be: A ring of water that goes up round the rim of the pot and falls back, with small round drops (a third of this size at most) that fly in arcs with the point behind them, and the wolf's legs kicking in the middle.
- Likely cause: `fx.js` `splash()` 163-175 (sizes up to 2.5 x 1.2) and the ink edge of `drops` in line 115; the shape is `teardrop()` in `water.js` 57-63, with seven sides. Called with 44 drops from `sheets-brick.js` 149.
- Mended in bbe68cb: a ring of small round drops, and the hind paws kick out of the pot.

### P12. Stamp, stamp, stamp, in the distance
**PIG-B** · rank 2 · page 11, 0 to 12 s, sentences 1 to 4; tablet and calm. On the phone it is nearer and better.

- See it: `npm run film -- pigs 11 --from 1 --to 11 --every 2 --cols 3 --rows 2 --cell 560`
- Wrong: The house fills half the width of the picture; the rest is trees and grass. Three stamps are said, and the wolf makes two small hops (4.5 and 5.5 s) and then stands still for five seconds. Nothing in the room shakes. The third pig calls "Gauw, de pot op het vuur!" while bent behind that pot, face down.
- Should be: The house three quarters of the picture wide from the start, wolf on the roof included. Three real stamps, one on each word, and at each one plates rattle, dust falls and the pigs duck. The third pig calls with its face to us and an arm towards the fire.
- Likely cause: `sheets-brick.js` `chimney()`: the first `box` in line 130 (5.5 to 6.6 wide, 5.5 high), `stomp` only twice in 134-135, `p3.look([.2,.4,.9])` in 137-140.
- Mended in bbe68cb: three stamps, each with a rattle and dust, and the third pig calls to us. The house takes about six tenths of the width, not three quarters: the wolf on the roof and the flight need the room.

### P13. He falls down in front of the room
**PIG-B** · rank 2 · page 11, 21 to 22 s, sentence 9; every size.

- See it: `npm run film -- pigs 11 --from 21 --to 22.25 --every 0.25 --cols 3 --rows 2 --cell 560`
- Wrong: Out of the chimney he falls over the edge of the roof and past the cut-open room, over Pip's head (21.5 s). It looks as if he falls into the room. He is light grey and dry, straight out of a pot of water.
- Should be: A high arc from the chimney over the roof to the right, always above or beside the house, landing in the grass clear of the wall. Dark wet coat and a tail of drops from the chimney on.
- Likely cause: `sheets-brick.js` 180-197: `at.z` goes to the front of the house at once. `tricks.wet(true)` is called in line 171, but does not show in the pictures of the flight.
- Mended in bbe68cb: a high arc over the roof, wet and dripping, down to the right of the house.

### P14. Two different stone houses
**PIG-B** · rank 2 · outside on pages 5 to 7, 9, 10 and 12; inside on pages 11 and 13. Every size.

- See it: `npm run film -- pigs 5 --from 24 --to 24.1 --every 1 --cols 1 --rows 1 --cell 900` and `npm run film -- pigs 11 --from 3 --to 3.1 --every 1 --cols 1 --rows 1 --cell 900`
- Wrong: Outside: a steep roof with a gable and a window in it, a green door, and behind the ridge on the right a low slab that nobody takes for a chimney. Inside: a flat roof like a plank, a broad chimney on the left, no door, no window, no upstairs. The chimney is what page 11 is about, and the child has never seen it.
- Should be: One house. Outside a real brick chimney that sticks out well above the ridge, on the same side as the hearth inside. Inside the cut-open house has the same steep purple roof with the chimney through it, and one window with green shutters in the back or side wall.
- Likely cause: `houses/brick.js` 154-163, `CHIMNEY` {x .85, y 3.05, z -.15}; `places/house.js`, `shell()` and line 17, `ROOM.hearth` on the left. The wolf's places on the roof in `sheets-brick.js` must go along.
- Mended in bbe68cb: a brick chimney on the side of the hearth, and inside the same purple roof and a window with shutters. The chimney stands only a little above the ridge, or its mouth and smoke leave the picture.

### P15. A coat rack for a tree
**PIG-C** · rank 2 · page 8, the whole page; clearest at 9 s and, empty, from 37 s. Every size.

- See it: `npm run film -- pigs 8 --from 9 --to 9.1 --every 1 --cols 1 --rows 1 --cell 1200`
- Wrong: A straight post with five blunt round beams that end in the air, as if sawn off. The crown is a flat bush hanging behind it: no branch goes into the leaves. In the left of the crown a white sliver shows through.
- Should be: A trunk that leans and narrows, branches that taper and fork and go into the leaves, leaves also in front of the upper limbs and round the sitting pigs. No white gap.
- Likely cause: `places/orchard.js`, `appleTree()` 22-40: `rope` of one thickness with a blunt end; the crown is three `canopy` pieces 0.8 behind it (line 52).
- Shared: no (the `canopy` piece itself is shared and fine).
- Mended in cbc727c.

### P16. An apple as big as a head
**PIG-C** · rank 2 · page 8, 14.5 to 16 s and again about 21 and 27 s, in the game; every size.

- See it: `npm run film -- pigs 8 --from 14.5 --to 16 --every 0.5 --cols 4 --rows 1 --cell 480 --crop .1,.1,.6,.7`
- Wrong: The pig that plays holds the apple exactly before its face, and it is so large that only the ears stick out. Its laugh and fright are lost. The apples in the tree behind are a quarter of that size.
- Should be: The apple held out to the side, over the empty air, at arm's length, never over the face. About two thirds of the present size, and the tree's own apples half as big again, so that they are clearly the same fruit. The place to touch may stay as large as it is.
- Likely cause: `apples.js`: the fruit in line 37 with the scale used while `state === 'held'` and its place at the hand (279-285); the crown's apples are 0.11 in `places/orchard.js` line 37.
- Mended in cbc727c: a smaller apple, held out to the side.

### P17. An empty last picture
**PIG-C** · rank 2 · page 8, 37.25 s to the end, sentence 11; every size. This is the picture that stays until the child turns the page.

- See it: `npm run film -- pigs 8 --from 36.5 --to 39 --every 0.5 --cols 3 --rows 2 --cell 560`
- Wrong: "En hup, naar huis" and everybody is gone to the left. A tree, two apples, and a piece of the wolf's back in a bush on the right.
- Should be: The camera goes along to the left with the pigs, who stay in the picture running with Pip, or the page ends on the wolf coming back, sitting down under the empty tree and looking up into it.
- Likely cause: `sheets-apples.js`, the run home 2.05 to 3.3 s after `down`, to x -9.6, while the `box` stays.
- Mended in cbc727c: the pigs are seen going home.

### P18. Pip wears the turnip
**PIG-A** · rank 2 · page 6 `turnips`, 32.25 s to the end, sentence 11; every size. Last picture of the page.

- See it: `npm run film -- pigs 6 --from 31.5 --to 36.5 --every 1 --cols 3 --rows 2 --cell 560 --crop .35,.15,.65,.8`
- Wrong: The turnip lands on Pip and sinks into him: his ears and the top of his head are inside it, its edge is at his eyes, and so he stands for the rest of the page. It reads as two models stuck together, not as a joke.
- Should be: It lands on his back or in his arms: he goes down through his hind legs, sits with a bump, and holds it on his lap or lies under it with his whole head free, looking surprised and then proud. The turnip touches him, and never goes into him.
- Likely cause: `turnips.js` line 99: the end height `LINE.under + one.r * 0.82` above `LINE.at[3]`; `under` is .62 in `spots.js`, for a Pip who lies, but he stands. Also 276-277.
- Mended in 2478965.

### P19. The big turnip is dead
**PIG-A** · rank 2 · page 6, from 16.5 s, in the game; every size.

- See it: `npm run film -- pigs 6 --from 17.5 --to 22 --every 0.5 --cols 3 --rows 4 --cell 560 --finger "18:down@0.46,0.5;18.5:move@0.46,0.3;19:move@0.46,0.1;19.4:up;20:down@0.46,0.5;20.5:move@0.46,0.3;21:move@0.46,0.1;21.4:up"`
- Wrong: The big one in the middle asks to be pulled. Pull it twice: no leaf moves, no sound, no look. I tried for 11 seconds. Only the smallest on the far left works. The game's own rule is that it is fun at every touch.
- Should be: Every turnip answers at once. The big one pulled too early: leaves stretch and shake, it comes up a finger's breadth, sinks back with a plop, and the pigs shake their heads and point to the small one. Or let them be pulled in any order, the big one only giving way with all four.
- Likely cause: `turnips.js`, `touch()` 196-202: only `now()` is tried, for the others it returns false.
- Mended in 2478965.

### P20. The cap does not sit on his head
**PIG-B** · rank 2 · page 5 `stone`, 25.5 to 28 s, in the game; every size.

- See it: `npm run film -- pigs 5 --from 24 --to 28.5 --every 0.75 --cols 4 --rows 2 --cell 480 --crop .4,.1,.6,.8`
- Wrong: The blue cap comes to rest a hand's breadth above the wolf's head and follows him through the air there. When he draws breath or blows, his ears fold away completely: a bald red ball with a beak.
- Should be: The cap sits on his head between the ears, a little askew, turns with his head and falls off at the next blow. Ears laid flat against the head while he blows, but always to be seen.
- Likely cause: `blow.js` 111 and 276-278: the cap is put .55 above the head bone in world height, without the turn of the head. Ears: the breath in `wolf-tricks.js`.
- Mended in bbe68cb.

### P21. Breath like a scribble
**PIG-B** · rank 2 · page 3, 20 to 21.5 s; page 4, 20.5 to 22 s; page 5 at every blow from 24.5 s, and still hanging at 26 s when his mouth is shut. Every size.

- See it: `npm run film -- pigs 5 --from 24.5 --to 26.5 --every 0.5 --cols 4 --rows 1 --cell 480`, also pages 3 and 4 at the times above
- Wrong: The huffing and puffing is the heart of this tale. His breath is a patch of hard white stripes, so close together that it is a white blot scratched over the house and the pigs in the window. It does not match anything else in the picture, and stops in the air when he does.
- Should be: Five to seven long soft curls of wind that leave his lips, widen and fade, carrying leaves and straw with them. See-through, never over a face, and gone within 0.3 s of his mouth shutting.
- Likely cause: `fx.js` line 113 (flat white boxes, .85 opaque) and `gust()` 135-154 (five new ones at every picture drawn).
- Mended in bbe68cb: a few wavy curls that climb over the windows and fade.

### P22. Smoke like bubbles, dust like eggs
**PIG-B** · rank 2 · smoke: every page with the stone house outside (5, 6, 7, 9, 10, 12). Dust: page 6 at 22 and 31.5 s, page 5 at 28.5 s. Every size; the smoke is clearest on the phone.

- See it: `npm run film -- pigs 7 --from 4 --to 6 --every 1 --cols 3 --rows 1 --cell 640 --crop .2,0,.35,.35` and `npm run film -- pigs 6 --from 31 --to 32 --every 0.5 --cols 3 --rows 1 --cell 640`
- Wrong: Three flat, perfectly round, see-through white circles rise beside the house. They look like a light fault or soap bubbles. The dust where the big turnip comes out of brown earth is a clutch of smooth white eggs.
- Should be: Smoke as soft bumpy clouds that grow, lean with the wind and fade, rising from the mouth of a chimney you can see (P14). Dust in the colour of the earth, smaller, flat and gone in half a second.
- Likely cause: `smoke()` in `places/yard.js` 20-35 makes its own plain balls; there already is a bumpy cloud in `src/render/cloud.js` (used for the steam). Dust: `cast.dust` / `fx.js`, one pale colour for every ground.
- Shared: no for the smoke; not sure for the dust.
- Mended in bbe68cb: smoke as bumpy clouds that lean with the wind, drawn over the far wood, and small earth-coloured dust.

### P23. Nobody holds on
**PIG-C** · rank 2 · page 9, 11 to 23 s, sentences 7 to 11; every size, calm too.

- See it: `npm run film -- pigs 9 --from 12 --to 22 --every 2 --cols 3 --rows 2 --cell 560 --crop .2,.1,.75,.8`
- Wrong: At rest the pigs sit with their hands beside them, and the front rope runs straight up before the first pig's ear and body. At speed (from 17 s) they lie in the air beside the seats, holding nothing, legs away from the board: thrown off rather than having fun. At 21 to 23 s a seat swings into the new barrel.
- Should be: Two hands on the ropes from the start, one rope at each side of the body, none over the face. At speed they fly out flat as the plan says, but hang by their hands from the ropes, bottoms just off the seat, mouths wide open. The barrel lands outside the circle.
- Likely cause: `ride.js`, `riding()` 28-47 (arms up .5 and out .8 at rest); ropes in `places/carousel.js` 62-63; `BOUGHT` in `places/fair.js`.
- Mended in a9d2a5f: a paw on each rope, at rest and flat out, and the barrel stands clear of the seats.

### P24. With his nose on the wall
**PIG-B** · rank 2 · page 12, 17.25 s to the end, sentences 7 to 11; every size, calm too. Last picture of the page.

- See it: `npm run film -- pigs 12 --from 18 --to 24 --every 3 --cols 3 --rows 1 --cell 640 --crop .1,.1,.7,.8`
- Wrong: The wolf stands so close that the tip of his nose lies on the bricks at the corner, above the window. He seems to talk to the wall. The question he asks the pigs, and their answer, lose all looking at each other.
- Should be: Half a metre further back and a little to the front, head low and on one side, looking in at the window; the two pigs below lean out towards him.
- Likely cause: `sheets-brick.js` 250-254: the walk to [1.5, .6]; x 2.1 would do.
- Mended in bbe68cb.

### P25. Soaking wet, in the grass?
**PIG-B** · rank 2 · page 12, 0 to 16.5 s, sentences 1 to 6; every size.

- See it: `npm run film -- pigs 12 --from 1 --to 5 --every 2 --cols 3 --rows 1 --cell 640`
- Wrong: "Daar zat hij, kletsnat in het gras." He sits on the sand path. Under him lies a flat dark blue stain with a hard edge, like spilt paint. His coat is smooth and he smiles sweetly: nobody would give this wolf a handkerchief out of pity.
- Should be: In the grass beside the path. Coat darker, in points, ears and tail hanging and dripping, head down, a shiver now and then. The puddle pale, see-through, with a soft light edge, half hidden by grass.
- Likely cause: `sheets-brick.js` `wet()` 212 on: the wolf at [1.85, .75], where the path runs (`places/yard.js` line 41); puddle in `water.js` 9-49; the mood at the start of `wet()`.
- Mended in bbe68cb: in the grass before the path, darker, ears down, shivering, on a pale puddle.

### P26. It took and it took, and it is finished
**PIG-A** · rank 2 · page 2 `building`, 4 to 11 s, sentences 2 to 4; every size.

- See it: `npm run film -- pigs 2 --from 4 --to 10 --every 3 --cols 3 --rows 1 --cell 640`
- Wrong: "En het huis van steen? Dat duurde en duurde." The house is there with roof, door, shutters and glass. What is missing are two dark slots under the eaves that nobody notices. So the child does not see what Pip's bricks are for.
- Should be: A house half built at sentence 3: walls up to the window sills, no roof, a ladder, heaps of brick, the pig in a sweat. At the game the last row is open at the height of the child's eye, with a light, broad gap in the shape of each missing brick. After the third brick the roof comes down on it with a bump.
- Likely cause: `sheets.js` 90-93 (`places.clearing.mode('built')`, `brick.laid(0, true)`); `houses/brick.js` only knows two open `GAPS` in a finished house.
- Mended in 71d75bf.

### P27. The brick that forgets to fall
**PIG-A** · rank 2 · page 2, 18.5 to 20 s, in the game; every size.

- See it: `npm run film -- pigs 2 --from 17.5 --to 21 --every 0.5 --cols 4 --rows 2 --cell 480`
- Wrong: The third brick pops out and should fall on the pig's head. It stops just above its ear and hangs there quite still for a second and a half, beside a pig that laughs and works on. Then it flies back by itself.
- Should be: Bonk: it lands on top of the head, the pig goes through its knees and looks up crosswise, the brick lies there tilted and moves with the head, the pig takes it off and pushes it back into the wall with its own hands.
- Likely cause: `bricks.js`, `popOut()` 95-121: the arc ends at `p3.height * 1.4 + 0.1`, and the brick is not touched again until 2.3 s.
- Mended in 71d75bf.

### P28. Which soup?
**PIG-A** · rank 2 · page 7 `late`, whole page, above all sentence 6 about 11 s; every size.

- See it: `npm run film -- pigs 7 --from 11 --to 17 --every 3 --cols 3 --rows 1 --cell 640`
- Wrong: "En de soep is bijna op." Nothing in the picture has to do with soup. And the big turnip, the soup's only ingredient, lies whole before the door.
- Should be: Bowls and spoons in the windows, the third pig licking its bowl at "bijna op", steam from a window. Before the door only the cut-off leaves and a peel of the turnip.
- Likely cause: `sheets-turnips.js`, `late()`: `places.yard.harvest.visible = true` (line 91), and only the sound `munch` with `wipe` in 108-112.
- Mended in f0ed262.

### P29. Wolf and Pip in one heap
**PIG-A** · rank 2 · page 7, 1 to 2.6 s, sentence 1; page 5, 8 to 9 s the same. Tablet and calm.

- See it: `npm run film -- pigs 7 --from 0.5 --to 3 --every 0.5 --cols 3 --rows 2 --cell 560`
- Wrong: The wolf's entry happens behind Pip's back: first a grey eye beside Pip's ear, then a wolf's head that seems to grow out of Pip's neck. Pip does not notice. What should be a small fright cannot be read.
- Should be: The wolf comes in through free air: Pip sits further to the front left or the wolf takes the path in front of him. Nobody's head crosses another's. Pip's head follows him.
- Likely cause: `sheets-turnips.js` line 97: the way from [6.8, -1.2] by [3.8, -.65] runs exactly behind Pip at [3.8, .95]; the same in `sheets-brick.js` 64-67.
- Mended in f0ed262.

### P30. Everybody in front of everybody
**PIG-C** · rank 2 · page 10, 0 to 5 s and 29 to 40 s; every size.

- See it: `npm run film -- pigs 10 --from 30 --to 40 --every 2 --cols 3 --rows 2 --cell 560`
- Wrong: At the start pig one covers pig three and Pip's snout lies over pig two. At the end Pip sits before the third pig, the second stands before the barrel, and the joke of the swapped hats is lost: the first pig wears something like a dark helmet, the third a cloth that is as white as the door post. "Toen werd de wolf pas echt boos" is a wolf who looks sadly at the ground.
- Should be: At the start two left and two right of the barrel with air between them. At the end a row: pig, pig, barrel with Pip looking out of it, pig, each with something clear on its head (a wisp of hay, the shirt as a cap). The wolf stands square, hair up, teeth together, stamping, his face to us.
- Likely cause: `sheets-barrel.js`: `before` at the top, `after` below it, and 193-219 (`flush`, `angry`, and a look at [0, 1.2, 4], which turns his head down).
- Taste: partly (the hats). See "Choices" in [`pictures.md`](pictures.md).
- Mended in e682749: two on each side at the start; at the end pig, pig, the barrel on its end with Pip looking out, pig. A blue cloth, a wisp of hay and the shirt on their heads. The wolf stands square with his hair on end and his teeth bared (`temper.js`).

### P31. Cut off on a phone
**PIG-C** · rank 2 · phone only. Page 9, 7 to 10 s (and page 7 all the time): the first pig in the left window is cut in half, and on page 9 it is the one who speaks. Page 2, 22 to 26 s: Pip's ears are off and the third pig, whose house is finished, is gone. Page 6, 17 to 22 s: the three pigs are outside the picture except for a strip of one.

- See it: `npm run film -- pigs 9 --size phone --from 7 --to 10 --every 1 --cols 4 --rows 1 --cell 320`, and the same with page 2 from 20 to 26 and page 6 from 17 to 22
- Wrong: On a tablet the camera on page 6 also leaves the first turnip half outside the left edge from 20 s on.
- Should be: Whoever speaks or helps is whole in the picture. Pages 7 and 9: the whole house, and the wolf cut at the tail if something must go. Page 2: the camera higher and further back, pig and Pip both in. Page 6: back until the pigs stand in it.
- Likely cause: the last list of each `box(...)`, the picture for an upright screen: `closer` in `sheets-turnips.js` line 20 and `sheets-fair.js` line 25; `bricks.js` line 131; the `theatre.box` in `turnips.js`.
- Mended in 71d75bf, 2478965 and f0ed262.

## Small

### P32. The button over the wolf
**BOOK** · rank 3 · page 11 on a phone, 7 to 11 s and 20 s, only when the tale is opened half-way.

- See it: `npm run film -- pigs 11 --size phone --full 9,20`
- Wrong: "Opnieuw beginnen" lies over the wolf's ear and forehead on the roof, and over half of him as he shoots out of the chimney.
- Should be: The button steps back after a few seconds, or on this page the picture keeps its top tenth free.
- Likely cause: `src/ui/book/index.js` line 34 (button `anew`); the upright `box` of `chimney()` in `sheets-brick.js`.
- Shared: yes, the button is in every tale.
- Mended: the button leaves after six seconds since d9148bc, which the filmed clock does not show; since 99787df it leaves in calm mode too.

### P33. Small things that change overnight
**PIG-B** · rank 3 · page 5 to 6: the wolf's head is bright red up to the last picture, and grey in the first of the next page. Pages 3, 4, 5: straw hat, blue cap and hen are there, gone, there again at the same spot. Page 2 to 5: the child presses three paw prints in the cement, and from page 5 on there is one.

- See it: `npm run film -- pigs 5 --from 29 --to 37 --every 1`, `npm run film -- pigs 2 --from 24 --to 24.1 --crop .3,.1,.35,.75`, and the start of pages 3, 4, 5 and 6
- Wrong: The prints are what the child made itself; it will look for them.
- Should be: Always three prints, on pages 5, 6, 7, 9, 10 and 12. Hen and hats on page 4 too, blown a bit further. His head back to grey during the last sentence of page 5.
- Likely cause: `houses/brick.js` 192-210, `house.paws(n)`, not set to three by `show()` in `places/yard.js`; `cast.loose(LOOSE)` missing in `wood()` in `sheets.js`; `tricks.red(.8)` in `sheets-brick.js` line 110 is never taken back.
- Mended in bbe68cb: three prints from page 5 on, hen and hats on page 4, and his head grey again before page 5 ends.

### P34. Pulling at nothing
**PIG-A** · rank 3 · page 6, 25 to 31 s, in the game; every size.

- See it: `npm run film -- pigs 6 --from 25 --to 30 --every 1 --cols 3 --rows 2 --cell 560`
- Wrong: The row of helpers pulls with closed eyes and bent arms, but no hand is on the leaves or on the one in front. The finger pulls to the upper left and the leaves lean to the right.
- Should be: First pig with both hands round the stalks, the next ones each with their arms round the middle of the one before, Pip with the last one's straps in his mouth. The leaves go towards the finger.
- Likely cause: `turnips.js`: the pulling pose with `upLx` 1.35, and the leaves always leaning to the row.
- Mended in 2478965.

### P35. Dizzy squares
**PIG-C** · rank 3 · page 9, 27.5 to 30.5 s; every size.

- See it: `npm run film -- pigs 9 --from 28 --to 29 --every 0.5 --cols 3 --rows 1 --cell 640 --crop .1,.45,.9,.55`
- Wrong: Flat yellow diamonds without outline circle round the heads. They read as loose confetti or a drawing fault.
- Should be: Small five-pointed stars with the same dark line as everything else, three to a head, in a tilted ring close above the ears. The party stars of the game already have the right shape.
- Likely cause: `ride.js` line 79, `OctahedronGeometry(0.14)`, flattened in 178-190.
- Mended in a9d2a5f.

## Rows of `pictures.md` for this tale
- X3, mended in ca24b25: on pages 12 and 13 the wolf, and on 13 Pip, sit from the first picture; the other pages were right.
- X4, mended in a9d2a5f: the dizzy stars are the book's star (P35).
- X5, mended in bbe68cb: steam, smoke and dust are bumpy clouds (P22).
- X6, mended in f1627a4 and bbe68cb: the handkerchief and the hammer are handed over (P7, P8).
- X7: looked at, right already: at the end of page 13 everybody is asleep.
- X8, mended in cbc727c: the apple tree (P15).
- X2, not changed: the clock, the shelf and the rug are the room pictures that the tales share.

## Continuity card
- **Pip**: orange, teal scarf on every page. Flowered red-white handkerchief on his chest on pages 1 to 12, until he gives it away at 6.5 s of page 12; none after that, and none on page 13 (right). Hay on his head at the end of page 10. Carries nothing away at the end (P8).
- **Wolf**: grey with pale chest, no clothes until page 12; then the red handkerchief round his neck, also asleep on page 13. Sitting he is about 1.3 times Pip. Red head at the end of page 5 (P33). Not on pages 1 and 2.
- **First pig**: ochre trousers with one strap, straw in its mouth, smallest. **Second**: teal trousers with braces. **Third**: red dungarees, biggest, trowel on pages 1, 2, 6, 10 and 11, hammer on page 13. About half Pip's height. These stay the same all through. Their windows in the stone house are always first left, second right, third upstairs.
- **Mother**: purple headscarf, blue dress, cream apron, a head taller than the pigs, page 1 only.
- **Houses**: straw yellow (2, 3), wood plain brown (2, 4), stone with purple roof, teal door and shutters (2, 5 to 7, 9, 10, 12). Inside on 11 and 13 it does not match (P14).
- **Left behind**: straw lies left of the house from page 4 to 12 (right); planks of the wooden house are nowhere on page 5 or later.
- **Hen, straw hat, blue cap**: pages 3 and 5, not 4. The hen has a sock as a nightcap on page 5 and is beside the road on page 10.
- **Paw prints**: three at the end of page 2, one from page 5 on.
- **Big turnip**: page 6, whole before the door on page 7, gone afterwards.
- **Barrel**: pages 9 and 10, not seen again.
- **Light**: dawn in the turnip field and the orchard, day elsewhere, night on page 13.

## Good, keep
- Page 3: the straw house flies apart and the pig is still holding the door. The best joke of the tale.
- Page 5: the hen that ends up with the sock on her head.
- Page 6: the whole row falls over when the big turnip lets go.
- Page 10: the barrel that gathers hay and then the striped shirt on its way down.
- Page 13: the light from the house on the sleeping wolf; a calm, warm last picture.

## Not looked at
- No sound: the voice's timing was used, but nothing was heard.
- No real phone or iPad, only a browser of that size; nothing is said about speed or about how the games feel under a finger.
- The evening way of reading, the sizes `side` (phone on its side) and `small`, turning the phone half-way, and other languages.
- The very first drawn picture of pages 6, 9 and 12 (0.00 s) shows the wolf folded into a ball. It is gone 0.1 s later and may come from the camera's own start, so it is not in the list.
- Wrong touching was tried on pages 1, 2, 6, 8, 9, 10 and 11, leaving alone also on pages 3 and 5. Nothing got stuck.
- The likely causes come from reading the code; no mending was tried.
