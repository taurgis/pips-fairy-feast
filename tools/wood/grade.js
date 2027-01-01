/**
 * @file The last coat over the painted world: shade leans towards blue and sun towards gold, leaves more than
 * anything else, so that the pictures have the light the figures have. Pink stays pink: a blossom is redder
 * than it is green. Deep in the wood the coat is thin: a lemon light between the trunks draws the eye from who
 * stands there, and blue in the shade turns brown bark purple.
 */

const mix = (a, b, k) => a + (b - a) * k;
const smooth = (from, to, x) => {
  const t = Math.min(1, Math.max(0, (x - from) / (to - from)));
  return t * t * (3 - 2 * t);
};
const COAT = { cool: [0.8, 0.86, 1.32], warm: [1.06, 1.04, 0.98], leaf: [1.14, 1.05, 0.84] };
const THIN = { cool: [0.95, 0.94, 1.04], warm: [1.03, 1.02, 0.98], leaf: [1.05, 1.02, 0.93] };

/** One colour, each of red, green and blue from 0 to 1. */
function graded(r, g, b, { cool, warm, leaf }) {
  const light = 0.3 * r + 0.59 * g + 0.11 * b;
  const leafy = smooth(-0.06, 0.1, g - Math.max(b, r * 0.96));
  const lit = smooth(0.16, 0.62, light);
  return [r, g, b].map((c, i) => Math.min(1, c * mix(cool[i], mix(warm[i], leaf[i], leafy), lit)));
}

/**
 * @param {HTMLCanvasElement} canvas changed in place, and returned
 * @param {number[][]} [thin] `[x, y, width, height]` of the pictures that get a thin coat
 */
export function grade(canvas, thin = []) {
  const context = canvas.getContext('2d');
  const picture = context.getImageData(0, 0, canvas.width, canvas.height);
  const { data } = picture;
  for (let i = 0; i < data.length; i += 4) {
    if (!data[i + 3]) continue;
    const [x, y] = [(i / 4) % canvas.width, Math.floor(i / 4 / canvas.width)];
    const coat = thin.some(([tx, ty, w, h]) => x >= tx && x < tx + w && y >= ty && y < ty + h) ? THIN : COAT;
    const c = graded(data[i] / 255, data[i + 1] / 255, data[i + 2] / 255, coat);
    for (let k = 0; k < 3; k += 1) data[i + k] = Math.round(c[k] * 255);
  }
  context.putImageData(picture, 0, 0);
  return canvas;
}
