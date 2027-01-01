/** @file A full-screen message with a button to load again (pips-engine), with Pip above the words. */

import 'pips-engine/ui/base/register.js';
import { showNotice as notice } from 'pips-engine/ui/base/notice.js';
import { emblem } from './brand.js';

/**
 * @param {string} key message key
 * @param {{ detail?: string, closable?: boolean }} [more] as pips-engine takes it
 * @returns {HTMLElement} the notice; remove it to take it away
 */
export const showNotice = (key, more) => notice(key, { ...more, emblem });
