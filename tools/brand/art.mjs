/**
 * @file The drawing of the game: Pip in Red Riding Hood’s cape, the name and the colours. The series rule is
 * Pip’s face from the front plus the one thing of this game, on one flat colour. Change it here and run
 * `npm run images`: that redraws the icons, the launch images and the drawings in index.html (loading screen,
 * name on the start screen, error screens).
 *
 * Head and scarf are the engine's flat Pip (`pips-engine/ui/pip-face/`), the same fox in every game.
 */

import { INK } from 'pips-engine/look/ink.js';
import { pipFaceMarkup } from 'pips-engine/ui/pip-face/pip-face.js';
import { HOUSE_X, MAIN, NAME_WIDTH, TOP, TOP_X } from './name.mjs';

/** The one flat colour behind the icon: a deep wood green, which no other Pip game uses. */
export const GROUND = '#3f7d46';
const CREAM = '#fffbf1';
const SUN = '#ffc53d';
const RED = '#d8392f';
const DEEP = '#a92721';
const SHINE = '#ff8d78';

/** Pip from the front, in a field of 120 by 120 with his ears at the top. */
const HEAD = pipFaceMarkup();

const shape = (d, fill, width = 14) =>
  `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"/>`;

/** The cape behind his head, with the point of the hood. `foot`: how far down it goes, in a field of 512. */
const cape = (foot) => shape(`M256 26C344 40 420 96 438 210C452 300 ${470} 400 484 ${foot}H28C42 400 60 300 74 210C92 96 168 40 256 26z`, RED, 16);

/** Pip in the cape, in a field of 512 by 512: cape, the dark of the hood, his head, the bow. @param {number} foot */
const emblem = (foot) => [
  cape(foot),
  shape('M256 88C340 88 398 150 400 240C402 330 340 420 256 420C172 420 110 330 112 240C114 150 172 88 256 88z', DEEP, 12),
  `<g transform="translate(70 42) scale(3.1)">${HEAD}</g>`,
  shape('M256 396c-30-26-84-30-88 0s40 34 88 10c48 24 92 20 88-10s-58-26-88 0z', RED, 13),
  shape('M238 412l-28 74 30-8 8 22 22-82zM274 412l28 74-30-8-8 22-22-82z', RED, 13),
  `<circle cx="256" cy="402" r="19" fill="${DEEP}" stroke="${INK}" stroke-width="12"/>`,
];

const window_ = (d) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="4"/>`;

/** The little house that is the A of FEAST, round its foot: 0 = the middle of the letter, on the baseline. */
const HOUSE = [
  shape('M30-122v-30h22v48z', '#a8574a', 8),
  shape('M-52-70H52V0H-52z', '#ffe3a8', 8),
  shape('M-70-66L0-150L70-66Q72-58 62-58H-62Q-72-58-70-66z', RED, 8),
  `<path d="M-44-74L-2-124" fill="none" stroke="${SHINE}" stroke-width="7" stroke-linecap="round"/>`,
  `<circle cx="0" cy="-88" r="15" fill="#fff3b0" stroke="${INK}" stroke-width="6"/>${window_('M0-102v28M-14-88h28')}`,
  `${shape('M-38-48h30v30h-30z', SUN, 6)}${window_('M-23-48v30M-38-33h30')}`,
  `${shape('M8 0v-36q0-14 15-14t15 14v36z', '#17877f', 6)}<circle cx="31" cy="-22" r="4" fill="${SUN}"/>`,
  shape('M44-166q-12-8 0-18q-6-16 14-16q10-10 22 0q12 4 4 14q2 10-14 10q-10 10-26 10z', CREAM, 5),
];

/** Cream letters with ink behind them, to stand out against the wood. */
const letters = (d) =>
  `<path fill="${CREAM}" stroke="${INK}" stroke-width="16" stroke-linejoin="round" paint-order="stroke" d="${d}"/>`;

/** The name with the yellow line of the series under it, and a house for the A. */
const NAME = [
  `<g transform="translate(${TOP_X} 70)">${letters(TOP)}</g>`,
  `<rect x="6" y="242" width="${NAME_WIDTH - 12}" height="20" rx="10" fill="${SUN}"/>`,
  `<g transform="translate(0 224)">${letters(MAIN)}</g>`,
  `<g transform="translate(${HOUSE_X} 224)">`,
  ...HOUSE.map((line) => `  ${line}`),
  '</g>',
];

/** What each drawing fills; the screens use the same numbers. */
export const BOXES = {
  pip: '20 18 472 494',
  name: `-20 -12 ${NAME_WIDTH + 40} 282`,
};

/** A launcher may cut a maskable icon to a circle: there Pip is smaller, and the cape goes on to the edge. */
const MASKABLE = 0.8;

/** The square icon, 512 wide. @param {{ rounded?: boolean, maskable?: boolean }} [look] */
export function iconSvg({ rounded = false, maskable = false } = {}) {
  // Past the edge, so that no hem line runs along the bottom.
  const art = emblem(maskable ? 660 : 540).map((line) => `    ${line}`);
  return [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">',
    `  <defs><clipPath id="edge"><rect width="512" height="512"${rounded ? ' rx="112"' : ''}/></clipPath></defs>`,
    '  <g clip-path="url(#edge)">',
    `  <rect width="512" height="512" fill="${GROUND}"/>`,
    `  <g transform="translate(256 256) scale(${maskable ? MASKABLE : 1}) translate(-256 -256)">`,
    ...art,
    '  </g>',
    '  </g>',
    '</svg>',
    '',
  ].join('\n');
}

/** The drawings as index.html holds them, once, for every screen to use. */
export function drawings() {
  const group = (id, lines) => [`      <g id="${id}">`, ...lines.map((line) => `        ${line}`), '      </g>'];
  return [
    '  <svg width="0" height="0" style="position:absolute" aria-hidden="true">',
    '    <defs>',
    ...group('pip-emblem', emblem(512)),
    ...group('pip-name', NAME),
    '    </defs>',
    '  </svg>',
  ].join('\n');
}

/** Screens of iPhones and iPads: width and height in points, upright, and pixels per point. */
const DEVICES = [
  [320, 568, 2], [375, 667, 2], [414, 736, 3], [375, 812, 3], [414, 896, 2], [414, 896, 3],
  [390, 844, 3], [428, 926, 3], [393, 852, 3], [430, 932, 3], [402, 874, 3], [420, 912, 3], [440, 956, 3],
  [466, 678, 3], [669, 951, 3],
  [744, 1133, 2], [768, 1024, 2], [810, 1080, 2], [834, 1112, 2], [820, 1180, 2], [834, 1194, 2],
  [834, 1210, 2], [1024, 1366, 2], [1032, 1376, 2],
];

/** Each device upright and on its side, because a child often holds an iPad sideways. */
export const LAUNCH = DEVICES.flatMap(([width, height, ratio]) => ['portrait', 'landscape'].map((orientation) => {
  const [w, h] = orientation === 'portrait' ? [width, height] : [height, width];
  return { width, height, ratio, orientation, view: { width: w, height: h }, file: `splash/splash-${w * ratio}x${h * ratio}.png` };
}));

/** iOS shows a launch image only if one of these fits the device exactly. */
const launchLinks = () => LAUNCH.map(({ width, height, ratio, orientation, file }) =>
  `  <link rel="apple-touch-startup-image" href="./${file}" media="(device-width: ${width}px) and (device-height: ${height}px) and (-webkit-device-pixel-ratio: ${ratio}) and (orientation: ${orientation})">`,
).join('\n');

/** Put `text` between the lines `<!-- name -->` and `<!-- /name -->`. */
function between(html, name, text) {
  const pattern = new RegExp(`(<!-- ${name} -->\\n)(?:[\\s\\S]*?\\n)??([ \\t]*<!-- /${name} -->)`);
  if (!pattern.test(html)) throw new Error(`index.html: the ${name} marks are missing`);
  return html.replace(pattern, (_, open, close) => `${open}${text}\n${close}`);
}

export const withDrawings = (html) => between(between(html, 'launch-images', launchLinks()), 'drawings', drawings());
