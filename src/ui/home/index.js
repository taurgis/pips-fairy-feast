/** @file The start: the name of the book and one large button into the wood (T10 makes the rest). */

import { onLocale, t } from '../../i18n/index.js';
import { el } from '../base/dom.js';
import { drawing } from '../base/icons.js';
import './home.css';
import './messages.js';

/** @param {HTMLElement} root @param {{ go(): void }} on */
export function createHome(root, on) {
  const first = el('small');
  const second = el('span');
  const label = el('span');
  const note = el('p', { class: 'note' });
  const go = el('button', { class: 'big', 'data-key': 'go', onClick: on.go }, [drawing('play'), label]);
  const node = el('main', { class: 'home' }, [el('h1', { 'data-key': 'name' }, [first, second]), el('div', { class: 'choices' }, [go]), note]);
  root.append(node);

  function sync() {
    first.textContent = t('home.first');
    second.textContent = t('home.second');
    label.textContent = t('home.play');
    note.textContent = t('home.note');
  }
  onLocale(sync);
  sync();
  return {
    /** @param {boolean} on_ whether it is on the picture */
    show(on_) {
      node.hidden = !on_;
    },
  };
}
