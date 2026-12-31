/** @file The part of the ground that is painted, per layout, in units; round it lies the bare floor of the wood. */

/** The floor under the trees, where the painting ends. */
export const FLOOR = '#22634a';
/** What the wood fades into, far off. */
export const HAZE = '#b9e0c4';

export const FIELD = Object.freeze({
  wide: { x0: -11.5, x1: 11.5, z0: -11.5, z1: 5.75, pixels: 88 },
  tall: { x0: -6.5, x1: 6.5, z0: -17, z1: 5.75, pixels: 90 },
});
