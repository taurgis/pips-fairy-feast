/**
 * @file The types that the parts share. Code from Pip's Post and the other Pip games (MIT).
 */

/** How a tale is read: read to me, read myself, or in the evening. @typedef {'aloud'|'self'|'evening'} Way */

/** Where the child stopped: a tale and the number of its page, from 0. @typedef {{ tale: string, page: number }} At */

/** A sentence: who says it, and its message key. @typedef {[who: string, key: string]} Line */

/**
 * A game on a page. It starts when sentence `after` has been read, and the story waits for it.
 * With `says`, the sentences after it are read one at a time, one for each thing the child does.
 * @typedef {{ after: number, run: string, says?: number }} PageAct
 */

/**
 * `linger`: seconds the page stays after the last word, when what happens takes longer than usual.
 * @typedef {{ place: string, lines: Line[], act?: PageAct, linger?: number }} Page
 */

/** `gives`: what Pip has after it. `needs`: what he brings along. @typedef {{ id: string, pages: Page[], gives: string, needs: string|null }} Tale */

/**
 * The voice of one page, in seconds from the start of its sound: when every word and every sentence
 * starts and ends, and how loud it is 25 times a second, from 0 to 9.
 * @typedef {{ words: number[][], lines: number[][], loud: string }} VoicePage
 */

/**
 * A game: an act of the story with several hands on it. The finger (`touch`), a key or button
 * (`step`) and the story itself (`byItself`) all drive the same act. `help` shows what to do.
 * `touch` gets every point of a finger on the picture, `down` on the first of a touch, and says whether
 * it was meant for the game. `steps` counts what the story waited for, `done` when nothing is left.
 * @typedef {{ start(): void, touch(x: number, y: number, down: boolean): boolean, step(): void,
 *   help(): void, byItself(): void, update(dt: number): void, readonly steps: number,
 *   readonly done: boolean, stop(): void }} Act
 */

export {};
