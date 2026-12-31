/** @file The drawings on the buttons of the book, as in the approved trial. */

const SVG = 'http://www.w3.org/2000/svg';

/** Each a list of paths; a path with `line` is drawn, not filled. */
const ICONS = {
  listen: [['M4 9v6h4l5 4V5L8 9z'], ['M16 9q2 3 0 6M18.5 6.5q4 5.500 0 11', 'line']],
  self: [['M12 6.500Q8 4 3 5.500v13Q8 17 12 19.500q4-2.500 9-1v-13Q16 4 12 6.500zv13', 'line']],
  home: [['M4 11.500 12 4.500l8 7M6.500 10v9h11v-9', 'line']],
  play: [['M8 5.500v13l10.500-6.500z']],
  pause: [['M7 6h3.600v12H7zM13.400 6H17v12h-3.600z']],
  back: [['M15 5l-7 7 7 7', 'line']],
  next: [['M9 5l7 7-7 7', 'line']],
  again: [['M5 12a7 7 0 1 0 2.200-5.100M7 3.500v3.800h3.800', 'line']],
  wood: [['M8 3.500 3.500 11h2.500L3 16h10l-3-5h2.500zM8 16v4.500', 'line'], ['M16.500 8 13.800 12.500h1.700L13 17h7.500L18 12.500h1.700zM16.800 17v3.500', 'line']],
  sound: [['M4 9v6h4l5 4V5L8 9z'], ['M16 9q2 3 0 6M18.500 6.500q4 5.500 0 11', 'line']],
  muted: [['M4 9v6h4l5 4V5L8 9z'], ['M16.500 9.500l5 5M21.500 9.500l-5 5', 'line']],
};

/** @param {keyof typeof ICONS} name */
export function drawing(name) {
  const svg = document.createElementNS(SVG, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  for (const [d, kind] of ICONS[name]) {
    const path = document.createElementNS(SVG, 'path');
    path.setAttribute('d', d);
    if (kind) path.setAttribute('class', kind);
    svg.append(path);
  }
  return svg;
}
