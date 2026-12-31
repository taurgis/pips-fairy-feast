/** @file The end of a tale: it stands where the words stood, with "once more" and "done". */

import { onLocale, t } from '../../i18n/index.js';
import { el } from '../base/dom.js';
import { drawing } from '../base/icons.js';
import './end.css';
import './messages.js';

/** @param {{ again(): void, home(): void }} on */
export function createEnd(on) {
  const word = el('p', { class: 'end-word' });
  const againLabel = el('span');
  const doneLabel = el('span');
  const again = el('button', { class: 'big', 'data-key': 'again', onClick: on.again }, [drawing('again'), againLabel]);
  const done = el('button', { class: 'big second', 'data-key': 'done', onClick: on.home }, [drawing('home'), doneLabel]);
  const node = el('div', { class: 'end', 'data-key': 'end' }, [word, el('div', { class: 'choices' }, [again, done])]);

  function sync() {
    word.textContent = t('end.word');
    againLabel.textContent = t('end.again');
    doneLabel.textContent = t('end.done');
  }
  onLocale(sync);
  sync();
  return { node, sync };
}
