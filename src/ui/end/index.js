/** @file The end of a tale: it stands where the words stood, with "back to the wood" and "done". */

import 'pips-engine/ui/base/register.js';
import { onLocale, t } from '../../i18n/index.js';
import { el } from '../base/dom.js';
import { drawing } from '../base/icons.js';
import './end.css';
import './messages.js';

/** @param {{ wood(): void, stop(): void }} on */
export function createEnd(on) {
  const word = el('p', { class: 'end-word' });
  const woodLabel = el('span');
  const doneLabel = el('span');
  const wood = el('button', { class: 'big', 'data-key': 'to-wood', onClick: on.wood }, [drawing('wood'), woodLabel]);
  const done = el('button', { class: 'big second', 'data-key': 'done', onClick: on.stop }, [drawing('home'), doneLabel]);
  const rest = el('p', { class: 'end-rest', 'data-key': 'rest', hidden: true });
  const node = el('div', { class: 'end', 'data-key': 'end' }, [word, rest, el('div', { class: 'choices' }, [wood, done])]);
  /** @type {'limit'|'break'|null} */
  let owed = null;

  function sync() {
    word.textContent = t('end.word');
    woodLabel.textContent = t('end.wood');
    doneLabel.textContent = t('end.done');
    rest.hidden = !owed;
    rest.textContent = owed ? t(owed === 'limit' ? 'end.tired' : 'end.break') : '';
  }
  onLocale(sync);
  sync();
  return {
    node,
    sync,
    /** What follows this tale: nothing, a pause, or no more tales today. @param {'limit'|'break'|null} next */
    rest(next) {
      owed = next;
      sync();
    },
  };
}
