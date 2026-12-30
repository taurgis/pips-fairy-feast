# T01 The project

**Goal.** An empty game that installs, passes all checks and is online, with the save and the shared code of the series in place.
**Needs.** Nothing.
**Read first.** `docs/architecture.md`. In pips-engine `docs/how-to.md`: "A game takes the engine", "A game takes the checks", "A game takes the test kit", "A game takes the save", "A game takes the platform and app parts", "A game looks at its screens".

## Steps
1. Put the game to copy from beside this one. It is for reading and copying only: never change it, never push to it.
   ```bash
   git clone https://github.com/taurgis/pips-post ../pips-post
   git -C ../pips-post checkout 727ba83331bf7e7578820983ad62661dd98709c1
   ```
2. Take over its scaffolding: `package.json` (another name, version 0.1.0, the same pins of packages and engine), `vite.config.js`, `tsconfig.json`, `.oxlintrc.json`, `.fallowrc.json`, `.githooks/`, `.github/workflows/deploy.yml`, `tools/` (the checks and `screens.mjs`), `tests/tooling/`, `tests/e2e/game.mjs`, `src/polyfills.js`, `public/THIRD_PARTY_NOTICES.txt`, `skills.json`. Take out all that belongs to sums, houses, letters and steps. `npm run deadcode` finds what is left.
3. The addresses: base `/pips-fairy-feast/`, manifest `id: '/pips-fairy-feast/'` with a relative scope, save key `pip-fairy-feast.v1`, `clientsClaim: true` and never `skipWaiting`.
4. Leave `docs/reference/` out of lint, types, dead code and tests.
5. The shared skill: `npx forward-nexus@3 update -y`.
6. The save (`docs/architecture.md`, section 5): `src/platform/store.js`, `src/app/state.js`, `src/app/merge-saves.js`, with tests: a save with odd things in it, two tabs that each read a tale.
7. The import rules of `docs/architecture.md`, section 3, in `tests/tooling/`.
8. One screen: Pip of the engine on a green floor, who answers a tap, with the name in plain letters. No design: T10 does that. The pictures for the icon and the launch screens are plain placeholders without the art of another game.
9. `npm run quick` for the commit hook, with `base: 'origin/develop'` ("A game takes the quick check").
10. Say to the owner what only they can do: Settings, Pages, Source: **GitHub Actions**; then Settings, Environments, `github-pages`: allow the branch `develop`. Go on meanwhile: without Pages the run stays green and publishes nothing.

## Do not
- No sum in front of the grown-ups corner of its own: the usual one of the engine is right here.
- No `npm update` or `npm audit fix`.

## Done when
- [ ] `npm run verify`, `npm run e2e` and `npm run screens` are green, here and on GitHub.
- [ ] Each import rule was given something it must refuse, and refused it.
- [ ] Nothing of Pip's Post is left in what is shipped (names, save key, pictures, texts).
- [ ] The empty game opens at its address, also without a connection after one visit; or the report says that Pages is not on yet.
