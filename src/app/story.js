/**
 * @file One tale being told: it joins where the story is (core/reader.js), the stage, the voice and
 * the book, and hands a finger or a key to the game of the page.
 */

import { loudAt, lineAt } from '../core/clock.js';
import { createReader } from '../core/reader.js';
import { getLocale, t } from '../i18n/index.js';

/** After the last word of the last page the buttons come, when a voice or the evening turns the pages. */
const END_AFTER = 4;
/** The voice has to be silent this long before the tune comes up, so that it does not swell between two sentences. */
const TUNE_AFTER = 1.2;

/**
 * @param {Object} parts
 * @param {Pick<typeof import('../tales/red/index.js'), 'tale'|'voiceOf'> & {
 *   createSet(theatre: any, sound: (name: string) => void, kept?: { face: number[], read: string[],
 *     keep(face: number[]): void, beat(): { since: number, long: number } | null, aside(file: string): void }, voiced?: () => boolean):
 *     ReturnType<typeof import('../tales/red/index.js').createSet> }} parts.book the tale; `kept` is what a
 *   game of it may leave in the save, who was met, and the beat
 * @param {any} parts.theatre the theatre of this tale's own stage
 * @param {ReturnType<typeof import('../ui/book/index.js').createBook>} parts.ui
 * @param {{ unlock(): void, sfx(name: string): void, music(loud: 'full'|'soft'|'off'): void,
 *   beat?(): { since: number, long: number } | null }} parts.audio
 * @param {ReturnType<typeof import('../audio/voice.js').createVoice>} parts.voice one for all tales: iOS only
 *   lets an element play that a finger started once
 * @param {ReturnType<typeof import('./state.js').createState>} parts.state
 * @param {() => void} [parts.onEnd] the tale came to its end
 */
export function createStory({ book, theatre, ui, audio, voice, state, onEnd = () => {} }) {
  const { tale } = book;
  const set = book.createSet(theatre, (name) => audio.sfx(name), {
    get face() {
      return state.save.face;
    },
    get read() {
      return state.save.read;
    },
    beat: () => audio.beat?.() ?? null,
    /** Something said beside the reading, by the same voice. Not for who reads alone. */
    aside: (file) => {
      if (reader.voiced && !paused) voice.aside(file);
    },
    keep: (face) => state.faced(face),
  }, () => reader.voiced);
  const sentences = (page) => tale.pages[page].lines.map(([, key]) => t(key));
  const written = (page) => Object.assign(
    tale.pages[page].lines.map(([who, key]) => /** @type {[string, string]} */ ([who, t(key)])),
    { cuts: tale.pages[page].cuts },
  );
  const voiceOf = (page) => book.voiceOf(page, getLocale());
  const last = tale.pages.length - 1;
  /** 'story' or 'end'; 'away' while another screen is up. */
  let screen = 'away';
  let act = null;
  /** Somebody stopped the voice; it waits until they ask. */
  let paused = false;
  /** Seconds until the end comes by itself, or 0. */
  let ending = 0;
  /** The story stands still until the next part of the page is shown. */
  let waiting = false;
  /** Seconds until the tune of the tale may come up. */
  let tuneIn = TUNE_AFTER;

  const who = () => tale.pages[reader.page].lines[reader.line]?.[0];

  const reader = createReader({ tale, sentences }, {
    line: (i, seconds) => {
      ui.follow(i, reader.way !== 'self');
      set.say(tale.pages[reader.page].lines[i][0], seconds);
    },
    word: (i) => ui.light(i),
    hold: () => voice.pause(),
    go: () => {
      if (reader.voiced && !paused) voice.play();
    },
    seek: (to) => {
      if (reader.voiced) voice.skip(to);
    },
    act: (run) => {
      act = set.start(run);
      // Once the camera has found the game, the hand shows it.
      showIn = 0.9;
    },
    help: () => {
      act?.help();
      showIn = 0.01;
    },
    itself: () => act?.byItself(),
    read: () => {
      ui.ready();
      if (reader.page !== last) return;
      state.finished(tale.id);
      if (reader.way !== 'self') ending = END_AFTER;
    },
    turn: () => {
      audio.sfx('turn');
      open(reader.page + 1, reader.way);
    },
  });

  /** Seconds until the hand shows the game, or 0. */
  let showIn = 0;

  /** Rings round what may be touched, and the hand when it is time. @param {number} dt */
  function guide(dt) {
    const coach = ui.coach;
    const what = screen === 'story' && act && !act.done ? act.coach?.() : null;
    if (!what) {
      coach?.hide();
      return;
    }
    const box = theatre.engine.canvas.getBoundingClientRect();
    const onPage = (p) => ({ ...p, x: p.x + box.left, y: p.y + box.top });
    coach?.calm(theatre.calm);
    coach?.rings(what.at.map(onPage));
    if (showIn > 0) {
      showIn -= dt;
      if (showIn <= 0) coach?.show({ kind: what.kind, from: onPage(what.at[0]), to: what.to && onPage(what.to), via: what.via && onPage(what.via), path: what.path?.map(onPage) }, theatre.calm);
    }
  }

  /**
   * The tune comes up in a game and after the last word. While the voice reads, or the child or somebody
   * beside it, it goes on very softly. A game with music of its own has it to itself. @param {number} dt
   */
  function tune(dt) {
    const game = act && !act.done;
    const playing = reader.holding && game;
    const over = screen === 'end' || (reader.read && reader.page === last);
    tuneIn = !voice.playing && (playing || over) ? tuneIn - dt : TUNE_AFTER;
    if (game && act.tune) audio.music('off');
    else audio.music(tuneIn > 0 ? 'soft' : 'full');
  }

  /** @param {number} page @param {import('../contracts.js').Way} way */
  function open(page, way) {
    screen = 'story';
    act = null;
    paused = false;
    ending = 0;
    waiting = false;
    const heard = way === 'self' ? null : voiceOf(page);
    reader.open(page, way, heard?.times ?? null);
    ui.screen('story');
    ui.anew(false);
    set.open(page, reader.times);
    // After the picture was built: the arrows of the new page rest from the moment a child can see it.
    ui.page({ lines: written(page), all: tale.pages.map((_, i) => written(i)), index: page, voiced: Boolean(voiceOf(page)) });
    if (heard) {
      voice.load(heard.url);
      voice.play();
    } else voice.pause();
    state.stoppedAt(tale.id, page);
  }

  function end() {
    screen = 'end';
    ending = 0;
    voice.pause();
    ui.screen('end');
    onEnd();
  }

  return {
    set,
    /**
     * Opens the tale at `page`; a tale that was left half-way offers to begin again.
     * @param {import('../contracts.js').Way} way @param {number} page
     */
    start(way, page = 0) {
      audio.unlock();
      voice.muted = state.save.muted;
      open(page, way);
      ui.anew(page > 0);
    },
    /** Another screen comes up: everything waits, and nothing is lost. */
    leave() {
      screen = 'away';
      act = null;
      ui.coach?.hide();
      ending = 0;
      voice.pause();
    },
    /** The voice came to the end of its page, or could not be played. */
    voiceEnded: () => reader.voiceEnded(),
    voiceFailed: () => reader.silence(),
    /** The way on from this page, or to the end. */
    next() {
      audio.sfx('turn');
      if (screen !== 'story' || ui.more()) return;
      if (reader.page < last) open(reader.page + 1, reader.way);
      else end();
    },
    back() {
      if (screen !== 'story') return;
      if (ui.less()) audio.sfx('turn');
      else if (reader.page > 0) {
        audio.sfx('turn');
        open(reader.page - 1, reader.way);
      }
    },
    again() {
      open(0, state.save.way);
    },
    /** The button that reads or stops. */
    play() {
      if (voice.playing) {
        paused = true;
        voice.pause();
        return;
      }
      paused = false;
      // While a game is waited for, the voice goes on when the game is done.
      if (reader.voiced && reader.holding) return;
      if (reader.voiced && voice.halfway) voice.play();
      else open(reader.page, 'aloud');
    },
    /** One tapped word is said, and the reading stops. @param {number} i */
    word(i) {
      const heard = voiceOf(reader.page);
      const time = heard?.times.words[i];
      if (!time) return;
      audio.unlock();
      reader.silence();
      voice.word(heard.url, time[0], time[1]);
      ui.light(i);
    },
    /**
     * A finger on the picture. Says what answered, or null.
     * @param {number} x @param {number} y @param {boolean} down
     */
    touch(x, y, down) {
      const what = set.touch(x, y, down);
      if (what === 'game') {
        reader.touched();
        ui.coach?.still();
        showIn = 0;
      }
      return what;
    },
    /** The finger left the picture: a game that holds something lets go. */
    lift() {
      act?.lift?.();
    },
    /** A key does what the game asks for. Says whether there was a game. */
    step() {
      if (!act || act.done || screen !== 'story') return false;
      act.step();
      reader.touched();
      ui.coach?.still();
      showIn = 0;
      return true;
    },
    /** The window goes out of sight: the voice waits and nothing is lost. */
    hide() {
      if (!voice.playing) return;
      paused = true;
      voice.pause();
    },
    /** @param {number} dt */
    update(dt) {
      if (screen === 'away') return;
      if (voice.update()) ui.light(-1);
      if (screen === 'story') {
        if (act) reader.acted(act);
        // Who reads alone turns the words; the picture waits for them, a game with it.
        const next = reader.way === 'self' ? ui.unseen() : null;
        const until = next === null ? Infinity : reader.times.lines[next - 1][1];
        reader.tick(dt, voice.playing ? voice.time : null, until);
        waiting = !reader.holding && reader.at >= until;
        // A game that is all in the hands is not interrupted by the arrow.
        if (waiting && !(act?.quiet && !act.done)) ui.ready();
        const speaker = who();
        if (voice.playing && reader.voiced && speaker && lineAt(reader.times.lines, reader.at) >= 0) {
          set.loud(speaker, loudAt(reader.times.loud, reader.at));
        }
        if (ending > 0) {
          ending -= dt;
          if (ending <= 0) end();
        }
      }
      tune(dt);
      ui.playing(voice.playing);
      // Behind the end buttons the night goes on.
      set.update(dt, screen === 'end' ? Infinity : reader.at);
      guide(dt);
    },
    /** For tests and films. */
    get state() {
      return { screen, page: reader.page, at: reader.at, line: reader.line, holding: reader.holding, read: reader.read, waiting, game: Boolean(act && !act.done) };
    },
  };
}
