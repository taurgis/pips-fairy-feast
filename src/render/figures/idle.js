/**
 * @file What a person does who waits or listens: a hand comes up a little, the hands go behind, the weight
 * goes over, the head tips. Small, and one thing at a time.
 */

const { sin, min, PI } = Math;

/**
 * Lays one of them over what the springs are asked for.
 * @param {Record<string, number>} W what is wanted @param {number} which @param {number} since how long ago it
 *   began, in seconds @param {number} live 0 in the calm version
 */
export function stir(W, which, since, live) {
  // Up and back again within its time.
  const k = sin(PI * min(1, since / 1.1)) * live;
  if (which === 0) {
    W.elR += 0.55 * k;
    W.upRx += 0.18 * k;
    W.headY += 0.1 * k;
  } else if (which === 1) {
    W.upLx -= 0.22 * k;
    W.upRx -= 0.22 * k;
    W.upLz += 0.12 * k;
    W.upRz += 0.12 * k;
    W.pitch -= 0.03 * k;
  } else if (which === 2) {
    W.hipX += 0.035 * k;
    W.roll -= 0.05 * k;
    W.elL += 0.3 * k;
  } else {
    W.headR += 0.14 * k;
    W.elL += 0.5 * k;
    W.upLx += 0.2 * k;
    W.upLz += 0.1 * k;
  }
}
