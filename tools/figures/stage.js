/** @file The bare stage of `npm run figures`: one figure at a time, in the light of the book, with nothing round it. */
import { Box3, CircleGeometry, Color, Mesh, MeshStandardMaterial } from 'three';
import { createEngine } from '/src/render/stage/engine.js';
import { walker } from '/src/render/stage/walk.js';
import { show } from '/src/render/figures/bake.js';
import { setDetail } from '/src/render/figures/shapes.js';
import * as people from '/src/render/figures/people.js';
import * as cake from '/src/render/figures/cake-people.js';
import * as fresh from '/src/render/figures/cast.js';
import { piglet } from '/src/render/figures/piglet.js';
import { pig, PIGS } from '/src/render/figures/pig.js';
import { bear, BEARS } from '/src/render/figures/bear.js';
import { goldilocks } from '/src/render/figures/goldilocks.js';
import { dog } from '/src/render/figures/farm/dog.js';
import { cat } from '/src/render/figures/farm/cat.js';
import { donkey } from '/src/render/figures/farm/donkey.js';
import * as feast from '/src/tales/feast/figures.js';
import * as court from '/src/tales/feast/court.js';
import * as robbers from '/src/tales/band/robbers.js';

/** Without the full cheeks that a tale shows only when a mouth is full. */
const plain = (figure) => {
  if (figure.cheeks) show(figure.cheeks, false);
  return figure;
};

/** Who can stand here. Behind `new-`: the figure with a body of one piece. */
const CAST = {
  red: people.redHood,
  mother: people.mother,
  grandmother: people.grandmother,
  hans: () => plain(cake.hans()),
  gretel: () => plain(cake.gretel()),
  father: cake.father,
  witch: cake.witch,
  soot: () => cake.witch({ soot: true }),
  goldilocks,
  cinders: feast.cinders,
  belle: feast.belle,
  stepmother: feast.stepmother,
  tall: feast.tall,
  small: feast.small,
  fairy: court.fairy,
  prince: court.prince,
  king: court.king,
  'robber-big': robbers.big,
  'robber-thin': robbers.thin,
  'robber-small': robbers.small,
  pig: () => pig(PIGS[0]),
  bear: () => bear(Object.values(BEARS)[0]),
  dog,
  cat,
  donkey,
  'new-red': fresh.redHood,
  'new-mother': fresh.mother,
  'new-grandmother': fresh.grandmother,
  'new-belle': fresh.belle,
  'new-pig': () => piglet(PIGS[0]),
};

const canvas = /** @type {HTMLCanvasElement} */ (document.getElementById('c'));
const engine = createEngine(canvas);
engine.scene.background = new Color('#cfe6ee');
engine.camera.fov = 30;
engine.camera.updateProjectionMatrix();
const floor = new Mesh(new CircleGeometry(30, 40), new MeshStandardMaterial({ color: '#a9cf86', roughness: 1 }));
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
engine.scene.add(floor);

const count = (group) => {
  const out = { triangles: 0, meshes: 0, bones: 0 };
  group.traverse((o) => {
    if (o.isBone) out.bones += 1;
    if (!o.isMesh) return;
    const { index, attributes } = o.geometry;
    out.meshes += 1;
    out.triangles += Math.round((index ? index.count : attributes.position.count) / 3);
  });
  return out;
};

/**
 * One row: front, turned, side and back at rest, then `steps` pictures of one movement.
 * @param {string} name
 * @param {{ act: string, steps: number, every: number, cell: number, calm: boolean, turn: number }} ask
 */
function row(name, { act, steps, every, cell, calm, turn }) {
  const figure = CAST[name]();
  if (calm) figure.calm = true;
  engine.scene.add(figure.group);
  const cost = count(figure.group);
  const walk = walker(figure, { speed: 0.9 });
  const run = (seconds) => {
    for (let i = 0; i < Math.round(seconds * 60); i++) {
      if (act === 'walk') walk.update(1 / 60);
      figure.update(1 / 60);
    }
  };
  const sheet = document.createElement('canvas');
  sheet.width = cell * (4 + steps);
  sheet.height = Math.round(cell * 1.35);
  const ink = sheet.getContext('2d');
  let at = 0;
  const tall = { top: 2 };
  const shoot = (yaw, x = 0) => {
    const high = tall.top * 1.25; // room to jump
    const far = high / 2 / Math.tan(Math.PI / 12);
    engine.camera.position.set(x + Math.sin(yaw) * far, high * 0.6, Math.cos(yaw) * far);
    engine.camera.lookAt(x, high * 0.44, 0);
    engine.renderer.render(engine.scene, engine.camera);
    ink.drawImage(canvas, at * cell, 0, cell, sheet.height);
    at += 1;
  };
  walk.put(0, 0, 0);
  run(0.6);
  tall.top = new Box3().setFromObject(figure.group, true).max.y;
  for (const side of [0, 0.7, Math.PI / 2, Math.PI]) shoot(side);
  if (act === 'walk') {
    walk.put(-2, 0, Math.PI / 2);
    walk.go([[8, 0]], 0);
    run(1.4);
  } else if (act === 'sit') figure.sit = true;
  else figure.do(act);
  for (let i = 0; i < steps; i++) {
    run(every);
    shoot(turn, figure.group.position.x);
  }
  engine.scene.remove(figure.group);
  return { ...cost, picture: sheet.toDataURL('image/png') };
}

Object.assign(window, { figures: { names: Object.keys(CAST), row, setDetail } });
