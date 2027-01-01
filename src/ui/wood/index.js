/**
 * @file Over the wood: the way home, the way of reading and the sound, a name over every house (which is
 * also a button, for a keyboard, a switch or a screen reader), and the words that answer a tap.
 */

import { fullscreenButton } from 'pips-engine/ui/base/fullscreen.js';
import { onLocale, t } from '../../i18n/index.js';
import { el } from '../base/dom.js';
import { drawing } from '../base/icons.js';
import './wood.css';
import './messages.js';

/** How long the words under the wood stay, in ms. */
const STAYS = 4500;

/**
 * Keeps the names on the picture and off each other: two that would cover one another move sideways.
 * @param {{ x: number, y: number, w: number, h: number }[]} boxes `x` the middle, `y` the foot
 * @param {number} width of the picture
 */
function apart(boxes, width) {
  const keep = (box) => {
    box.x = Math.min(width - box.w / 2 - 4, Math.max(box.w / 2 + 4, box.x));
  };
  boxes.forEach(keep);
  for (let pass = 0; pass < 3; pass += 1) {
    for (const [i, a] of boxes.entries()) {
      for (const b of boxes.slice(i + 1)) {
        const over = (a.w + b.w) / 2 + 6 - Math.abs(a.x - b.x);
        if (over <= 0 || a.y - a.h >= b.y || b.y - b.h >= a.y) continue;
        const side = a.x <= b.x ? 1 : -1;
        a.x -= (side * over) / 2;
        b.x += (side * over) / 2;
        keep(a);
        keep(b);
      }
    }
  }
}

/**
 * A name that would hang over a door drops below it: on a low screen the houses of two rows are close.
 * @param {{ x: number, y: number, w: number, h: number }[]} boxes
 * @param {{ x: number, top: number, foot: number }[]} doors
 */
function offDoors(boxes, doors) {
  for (const box of boxes) {
    for (const door of doors) {
      const beside = Math.abs(box.x - door.x) >= box.w / 2 + 6;
      // With a little to spare: the name is set on whole pixels, which may be a pixel higher.
      if (!beside && box.y - box.h < door.foot + 2 && box.y > door.top) box.y = door.foot + box.h + 3;
    }
  }
}

/**
 * @param {HTMLElement} root
 * @param {readonly { id: string, made: boolean }[]} tales in the order of the wood
 * @param {{ home(): void, way(): void, sound(): void, house(id: string): void }} on
 */
export function createWoodBar(root, tales, on) {
  const home = el('button', { class: 'round', 'data-key': 'wood-home', onClick: on.home }, [drawing('home')]);
  const wayIcon = el('span', { class: 'icon' });
  const wayLabel = el('span', { class: 'label' });
  const way = el('button', { class: 'pill', 'data-key': 'way', onClick: on.way }, [wayIcon, wayLabel]);
  const sound = el('button', { class: 'round', 'data-key': 'sound', onClick: on.sound });
  // Only where the browser offers the whole screen in a tab.
  const full = fullscreenButton({ className: 'round full', style: 'full' });
  const bar = el('nav', { class: 'wood-bar' }, [home, el('div', { class: 'right' }, [way, ...(full ? [full] : []), sound])]);
  const names = new Map();
  const list = el('ul', { class: 'tags' });
  for (const { id, made } of tales) {
    const name = el('span');
    const mark = el('span', { class: 'mark', 'aria-hidden': 'true' });
    const button = el('button', { class: made ? 'tag' : 'tag soon', 'data-key': `house-${id}`, onClick: () => on.house(id) }, [mark, name]);
    names.set(id, { button, name, mark });
    list.append(el('li', {}, [button]));
  }
  const words = el('p', { class: 'say', 'data-key': 'say', role: 'status' });
  const node = el('main', { class: 'wood-ui' }, [bar, list, words]);
  root.append(node);

  let timer = 0;
  let said = '';
  let state = { way: 'aloud', muted: true, voiced: true, light: null, read: [] };

  function sync() {
    home.setAttribute('aria-label', t('wood.home'));
    full?.setAttribute('aria-label', t('fullscreen.name'));
    const aloud = state.way === 'aloud';
    way.hidden = !state.voiced;
    way.setAttribute('aria-pressed', String(aloud));
    wayIcon.replaceChildren(drawing(aloud ? 'listen' : 'self'));
    wayLabel.textContent = t(aloud ? 'wood.listen' : 'wood.self');
    sound.replaceChildren(drawing(state.muted ? 'muted' : 'sound'));
    sound.setAttribute('aria-label', t('wood.sound'));
    sound.setAttribute('aria-pressed', String(!state.muted));
    for (const [id, { button, name, mark }] of names) {
      const soon = button.classList.contains('soon');
      const lit = state.light === id;
      const read = state.read.includes(id);
      button.classList.toggle('lit', lit);
      button.classList.toggle('read', read);
      name.textContent = t(`tales.${id}`);
      // A tale that sleeps says so by its dashed edge and the sign on its door.
      mark.textContent = lit ? '★' : read ? '✓' : '';
      const about = [soon ? t('wood.asleep') : null, lit ? t('wood.lit') : null, read ? t('wood.read') : null].filter(Boolean);
      button.setAttribute('aria-label', [t(`tales.${id}`), ...about].join(', '));
    }
    if (said) words.textContent = t(said);
  }
  onLocale(sync);
  sync();

  function hush() {
    clearTimeout(timer);
    said = '';
    words.textContent = '';
    words.classList.remove('on');
  }

  return {
    /** @param {boolean} visible */
    show(visible) {
      node.hidden = !visible;
      if (!visible) hush();
    },
    /** @param {Partial<typeof state>} next */
    set(next) {
      state = { ...state, ...next };
      sync();
    },
    /** While Pip is on his way the names step aside, so that he is seen. @param {boolean} on_ */
    moving(on_) {
      node.classList.toggle('moving', on_);
    },
    /** Words under the wood for a while. @param {string} key */
    say(key) {
      hush();
      said = key;
      words.textContent = t(key);
      words.classList.add('on');
      timer = window.setTimeout(hush, STAYS);
    },
    /**
     * Each name over its house, none over another or over a door.
     * @param {Record<string, { x: number, y: number, door: { x: number, top: number, foot: number } }>} at in CSS pixels
     */
    place(at) {
      const boxes = [...names].filter(([id]) => at[id]).map(([id, { button }]) => ({
        button, x: at[id].x, y: at[id].y, w: button.offsetWidth, h: button.offsetHeight,
      }));
      offDoors(boxes, Object.values(at).map((one) => one.door));
      apart(boxes, node.clientWidth);
      for (const { button, x, y, w, h } of boxes) button.style.transform = `translate(${Math.round(x - w / 2)}px, ${Math.round(y - h)}px)`;
    },
  };
}
