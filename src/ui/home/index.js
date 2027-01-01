/** @file The start over the wood: the top row of every Pip game, the drawn name and one large Play. */

import {
  languageButton, playButton, settingsButton, soundButton, titleOf, topRow,
} from 'pips-engine/ui/home/parts.js';
import { updateBanner } from 'pips-engine/ui/update/index.js';
import 'pips-engine/ui/update/update.css';
import { getLocale, LOCALES, onLocale, t } from '../../i18n/index.js';
import { wordmark } from '../base/brand.js';
import { el } from '../base/dom.js';
import './home.css';
import './messages.js';

/**
 * @param {HTMLElement} root
 * @param {Object} on
 * @param {() => { muted: boolean, soundChosen: boolean }} on.save
 * @param {(muted: boolean) => void} on.sound
 * @param {(name: string) => void} on.sfx
 * @param {() => void} on.go
 * @param {() => void} on.language
 * @param {() => void} on.settings
 */
export function createHome(root, on) {
  const language = languageButton(on.language);
  const sound = soundButton({ getState: on.save, onSound: on.sound, onSfx: on.sfx });
  const settings = settingsButton(on.settings);
  // The drawing for the eye, the words for a screen reader.
  const words = el('span', { class: 'brand-words' });
  const title = titleOf({ mark: el('span', {}, [words, wordmark()]) });
  title.dataset.key = 'name';
  const play = playButton({ onClick: on.go });
  // The book has a button named 'play' of its own, for the voice.
  play.dataset.key = 'go';
  const note = el('p', { class: 'note' });
  const node = el('main', { class: 'home' }, [topRow(language, sound.node, settings), title, el('div', { class: 'home-actions' }, [play, note])]);
  root.append(node);

  let updateShown = false;

  function sync() {
    words.textContent = t('home.name');
    play.querySelector('.home-play-text > span').textContent = t('home.play');
    note.textContent = t('home.note');
    const own = LOCALES.find((locale) => locale.id === getLocale())?.name ?? '';
    language.querySelector('.home-lang-name').textContent = own;
    language.setAttribute('aria-label', `${t('home.language')}: ${own}`);
    settings.setAttribute('aria-label', t('home.settings'));
    sound.sync();
  }
  onLocale(sync);
  sync();
  return {
    /** The save changed. */
    sync,
    /** @param {boolean} visible */
    show(visible) {
      if (visible) sound.sync();
      node.hidden = !visible;
    },
    /** A new version waits. @param {() => void} onUpdate takes it */
    updateReady(onUpdate) {
      if (updateShown) return;
      updateShown = true;
      node.insertBefore(updateBanner({ onUpdate }), title);
    },
  };
}
