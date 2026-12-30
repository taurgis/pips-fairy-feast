# T10 Start screen, name, icon and grown-ups corner

**Goal.** From the icon to the grown-ups corner the game stands beside the others of the series.
**Needs.** T04. May run beside T05 to T09.
**Read first.** `docs/design.md` sections 5 and 8. In the engine's how-to: "A game takes the start screen", "A game takes the page and the pictures", "A game takes the shared screens", "A game says how it is going", "A game takes the update bar". In Pip's Post: `tools/brand/art.mjs`, `docs/tasks/T20-name.md`.

## Steps
1. **Three proposals for name and icon,** in one picture, for the owner to choose from. The name: one letter becomes a thing of this game (a house with a lit window, a pumpkin lantern, a spoon, the wolf's ears). The icon: Pip with one thing of this game, on a ground that differs from all others. Seen small too, at 60 px, beside the other icons.
2. The start screen: Pip at the edge of the wood with what he has with him now. A tap on him, on the wolf behind the tree and on the door gets an answer. One large Play.
3. Everything that is made from the art: icons, launch pictures, the picture for sharing (`npm run images`).
4. Settings and grown-ups corner of the engine, same names and order as the others. New in it, under The game: the way of reading, "Keep all tales on this device" with its size, and "The voice is a computer voice" with what it is made from.
5. **How it is going:** which tales were read, how often in the last seven days, and one question to ask the child ("What did the wolf learn?"). Little text: tiles first.
6. Play time and breaks count per tale. A tale that was begun is always finished.
7. The privacy page (`tools/privacy/`), as in Pip's Post, true for this game. **Ask the owner** whether the same person may be named on it.
8. Offline, the update bar and installing, as in the other games.

## Done when
- [ ] The owner chose name and icon, and saw the start screen.
- [ ] Every screen at 320x568, 375x667, 667x375 and 1024x768, in Chromium and WebKit, without a finding of axe.
- [ ] "Keep all tales" was tried: afterwards all of them play without a connection.
- [ ] A new version shows itself with the bar, and never in the middle of a tale.
