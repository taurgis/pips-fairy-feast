/**
 * @file The music engine with a door in front of it. While the voice reads, the door is nearly shut and the
 * tune goes on very softly; shut altogether, nothing is played, and the tune begins again when it opens.
 */

import { MusicEngine } from 'pips-engine/audio/music/engine.js';
import { DUCK_UNDER_SPEECH } from 'pips-engine/audio/mixer.js';

/** @typedef {'full'|'soft'|'off'} Loud how loud the tune is: by itself, under the reading, or not there */

/** What is left of the tune under the reading: about 17 dB below the voice, which has to stay clear. */
const SOFT = 0.1;
/** How fast the music goes and comes, and how fast the mix turns it down under a voice (time constants, s). */
const GOES = 0.3;
const COMES = 0.35;
const MIX = 0.05;
/** After this long behind a shut door nothing is heard any more, and no note is made. */
const GONE = 2.5;
/** Steps in a beat: a tune that was asked for waits for the beat, not for the bar. */
const BEAT = 4;

export class TaleMusic extends MusicEngine {
  /**
   * @param {any} ctx
   * @param {any} graph
   * @param {ConstructorParameters<typeof MusicEngine>[2]} options
   */
  constructor(ctx, graph, options) {
    const door = ctx.createGain();
    door.connect(graph.musicIn);
    super(ctx, { ...graph, musicIn: door }, options);
    this.door = door;
    /** @type {Loud} */
    this.loud = 'full';
    /** While a voice speaks, the mix itself has turned the music down. */
    this.speaking = false;
    /** Since when the door is shut (s), or null. @type {number | null} */
    this.shutAt = null;
    /** How often each tune was begun. @type {Record<string, number>} */
    this.begun = {};
    /** When the last beat of the tune was, and how long one takes (s). @type {{ at: number, long: number } | null} */
    this.pulse = null;
  }

  /** Where the tune is in its beat, for what is done in time with it; null while there is no tune. */
  beat() {
    if (!this.pulse || this.loud === 'off') return null;
    const since = (((this.ctx.currentTime - this.pulse.at) % this.pulse.long) + this.pulse.long) % this.pulse.long;
    return { since, long: this.pulse.long };
  }

  /** The second time a tune begins with its variation, and so by turns. @param {{ id: string }} theme */
  startBar({ id }) {
    const times = this.begun[id] ?? 0;
    this.begun[id] = times + 1;
    return times % 2 ? 8 : 0;
  }

  /** Soft is as soft between two pages as under the voice, where the mix takes its part. @param {number} seconds */
  turn(seconds) {
    const level = { full: 1, soft: this.speaking ? SOFT / DUCK_UNDER_SPEECH : SOFT, off: 0 }[this.loud];
    this.door.gain.setTargetAtTime(level, this.ctx.currentTime, seconds);
  }

  /** @param {Loud} loud */
  play(loud) {
    if (loud === this.loud) return;
    const now = this.ctx.currentTime;
    const comes = loud === 'full' || this.loud === 'off';
    if (this.shutAt !== null && now - this.shutAt > GONE) this.restart();
    this.loud = loud;
    this.shutAt = loud === 'off' ? now : null;
    this.turn(comes ? COMES : GOES);
  }

  /** @param {boolean} speaking */
  under(speaking) {
    this.speaking = speaking;
    this.turn(MIX);
  }

  /** @param {number} step @param {number} time */
  onStep(step, time) {
    if (this.pendingTheme && step % BEAT === 0) this.restart();
    if (step % BEAT === 0) {
      const gone = this.pulse ? time - this.pulse.at : 0;
      // A pause is no beat: only what could be one counts as its length.
      this.pulse = { at: time, long: gone > 0.2 && gone < 1.2 ? gone : (this.pulse?.long ?? 60 / 176) };
    }
    // A new tune starts behind the door too: then its notes are built before it is heard.
    if (this.shutAt !== null && time - this.shutAt > GONE && this.song && !this.pendingTheme) return;
    super.onStep(step, time);
  }
}
