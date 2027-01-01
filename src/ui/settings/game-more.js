/**
 * @file What this game adds under “The game” in the grown-ups corner: how a tale is read, keeping all tales on
 * this device, and that the voice is a computer voice.
 */

import { choices, button, help, subheading } from 'pips-engine/ui/settings/parts.js';
import { el } from '../base/dom.js';
import { getLocale, t } from '../../i18n/index.js';

/**
 * @typedef {{ voiced(): boolean, kept(): Promise<boolean>, keepAll(onStep: (done: number, all: number) => void): Promise<void>,
 *   bytes(): number }} Keeper `voiced`: the tales are read aloud in this language. `kept`: every tale is on this
 *   device. `bytes`: the size of the sound of all tales in this language.
 */

/** @param {Keeper} keeper */
function talesOnDevice(keeper) {
  const word = el('span');
  const note = el('p', { class: 'settings-help', role: 'status' });
  const size = Math.max(1, Math.round(keeper.bytes() / 1e6));
  const keep = button({ key: 'keep-tales', onClick: fetch, children: [word] });
  word.textContent = t('settings.keepTales', { mb: size.toLocaleString(getLocale()) });
  note.textContent = t('settings.keepHelp');

  function done() {
    keep.hidden = true;
    note.textContent = t('settings.kept');
  }

  async function fetch() {
    if (keep.disabled) return;
    keep.disabled = true;
    try {
      await keeper.keepAll((n, all) => { word.textContent = t('settings.keeping', { done: n, all }); });
      done();
    } catch (error) {
      console.warn('Not every tale could be kept', error);
      keep.disabled = false;
      word.textContent = t('settings.keepTales', { mb: size.toLocaleString(getLocale()) });
      note.textContent = t('settings.keepFailed');
    }
  }

  async function check() {
    if (await keeper.kept()) done();
  }
  check().catch(() => {});
  return [subheading(t('settings.allTales')), keep, note];
}

/**
 * @param {Keeper} keeper
 * @returns {(screen: { save(): any, change(patch: Object): void }) => HTMLElement[]}
 */
export const gameMore = (keeper) => (screen) => {
  if (!keeper.voiced()) return [];
  const way = screen.save().way === 'self' ? 'self' : 'aloud';
  return [
    subheading(t('settings.way')),
    choices({
      key: 'way',
      label: t('settings.way'),
      value: way,
      options: [{ value: 'aloud', text: t('settings.listen') }, { value: 'self', text: t('settings.self') }],
      // Choosing to be read to asks for sound.
      onPick: (next) => screen.change(next === 'aloud' ? { way: next, muted: false, soundChosen: true } : { way: next }),
      pairs: true,
    }),
    ...(window.caches ? talesOnDevice(keeper) : []),
    help(t('settings.voiceHelp')),
  ];
};
