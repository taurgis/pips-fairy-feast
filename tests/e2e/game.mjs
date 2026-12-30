/**
 * What the browser tests share: the built game on a fresh device. The server, the browser and the record
 * of what went wrong are pips-engine's test kit. Buttons are found by their `data-key`, never by their text.
 * PIP_SHOTS=<folder> keeps pictures.
 */
import { serveGame as serve } from 'pips-engine/testing/browser/game.mjs';

export { key, shot } from 'pips-engine/testing/browser/game.mjs';

export const PHONE = { width: 375, height: 667 };
export const TABLET = { width: 1024, height: 768 };
export const SMALL = { width: 320, height: 568 };
export const SIDEWAYS = { width: 667, height: 375 };

export const serveGame = () => serve({ saveKey: 'pip-fairy-feast.v1' });
