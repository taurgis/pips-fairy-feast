# Working on Pip's Fairy Feast

A book of six fairy tales that moves and is read aloud, for children of about 5 to 8. Read [`START-HERE.md`](START-HERE.md) first. Work goes by the tasks of [`docs/plan.md`](docs/plan.md), each with its own file in `docs/tasks/`. Read this file, then that task, then what the task names. These rules hold for every agent and every model.

## The engine
Much of the code comes from [pips-engine](https://github.com/taurgis/pips-engine), which the Pip games share; `package.json` pins the commit. The skill `using-pips-engine` (in `.agents/skills/`, and in `.claude/skills/` for Claude Code; T01 installs it) says what comes from it and where a change belongs: read it before you touch anything that imports from `pips-engine`. **When the engine has it, take it:** never write or copy it here. Never edit `node_modules/`, and move the pin only when a task says so.

The skill is installed from the engine with [forward-nexus](https://www.npmjs.com/package/forward-nexus): do not edit it here. `npx forward-nexus@3 update -y` takes the newest text.

## The game in four lines
- A wood with six houses. Tap one, and Pip trots there: a fairy tale begins.
- Twelve or thirteen pages, read aloud, with the words lighting up. Seven to eleven times the child does what the story does.
- What Pip is given at the end is needed in the next tale. The same wolf learns, tale by tale, to ask.
- The last tale is the feast. Everybody whose tale was read sits at the table, and then the wood goes to sleep.

## Rules that are never negotiable
1. No ads, tracking, accounts, purchases, or runtime requests to other servers. This game has no crash reports either.
2. No timers, lives, streaks, "come back tomorrow", stars or points. Nothing can fail. A lasting reward comes only for a whole tale or the feast.
3. **The story comes first.** A game in it asks for what the story does at that moment, takes about ten seconds, and moves the story on. It is fun at every touch, looks good, and a child sees what to do without reading ([`docs/games/README.md`](docs/games/README.md)). No loose memory, jigsaw or seek-and-find games. When in doubt, leave it out.
4. **Close to the old tale, and nobody comes to harm.** The owner chose: swallowed, and out again whole. No blood, no wound, no pain, nobody dies, nobody is only bad. Every tale ends calmly, with everybody asleep (`docs/tales.md`).
5. **Own words, from old sources.** Nothing that comes from a film: no known dress, song or name of a side figure.
6. Colour is never the only signal. A finger never has to aim.
7. Runs on Safari/iOS 15 and an iPad Air 2. See the budgets in `docs/architecture.md`.
8. **Every animal moves like the real one,** never like a statue that slides. Look up how it moves before you make it. Nobody passes through anybody or anything. With a calm version. Movement is fluid and models are beautiful, in the tales and in the games: [`docs/motion.md`](docs/motion.md) says what that asks and how it is measured.
9. `src/core/` and `src/shared/` import no DOM, no Three.js and no `Math.random()`.
10. Only `src/platform/store.js` touches `localStorage`. Never call `localStorage.clear()`: the other Pip games live on the same origin.
11. Every text on screen is a message key, in all sixteen languages when the game is finished. Every page says `translate="no"` and has `<meta name="google" content="notranslate">`.
12. **The owner reads the text of a tale before its voice is made, and hears the voice before it goes online.**
13. The voice is a computer voice, and the game says so. Only voices that `docs/voice.md` allows.

## This repository is public
- No names or addresses of people, no links to conversations, projects or private files, in code, documents, commits or comments. The only names are the author in `LICENSE`, the attribution lines of a commit, and the person responsible on the privacy page. That one is the owner's own choice: take over what stands in `tools/privacy/page.html` of Pip's Penguins only when the owner says so, and put it nowhere else.
- A commit message ends with its `Co-Authored-By:` line and nothing after it. No link to a session, also when your tools propose one. Look at `git log -1` before you push.
- No doubts about names or brands. Put such a question to the owner.
- No recordings, downloaded models or pictures of others. The one exception is the voice, as `docs/voice.md` describes it.
- If the game uses tunes that came from AI-made tracks, as the other games do, README and `THIRD_PARTY_NOTICES.txt` say so.

## How we work
- `src/contracts.js` leads. If the contract is wrong, change it in a small commit of its own, before the code that uses it.
- **Everything of one tale lives in `src/tales/<tale>/`** (`docs/architecture.md`, section 3), and nothing else knows it. So several tales can be built side by side.
- Each feature keeps its own CSS file and its own messages file. There is no shared stylesheet to append to.
- Keep files under 400 lines. Split by responsibility before you pass that.
- What two games could share belongs in pips-engine, by a pull request there. The engine never names a game.
- Name the files in `git add`; do not use `git add -A`.
- Start commit messages with what they are about: `T03: ...`, `pigs: ...`.

## Style of the code
- Plain ES modules with JSDoc types. No TypeScript files, no framework, no new packages.
- English in code, comments and documents. The trial in `docs/reference/` is in Dutch: translate names and comments when you take something over.
- A comment says why, in one or two short sentences. A file starts with `/** @file ... */`.
- One statement a line. The trial has very long lines; do not take that over.
- `el(tag, props, children)` of `ui/base/dom.js` makes the page. Never put a text that did not come from this code in `innerHTML`.
- Buttons have a `data-key`; browser tests find them by it, never by their text.

## Which branch
- **Until the game is finished: push to `develop`, no pull requests.** Small pushes, each leaving the game working. Rebase on the newest `origin/develop` first, and run `npm run verify`.
- When it is finished (task T12), everything goes to `main`, and from then on every change goes through a pull request to `main`. T12 changes this section, the workflow and the `github-pages` environment along with it.
- `main` holds only the plan until then. Leave it alone, and do not make `develop` the default branch.
- Never force-push `develop` or `main`, and never rewrite a commit that is on them.

## Before you call a change done
- `npm run verify` is green. Never skip, weaken or delete a test to get there.
- If you changed a screen, the wood, a tale or `app/`, `npm run e2e` and `npm run screens` are green too.
- Look at it in the real game (`npm run dev`), at 320x568, 375x667, 667x375 and 1024x768. **For anything that moves, look at a row of pictures of the whole movement.** Show pictures in your conversation, not in the repository.
- State what you did not check. A phone-sized browser is not a phone, draw calls are not frames per second, a speech recogniser is not an ear, and a simulated child is not a child.
- Update the document your change makes wrong, in the same push.
