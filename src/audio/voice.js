/**
 * @file The voice that reads: one sound file for each page, in one audio element, because iOS only lets
 * an element play that a finger started once. While it plays, the other sounds step back.
 */

import { speechBus } from 'pips-engine/audio/speech-bus.js';

/** A moment of silence, which a finger plays once: iOS then lets the element play later, also after a walk. */
const SILENCE = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=';
/** The sound is heard a little before its time says so. */
const AHEAD = 0.04;
/** A tapped word starts a little early and ends a little late. */
const BEFORE = 0.03;
const AFTER = 0.06;

/**
 * @param {{ onEnded(): void, onFail(): void }} on
 * @param {() => any} [make] a stand-in for a test
 */
export function createVoice({ onEnded, onFail }, make = () => new window.Audio()) {
  const audio = make();
  audio.preload = 'auto';
  let url = '';
  /** Where a single tapped word ends, or 0 while the page is read. */
  let stopAt = 0;
  /** Where to jump to as soon as the file says how long it is. */
  let seek = null;
  /** Whether it should be playing: a play that was broken off by a pause is not a failure. */
  let wanted = false;
  /** Where the reading stood when something is said on the side. @type {{ url: string, at: number }|null} */
  let before = null;

  const speaking = () => speechBus.set(wanted && !audio.ended);

  function jump() {
    if (seek === null || audio.readyState < 1) return;
    audio.currentTime = seek;
    seek = null;
  }

  audio.addEventListener('loadedmetadata', jump);
  audio.addEventListener('ended', () => {
    wanted = false;
    speaking();
    if (before) restore();
    else if (!stopAt) onEnded();
  });
  audio.addEventListener('error', () => {
    if (!url) return;
    wanted = false;
    speaking();
    // A side remark that could not be loaded is only left out.
    if (before) return restore();
    url = '';
    onFail();
  });

  /** Back to the page, where the reading stood. */
  function restore() {
    if (!before) return;
    const { url: file, at } = before;
    before = null;
    url = file;
    seek = at;
    audio.src = file;
    audio.load();
  }

  function start() {
    wanted = true;
    speaking();
    audio.play()?.catch?.((error) => {
      // A pause or a new page broke it off: that is how it should be.
      if (!wanted || error?.name === 'AbortError') return;
      wanted = false;
      speaking();
      onFail();
    });
  }

  function play() {
    restore();
    start();
  }

  function pause() {
    wanted = false;
    audio.pause();
    speaking();
    restore();
  }

  function load(next) {
    before = null;
    pause();
    stopAt = 0;
    seek = 0;
    if (url === next) return jump();
    url = next;
    audio.src = next;
    return audio.load();
  }

  /** To be called from a tap, before anything is fetched. */
  function prime() {
    if (url) return;
    audio.src = SILENCE;
    audio.play()?.catch?.(() => {});
    audio.pause();
  }

  return {
    load,
    play,
    pause,
    /**
     * Says a short file of its own while the page waits, and stands where it was again after it. Nothing is
     * said when the page is being read. @param {string} file
     */
    aside(file) {
      if (!url || (wanted && !before)) return;
      if (!before) before = { url, at: seek ?? audio.currentTime };
      url = file;
      stopAt = 0;
      seek = null;
      audio.src = file;
      audio.load();
      start();
    },
    /** To another moment of the page it has. @param {number} to seconds */
    skip(to) {
      restore();
      stopAt = 0;
      seek = to;
      jump();
    },
    prime,
    /** Only one word, from `from` to `to` seconds in the file of a page. */
    word(file, from, to) {
      if (url === file) pause();
      else load(file);
      stopAt = to + AFTER;
      seek = Math.max(0, from - BEFORE);
      jump();
      play();
    },
    /** To be asked every frame: ends a tapped word. */
    update() {
      if (!stopAt || !wanted || audio.currentTime < stopAt) return false;
      pause();
      return true;
    },
    set muted(value) {
      audio.muted = value;
    },
    set volume(value) {
      audio.volume = value;
    },
    get playing() {
      // A side remark is not where the story is.
      return !before && wanted && !audio.paused;
    },
    /** It was on its way through a page and can go on. */
    get halfway() {
      return !before && !stopAt && seek === null && audio.currentTime > 0 && !audio.ended;
    },
    /** Where the sound is, in seconds. */
    get time() {
      return audio.currentTime + AHEAD;
    },
  };
}
