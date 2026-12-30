/**
 * @file The first screen: the name in plain letters and Pip on his green floor. T10 draws the real one.
 */

import { onLocale, t } from '../../i18n/index.js';
import { el } from '../base/dom.js';
import './messages.js';
import './home.css';

/**
 * @param {HTMLElement} root
 * @param {{ onHello(): void }} callbacks a tap on the button under Pip
 */
export function createHomeUi(root, { onHello }) {
  const name = el('h1', { class: 'start-name', 'data-key': 'name' });
  const hello = el('button', { class: 'btn', type: 'button', 'data-key': 'hello', onClick: onHello });
  root.append(el('main', { class: 'start' }, [name, hello]));
  const words = () => {
    name.textContent = t('start.name');
    hello.textContent = t('start.hello');
  };
  words();
  onLocale(words);
  return { sync: words };
}
