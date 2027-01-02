/**
 * @file The book: the words under the picture with the buttons to turn, and the end. It shows what it is
 * told and says what was tapped.
 */

import { createSettle } from 'pips-engine/ui/play/settle.js';
import { onLocale, t } from '../../i18n/index.js';
import { el } from '../base/dom.js';
import { drawing } from '../base/icons.js';
import { createCoach } from './coach.js';
import './messages.js';
import './book.css';
import { parts, rows } from './words.js';

/** The letter is never smaller than this, and at its largest on a phone and on a tablet. */
const LETTER = { least: 15, phone: 27, wide: 34 };

/** How long the button to begin again stays. A timer and not the fade alone: calm mode has no animations. */
const ANEW_STAYS = 6500;

/**
 * @param {HTMLElement} root
 * @param {{ home(): void, next(): void, back(): void, play(): void, anew(): void, word(i: number): void }} on
 * @param {{ node: HTMLElement }} end what stands where the words stood when the tale is over (ui/end)
 */
export function createBook(root, on, end) {
  const button = (key, cls, icon, run) => el('button', { class: cls, 'data-key': key, onClick: run }, icon ? [drawing(icon)] : []);

  const home = button('home', 'round', 'home', on.home);
  const play = button('play', 'round play', 'play', on.play);
  const dots = el('ol', { class: 'dots', 'aria-hidden': 'true' });
  const text = el('p', { class: 'book-text', 'data-key': 'text' });
  const back = button('back', 'turn back', 'back', on.back);
  const next = button('next', 'turn next', 'next', on.next);
  const nav = el('nav', {}, [home, dots, play]);
  const anewLabel = el('span');
  const anew = button('anew', 'anew', 'again', on.anew);
  anew.append(anewLabel);
  anew.hidden = true;
  let leaving = 0;

  const page = el('section', { class: 'book-page' }, [nav, text, end.node, back, next]);
  root.append(page, anew);
  const coach = createCoach(root);
  /**
   * A button that has just come, or an arrow on a new page or part, rests a moment, and longer while the
   * finger goes on tapping: a child who taps three times turns one page. The way to the wood never rests.
   */
  const rest = createSettle(document);
  rest.guard(page);
  rest.guard(anew);

  /** What the page shows now, to draw it again in another language or size. */
  let shown = { lines: [], all: [], index: 0, count: 0 };
  let words = new Map();
  let lit = -1;
  /** The first sentence of each part of this page, and the part that is shown. */
  let starts = [0];
  let part = 0;
  /** The furthest part of this page that was shown. */
  let furthest = 0;
  let playing = false;
  let sized = '';

  /**
   * Which screen is up: the size of the picture goes by it. Anything but 'story' and 'end' takes the book off.
   * @param {string} name
   */
  function screen(name) {
    document.body.dataset.screen = name;
    const on_ = name === 'story' || name === 'end';
    page.hidden = !on_;
    if (name !== 'story') anew.hidden = true;
    end.node.hidden = name !== 'end';
    // The end comes under a finger that may still be tapping on the arrow.
    if (name === 'end') rest.wait(end.node.querySelectorAll('button'), { card: true });
    text.hidden = name === 'end';
    next.hidden = name === 'end';
    back.hidden = name === 'end';
  }

  /** The largest letter at which every page fits: the same everywhere, so that the story does not jump. */
  function fit() {
    if (document.body.dataset.screen !== 'story') return;
    const box = page.getBoundingClientRect();
    const key = `${Math.round(box.width)}x${Math.round(box.height)}:${shown.all.length}`;
    if (key === sized || !box.height) return;
    sized = key;
    const side = window.innerWidth > window.innerHeight && window.innerHeight <= 520;
    // Beside the picture the arrows stand under the words.
    const under = side ? 62 : 0;
    const space = box.height - nav.getBoundingClientRect().height - under - 34;
    const kept = [...text.childNodes];
    let size = window.innerWidth >= 700 ? LETTER.wide : LETTER.phone;
    for (const lines of shown.all) {
      const cuts = parts(lines);
      cuts.forEach((from, i) => {
        text.replaceChildren(...rows(lines, () => {}, from, cuts[i + 1]).rows);
        for (; size > LETTER.least; size -= 1) {
          text.style.setProperty('--size', `${size}px`);
          if (text.scrollHeight - under <= space) break;
        }
        text.style.setProperty('--size', `${size}px`);
      });
    }
    text.replaceChildren(...kept);
  }

  function write() {
    const made = rows(shown.lines, on.word, starts[part], starts[part + 1]);
    words = made.words;
    lit = -1;
    next.classList.remove('ready');
    text.replaceChildren(...made.rows);
    [...dots.children].forEach((dot, i) => dot.classList.toggle('now', i === shown.index));
    back.disabled = shown.index === 0 && part === 0;
    rest.wait([back, next], { card: true });
  }

  /** @param {number} to */
  function turnTo(to) {
    if (to < 0 || to >= starts.length) return false;
    part = to;
    furthest = Math.max(furthest, to);
    write();
    return true;
  }

  function sync() {
    anewLabel.textContent = t('book.anew');
    home.setAttribute('aria-label', t('book.home'));
    play.setAttribute('aria-label', t('book.play'));
    back.setAttribute('aria-label', t('book.back'));
    next.setAttribute('aria-label', t('book.next'));
  }
  onLocale(() => {
    sync();
    sized = '';
  });
  sync();
  screen('');

  return {
    screen,
    coach,
    fit,
    /** Measure again, for a letter that arrived late. */
    refit() {
      sized = '';
      fit();
    },
    sync,
    /** The button to begin again, for who opened a tale where they had stopped. @param {boolean} there */
    anew(there) {
      clearTimeout(leaving);
      anew.hidden = !there;
      if (!there) return;
      rest.wait([anew], { card: true });
      leaving = window.setTimeout(() => {
        anew.hidden = true;
      }, ANEW_STAYS);
    },
    /**
     * @param {{ lines: [string, string][], all: [string, string][][], index: number, voiced: boolean }} next_
     *   the sentences of this page, of every page, which one this is, and whether it has a recording
     */
    page({ lines, all, index, voiced }) {
      if (dots.children.length !== all.length) dots.replaceChildren(...all.map(() => el('li')));
      shown = { lines, all, index, count: all.length };
      screen('story');
      play.style.visibility = voiced ? '' : 'hidden';
      starts = parts(lines);
      part = 0;
      furthest = 0;
      write();
      fit();
    },
    /** @param {number} i the word that is being read, or -1 */
    light(i) {
      if (i === lit) return;
      words.get(lit)?.classList.remove('lit');
      lit = i;
      words.get(i)?.classList.add('lit');
    },
    /**
     * The story is at this sentence. With `turn` the text goes on to the part it is in; who reads
     * alone is only shown that there is more.
     * @param {number} line @param {boolean} turn
     */
    follow(line, turn) {
      const to = starts.filter((from) => from <= line).length - 1;
      if (to <= part) return;
      if (turn) turnTo(to);
      else next.classList.add('ready');
    },
    /** The first sentence of this page that was not shown yet, or null when all were. */
    unseen: () => starts[furthest + 1] ?? null,
    /** The next part of this page; false when there is none. */
    more: () => turnTo(part + 1),
    /** The part before; false on the first. */
    less: () => turnTo(part - 1),
    /** Everything on this page was read: the arrow asks to be tapped. */
    ready() {
      next.classList.add('ready');
    },
    playing(value) {
      if (value === playing) return;
      playing = value;
      play.replaceChildren(drawing(value ? 'pause' : 'play'));
    },
  };
}
