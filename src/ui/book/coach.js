/**
 * @file Shows a game without words: a ring that beats round what may be touched, and a hand that does the
 * movement once. It is told where, in pixels of the page, and knows no tale.
 */

import { icon } from 'pips-engine/ui/base/icons.js';
import { el } from '../base/dom.js';
import './coach.css';

/** Where the tip of the finger is in the drawing of the hand, in its own pixels. */
const TIP = { x: 19, y: 5 };
/** Seconds the hand takes to show each movement. */
const LONG = { tap: 1.8, hold: 2.4, drag: 2.2 };

/** @param {HTMLElement} root */
export function createCoach(root) {
  const rings = el('div');
  const press = el('span', { class: 'coach-press' });
  const hand = icon('hand', 'coach');
  /** Dots along the way of a drag or a throw, so that one sees which way the stroke goes. */
  const dots = Array.from({ length: 7 }, () => el('span', { class: 'coach-dot' }));
  const layer = el('div', { class: 'coach', 'aria-hidden': 'true' }, [rings, press, ...dots]);
  layer.append(hand);
  root.append(layer);
  let moves = [];

  function still() {
    for (const move of moves) move.cancel();
    moves = [];
  }

  /** The point at `k` (0 to 1) of the stroke: straight, or bowed so that it passes through `via`. */
  function along(from, to, via, k) {
    const mid = via ? { x: 2 * via.x - (from.x + to.x) / 2, y: 2 * via.y - (from.y + to.y) / 2 } : { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 };
    const a = (1 - k) * (1 - k);
    const b = 2 * (1 - k) * k;
    return { x: a * from.x + b * mid.x + k * k * to.x, y: a * from.y + b * mid.y + k * k * to.y };
  }

  /** One dot after the other lights up, from where the finger starts to where it goes. */
  function trail(stroke, duration, iterations, calm) {
    dots.forEach((dot, i) => {
      const k = (i + 1) / (dots.length + 1);
      const at_ = k * (stroke.length - 1);
      const [a, b] = [stroke[Math.floor(at_)], stroke[Math.ceil(at_)]];
      const rest = at_ - Math.floor(at_);
      const p = { x: a.x + (b.x - a.x) * rest, y: a.y + (b.y - a.y) * rest };
      Object.assign(dot.style, { left: `${p.x}px`, top: `${p.y}px` });
      // Each at its own moment, while the hand passes it.
      const at = 0.26 + k * 0.44;
      moves.push(dot.animate(calm ? [{ opacity: 1 }, { opacity: 1 }] : [
        { opacity: 0, offset: 0 }, { opacity: 0, offset: at - 0.06 }, { opacity: 1, offset: at }, { opacity: 0.9, offset: 0.86 }, { opacity: 0, offset: 1 },
      ], { duration, iterations }));
    });
  }

  /** The hand with its finger on `p`. */
  const on = (p, offset, scale = 1, opacity = 1) => ({ transform: `translate(${p.x - TIP.x}px, ${p.y - TIP.y}px) scale(${scale})`, opacity, offset });

  return {
    /** @param {{ x: number, y: number, r: number }[]} list what may be touched now */
    rings(list) {
      while (rings.children.length < list.length) rings.append(el('span', { class: 'coach-ring' }));
      [...rings.children].forEach((ring, i) => {
        const one = list[i];
        const node = /** @type {HTMLElement} */ (ring);
        node.hidden = !one;
        if (one) Object.assign(node.style, { left: `${one.x - one.r}px`, top: `${one.y - one.r}px`, width: `${one.r * 2}px`, height: `${one.r * 2}px` });
      });
    },
    /**
     * @param {{ kind: 'tap'|'hold'|'drag', from: { x: number, y: number }, to?: { x: number, y: number },
     *   via?: { x: number, y: number }, path?: { x: number, y: number }[] }} what `path` is a way of more
     *   than one bend, such as all the way round
     * @param {boolean} calm with less motion the hand only stands where it starts
     */
    show({ kind, from, to = from, via, path }, calm) {
      still();
      if (!hand.animate) return;
      const low = { x: from.x + 20, y: from.y + 34 };
      const stroke = path ?? [0, 0.2, 0.4, 0.6, 0.8, 1].map((k) => along(from, to, via, k));
      const end = stroke[stroke.length - 1];
      const steps = {
        tap: [on(low, 0, 1, 0), on(from, 0.25), on(from, 0.36, 0.8), on(from, 0.5), on(from, 0.62, 0.8), on(from, 0.76), on(low, 1, 1, 0)],
        hold: [on(low, 0, 1, 0), on(from, 0.18), on(from, 0.28, 0.8), on(from, 0.86, 0.8), on(from, 0.92), on(low, 1, 1, 0)],
        drag: [
          on(low, 0, 1, 0), on(from, 0.14), on(from, 0.24, 0.8),
          ...stroke.slice(1, -1).map((p, i) => on(p, 0.24 + ((i + 1) / (stroke.length - 1)) * 0.48, 0.8)),
          on(end, 0.72, 0.8), on(end, 0.84), on(end, 1, 1, 0),
        ],
      };
      const duration = LONG[kind] * 1000;
      // A stroke says less by itself than a tap does: it is shown three times over.
      const iterations = kind === 'drag' ? 3 : 1;
      moves.push(hand.animate(calm ? [on(from, 0), on(from, 1)] : steps[kind], { duration, iterations, easing: 'ease-in-out' }));
      if (kind === 'drag') trail(stroke, duration, iterations, calm);
      if (kind !== 'hold' || calm) return;
      // While the finger stays down a ring grows: hold on.
      Object.assign(press.style, { left: `${from.x}px`, top: `${from.y}px` });
      moves.push(press.animate([
        { transform: 'scale(0.2)', opacity: 0, offset: 0 }, { transform: 'scale(0.2)', opacity: 1, offset: 0.28 },
        { transform: 'scale(1)', opacity: 1, offset: 0.86 }, { transform: 'scale(1.2)', opacity: 0, offset: 1 },
      ], { duration }));
    },
    /** A finger is on the glass: the hand gets out of the way. */
    still,
    /** @param {boolean} calm */
    calm(calm) {
      layer.classList.toggle('quiet', calm);
    },
    hide() {
      still();
      this.rings([]);
    },
  };
}
