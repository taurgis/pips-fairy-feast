/**
 * @file How each pig walks, by its temper: how long a step takes, how high a trotter comes, how much it bobs
 * and waddles, how far the arms swing, and how it carries itself.
 */

/**
 * `quick` patters and bounces, `copy` swaggers, `steady` takes long calm steps with its chin up, and `slow`,
 * mother, sways from side to side.
 */
export const GAITS = {
  quick: { step: 0.85, lift: 0.095, bob: 2.4, waddle: 0.6, swing: 1.35, lean: 0.07, chin: -0.06, nod: 0.6, tilt: 0 },
  copy: { step: 1.05, lift: 0.08, bob: 1.3, waddle: 1.9, swing: 1.6, lean: 0, chin: 0, nod: 1, tilt: 1.6 },
  steady: { step: 1.2, lift: 0.055, bob: 0.7, waddle: 0.8, swing: 0.6, lean: -0.05, chin: -0.1, nod: 0.5, tilt: 0 },
  slow: { step: 1.35, lift: 0.045, bob: 0.8, waddle: 1.5, swing: 0.45, lean: 0.03, chin: 0.04, nod: 0.8, tilt: 0.6 },
};
