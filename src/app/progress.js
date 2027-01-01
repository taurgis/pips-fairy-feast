/**
 * @file What the grown-ups corner says about the reading (docs/research/parents.md of pips-engine): which tales
 * were read, how often in the last seven days, and one question to ask the child. Never a score.
 */

import { playedDays, WEEK_DAYS } from 'pips-engine/platform/play-log.js';
import { t } from '../i18n/index.js';
import { TALES } from '../tales/index.js';
import './progress-messages.js';

/** @param {import('../platform/store.js').Save} save @returns {import('pips-engine/ui/settings/corner-progress.js').Progress} */
export function progressOf(save, now = new Date()) {
  const read = TALES.filter(({ id }) => save.read.includes(id));
  const times = playedDays(save, WEEK_DAYS, now).reduce((total, { finished }) => total + finished, 0);
  return {
    tiles: [
      ...(read.length ? [{
        id: 'read', drawing: /** @type {const} */ ('check'), figure: String(read.length), text: t('progress.read'),
        details: [{ rows: read.map(({ id }) => ({ text: t(`tales.${id}`), tick: true })) }],
      }] : []),
      ...(times ? [{
        id: 'times', drawing: /** @type {const} */ ('read'), figure: String(times), text: t('progress.times'),
        details: [{ help: t('progress.timesHelp') }],
      }] : []),
    ],
    ask: read.length
      ? { text: t('progress.askWolf'), more: t('progress.askWolfMore') }
      : { text: t('progress.askAny'), more: t('progress.askAnyMore') },
  };
}
