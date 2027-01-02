# T11 The pictures of all six tales, looked at again
Status: done, but for a real device.

## How it was looked at
All 77 pages with the times of the voice: on a tablet in steps of half a second, on a phone, and on a phone on its side with calm motion. The first picture of every page apart, and by measuring: who slides, what comes or goes in one picture. Every game with a finger that taps, drags and lets go at random. Every page was left half-way and opened again, and looked as on the first visit.

## What was wrong and is mended
- **Calm motion, every tale:** the camera stood still for a whole page, so the story and some games happened outside the picture (the second and third little house, the drive to the ball). It still never glides, but jumps once the story leaves the picture (`render/stage/theatre.js`, `jump`).
- **Light that fell in one picture** (the children in the wood): `land.drift` takes 1.8 seconds.
- **Bears:** the peep through the keyhole and the walk waited for ever while a child kept a finger busy. The spoon goes back into the bowl, the bird flies off after the walk, the blanket lies flat, and the windows go dark when everybody sleeps.
- **Pigs:** the stack of stone is bricks, as the house is. Dawn on the page of the apples. The wolf runs out of the picture before he is gone.
- **Hansel and Gretel:** the hat stays on the floor when the old woman is in the oven. What was eaten of the house is gone on the next page. Night in the window only when it is night. Pip no longer stands behind Hansel at the water. The three who wait there stand further apart.
- **Musicians:** no light in the far window once it was put out.
- **The handkerchief:** Pip gives it to the wolf in the second tale, and yet wore it himself in the third and the fourth. Now the wolf wears it, in the later tales and in the wood (`render/figures/wolf-cloth.js`). At the feast his bow takes its place.
- **Feast:** the broom is in her hand from the first picture, the pumpkin has one size on two pages, evening behind the windows at the wedding, the wolf's bow tie sits on his chest, and the floor of the hall reaches the edge of the picture.

## To remember
- `SEED=2 node --import pips-engine/testing/register.mjs --test tests/tales/cake.clip.test.js`: one seed can miss that two figures touch. After moving somebody, try a few.
- A hat or a thing that is a bone of a figure goes when the figure is hidden. Hide the body bone instead.
- The very first picture of a page, before the first step of time, is never shown: what is odd there is no fault.

## Not checked
- Safari, a real phone or iPad, real sound, a child.
