# T13 Little Red Riding Hood, longer

**Goal.** The four new pages of tale 1, and its three games as fun and clear as those of the other tales.
**Needs.** T04 (its games show how), and the voice of the new sentences, heard by the owner. May run beside T05 to T07.
**Read first.** `docs/texts/red.md`, `docs/games/README.md` and `docs/games/red.md`, `docs/tasks/T04-pigs.md` ("The way of working"), the report of T02, `docs/tales.md` tale 1.

## Steps
1. **The numbers.** Pages 6, 7, 8 and 11 come in between: the old 6, 7, 8 and 9 become 9, 10, 12 and 13. Their words, sound and places stay as they are. The names of the sound files move along (`public/voice/red/nl/`, counted from 0), and so does everything that names a page. Push this only together with the new pages: a page without a voice does not go online.
2. **The cap** (6): the bed of page 5. **The butterflies** (7): the flowers of page 4, further from the path. **The branches** (8): the wood closes in, light falls in at the end, and the house stands there with its door open. **The stones** (11): the bed of page 10, the belly still open.
3. **The three games that are there** (4, 9, 12), beside `docs/games/red.md`: what is missing of the joke or of the answer to a touch comes in. What the owner approved of the figures stays.
4. Measure every page anew with the times of the voice.

## Movement and models of the pages that are there
Looked at picture by picture and measured on 31 December 2026, most important first. The pages have the numbers of the longer tale here; in brackets the number they had. Take over first what the pigs got for the same thing (`docs/progress/T04.md`), and never move the fox or the wolf with `act()` from a page: the walker does, `go.pip.hold(...)`.

**Everybody**
1. People stand like dolls: Red Riding Hood up to 5 s on 12 (8) and 18 s on 13 (9), grandmother 9 s, the hunter 3 s again and again. Nobody who is awake stands longer than 2 s: breathing, weight on the other leg, a look at who speaks, a hand to a plait, spectacles pushed up, a beard stroked. Never two at once.
2. Each in her own way. Red Riding Hood is quick and cannot stand still, mother calm with round gestures, grandmother small and slow but with twinkling eyes, the hunter broad and slow with big steps.
3. Feet slide where somebody starts, stops or turns: Pip on 1 (from 7.4 s), 10 (7), 12 (8); Red Riding Hood on 1 and 4 (from 2 s); the wolf on 5 (from 7.3 s) and 12 (from 12.6 s); grandmother in the dance on 12. Steps get shorter and more, so that a foot stays where it is until it is lifted.
4. Knees of mother, grandmother and the hunter jump 0.13 at the end of a walk (10 (7) at 8 s, 12 (8) at 11 s): let the last step run out.
5. The wolf's and Pip's knees and elbows that flip when they sit down, cheer or wave come from the engine and are mended there. Do not work round them here.

**Page by page**
6. **5, the leap onto the bed.** The wolf lands right on grandmother and hides the gulp. He lands on the foot of the bed, the mattress dips and lifts her, a moment of looking at each other, and then the one big gulp.
7. **4, the wolf goes.** He walks a bit, sits down with his back to the child for ten seconds, and walks a bit again. He slinks: low, ears flat, always on his four legs, from trunk to trunk, one step further with each flower, and looks round one of them.
8. **12 (8), the whole second half** stands in a row as for a photograph. Two groups, some nearer and some further off; grandmother sits on the bed; who gets cake comes for it.
9. **13 (9), asleep.** Red Riding Hood sleeps sitting up, with her hood on, for 18 s. She lies down, the hood hangs on the bedpost, grandmother pulls the quilt up. One by one: the wolf turns round three times and curls up, Pip against him, grandmother's head sinks.
10. **10 (7), the wolf asleep** keeps still while five seconds pass in an empty room. His belly goes up and down with the snoring, the quilt and the tassel of the cap along with it, and something moves inside it.
11. **1.** Pip sits very small at the right edge for ten seconds, and falls outside a phone. He plays nearer by with a butterfly, and comes when his name is said.
12. **2.** For 25 s three stand side by side. Mother squats down for "don't leave the path", ties the hood, points along the path; Pip puts his nose in the basket and is caught at it.
13. **9 (6), 10 (7).** Pip sits cut off in the lower right corner. He sits whole in the picture, or is not in it.
14. **3.** The wolf from behind the tree is good. When he sits he changes only his head: he comes a step nearer with each question.

**Models**
15. **The cottage of 1 and 2** has a roof like a plank. The wood has a thatched roof, a door and windows already (`src/render/wood/houses/`): take those, with a climbing rose and smoke that is a cloud.
16. **The full belly** is smooth now. Still to do: fur at its edge, hanging a little to one side, and it wobbles after a movement.
17. **The room** is painted now (`createRoom` in `src/render/room/room.js`): paper, panels, boards, a rug, a clock. Still to do: a door on the right, that opens, or everybody comes out of the edge of the picture. The pendulum of the clock may swing.
18. **The quilt** is one cloth now (`src/render/room/quilt.js`). Still to do: it follows who lies under it, and can be pulled up.
19. **The curl of scent** (9 (6)) looks like green springs. A thin ribbon that waves, with the small cakes and paw prints of `docs/games/red.md`.
20. **The flowers to pick** get two leaves and a bent stem, so that they belong to the painted ones round them, and stay larger than those.

The trees, the ground and the sky are there: `createLand` in `src/render/land/land.js`. Nothing that grows is modelled by hand any more.

## Mind
- On page 8 the door is open, and on page 9 she goes in: Pip finds that odd, and the child knows more than he does.
- The stones are in a belly that is cloth, with a seam. They are out again before page 12, which says so.
- The butterfly sits on the finger, on glass: it stands a little above the finger, or the child does not see it.
- An owl, a squirrel and butterflies: look up how they move. The wood has an owl and butterflies already (`src/render/wood/residents.js`): take those.

## Done when
- [ ] Every page passes the list at the end of `docs/motion.md`: `npm run moves -- red` finds nothing, and the report says who looked at the films.
- [ ] Every game passes the list at the end of `docs/games/README.md`, and the report says who looked.
- [ ] The owner heard the new sentences, and saw one new page before the rest.
- [ ] The nine pages that were there still tell the same, and the twenty points above are met or have a reason: rows of pictures, before and after.
- [ ] Green: `npm run verify`, `npm run e2e`, `npm run screens`, the budget on every page.
