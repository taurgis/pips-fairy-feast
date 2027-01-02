/**
 * @file The handkerchief at bedtime: grandmother holds it up with the flower to the child, Pip fetches it
 * and sleeps with his nose on it. It is never in the air by itself.
 */

import { Vector3 } from 'three';
import { jawsAt } from '../../render/figures/bite.js';

/** Where it lies for the night: under Pip's nose once he has curled up. */
const BED = { x: -0.5, y: 0.02, z: 0.79 };

/** @param {import('./set.js').Toolbox} S @param {number} line the sentence that gives it */
export function handkerchief(S, line) {
  const { pip, red, grandma, go, cast, things, later, L } = S;
  const cloth = things.hanky;
  const at = new Vector3();
  const other = new Vector3();
  /** For `seconds` it hangs under the point that `find` gives. @param {number} seconds @param {number} drop @param {() => Vector3} find */
  const hang = (seconds, drop, find) =>
    cast.arc({ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 0 }, seconds, 0, () => {
      const p = find();
      cloth.position.set(p.x, p.y - drop, p.z + 0.06);
      cloth.parent.worldToLocal(cloth.position);
    });
  const hands = () => {
    grandma.arms[0].hand.getWorldPosition(at);
    grandma.arms[1].hand.getWorldPosition(other);
    return at.add(other).multiplyScalar(0.5);
  };
  /** In Pip's mouth. It shows its flower to the child, so when he walks sideways it hangs a little ahead of his chest. */
  const mouth = () => {
    jawsAt(pip, at);
    at.x += Math.sin(pip.group.rotation.y) * 0.1;
    return at;
  };

  later(L(line, 0.2), () => {
    red.group.parent.add(cloth);
    cloth.visible = true;
    cloth.rotation.set(Math.PI / 2, 0, 0);
    cloth.scale.setScalar(0.8);
    grandma.want = { headY: -0.3, upLx: 1.1, upRx: 1.1, elL: 0.5, elR: 0.5 };
    hang(2.6, 0.2, hands);
  });
  later(L(line, 0.9), () => {
    go.pip.go([[0.2, 1.55], [1.7, 1.65], [2.4, 0.75]], 2.8, 2.2);
    pip.look([2.6, 0.9, -0.1]);
  });
  later(L(line, 2.75), () => {
    grandma.want = { headY: -0.3 };
    pip.look(null);
    // Half the cloth: its top edge is between his jaws.
    hang(2.1, 0.21, mouth);
    go.pip.go([[1.75, 1.75], [0.2, 1.5], [-0.15, 0.8]], -1.57, 2.2);
  });
  later(L(line, 4.9), () => {
    cast.arc(cloth.position, { ...BED }, 0.5, 0.05, (k) => {
      cloth.rotation.x = (Math.PI / 2) * (1 - k);
      cloth.scale.setScalar(0.8 + 0.25 * k);
    });
    pip.look([BED.x, BED.y, BED.z]);
  });
  later(L(line, 5.7), () => pip.look(null));
}
