# The voice

One voice for everything in each language, and it plays the parts. Dutch: a low Flemish man, chosen by the owner out of nine on 2026-12-30, livelier than the first version. English: a Scottish woman; French: a woman's voice that is nobody's. The owner chose these two out of eleven on 2027-01-02. Everything is recorded beforehand; the game holds no model and asks no server.

## What we may use
| Part | Licence, checked 2026-12-30 |
| --- | --- |
| **The sound of the voice:** eleven seconds of Piper `nl_BE-rdh-medium` (`reference/voice/voorbeeld-rdh.wav`) | The speaker recorded for a computer voice and gave the recordings away under CC0 |
| **English:** two sentences of the Alba speech corpus, University of Edinburgh (`reference/voice/voorbeeld-alba.wav`: plain style, sentences 007 and 004, trimmed and joined) | CC BY 4.0, checked 2027-01-02, so the notices name it. Its licence also forbids any use that belittles the speaker. The speaker is a professional who was recorded for speech research |
| **French:** a voice that VoxCPM2 made up from a description (`reference/voice/voorbeeld-fr.wav`) | Nobody's voice |
| **The reading:** VoxCPM2, which follows a note such as "amazed" or "a low, sly wolf" | Apache 2.0. Its makers forbid deceiving and imitating somebody without consent, and ask to say that it is a computer voice |

The game says that it is a computer voice (grown-ups corner), and `THIRD_PARTY_NOTICES.txt` names them all. **Never use a reader of audiobooks or anybody else who did not agree to a copied voice.** Another voice or language: first look up the licence and ask the owner.

## How a tale is read in
On a machine with four cores and no graphics card a take takes about twenty seconds. A tale has about 35 to 45 pieces of three or more takes: about three quarters of an hour, in the background. The models come from Hugging Face (VoxCPM2, faster-whisper large-v3-turbo, the voice encoder of Chatterbox for likeness). The scripts are in `reference/voice/`; copy them to a working folder outside the repository, for they write there. They expect the models in the folders `vox/`, `whisper/` and `cb/`, and the example as `ref/rdh.wav`.

1. **The text is final:** the owner has read it (rule 12).
2. **Pieces** (`units.py`, result as `units-final.json`): sentences that belong together in one breath, with a note for the part. Write the note in English: `expressive storyteller reading a fairy tale to children, playing a sly friendly wolf, very low growling voice, slow`.
3. **Read** (`levend.py`): at least three takes of each piece, more of a weak one.
4. **Measure** (`sim.py` likeness, `beoordeel.py` understood, melody and pace) and **choose** (`kies.py`).
5. **Check by the table below.**
6. **Build** (`build3.py`, on top of `build2.py`): one mp3 a page, the time of every word and sentence, and how loud it is 25 times a second (mouths and hands move on that). In the game the times go to `src/tales/<tale>/voice/nl.json`.
7. **The owner hears it** before it goes online.

**A sentence that changes later** is read alone, and the rest of the page stays as the owner heard it. A built page has digital silence between its clips: cut there, put the new take in its place at the loudness of the old one, and keep the silence around it. Then move the times of what comes after, time the new words from the take itself, and work out the loudness string of the whole page again.

**A short line on its own** is said while a page waits (`story.aside`): who looks out of a house asks who that is, from `public/voice/<tale>/<language>/los/`. It is said only when nothing else is being read, and the page goes on afterwards.

## English and French
The scripts are in `reference/voice/west/`. Same voice model, same parts, same pauses for the games; the Dutch scripts stay as they were. Copy `record.py` and `build.py` to a working folder with `vox/`, `whisper/` and `ref/` (the two examples). Two helpers for what stays wrong: `redo.py` records more takes of one piece, `group.py` says several single words in one breath and cuts them apart.

1. **The text:** the owner left it to Claude to check the English and French texts and to let the voice go online without hearing it first, for these two languages (2027-01-02). They listen in the game.
2. **Pieces:** `node --import pips-engine/testing/register.mjs docs/reference/voice/west/pieces.mjs en <working folder>`. A piece ends where the voice waits for a game.
3. **Read:** `python record.py en:red fr:red …`. Every take is checked at once: are the words heard as written, is there a long silence, is it cut off, how fast is it. A piece is read again, up to five times, while no take passes. About half a minute a piece; it goes on where it stopped.
4. **Build:** `python build.py <repository> en:red …` chooses the best take of each piece and writes the mp3s and `src/tales/<tale>/voice/<language>.json`. What is still in doubt is in `<language>/<tale>.report.json`.

## What goes wrong, and how to hear it
The owner listens closely, and heard each of these.

| What | How to see it | What to do |
| --- | --- | --- |
| Speech that was stretched or squeezed sounds double | `dubbel.py` | **Never change the pace afterwards.** Read it again, with "slow" or "calm" in the note |
| The model stumbles over a first word | listen, `beoordeel.py` | Let it say "Luister goed." first and cut that off (`knip.py`) |
| "Roodkapje" becomes "roetkapje" | `klinker.py`: the first formant is about 360 to 420 Hz, in "roet" about 300 | Write "Rôdkapje", and "rôk" for "rook", for the model only |
| Pauses in the middle of a sentence | `stil.py` | Take a reading with silence only between sentences and at a comma |
| "nog één" read as "nog een" | listen | Write the accents |
| "Grootmoeder" at the start becomes "groetmoeder" | `klinker.py` | A run-up, more takes |
| High parts go up to a squeak of about 300 Hz | `beoordeel.py` | Drop those takes |
| Short sentences go too fast | words per minute: about 150, up to 175 | "slow and clear" in the note |

In the trial: likeness 0.84 on average (the voice against itself 0.87, other men about 0.69), melody 4.0 semitones, 151 words a minute.

**New in this game, and not tried yet:** a wolf with a high voice (tale 1), huffing, puffing and a sneeze (tale 2), a witch (tale 4), donkey, dog, cat and cock, a robber out of breath (tale 5), counting to twelve (tale 6). Try those first, before the rest of the tale. What the voice cannot do well becomes an effect of `src/audio/`, made by code, with the voice saying "Hatsjoe!" beside it.

A speech recogniser is not an ear, and warmth cannot be measured. Say in the report which pieces you doubt, with their times, so that the owner can listen to those.
