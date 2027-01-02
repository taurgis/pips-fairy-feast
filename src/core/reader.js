/**
 * @file Where the story is: which page, which sentence, whether it waits for a game, and when the page
 * turns. It gets the time handed in and never looks at the picture.
 */

import { estimate, lineAt, restAfter, wordAt } from './clock.js';

/** Who does nothing in a game is shown it, again and again, and after longer Pip does it himself. */
export const HELP_AFTER = 6;
export const ITSELF_AFTER = 15;
/** The things after his first follow this soon, for as long as nobody touches: a child who watches is not kept waiting. */
export const NEXT_AFTER = 2.5;
/** How long after the last word a page turns by itself. */
export const TURN_AFTER = 2.2;

/**
 * What the story asks of the rest.
 * @typedef {Object} ReaderEvents
 * @property {(line: number, seconds: number) => void} line a sentence begins and lasts this long
 * @property {(word: number) => void} word the word to light, or -1
 * @property {() => void} hold the voice waits
 * @property {() => void} go the voice goes on
 * @property {(seconds: number) => void} [seek] the story jumps there: a game told the sentences out of order
 * @property {(run: string) => void} act a game starts
 * @property {() => void} help show what to do
 * @property {() => void} itself do the next thing of the game without the child
 * @property {() => void} read everything on this page was read
 * @property {() => void} turn the page turns by itself
 */

/**
 * @param {Object} story
 * @param {import('../contracts.js').Tale} story.tale
 * @param {(page: number) => string[]} story.sentences the sentences of a page, in words
 * @param {ReaderEvents} on
 */
export function createReader({ tale, sentences }, on) {
  /** @type {import('../contracts.js').Way} */
  let way = 'aloud';
  let page = 0;
  /** Seconds into the story of this page. It stands still while a game is waited for. */
  let at = 0;
  let times = estimate([]);
  /** Whether the voice tells this page. */
  let voiced = false;
  let ended = false;
  let line = -1;
  let word = -1;
  /** The game of this page, while it is not over. */
  let act = null;
  let started = false;
  let holding = false;
  let released = 0;
  let idle = 0;
  /** How often the game was shown since the last thing was done. */
  let helps = 0;
  /** Pip did the last thing of this game: he goes on by himself until somebody touches. */
  let alone = false;
  let read = false;
  let turnIn = 0;
  /** The last sentence of what the game told last, when it chooses which. @type {number|null} */
  let picked = null;
  /** Where the story goes on after a game that told its sentences in another order. @type {{ at: number, to: number }|null} */
  let onward = null;

  const sentenceTimes = () => times.lines;
  /** When the voice waits for the game. Before the first sentence, for `after: -1`. */
  const holdAt = () => {
    const last = picked ?? act.after + released;
    return last < 0 ? Math.max(0, sentenceTimes()[0][0] - 0.05) : restAfter(times, last);
  };

  /** To the start of sentence `n`, forwards or back. */
  function jump(n) {
    at = Math.max(0, sentenceTimes()[n][0] - 0.05);
    on.seek?.(at);
  }

  /** @param {number} next */
  function light(next) {
    if (next === word) return;
    word = next;
    on.word(next);
  }

  function resume() {
    if (!holding) return;
    holding = false;
    on.go();
  }

  /** The game reports how far it is: `steps` things were done, and `done` when nothing is left. */
  function acted({ steps, done, say }) {
    if (!act || !started) return;
    const says = act.says ?? 0;
    const next = Math.min(steps, says);
    if (next > released) {
      released = next;
      idle = 0;
      helps = 0;
      if (say) {
        picked = say[1];
        jump(say[0]);
      }
      resume();
    }
    if (done && released === says) {
      // A game that chose its own order hands on to the sentence that follows all of them.
      if (picked !== null && act.next !== undefined && picked !== act.next - 1) onward = { at: restAfter(times, picked), to: act.next };
      act = null;
      resume();
    }
  }

  /** @param {number} dt */
  function wait(dt) {
    idle += dt;
    if (way === 'evening') {
      // In the evening the story does the game itself, at its own pace.
      if (idle >= 0.8) {
        idle = 0;
        on.itself();
      }
      return;
    }
    const after = alone ? NEXT_AFTER : ITSELF_AFTER;
    if (idle >= HELP_AFTER * (helps + 1) && idle < after) {
      helps += 1;
      on.help();
    }
    if (idle >= after) {
      idle = 0;
      helps = 0;
      alone = true;
      on.itself();
    }
  }

  /** @param {number} dt */
  function finish(dt) {
    const last = sentenceTimes().at(-1);
    if (!read && !act && (!last || at >= last[1]) && (!voiced || ended)) {
      read = true;
      turnIn = tale.pages[page].linger ?? TURN_AFTER;
      on.read();
      return;
    }
    if (!read || way === 'self' || turnIn <= 0) return;
    turnIn -= dt;
    if (turnIn <= 0 && page < tale.pages.length - 1) on.turn();
  }

  return {
    get page() { return page; },
    get way() { return way; },
    get at() { return at; },
    get line() { return line; },
    get holding() { return holding; },
    get read() { return read; },
    get voiced() { return voiced; },
    /** When every sentence of this page starts and ends. */
    get times() { return times; },
    /**
     * @param {number} next the page
     * @param {import('../contracts.js').Way} how
     * @param {import('../contracts.js').VoicePage|null} voice null: nobody reads it aloud
     */
    open(next, how, voice) {
      page = next;
      way = how;
      voiced = Boolean(voice) && how !== 'self';
      times = voiced ? /** @type {import('../contracts.js').VoicePage} */ (voice) : estimate(sentences(next));
      at = 0;
      ended = false;
      line = -1;
      word = -1;
      act = tale.pages[next].act ?? null;
      started = false;
      holding = false;
      released = 0;
      picked = null;
      onward = null;
      idle = 0;
      helps = 0;
      alone = false;
      read = false;
      turnIn = 0;
    },
    /** The voice stopped for good, because of a tapped word or because it could not play. */
    silence() {
      voiced = false;
      turnIn = 0;
      way = 'self';
      light(-1);
    },
    /** The sound of this page has ended. */
    voiceEnded() {
      ended = true;
      light(-1);
    },
    /**
     * @param {number} dt
     * @param {number|null} heard where the sound of the voice is, or null when it does not play
     * @param {number} [until] who reads alone is waited for here: the story does not run ahead of the words
     *   that are shown
     */
    tick(dt, heard, until = Infinity) {
      if (!holding) {
        if (voiced && !ended) at = heard ?? at;
        else at = Math.max(at, Math.min(at + dt, until));
      }
      if (onward && at >= onward.at) {
        const { to } = onward;
        onward = null;
        jump(to);
      }
      if (act && !started && at >= holdAt()) {
        started = true;
        holding = true;
        on.hold();
        on.act(act.run);
        // Again after the last one, while the game is not over: who stops half-way is still helped.
      } else if (act && started && !holding && released <= (act.says ?? 0) && at >= holdAt()) {
        holding = true;
        light(-1);
        on.hold();
      }
      if (holding) wait(dt);
      else {
        const now = lineAt(sentenceTimes(), at);
        if (now >= 0 && now !== line) {
          line = now;
          on.line(now, sentenceTimes()[now][1] - at);
        }
        if (voiced && !ended && heard !== null) light(wordAt(times.words, at));
      }
      finish(dt);
    },
    acted,
    /** The child touched the game: Pip waits again. */
    touched() {
      idle = 0;
      helps = 0;
      alone = false;
    },
  };
}
