/**
 * @file The drawings of the game until T10 gives it a name and an icon of its own: Pip's face from the front
 * on one flat colour, plain. Change it here and run `npm run images`: that redraws the icons, the launch
 * images and the drawing in index.html (loading screen and error screens).
 *
 * Head and scarf are the engine's flat Pip (`pips-engine/ui/pip-face/`), the same fox in every game.
 */

import { pipFaceMarkup, PIP_BOX } from 'pips-engine/ui/pip-face/pip-face.js';

/** A plain placeholder ground: no other Pip game uses this green. */
export const GROUND = '#a9d672';

const HEAD = pipFaceMarkup();

/** What the drawing fills. */
export const BOX = PIP_BOX;

/** The square icon, 512 wide. @param {{ rounded?: boolean, maskable?: boolean }} [look] */
export function iconSvg({ rounded = false, maskable = false } = {}) {
  return [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">',
    `  <rect width="512" height="512"${rounded ? ' rx="112"' : ''} fill="${GROUND}"/>`,
    // A maskable icon keeps everything inside the circle that every launcher keeps.
    `  <g transform="translate(256 256) scale(${maskable ? 2.6 : 3.4}) translate(-60 -62)">${HEAD}</g>`,
    '</svg>',
    '',
  ].join('\n');
}

/** The drawing as index.html holds it, once, for every screen to use. */
export function drawings() {
  return [
    '  <svg width="0" height="0" style="position:absolute" aria-hidden="true">',
    '    <defs>',
    `      <g id="pip-emblem">${HEAD}</g>`,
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
