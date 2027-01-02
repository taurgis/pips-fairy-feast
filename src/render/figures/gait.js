/**
 * @file What the body does over its feet in a walk. A foot lands at 0.7 of the stride, its leg stands straight
 * under the body at 0 and lifts at 0.3 (feet.js); the other leg is half a stride later.
 */

const { sin, cos, abs, max, PI } = Math;

/**
 * As people.js has it: arms against the legs, hips low.
 * @param {Record<string, number>} W what the springs are asked for @param {number} f how far in the stride
 * @param {number} g how much of a walk it is @param {boolean} held whether she carries something
 */
export function stroll(W, f, g, held) {
  const sw = sin(2 * PI * f);
  const full = held ? 0.35 : 1;
  W.upLx += -sw * 0.55 * g * full;
  W.upRx += sw * 0.55 * g;
  W.elL += (0.25 + 0.25 * max(0, -sw)) * g * full;
  W.elR += (0.25 + 0.25 * max(0, sw)) * g;
  W.twist += sw * 0.13 * g;
  W.headY += -sw * 0.1 * g;
  W.roll += cos(2 * PI * f) * 0.045 * g;
  W.headR += -cos(2 * PI * f) * 0.03 * g;
  W.pitch += 0.07 * g;
  // A little low while she walks, so that the feet fore and aft both reach the ground.
  W.hipY += (-0.048 + abs(sin(2 * PI * f)) * 0.022) * g;
}

/** For who has hips of their own: the weight goes over the leg that stands, and the chest turns against the hips. */
export function stride(W, f, g, held) {
  // 1 when the left foot lands. The arms are asked a little early, since a spring comes late.
  const ahead = cos(2 * PI * (f + 0.3));
  const arm = cos(2 * PI * (f + 0.36));
  const over = cos(2 * PI * (f + 0.05));
  const full = held ? 0.3 : 1;
  W.upLx += (-arm * 0.46 + 0.04) * g * full;
  W.upRx += (arm * 0.46 + 0.04) * g;
  // An elbow bends as the arm comes forward, and hangs almost straight behind.
  W.elL += (0.12 + 0.34 * max(0, -arm)) * g * full;
  W.elR += (0.12 + 0.34 * max(0, arm)) * g;
  W.twist += ahead * 0.13 * g;
  W.headY += -ahead * 0.11 * g;
  W.hipX += over * 0.03 * g;
  W.roll += -over * 0.035 * g;
  W.headR += over * 0.03 * g;
  W.pitch += 0.05 * g;
  // Highest over a straight leg, lowest with both feet on the ground.
  W.hipY += (-0.034 + cos(4 * PI * f) * 0.012) * g;
}

/** How the hips go in a walk: round with the leg that goes forward, and down on the side that is in the air. */
export const hips = (f, g) => ({ yaw: -cos(2 * PI * (f + 0.3)) * 0.2 * g, roll: cos(2 * PI * f) * 0.06 * g });
