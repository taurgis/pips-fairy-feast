# T11, part B: the music
Status: the eight tunes are in the game. The owner heard them on 2026-12-31 and said yes to each. Missing: the effects of all tales beside each other (point 2), and everything of part A.

## What is there
| Theme | Tune | Tempo, key | Who plays it |
| --- | --- | --- | --- |
| `menu`, start and wood | Fairy Wood Walk | 88, G | thumb piano, flute, felt piano |
| `red` | Forest Stroll | 90, F | clarinet, thumb piano, plucked strings |
| `pigs` | Little Builders | 100, C | marimba, clarinet, wood block |
| `bears` | Three Bears | 84, F | marimba, felt piano |
| `cake` | Pebble Path | 80, C | celesta, flute, felt piano |
| `band` | Town Musicians | 104, G | thumb piano, small organ, brushes |
| `feast` | Castle Waltz | 176 counts, D, in three | flute, celesta, plucked strings |
| `evening` | Nightfall in the Woods | 67, F | celesta, felt piano |

- The tunes were taken from the owner's tracks by measuring, and written as notes (`src/audio/tunes.js`). No recording is in the game.
- The waltz is in three beats, as the dance of tale 6 needs. Its track goes at 192 counts a minute; the game plays it a little calmer. It has two parts of eight bars, by turns.
- **How loud** (`tune` in `app/story.js`): by itself from the tap on a house until the story begins, in a game once the voice was silent for 1.2 s, and after the last word. Under the reading it goes on very softly: the owner chose that over silence. It is about 17 dB below the voice there (measured), and dull, so that the words stay clear. In a pause of the voice it is as soft as under it, so that it does not swell between two sentences. `audio/music.js` does it, on top of the engine, which turns the music down and makes it dull while a voice speaks.
- A game with music of its own (`tune: true`) shuts the tale's tune out, and after it the tune begins again.
- A tune that is asked for comes on the next beat, so that it is there while Pip walks to the house.

## How it was checked
| What | How |
| --- | --- |
| The tunes sing, nothing rubs, the band keeps moving | The engine's rules for sound: `tests/audio/` |
| Soft under the voice, up in a game and at the end | `tests/app/story.test.js`, `tests/audio/music.test.js` |
| As loud as each other | The engine's meter: -22.7 to -25.4 LUFS over 24 s and two seeds; the recorded voice is at about -24 |
| Green | `npm run verify`, and the browser tests and screens |

## What was not checked
- The owner has not heard yet how soft it is under the voice; that was measured.
- Real speakers, a real tablet, and how much work the music costs there.
- The evening's tune has no place yet: the evening is T09. The theme is ready, and `app/screens.js` plays it when the save says `evening`.

## What would suit the other games
The door before the music (`src/audio/music.js`) for any game where something is read aloud at length: without it the music swells in every pause.
