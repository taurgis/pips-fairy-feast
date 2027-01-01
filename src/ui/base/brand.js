/**
 * @file The drawings of the game on a screen. index.html holds them once (`npm run images` writes them there,
 * from tools/brand/art.mjs); these only point at them.
 */

import './brand.css';

const SVG = 'http://www.w3.org/2000/svg';

/** The parts of the drawings that are filled, as in tools/brand/art.mjs. A test compares them. */
export const EMBLEM_BOX = '20 18 472 494';
export const NAME_BOX = '-20 -12 1054 282';

/** @param {string} id @param {string} box @param {string} className */
function drawn(id, box, className) {
  const svg = document.createElementNS(SVG, 'svg');
  svg.setAttribute('viewBox', box);
  svg.setAttribute('class', className);
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  const use = document.createElementNS(SVG, 'use');
  use.setAttribute('href', `#${id}`);
  svg.append(use);
  return svg;
}

/** The drawn name, for a heading. The words stay in the heading's text. */
export const wordmark = () => drawn('pip-name', NAME_BOX, 'wordmark');

/** Pip in his cape, as he stands on the loading screen. */
export const emblem = () => drawn('pip-emblem', EMBLEM_BOX, 'brand-pip');
