/**
 * @file The cake on its plate: round until it is cut, then two halves, then four pieces as large as the cuts
 * made them. Each piece can go off with a bite; the cherry sits on one of them.
 */

import { BoxGeometry, CylinderGeometry, Group } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { paint, soft } from 'pips-engine/look/geo.js';
import { ball, rod, solid, sparing } from '../../render/figures/shapes.js';

export const RADIUS = 0.5;
/** The lightest quality draws the cake and its plate without the ink line. */
const drawn = (shapes) => (sparing() ? solid([], shapes) : solid(shapes));
const TAU = Math.PI * 2;

/** On the lightest quality a baked thing on the floor or the table loses its ink line: one draw call less. */
export function unlined(object) {
  if (sparing()) {
    object.traverse((one) => {
      if (one.name.endsWith(' ink')) one.visible = false;
    });
  }
  return object;
}

/** A layer of a wedge: the round edge, the top and bottom, and the two faces where it was cut. */
function layer(a0, a1, y, high, r, colour) {
  const wide = a1 - a0;
  const round = new CylinderGeometry(r, r, high, Math.max(2, Math.round(wide * 7)), 1, false, a0, wide);
  const faces = [a0, a1].map((a, i) => {
    const face = new BoxGeometry(r, high, 0.004);
    face.translate(r / 2, 0, 0);
    face.rotateY(a - Math.PI / 2 + i * 0.0001);
    return face;
  });
  const whole = wide > TAU - 0.01;
  const all = mergeGeometries([round, ...(whole ? [] : faces)]);
  all.deleteAttribute('uv');
  all.translate(0, y, 0);
  return paint(all, soft(colour));
}

/** The crumbs that show the cake is sponge: on top a white icing with a few dots. */
const wedge = (a0, a1) => [
  layer(a0, a1, 0.1, 0.14, RADIUS * 0.94, '#d9984f'),
  layer(a0, a1, 0.2, 0.06, RADIUS * 0.96, '#e05c5c'),
  layer(a0, a1, 0.26, 0.09, RADIUS, '#fff3e2'),
];

const angle = (a) => ((a % TAU) + TAU) % TAU;

export function cakeProps() {
  const object = new Group();
  object.add(drawn([rod([0, 0.015, 0], RADIUS * 1.22, 0.03, '#fff8ea', { sides: 36 })]));
  const slots = [0, 1, 2, 3].map(() => {
    const slot = new Group();
    object.add(slot);
    return slot;
  });
  const cherry = drawn([ball([0, 0, 0], 0.065, '#d8262f'), ball([-0.02, 0.025, 0.04], 0.015, '#ffffff'), rod([0.02, 0.075, 0], 0.008, 0.09, '#5cab4f', { rot: [0, 0, -0.4] })]);
  object.add(cherry);
  /** Where each piece is: from which angle to which, and whether it is still on the plate. */
  const pieces = slots.map((slot) => ({ slot, from: 0, to: 0, gone: false, out: 0, target: null }));
  let cherryOn = 0;

  function make(i, from, to) {
    const piece = pieces[i];
    piece.slot.clear();
    Object.assign(piece, { from, to });
    if (to - from > 0.001) piece.slot.add(drawn(wedge(from, to)));
    piece.slot.visible = to - from > 0.001;
  }

  const middle = (i) => {
    const a = (pieces[i].from + pieces[i].to) / 2;
    return [Math.sin(a), Math.cos(a)];
  };

  return {
    object,
    pieces,
    /** How wide each piece is, as a part of the whole. */
    size: (i) => (pieces[i].to - pieces[i].from) / TAU,
    middle,
    /** The angles the pieces are cut at: none, one stroke through the middle, or two. */
    cut(...at) {
      for (const piece of pieces) Object.assign(piece, { gone: false, out: 0, target: null });
      for (const slot of slots) {
        slot.position.set(0, 0, 0);
        slot.scale.setScalar(1);
      }
      if (!at.length) {
        make(0, 0, TAU);
        for (let i = 1; i < 4; i += 1) make(i, 0, 0);
      } else if (at.length === 1) {
        const a = angle(at[0]);
        make(0, a, a + Math.PI);
        make(1, a + Math.PI, a + TAU);
        make(2, 0, 0);
        make(3, 0, 0);
      } else {
        const a = angle(at[0]);
        let b = angle(at[1] - a) % Math.PI;
        // Never a sliver.
        b = Math.max(0.5, Math.min(Math.PI - 0.5, b));
        make(0, a, a + b);
        make(1, a + b, a + Math.PI);
        make(2, a + Math.PI, a + Math.PI + b);
        make(3, a + Math.PI + b, a + TAU);
      }
      cherryOn = 0;
      cherry.visible = true;
    },
    cherry(i) {
      cherryOn = i;
    },
    update(dt) {
      pieces.forEach((piece, i) => {
        if (piece.target) return;
        const [x, z] = piece.to - piece.from < TAU - 0.01 ? middle(i) : [0, 0];
        const k = 1 - Math.exp(-dt * 12);
        piece.slot.position.x += (x * piece.out - piece.slot.position.x) * k;
        piece.slot.position.z += (z * piece.out - piece.slot.position.z) * k;
      });
      const on = pieces[cherryOn];
      const [x, z] = on.to - on.from < TAU - 0.01 ? middle(cherryOn) : [0, 0.2];
      const s = on.slot.scale.x;
      cherry.position.set(on.slot.position.x + x * RADIUS * 0.6 * s, on.slot.position.y + 0.34 * s, on.slot.position.z + z * RADIUS * 0.6 * s);
      cherry.scale.setScalar(s);
      cherry.visible = !on.gone;
    },
  };
}
