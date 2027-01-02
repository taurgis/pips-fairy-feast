# People and animals with a body of one piece

Asked for by the owner on 2027-01-02: better figures in the tales, better made and better moving, from research into how games build bodies and movement. This holds what was found, a trial of six people and a pig, what it costs, and the packages to build it everywhere.

**State:** chosen by the owner on 2027-01-02, for everybody: people, pigs, bears and the other animals. K0, the shared files, K1, the people of Red, and K4, the three bears and Goldilocks, are done; the other tales have their old figures until their package. Pip is good as he is, eyes included: he is the bar, not a part of the work. The wolf keeps his body.

Look yourself: `npm run figures -- red new-red father new-father pig new-pig` puts old and new under each other, at rest and walking.

## 1. What was wrong
Looked at all figures at rest and in rows of pictures, and read how they are made.

| Seen | Cause |
| --- | --- |
| Arms and legs are chains of sausages, shoulders are loose bubbles | every limb is a few balls, each on one bone |
| The trunk is an egg that never bends; arms sink into the dress | one rigid shape, half-width 0.38 where the shoulders are at 0.3 |
| Hands are balls: nobody really holds anything | no fingers, no wrist |
| Everybody has the same face, with small eyes | one face for all, eyes as in an adult |
| Hair is a heap of balls | the same |
| People shuffle | the arms were about 100 degrees out of step with the legs, the chest rolled away from the standing leg, and the body was lowest where it should be highest. A child took 3.5 steps a second; real children of seven take 2.3 |
| A foot leapt up to 16 cm when a walk stopped while it was in the air | `feet.js` put it on its new spot in one picture. That was so for everybody, old figures too |

People are worst. Bears, donkey, pigs, dog and cat have the same limbs, but fur and round bodies hide it better.

## 2. What was found, and what it means here

### Shape
| Found | Here |
| --- | --- |
| A figure is known by its outline first, and round, square and pointed shapes say what somebody is like ([on shape language](https://rocketbrush.com/blog/shape-language-in-game-character-design-how-to-make-characters-readable-and-consistent)) | Each build has its own outline (`BUILD` in `body.js`): child, woman, man, old. Look at it filled in black |
| Small figures of two to three heads high read as young and friendly; the joints stay where they are in a real body, only shorter ([on proportions](https://tips.clip-studio.com/en-us/articles/4829)) | The joints did not move, so every gesture and place in the tales still fits. Only what lies round them is new |
| Children of 3 to 6 look longer at a face with large eyes, a high forehead and a small nose and mouth; about half of the looking goes to the eyes ([study](https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2014.00411/full)) | Eyes with white, iris, pupil and two lights; small nose; cheeks. Older people get smaller eyes and longer faces |

### Joints and skin
| Found | Here |
| --- | --- |
| An elbow or knee keeps its shape with three rings, close together on the inside ([modellers on joints](https://polycount.com/discussion/62815/knees-and-elbow-crook-pit)) | `loft()` puts extra rings at the joints |
| Two bones with half the weight each make a bend collapse. One more bone that turns half as far repairs it, at no cost for the graphics chip ([Kavan and others, 2009](https://users.cs.utah.edu/~ladislav/kavan09automatic/kavan09automatic.html)) | Half-bones in elbow, knee and wrist, moved in `body-move.js` |
| One skin over many bones is one draw call | Still 3 meshes a figure, as before |

### Walking
| Found | Here |
| --- | --- |
| At seven a child takes 2.34 steps a second of 0.49 m ([study](https://pmc.ncbi.nlm.nih.gov/articles/PMC5135775)) | `stride()` in `gait.js`: longer and calmer steps for the same way. Everybody has a `quick` and a `stride` of their own |
| Children turn chest, hips and arms more than adults: about 12, 21 and 51 degrees against 7, 15 and 46 ([study](https://www.frontiersin.org/journals/human-neuroscience/articles/10.3389/fnhum.2021.740509/full)) | Hips and chest turn against each other, more for a child |
| The body is highest over the standing leg ([study](https://pmc.ncbi.nlm.nih.gov/articles/PMC7966230)) | The rise is turned the right way round |
| Arms swing mostly by themselves, as pendulums ([study](https://pmc.ncbi.nlm.nih.gov/articles/PMC2817299)) | The arm goes with the other leg, the lower arm comes later, the hand last |
| People see a foot slide from about 2 cm. Stretching a leg a little is less visible than letting the foot slide ([study, 2011](https://doi.org/10.2312/SCA/SCA11/287-294)) | The foot stays (`feet.js`). Its landing spot is now eased while it is in the air, and no longer moves once the walk has stopped and the foot is over it |

### Movement in general
| Found | Here |
| --- | --- |
| A few strong poses with springs between them are enough for a lively figure, and cheap ([a talk at GDC](https://gdcvault.com/play/1020049)) | That is how `pose.js` works. Keep it: no recorded movement, no files to fetch |
| First a small movement the other way, then the act, then a settling; the parts do not stop together ([the twelve principles in games](https://www.gamedeveloper.com/blogs/12-principles-for-game-animation)) | Part of K7. In a game the lead is short, or a tap feels slow |
| When one movement breaks off another, carry the speed over and let the difference die out ([dead blending](https://theorangeduck.com/page/dead-blending)) | Our springs keep their speed already. Use the same for what is still blended by time |
| A hand that reaches starts and stops gently, fastest halfway ([study](https://pmc.ncbi.nlm.nih.gov/articles/PMC6565116)) | `ease()` for reaching, never for falling |
| Hair, ears and cloth as short chains that follow make a phone game look rich ([makers of a pet game](https://medium.com/outfit7/the-my-talking-angela-2-hair-system-46cf06181893)) | Braids, cape and skirt each have a few. One sheet of cloth on both legs, not a flap a leg |

### Eyes
From a [survey on eyes of animated figures](https://doi.org/10.2312/egst.20141036):
- The eyes jump, in 30 to 40 ms for a small turn and under 100 ms for a large one, and then rest. They never glide.
- The head joins for more than 15 to 20 degrees, 20 to 50 ms later.
- A blink goes down twice as fast as up, 8 to 21 times a minute, often along with a large look aside. Lids follow the eye up and down.

Here: pupils of their own (`body-move.js`), and a lid that is on its way for a few pictures (`pose.js`). The jumping is K7.

### Animals
- Build a four-legged animal from its shoulder and hip, and let the trunk bend between them. The knee of a hind leg is high up, near the belly; what looks like a knee turned round is the ankle ([on quadrupeds in games](https://www.gamedeveloper.com/art/animating-four-legged-beasts)).
- `farm/quad.js` moves well: the order of the feet was looked up before ([`research.md`](../research.md)). Only the bodies need work.

### Left out, for an old iPad in Safari
Real cloth and hair, muscles, dual quaternion skinning, morph targets for the body, movement made by a trained network, recorded movement, and a texture for each figure. Each costs memory, time on the processor or files, and half-bones with springs come close at this size.

## 3. How the trial is made
All in `src/render/figures/`.

| File | What |
| --- | --- |
| `loft.js` | `loft` (rings to one smooth skin), `sheet` (cloth with two sides), `strand` (a lock of hair), `dome` |
| `body.js` | builds, skeleton, sleeves, hands with fingers, legs, shoes, skirt, sash, apron, cape |
| `face.js` | head, eyes, brows, nose, ears, hair, beard, bun, braids |
| `wear.js` | knitted cap, patch |
| `gait.js` | `stroll` (the walk of now), `stride` (the new one), `hips` |
| `body-move.js` | what the flesh does after the pose: hips, skirt, wrists, fingers, half-bones, pupils, braid tips, cape |
| `person.js` | `person()` with the same name, options and gestures as in `people.js`; more options. Puts the parts together |
| `trunk.js`, `head.js` | what `person.js` puts on the trunk (neck, skirt or coat, belt, apron, cape) and on the head |
| `cast.js` | Red, mother, grandmother, father, Hans, Belle |
| `piglet.js` | `piglet()`, same options as `pig()` |
| `goldilocks.js` | her own frock, boots and curls on `person()` (K4) |
| `bear.js`, `bear-body.js`, `bear-move.js` | the bears: head and fur as before; trunk and limbs in one piece, clothes, half-bones (K4) |

Changed, and used by the old figures too: `bake.js` (weights over more bones, `userData.follow`), `shapes.js` (`laid`), `move.js` (asks `gait.js`), `pose.js` (blink), `feet.js` (the leaping foot), `pig.js` (exports).

Rules learned on the way, for whoever builds the rest:
- **Joints stay where they are.** The trunk is now about 0.2 wide to a side instead of 0.38. What a tale hangs on somebody (belt, collar, pocket, sash) is cut for the old trunk: cut it again with `trunkRings`, never scale it.
- Cloth is one piece. A skirt in two halves that each follow a leg tears open in front, and its corners flip up.
- What lies on something else (bib, belt, cuff) needs the same bulge as what is under it, plus a little. Look at it from the side and while sitting.
- A sheet of cloth over a trunk keeps every ring of the trunk that it covers. With a ring left out the fur comes through.
- The shade of a face is worked out as if it looked up a little (`lit` in `face.js`), as the owner chose for the old people too. So a face that looks aside is not half brown. Do the same for every new head of a person.
- More rings help at joints, and nowhere else. The saver quality asks for fewer corners round, not for fewer joints.
- Nothing may remind of a film. The dresses are those the tales had already.

## 4. What it costs
Triangles for one figure, old and new. Draw calls stay 3 each.

| | High | Balanced | Saver | Bones |
| --- | --- | --- | --- | --- |
| Red | 12,936 → 17,120 | 8,028 → 10,442 | 4,120 → 6,196 | 33 → 66 |
| mother | 10,128 → 14,636 | 6,344 → 9,282 | 3,136 → 5,120 | 30 → 57 |
| grandmother | 10,544 → 14,844 | 6,624 → 9,378 | 3,288 → 5,096 | 30 → 58 |
| father | 14,960 → 14,468 | 9,440 → 8,930 | 4,680 → 5,256 | 34 → 56 |
| Hans | 13,412 → 11,700 | 8,496 → 7,490 | 4,356 → 4,572 | 38 → 59 |
| Belle | 22,090 → 19,676 | 13,498 → 12,105 | 7,292 → 7,115 | 41 → 59 |
| pig | 12,464 → 12,754 | 7,672 → 7,734 | 4,180 → 4,820 | 47 → 61 |
| father bear | 16,660 → 16,084 | 10,116 → 8,624 | 4,464 → 4,856 | 39 → 53 |
| mother bear | 17,532 → 16,788 | 10,720 → 9,156 | 4,856 → 5,120 | 41 → 54 |
| small bear | 18,932 → 18,416 | 11,544 → 9,928 | 5,112 → 5,688 | 40 → 53 |
| Goldilocks | 34,796 → 19,204 | 20,520 → 11,691 | 11,340 → 6,891 | 39 → 64 |

The first three were bare before and now have hands, hair and cloth. Who was richly dressed gets cheaper. One figure takes 15 to 40 microseconds a picture, as before, and 11 to 40 ms to make (on the machine of the trial, not an iPad).

Room that is left. Limits: balanced 60 calls and 100,000 triangles, saver 40 and 40,000.

| Where | Fullest page | Remark |
| --- | --- | --- |
| The wood, saver | 39,733 | **Keep the old pigs there**, or take something out of the distance first |
| Red, with its four new people | balanced page 12: 54 calls, 97,000; saver page 12: 40 calls, 37,700 | fits; no call to spare on saver |
| Pigs, balanced | page 11: 99,200; 10: 96,300; 5: 95,300 | new pigs add 60 each: measure |
| Bears, balanced | page 12: 86,700 | Goldilocks alone is 20,600: a new one should be about 10,000 |
| Cake, balanced | page 7: 88,500 | fits |
| Band, balanced | page 12: 97,900 | little room; page 3 was over its calls (66) before this work |
| Feast, saver | page 4: 37,000 | little room; Belle gets cheaper |

These are of 2027-01-02, and the fixes after the audit change them. Measure again.

## 5. What was checked, and what was not
Checked on the trial: lint without errors, types, licences, the iOS 15 lint, the budget of every page of Red on balanced and saver with the new people, rows of pictures of walking, sitting, jumping, giving, picking and twelve more gestures, the calm version at rest and walking, Red's tale on a phone and a tablet.

- On the trial, `tests/tales/red.clip.test.js` failed with the new people in Red: they touched each other or the wolf by less than 25 mm, on other pages with every seed (3, 8 and 12 among them). K1 mended it by where they stand, never by changing the test. It is green with ten seeds.
- `npm run moves -- red` on the trial: as many jumps as before or fewer, and as much sliding. In a straight walk a foot slides 2 cm altogether. On page 12 grandmother counts 0.57 m; that is mostly her lower legs, which swing while she sits.
- Not done: the other browser tests, a real iPad, Safari, a child.
- Mended in K0: a short skirt or a coat lies over the lap in place of standing up or splitting (`brief` in `body-move.js`), and the hair of the women is drawn up in strands behind, so that it is no smooth helmet.
- Mended in K1: the hunter has a new body too (`tales/red/hunter.js`), with the hat, coat and beard he had.
- `npm run moves -- red` with K1: as many jumps as before. Red, her mother, grandmother and the hunter slide a little more on some pages (up to 0.2 m over a whole page). Looked at picture by picture: for Red and the hunter it is nearly always a foot that is just lifted or set down, still within the tool's 2 cm of the ground, and about 5 mm a time while Red stands. Grandmother has a few runs of up to 2 cm on page 12, under a dress that hides most of her feet. Leave it, and leave the limit of the tool as it is.
- Open for Red, and older than K1: on page 10, at about 5 s, the hunter is in the doorway from one picture to the next (`tales/red/sheets-end.js`). He cannot walk in from behind the wall: the outdoors is a flat picture just in front of it, and he would come through in pieces. It needs depth behind the door, or another way in.

## 6. The packages
For one tale at a time, **after** that tale's own fixes from [`audit/pictures.md`](../audit/pictures.md), because they touch the same files. K0 first. K1 to K5 can go side by side. Show the owner the figures of each package at rest and moving before they go live; not again what was chosen already.

| | What | Waits for | Files |
| --- | --- | --- | --- |
| **K0** | the trial's shared files (done) | nothing | `src/render/figures/`, `tools/figures*`, `docs/` |
| **K1** | Red: the hunter, and where people stand (done) | K0, RED-C | `tales/red/props.js`, `cast.js`, `sheets*.js` |
| **K2** | Hansel and Gretel: Hans, Gretel, father, witch | K0, CAKE-C | `figures/cake-people.js`, `soot.js`, `tales/cake/cast.js` |
| **K3** | the pigs and their mother | K0, PIG-C | `figures/piglet.js`, `pig.js`, `tales/pigs/cast.js` |
| **K4** | the three bears, Goldilocks (done) | K0, BEAR-B | `figures/bear.js`, `goldilocks.js`, `tales/bears/cast.js` |
| **K5** | Bremen: three robbers, donkey, dog, cat, cock | K0, BAND-C | `tales/band/robbers.js`, `figures/farm/` |
| **K6** | the feast: everybody at court | K1 to K5, FEAST-D | `tales/feast/figures.js`, `court.js`, `dress.js`, `cast.js` |
| **K7** | livelier: eyes, blinks, gestures | K6 | `figures/pose.js`, `move.js`, `body-move.js`, `gestures*` |
| **K8** | take the old bodies out | K6 | `figures/people.js`, `clothes.js` |
| **K9** | what belongs in pips-engine | a second game that wants it | pips-engine, by pull request |

### K0: the shared files
Done: the trial with the newest `develop`, `person()` split, and tests in `tests/figures/`: `loft` (no NaN, normals outward, the number of triangles for each quality), `gait` (arm against leg, highest over the standing leg, no jump from stand to walk) and `feet` (after a walk has stopped, no foot moves further in one picture than it did while walking; a normal swing is already 6 to 10 cm a picture). K2 to K5 can be built on it. It went to `develop` by itself: `npm run moves` found nothing new in any of the six tales, and fewer sliding feet in some.

### K1: Red
0. `tales/red/cast.js` takes Red, the mother and the grandmother from `figures/cast.js`.
1. The hunter with the new `person()`, build `man`. His hat, coat and beard keep their look.
2. Places a little apart on the pages of section 5, until the clip test is green with seeds 7, 1 and 42.

Done when nobody old stands beside somebody new on any page, and `verify`, `e2e` and `screens` are green, and `npm run moves` of all six tales finds nothing more than before.

Done. The other five tales use none of the files K1 changed. The small slides of section 5 are the one thing `moves` finds more of.

### K2: Hansel and Gretel
Hans and father exist. Gretel: child, braids, headscarf; she was 19,500 triangles and should stay under 15,000. The witch: old, bent, hat over her hair, soot in smudges as chosen by the owner, glasses; she must stay more funny than frightening. Cut the patches, pockets and belts again. The backs of the heads of both children (finding C36 of the audit) are part of this: hair with locks behind as well.

Done when the hands really hold pebbles, bread, the bone and the key, in a row of pictures of each.

### K3: the pigs
`piglet()` in place of `pig()` in the tale, then the mother (`motherPig`), with straw, stick and trowel in the trotter. Each has a temper of its own, seen in the walk. The wood keeps the old pigs (section 4). Measure pages 5, 10 and 11 on balanced before and after.

### K4: the bears and Goldilocks
Limbs of the bears as `loft`, with shoulders and a belly that goes on into the leg. Head and fur stay: they are good. They walk on all four and on two legs, so look at both, and at going from one to the other. Goldilocks: child, curls as `strand`; she must get about half as many triangles. She sleeps, so look at her lying down.

Done. The owner saw old and new at rest and moving, and chose the new ones. On two pages of `tales/bears/sheets-end.js` somebody stands a few centimetres further from a paw, for the clip test. Every page of the tale was filmed on a tablet, a phone and in the calm version. The feast takes its bears and Goldilocks from the same files, so they are new at the table too; page 4 there on saver has 39,910 of its 40,000 triangles. Not checked: a real iPad or phone, Safari, a child.

### K5: Bremen
Robbers: man, in three outlines (broad, thin, small). Donkey, dog, cat: legs and trunk as one `loft` in `farm/frame.js` and `quad.js`; the order of the feet stays as it is. The cock last, and only when he looks poor beside the others. Page 12 on balanced is the tight one. Look at the tower of four: who stands on whom must still fit.

### K6: the feast
Cinderella (at home and at the ball), stepmother, two sisters, fairy, prince, king, guests. Long dresses are one cloth to the floor and need no legs when nobody sees them. Guests may be simpler than who speaks. Everybody of the other tales sits at this table: look at all of them sitting, and measure page 4 on saver and page 12 on balanced.

### K7: livelier
For everybody but Pip; the wolf only points 1 and 2.
1. **Eyes:** jump and rest, the head after them, lids along; to who speaks, to what somebody holds, now and then to the child.
2. **Blinks:** down in 2 pictures, up in 4, never evenly spaced, often with a look aside.
3. **Gestures:** a short lead the other way (0.1 to 0.15 s), then the act, then a settling in which hands, hair and cloth come last. What answers a tap starts at once.
4. **Variety:** three or four forms of each gesture that comes often (glad, wondering, waiting), never the same one twice in a row, chosen by a seed and not by `Math.random()`. Now and then a rare one, so that it stays a surprise.
5. On the slow side. Movement that is too fast was the owner's complaint before.
6. The calm version: looks and blinks, no bouncing.

Done when a film of one page a tale was shown to the owner.

### K8 and K9
K8: take out `person()` of `people.js`, `clothes.js` and `stroll` when `npm run deadcode` says nobody uses them. Until then no tale is half old.

K9: `loft.js`, the weights and half-bones of `bake.js`, `stride` and the foot that is eased know nothing of this game. They go to pips-engine when a second game has people or animals in one piece. Its own animals with one skin (`creatures/`) gain most from the half-bones. Ask for it there as a package of its own, with pictures before and after.

## 7. How each package is checked
- [ ] `npm run figures -- <old> <new>`, walking, `--act sit` (also `--turn 90`, from the side), `--act jump` and the gestures the tale uses; on high and saver, and with `--calm`.
- [ ] `npm run moves -- <tale>`: nothing more than before. `npm run film` of every page where the figure walks, sits, gives or holds.
- [ ] The clip test of the tale with seeds 7, 1 and 42.
- [ ] `npm run e2e`, above all the budget of every page on balanced and saver.
- [ ] At 320x568, 375x667, 667x375 and 1024x768: the face can be read on the smallest.
- [ ] The figure filled in black: who is it?
