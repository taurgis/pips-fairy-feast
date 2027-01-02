/** @file Who lives in the wood and answers a tap: the owl on her stump, the wolf, and butterflies. */

import { Group } from 'three';
import { butterflies } from 'pips-engine/world/life/butterflies.js';
import { owl } from 'pips-engine/world/life/owls.js';
import { rod, shadow, solid } from '../figures/shapes.js';
import { createWolf } from '../figures/wolf.js';
import { CLOTH, tie } from '../figures/wolf-cloth.js';
import { piggies } from './piggies.js';

const STUMP = 0.55;
/** From above his head hides most of the handkerchief: it is larger here. */
const WORN = 1.5;

/** @param {{ preset: 'saver'|'balanced'|'high', sound(name: string): void, calm(): boolean }} world */
export function residents({ preset, sound, calm }) {
  const group = new Group();
  const wolf = createWolf({ preset, plain: true, more: CLOTH });
  tie(wolf, false);
  wolf.group.scale.setScalar(1.25);
  wolf.group.add(shadow(0.42, 0.5));
  const stump = solid([
    rod([0, STUMP / 2, 0], 0.2, STUMP, '#8a5c3b', { top: 0.17, sides: 9 }),
    rod([0, STUMP + 0.01, 0], 0.17, 0.03, '#d8b07a', { sides: 9 }),
  ]);
  const bird = owl({ size: 0.82, seed: 4 });
  bird.object.position.y = STUMP + 0.02;
  // The drawing is flat: tipped back, it faces the camera that looks down.
  bird.object.rotation.x = -0.5;
  stump.add(bird.object);
  const flies = [];
  let hop = 0;
  let waving = 0;
  const pigs = piggies({ calm, preset });
  group.add(wolf.group, stump, pigs.group);

  return {
    group,
    wolf,
    pigs,
    /** Once he was given the handkerchief, he wears it here too. @param {boolean} on */
    given: (on) => tie(wolf, on, WORN),
    /** @param {import('./layout.js').Layout} layout */
    place(layout) {
      stump.position.set(layout.owl[0], 0, layout.owl[1]);
      wolf.group.position.set(layout.wolf[0], 0, layout.wolf[1]);
      wolf.group.rotation.set(0, layout.wolf[2], 0);
      for (const old of flies.splice(0)) {
        group.remove(old.object);
        old.dispose?.();
      }
      const made = butterflies({ spots: layout.flies, kinds: [0, 1], size: 0.75, seed: 3 });
      made.object.position.y = 0.2;
      group.add(made.object);
      flies.push(made);
    },
    /** What answers a finger. @returns {{ what: string, at: number[], r: number, run(): void }[]} */
    things() {
      const { x, z } = stump.position;
      const at = wolf.group.position;
      return [
        {
          what: 'owl',
          at: [x, STUMP + 0.35, z],
          r: 0.7,
          run: () => {
            hop = calm() ? 0 : 0.6;
            sound('hoot');
          },
        },
        {
          what: 'wolf',
          at: [at.x, 0.9, at.z],
          r: 1,
          run: () => {
            wolf.poke(1);
            wolf.setPose('wave');
            waving = 2.2;
            sound('growl');
          },
        },
      ];
    },
    /** @param {number} dt @param {number} t */
    update(dt, t) {
      const still = calm();
      wolf.setCalm(still);
      wolf.update(dt);
      if (waving > 0) {
        waving -= dt;
        if (waving <= 0) wolf.setPose(null);
      }
      hop = Math.max(0, hop - dt);
      bird.object.position.y = STUMP + 0.02 + Math.abs(Math.sin((hop / 0.6) * Math.PI * 2)) * 0.14;
      bird.update(t, still);
      for (const made of flies) made.update(t, still);
      pigs.update(dt);
    },
  };
}
