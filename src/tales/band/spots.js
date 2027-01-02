/** @file Where everybody stands on more than one page, and in the games: `[x, z, turn]`; and their calls. */

/** The call of each, on a note of one chord (src/audio/effects.js). */
export const CALLS = Object.freeze({ donkey: 'bray', dog: 'woof', cat: 'miaow', cock: 'crow' });

/** The colours of the notes that rise from the instruments. */
export const NOTE_COLOURS = Object.freeze(['#ffd24d', '#ff7a59', '#5ec8e8', '#c58cff']);

/** On the road: where each of the three sits, and where the donkey and Pip come to stand. */
export const MEET = Object.freeze({ donkey: [-1.55, 0.4, 1.35], dog: [0.35, 0.45, -1], pip: [-2.75, 0.9, 1.3] });
/** The rehearsal: the two players with their instruments (players.js), and Pip beside them with cotton in his ears. */
export const BAND = Object.freeze({ donkey: [-1.45, -0.15, 0.55], dog: [0.6, 0.05, -0.45], pip: [-2.8, -0.45, 1.05] });
/** The nest in the crown of a tree behind the band. */
export const TREE_NEST = Object.freeze([-1.3, 2.3, -3.4]);
/** Under the sleeping tree. */
export const NIGHT = Object.freeze({ donkey: [-1.45, 0.15, 1.2], dog: [0.55, 0.25, -0.9], pip: [2.35, 0.85, -0.8] });
/** Before the house: who waits to climb, and where the pumpkin ends up. */
export const WAIT = Object.freeze({ dog: [-0.3, 0.75, 1.5], cat: [-1.35, 0.8, 1.5], cock: [-2.25, 0.85, 1.5], pip: [-3.15, 0.65, 1.2] });
/** The stump with the pumpkin: while it is cut, and where it stays. */
export const CARVE = Object.freeze([-0.6, 0.75]);
export const LANTERN = Object.freeze([-2.75, -0.55]);
