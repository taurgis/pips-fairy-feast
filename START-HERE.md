# Pip's Fairy Feast: start here

You are going to build a book of fairy tales that moves: six tales in one wood, read aloud, with Pip the fox and the same wolf in every tale. It belongs to a series of finished games with the same fox, look and rules.

**You need no earlier conversation.** Everything that was decided is in this repository.

## What is here
| Is there | Is not there yet |
| --- | --- |
| The plan, the rules, the six tales page by page | The tales in the game: from task T02 |
| An empty game that installs, checks itself and saves (task T01) | |
| Little Red Riding Hood as a trial that the owner approved: text, voice, figures, places (`docs/reference/trial/`) | The other five tales: text, voice, figures |
| Sketches of the wood, the houses, a pig, a bear, Goldilocks, Cinderella and the old woman (`docs/reference/sketch/`) | Animals that walk like the real ones |
| The scripts that made the voice (`docs/reference/voice/`) | |

## Read, in this order
1. [`AGENTS.md`](AGENTS.md): the rules. They hold always.
2. [`docs/plan.md`](docs/plan.md): how to work, the tasks, and which are done.
3. **Your task** in [`docs/tasks/`](docs/tasks/), and what it tells you to read.

Read these when a task sends you there:
- [`docs/design.md`](docs/design.md): what the game is and how it behaves
- [`docs/tales.md`](docs/tales.md): the six tales, page by page
- [`docs/architecture.md`](docs/architecture.md): how the code is split, a tale's folder, the save, the budgets
- [`docs/voice.md`](docs/voice.md): how a voice is made and checked
- [`docs/lessons.md`](docs/lessons.md): what went wrong before
- [`docs/research.md`](docs/research.md): why the games in the story are as they are

## Look at the trial first
```bash
cd docs/reference/trial && npm install && npx vite     # the approved reading of Little Red Riding Hood
```
![A page of the trial on a phone](docs/pictures/trial-phone.png)

What it looks and sounds like is the level that every tale has to reach.
