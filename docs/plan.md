# Plan: thirteen tasks

Each task has a file of its own in [`tasks/`](tasks/): what to read, what to make, what not to do, and when it is done. **You need only that file and what it tells you to read.**

## The tasks

| Task | What it gives | Needs | Beside | Owner? |
| --- | --- | --- | --- | --- |
| [T01](tasks/T01-base.md) | The project: checks, save, online | | | turns Pages on |
| [T02](tasks/T02-book.md) | The book: Little Red Riding Hood with three games | T01 | | sees it |
| [T03](tasks/T03-wood.md) | The wood, with Pip who walks to a house | T02 | T04's text and voice | sees it |
| [T04](tasks/T04-pigs.md) | The three little pigs | T02 (text and voice: T01), T03 for its house | | hears, sees. **A child tries it** |
| [T05](tasks/T05-bears.md) | Goldilocks and the three bears | T04 | T06, T07, T09, T10 | hears, sees |
| [T06](tasks/T06-cake.md) | Hansel and Gretel | T04 | T05, T07, T09, T10 | hears, sees |
| [T07](tasks/T07-band.md) | The Bremen town musicians | T04 | T05, T06, T09, T10 | hears, sees |
| [T08](tasks/T08-feast.md) | Cinderella and the feast | T05, T06, T07 | T09, T10 | hears, sees |
| [T09](tasks/T09-ways.md) | Read myself, and the evening | T04 | T05 to T08, T10 | sees it |
| [T10](tasks/T10-start.md) | Start screen, name, icon, settings, grown-ups corner, privacy page | T04 | T05 to T09 | chooses |
| [T11](tasks/T11-languages.md) | Sixteen languages, music and effects | texts: T08, T09, T10. Music: T03 | | listens |
| [T13](tasks/T13-red-longer.md) | Little Red Riding Hood, four pages and four games longer | T04 | T05, T06, T07 | hears, sees |
| [T12](tasks/T12-release.md) | The last check, and `main` | all | | says that it may go |

```mermaid
flowchart LR
  T01 --> T02 --> T03 --> T04
  T04 --> T05 & T06 & T07 --> T08
  T04 --> T09 & T10
  T04 --> T13 --> T08
  T08 & T09 & T10 --> T11 --> T12
```

**Why this order.** Little Red Riding Hood has text, voice and figures already, so it shows whether the book works. The pigs are the first tale made from nothing: what that takes is known after T04, and a child has tried it, before four more are made.

## Who may touch what, when several work at once
- A tale has its own folder, its own house in `src/render/wood/houses/` and its own `docs/texts/<tale>.md`. Its line in `src/tales/index.js` is there since T03.
- `src/contracts.js`, `src/core/`, `src/render/stage/`, `src/main.js` and `src/app/` have one owner at a time: T02, then T03, then T04, then T09. A tale that needs something there asks for it with a small commit of its own, rebased just before the push.
- `src/ui/home/`, `src/ui/settings/`, `tools/brand/` and `tools/privacy/` belong to T10; `src/ui/book/` to T09 after T04.
- A figure that a second tale needs moves to `src/render/figures/` in a commit of its own.

## How to work
1. Read the task file whole before you change anything. Do what it says and nothing more. Something else that is wrong goes in the report.
2. Small steps: after every step `npm run lint && npm run typecheck && npm test`.
3. When something fails, read the **first** error, fix its cause, and run it again. Never delete, skip or weaken a test.
4. Look at what you made with your own eyes (`AGENTS.md`, "Before you call a change done").
5. **The owner sees it before it is finished, not after.** A text before its voice, one page before the others, one picture before the drawing of the rest.
6. Write the report and push (`AGENTS.md`, "Which branch").

## Stop and ask the owner when
- a task says so;
- a rule of `AGENTS.md` and a task contradict each other;
- the same check still fails after three different tries. Then say what you tried and what the first error is;
- you would need a new package, a higher budget, another voice, or a change in pips-engine that no task names.

While you wait, go on with what does not need the answer.

## What is done
The plan is of 2026-12-30. That evening the owner asked for tales closer to the old versions: all six texts are approved in `texts/`, and the tasks follow them. On 2026-12-31 the owner asked for tales four or five pages longer, with fun games that look good and are clear to children: the longer texts are approved in `texts/`, and [`games/`](games/README.md) says what every game must be. The same day the owner asked for fluid, beautiful movement and beautiful models in every tale and game: [`motion.md`](motion.md) says what that is and how it is measured, and it holds for every task.

| Task | Report |
| --- | --- |
| T01 The project | [`progress/T01.md`](progress/T01.md) |
| T02 The book, with Little Red Riding Hood | [`progress/T02.md`](progress/T02.md) |
| T03 The wood | [`progress/T03.md`](progress/T03.md) |
| T05 Goldilocks and the three bears, built before the child test | [`progress/T05.md`](progress/T05.md) |
| T07 The Bremen town musicians, built before the child test | [`progress/T07.md`](progress/T07.md) |
| T08 Cinderella and the feast | [`progress/T08.md`](progress/T08.md) |
| T10 Start screen, name, icon, settings, grown-ups corner, privacy page | [`progress/T10.md`](progress/T10.md) |
| T11, the music | [`progress/T11-music.md`](progress/T11-music.md) |
| T11, the pictures of all tales looked at again | [`progress/T11-pictures.md`](progress/T11-pictures.md) |
| T13 Little Red Riding Hood, longer | [`progress/T13.md`](progress/T13.md) |

**To do before T12:** the strict audit of the pictures, [`audit/pictures.md`](audit/pictures.md): 217 findings in packages, a file for every tale.

## The report of a task: `docs/progress/T00.md`
```md
# T00 Name of the task
Status: done            (or: not done, because ...)

## Done when
- [x] each line of the task, and how I checked it

## Not checked
- what I did not try, such as a real iPad, Safari, a child

## Seen beside it
- what else is wrong or could be better, not done
```
