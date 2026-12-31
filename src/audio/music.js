/**
 * @file The music engine with a door in front of it. While the voice reads, the door is shut and nothing is
 * played; when it opens, the tune begins again. Both go softly.
 */

import { MusicEngine } from 'pips-engine/audio/music/engine.js';

/** How fast the music goes and comes (time constants, in seconds). */
const GOES = 0.3;
const COMES = 0.35;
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
    /** Since when the door is shut (s), or null. @type {number | null} */
    this.shutAt = null;
    /** How often each tune was begun. @type {Record<string, number>} */
    this.begun = {};
  }

  /** The second time a tune begins with its variation, and so by turns. @param {{ id: string }} theme */
  startBar({ id }) {
    const times = this.begun[id] ?? 0;
    this.begun[id] = times + 1;
    return times % 2 ? 8 : 0;
  }

  /** @param {boolean} shut */
  hush(shut) {
    if (shut === (this.shutAt !== null)) return;
    const now = this.ctx.currentTime;
    if (!shut && now - this.shutAt > GONE) this.restart();
    this.shutAt = shut ? now : null;
    this.door.gain.setTargetAtTime(shut ? 0 : 1, now, shut ? GOES : COMES);
  }

  /** @param {number} step @param {number} time */
  onStep(step, time) {
    if (this.pendingTheme && step % BEAT === 0) this.restart();
    // A new tune starts behind the door too: then its notes are built before it is heard.
    if (this.shutAt !== null && time - this.shutAt > GONE && this.song && !this.pendingTheme) return;
    super.onStep(step, time);
  }
}
