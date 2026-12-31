/** @file The shapes that the houses of this tale are built of. */

import { slab, soft } from 'pips-engine/look/geo.js';

export { ball, block, ease, flat, rod, rope, solid } from '../../../render/figures/shapes.js';

/** A board with sharp edges: cheap, for the many of a wall. */
export const board_ = (c, size, colour, rot = null) => slab({ c, size, rot }, soft(colour));
