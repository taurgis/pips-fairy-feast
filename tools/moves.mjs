/**
 * How everybody moves in a tale (docs/motion.md): plays every page on the built game, 60 pictures a second,
 * and says who jumps from one picture to the next, whose feet slide, and who stands like a statue.
 *
 *   npm run moves -- pigs             every page, and a table at the end
 *   npm run moves -- pigs 8           one page, with each moment
 *   npm run moves -- pigs 8 4.6 0.08  a row of pictures from 4.6 s, one every 0.08 s, in moves/
 */
import { mkdirSync } from 'node:fs';
import { launch, servePreview } from 'pips-engine/testing/browser/game.mjs';
import { openTale, stopClock, TABLET } from '../tests/e2e/game.mjs';

const [tale = 'pigs', only, from, every = '0.08'] = process.argv.slice(2);
/** Pictures in a row, and in one line of it. */
const ROW = [24, 6];
/** What a page may have. A jump is counted once for a figure, however many joints jump along. */
const MOST = { jumps: 0, slide: 0.05, still: 2 };

const say = (line) => process.stdout.write(`${line}\n`);
const server = await servePreview();
const browser = await launch();
const page = await browser.newPage({ viewport: TABLET });
await page.addInitScript(() => {
  /** @type {any} */ (window).__PIP_TEST__ = { attach: (api) => { /** @type {any} */ (window).__pip = api; } };
});
await page.goto(server.resolvedUrls.local[0]);
await page.waitForFunction(() => /** @type {any} */ (window).__pip);
await stopClock(page);
await openTale(page, 'self', tale);

/** Goes to a page and hands out a clock: `window.__play(seconds)` plays on to there. */
const turnTo = (number) => page.evaluate((n) => {
  const { screens } = /** @type {any} */ (window).__pip;
  const { story } = screens;
  while (story.state.page < n) story.next();
  let i = 0;
  /** @type {any} */ (window).__play = (seconds) => {
    for (; i / 60 < seconds; i += 1) {
      story.update(1 / 60);
      // The game is played by itself, and who reads alone is never waited for.
      if (story.state.holding && i % 90 === 0) story.step();
      if (story.state.waiting) story.next();
    }
  };
}, number - 1);

/** One page played to three seconds after its last word. */
const measure = () => page.evaluate(() => {
  const { screens, engine } = /** @type {any} */ (window).__pip;
  const { story } = screens;
  const { actors } = story.set.cast;
  const dt = 1 / 60;
  const found = { seconds: 0, jumps: [], still: [], slides: {} };
  const list = (figure) => {
    if (figure.bones) return figure.bones;
    const all = { body: figure.body, head: figure.head };
    figure.legs?.forEach((leg, i) => Object.assign(all, { [`foot${i}`]: leg.foot, [`knee${i}`]: leg.shin }));
    figure.arms?.forEach((arm, i) => Object.assign(all, { [`hand${i}`]: arm.paw ?? arm.hand, [`elbow${i}`]: arm.fore }));
    figure.ears?.forEach((ear, i) => { all[`ear${i}`] = ear; });
    return all;
  };
  const angle = (u, v) => Math.acos(Math.min(1, Math.max(-1, u[0] * v[0] + u[1] * v[1] + u[2] * v[2])));
  const before = {};
  let camera = null;
  let place = null;
  let t = 0;
  let after = 0;
  const end = (who, was) => {
    if (was && t - was.since > 1.2) found.still.push({ who, at: +was.since.toFixed(1), long: +(t - was.since).toFixed(1) });
  };
  const look = () => {
    t += dt;
    const here = engine.camera.position.clone();
    // A cut: the camera is elsewhere at once, or another place is shown, which may look much the same from where it stands.
    const shown = Object.values(story.set.places ?? {}).find((one) => one.group.visible);
    const cut = camera && (here.distanceTo(camera) > 0.4 || shown !== place);
    camera = here;
    place = shown;
    for (const [who, figure] of Object.entries(actors)) {
      const was = before[who];
      if (!figure?.group?.visible) {
        end(who, was);
        delete before[who];
        continue;
      }
      figure.group.updateWorldMatrix(true, true);
      const now = {};
      let fastest = 0;
      const jumped = [];
      // The leaps of the engine's own fox start in one picture, and are meant to.
      const leaps = ['cheer', 'jump', 'oops'].includes(figure.pose);
      for (const [name, bone] of Object.entries(list(figure))) {
        const e = bone?.matrixWorld?.elements;
        if (!e) continue;
        const size = Math.hypot(e[0], e[1], e[2]);
        // Hidden: a tongue that is not out, a nightcap that is not on.
        if (size < 0.01) continue;
        const part = { at: [e[12], e[13], e[14]], x: [e[0] / size, e[1] / size, e[2] / size], moved: null, turned: 0 };
        now[name] = part;
        const old = was?.bones[name];
        if (!old || cut) continue;
        part.moved = Math.hypot(...part.at.map((v, i) => v - old.at[i]));
        part.turned = angle(part.x, old.x);
        fastest = Math.max(fastest, part.moved / dt);
        // A paw comes off the ground quickly; a body never does.
        const most = /^(foot|hand|paw|toes|knee|elbow|shank|fore)/.test(name) ? 0.12 : 0.06;
        if (old.moved !== null && !leaps && ((part.moved > most && part.moved > 3 * old.moved + 0.03) || (part.turned > 0.6 && part.turned > 3 * old.turned + 0.3))) jumped.push(`${name} ${part.moved.toFixed(2)}`);
        if ((figure.bones?.pawL ? /^paw|^toes/ : /^foot|^hand/).test(name) && !figure.asleep) ((found.slides[who] ??= {})[name] ??= []).push([part.at[1], Math.hypot(part.at[0] - old.at[0], part.at[2] - old.at[2]), t]);
      }
      if (jumped.length) found.jumps.push({ who, at: +t.toFixed(2), what: jumped.slice(0, 5).join(', ') });
      const calm = was?.since ?? t;
      if (fastest > 0.045) end(who, was);
      before[who] = { bones: now, since: fastest > 0.045 ? t : calm };
    }
  };
  // Played a picture at a time, so that every one is looked at.
  for (let n = 1; n < 9000 && after < 3; n += 1) {
    /** @type {any} */ (window).__play(n * dt);
    look();
    if (story.state.read) after += dt;
  }
  for (const [who, was] of Object.entries(before)) end(who, was);
  found.seconds = +t.toFixed(1);
  // A foot slides when it is on the ground, and moves along it.
  for (const [who, feet] of Object.entries(found.slides)) {
    let far = 0;
    let first = null;
    const ground = Math.min(...Object.values(feet).map((steps) => steps.reduce((least, [y]) => Math.min(least, y), 9)));
    for (const steps of Object.values(feet)) {
      for (const [y, moved, at] of steps) {
        if (y > ground + 0.02 || moved / dt < 0.15) continue;
        far += moved;
        first ??= +at.toFixed(1);
      }
    }
    found.slides[who] = { far: +far.toFixed(2), first };
  }
  return found;
});

const pages = (await import(`../src/tales/${tale}/tale.js`)).PAGES.length;
let over = 0;
if (from) {
  mkdirSync('moves', { recursive: true });
  await turnTo(Number(only));
  const file = `moves/${tale}-${only}-${from}.png`;
  await page.evaluate(([start, step, many, wide]) => {
    const { engine } = /** @type {any} */ (window).__pip;
    const sheet = document.createElement('canvas');
    const high = Math.round((320 * engine.canvas.height) / engine.canvas.width);
    Object.assign(sheet, { width: 320 * wide, height: high * Math.ceil(many / wide), id: 'row' });
    sheet.style.cssText = 'position:fixed;inset:0 auto auto 0;z-index:99999';
    for (let i = 0; i < many; i += 1) {
      /** @type {any} */ (window).__play(start + i * step);
      engine.render(true);
      sheet.getContext('2d').drawImage(engine.canvas, (i % wide) * 320, Math.floor(i / wide) * high, 318, high - 2);
    }
    document.body.append(sheet);
  }, [Number(from), Number(every), ...ROW]);
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.locator('#row').screenshot({ path: file });
  say(file);
} else {
  for (let n = only ? Number(only) : 1; n <= (only ? Number(only) : pages); n += 1) {
    await turnTo(n);
    const { seconds, jumps, still, slides } = await measure();
    const slid = Object.entries(slides).filter(([, { far }]) => far > MOST.slide);
    const stands = still.filter(({ long }) => long > MOST.still);
    over += jumps.length + slid.length + stands.length;
    say(`page ${n}, ${seconds} s: ${jumps.length} jumps, ${slid.map(([who, { far }]) => `${who} slides ${far}`).join(', ') || 'nobody slides'}, longest still ${Math.max(0, ...still.map(({ long }) => long))} s`);
    if (!only) continue;
    for (const { who, at, what } of jumps) say(`  jump   ${at} s  ${who}: ${what}`);
    for (const [who, { far, first }] of slid) say(`  slide  from ${first} s  ${who}: ${far}`);
    for (const { who, at, long } of stands) say(`  still  ${at} s  ${who}: ${long} s`);
  }
}
await browser.close();
await server.close();
process.exitCode = over ? 1 : 0;
