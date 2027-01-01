/**
 * @file The types that the parts share. Code from Pip's Post and the other Pip games (MIT).
 */

/** How a tale is read: read to me, read myself, or in the evening. @typedef {'aloud'|'self'|'evening'} Way */

/** Where the child stopped: a tale and the number of its page, from 0. @typedef {{ tale: string, page: number }} At */

/** A sentence: who says it, and its message key. @typedef {[who: string, key: string]} Line */

/**
 * A game on a page. It starts when sentence `after` has been read (-1: before the first), and the story waits for it.
 * With `says`, the sentences after it are read one at a time, one for each thing the child does; after
 * the last of them the story waits again until the game is over. `after: -1`: the game comes before the
 * first sentence. A game that lets the child choose the order says with every step which sentences to read
 * (`Act.say`), and `next` is then the sentence the story goes on with.
 * @typedef {{ after: number, run: string, says?: number, next?: number }} PageAct
 */

/**
 * `linger`: seconds the page stays after the last word, when what happens takes longer than usual.
 * `cuts`: the sentences with which a new part of the text begins, for a page that its number of words would
 * not cut well. @typedef {{ id?: string, place: string, lines: Line[], act?: PageAct, linger?: number, cuts?: number[] }} Page
 */

/** `gives`: what Pip has after it. `needs`: what he brings along. @typedef {{ id: string, pages: Page[], gives: string, needs: string|null }} Tale */

/**
 * The voice of one page, in seconds from the start of its sound: when every word and every sentence
 * starts and ends, and how loud it is 25 times a second, from 0 to 9.
 * @typedef {{ words: number[][], lines: number[][], loud: string }} VoicePage
 */

/**
 * What a game shows without words: the places that may be touched now, as circles on the picture in CSS
 * pixels (the hand starts on the first), what a finger does there, where a drag goes, and a point it bows through.
 * `path` is instead the whole way, for more than one bend: all the way round.
 * @typedef {{ kind: 'tap'|'hold'|'drag', at: { x: number, y: number, r: number }[], to?: { x: number, y: number },
 *   via?: { x: number, y: number }, path?: { x: number, y: number }[] }} Coach
 */

/**
 * A game: an act of the story with several hands on it. The finger (`touch`), a key or button
 * (`step`) and the story itself (`byItself`) all drive the same act. `help` shows what to do.
 * `touch` gets every point of a finger on the picture, `down` on the first of a touch, and says whether
 * it was meant for the game. `lift`, for a game that needs it: the finger left the picture. `steps` counts
 * what the story waited for, `done` when nothing is left. `coach` says what to show now, or null. `tune`: the
 * game makes music of its own, so the tale's tune is not there. `quiet`: the arrow to the next part does
 * not beckon while this game is on, because the game is waited for and not the words.
 * @typedef {{ start(): void, touch(x: number, y: number, down: boolean): boolean, lift?(): void, step(): void,
 *   help(): void, coach?(): Coach|null, readonly tune?: boolean, readonly quiet?: boolean, byItself(): void, update(dt: number): void, readonly steps: number,
 *   readonly done: boolean, stop(): void, readonly say?: readonly [number, number]|null }} Act
 */

export {};
