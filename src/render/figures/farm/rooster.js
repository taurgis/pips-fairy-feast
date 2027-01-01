/**
 * @file The cock of Bremen: a red-brown bird with a golden neck, a red comb and a high tail of dark green
 * feathers. He walks one foot after the other and keeps his head still while his body passes under it, as a
 * real one does, and to crow he stands tall, throws his head back and then pushes it forward. How he moves
 * is in rooster-move.js.
 */

import { Group } from 'three';
import { bake } from '../bake.js';
import { ball, flat, placed, rope, shadow, solid } from '../shapes.js';
import { moveBird } from './rooster-move.js';

const { sin, cos, PI, min } = Math;

const BODY = '#c4502c';
const NECK = '#f0a035';
const BREAST = '#9a3a28';
const GREEN = '#1f6b66';
const BLUE = '#27456f';
const RED = '#e0333c';
const YELLOW = '#f4c13d';
const INK = '#1d3b40';

/** A long curved tail feather: a flat band along a path. */
const feather = (path, r, colour) => rope(path, (t) => r * (0.4 + sin(min(1, t * 0.9 + 0.1) * PI) * 0.75), colour, 12);

function part(at, inked = [], plain = [], parent = null) {
  const g = placed(solid(inked, plain), at[0], at[1], at[2]);
  parent?.add(g);
  return g;
}

function shapes() {
  const group = new Group();
  const root = new Group();
  group.add(root);
  const body = placed(new Group(), 0, 0.31, 0);
  root.add(body);

  const torso = part([0, 0, 0], [
    ball([0, 0.015, 0], [0.135, 0.14, 0.19], BODY, (v, u) => {
      const k = 1 + u.z * 0.12;
      v.x *= k;
      v.y = v.y * k + (u.z < -0.4 ? (-u.z - 0.4) * 0.07 : 0);
    }, null, [18, 22]),
  ], [ball([0, -0.01, 0.085], [0.118, 0.12, 0.105], BREAST)], body);

  const neck = part([0, 0.08, 0.12], [
    ball([0, 0.075, 0.005], [0.07, 0.13, 0.072], NECK, (v, u) => {
      const k = 1.25 - (u.y + 1) * 0.22;
      v.x *= k;
      v.z *= k;
    }),
  ], [
    // The pointed feathers that hang from his neck over his shoulders.
    ...[-2, -1, 0, 1, 2].map((i) => ball([i * 0.036, -0.012 - Math.abs(i) * 0.002, 0.05 - Math.abs(i) * 0.02], [0.026, 0.062, 0.02], NECK, (v, u) => { v.x *= 1 + Math.min(0, u.y) * 0.8; }, [-0.35, i * 0.4, i * 0.12])),
  ], torso);

  const head = part([0, 0.17, 0.015], [ball([0, 0.035, 0.005], [0.07, 0.07, 0.072], NECK)], [
    // The wattles hang under the beak.
    ball([0.02, -0.04, 0.062], [0.018, 0.036, 0.016], RED),
    ball([-0.02, -0.04, 0.062], [0.018, 0.036, 0.016], RED),
  ], neck);

  // The comb stands on top, and shoots up when he sees something.
  const comb = part([0, 0.085, 0.005], [], [
    ball([0, 0.02, 0.04], [0.016, 0.036, 0.025], RED, null, [0.5, 0, 0]),
    ball([0, 0.04, 0.003], [0.018, 0.048, 0.03], RED),
    ball([0, 0.027, -0.04], [0.017, 0.04, 0.027], RED, null, [-0.55, 0, 0]),
  ], head);

  const beakUp = part([0, 0.032, 0.066], [ball([0, 0.002, 0.032], [0.032, 0.022, 0.05], YELLOW, (v, u) => { const k = 1 - Math.max(0, u.z) * 0.85; v.x *= k; v.y *= k; })], [], head);
  const beakLow = part([0, 0.018, 0.064], [ball([0, -0.006, 0.024], [0.022, 0.012, 0.034], '#d99b25', (v, u) => { const k = 1 - Math.max(0, u.z) * 0.8; v.x *= k; v.y *= k; })], [], head);
  beakLow.add(solid([], [ball([0, 0.003, 0.018], [0.012, 0.004, 0.02], '#c8454f')]));

  const eyes = [1, -1].map((s) => part([s * 0.055, 0.052, 0.046], [], [
    flat([0, 0, 0], [0.019, 0.022, 0.014], '#ffd76a', [0, s * 0.8, 0]),
    flat([s * 0.008, 0, 0.009], [0.011, 0.015, 0.009], INK, [0, s * 0.8, 0]),
    flat([s * 0.012, 0.008, 0.017], [0.005, 0.005, 0.004], '#ffffff'),
  ], head));
  const lidded = (up) => {
    const g = new Group();
    for (const s of [1, -1]) {
      const dy = up ? 0.018 : -0.014;
      g.add(solid([], [rope([[s * 0.046, 0.05, 0.078], [s * 0.064, 0.05 + dy, 0.064], [s * 0.074, 0.05, 0.042]], 0.007, INK, 8)]));
    }
    head.add(g);
    return g;
  };
  const shut = lidded(false);
  const glee = lidded(true);

  const wings = [1, -1].map((s) => part([s * 0.12, 0.075, 0.07], [
    ball([s * 0.012, -0.045, -0.085], [0.032, 0.082, 0.135], BODY, (v, u) => { if (u.z < 0) v.y *= 1 + u.z * 0.45; }, [0.18, 0, 0]),
  ], [
    ball([s * 0.034, -0.07, -0.11], [0.018, 0.036, 0.1], BREAST, null, [0.18, 0, 0]),
    ...[0, 1, 2].map((i) => ball([s * 0.026, -0.052 - i * 0.03, -0.2 + i * 0.018], [0.013, 0.018, 0.062], i === 1 ? BLUE : GREEN, null, [0.3, 0, 0])),
  ], torso));

  const tail = part([0, 0.07, -0.16], [
    feather([[0, 0, 0], [0, 0.17, -0.07], [0, 0.23, -0.2], [0, 0.16, -0.31], [0, 0.04, -0.34]], 0.032, GREEN),
    feather([[0.025, -0.01, 0], [0.04, 0.12, -0.09], [0.05, 0.15, -0.2], [0.055, 0.07, -0.28], [0.055, -0.03, -0.29]], 0.027, BLUE),
    feather([[-0.025, -0.01, 0], [-0.04, 0.12, -0.09], [-0.05, 0.15, -0.2], [-0.055, 0.07, -0.28], [-0.055, -0.03, -0.29]], 0.027, BLUE),
    feather([[0, 0.01, 0], [0.012, 0.2, -0.03], [0.015, 0.29, -0.12], [0.018, 0.26, -0.22]], 0.022, '#2d8a6c'),
    ball([0, 0.005, -0.015], [0.07, 0.06, 0.06], BREAST),
  ], [], torso);

  const legs = [1, -1].map((s) => {
    const upper = part([0, 0, 0], [], [ball([0, -0.04, 0], [0.04, 0.062, 0.048], BODY)], root);
    const lower = part([0, -0.1, 0], [rope([[0, 0.01, 0], [0, -0.05, 0.002], [0, -0.1, 0]], 0.014, YELLOW, 6)], [], upper);
    const toes = [-0.55, 0, 0.55].map((a) => rope([[0, -0.006, 0], [sin(a) * 0.035, -0.014, cos(a) * 0.035], [sin(a) * 0.075, -0.02, cos(a) * 0.07]], 0.011, YELLOW, 6));
    const foot = part([0, -0.1, 0], [...toes, rope([[0, -0.006, 0], [0, -0.016, -0.04]], 0.01, YELLOW, 4)], [], lower);
    return { upper, lower, foot, s };
  });
  return { group, root, body, torso, neck, head, comb, beakUp, beakLow, eyes, shut, glee, wings, tail, legs };
}

export function rooster() {
  const p = shapes();
  const spot = shadow(1, 1);
  p.group.add(spot);
  const tree = bake(p.root);
  p.group.remove(p.root);
  p.group.add(tree.object);
  const b = tree.bone;
  const bones = {
    body: b(p.body), torso: b(p.torso), neck: b(p.neck), head: b(p.head), comb: b(p.comb), beakUp: b(p.beakUp), beakLow: b(p.beakLow),
    eyes: p.eyes.map(b), shut: b(p.shut), glee: b(p.glee), wings: p.wings.map(b), tail: b(p.tail),
    legs: p.legs.map((l) => ({ upper: b(l.upper), lower: b(l.lower), foot: b(l.foot), s: l.s })),
  };
  return moveBird(p.group, bones, spot);
}
