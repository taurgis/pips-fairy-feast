/** @file What the film camera (../film.mjs) runs inside the page. Each function is sent there whole, so none of them uses anything outside itself. */

/** Before the game starts: sound elements that run on the clock of the film, so that picture and voice keep step. */
export const fakeSound = () => {
  const w = /** @type {any} */ (window);
  w.__PIP_TEST__ = { attach: (api) => { w.__pip = api; } };
  /** The voice is recorded at 64 kbit a second, so its length follows from its size. */
  const BITS = 64000;
  const all = new Set();
  w.__loading = 0;
  w.Audio = class extends EventTarget {
    constructor() {
      super();
      Object.assign(this, { paused: true, ended: false, currentTime: 0, readyState: 0, duration: 1e9, volume: 1, muted: false, file: '' });
      all.add(this);
    }

    set src(file) {
      Object.assign(this, { file, readyState: 0, currentTime: 0, ended: false, paused: true, duration: 1e9 });
    }

    get src() {
      return this.file;
    }

    async load() {
      const { file } = this;
      if (file.startsWith('data:')) return;
      w.__loading += 1;
      const bytes = await (await fetch(file)).arrayBuffer();
      w.__loading -= 1;
      if (file !== this.file) return;
      Object.assign(this, { duration: bytes.byteLength * 8 / BITS, readyState: 4 });
      this.dispatchEvent(new Event('loadedmetadata'));
    }

    play() {
      if (this.ended) this.currentTime = 0;
      Object.assign(this, { paused: false, ended: false });
      return Promise.resolve();
    }

    pause() {
      this.paused = true;
    }

    setAttribute() {}
  };
  w.__sound = (dt) => {
    for (const one of all) {
      if (one.paused || one.ended || one.readyState < 1) continue;
      one.currentTime += dt;
      if (one.currentTime < one.duration) continue;
      Object.assign(one, { currentTime: one.duration, ended: true, paused: true });
      one.dispatchEvent(new Event('ended'));
    }
  };
};

/** Walks to the house of a tale and waits until its first page is there. */
export const openTale = async ([tale, page, calm, read, quality]) => {
  const { state, screens } = /** @type {any} */ (window).__pip;
  const run = (times) => {
    for (let i = 0; i < times; i += 1) screens.update(1 / 30);
  };
  state.change({ calm, quality, read, at: { tale, page }, way: 'aloud', muted: true, soundChosen: true });
  run(90);
  screens.tap(tale);
  for (let i = 0; i < 500 && screens.screen !== 'tale'; i += 1) {
    run(3);
    await new Promise((go) => { setTimeout(go, 4); });
  }
  return screens.screen;
};

/** Makes `window.__film`: a clock for the page, and a hand that plays the games as the hint shows them. */
export const makeFilm = async ([hand, script]) => {
  const w = /** @type {any} */ (window);
  const { screens, engine } = w.__pip;
  const { story } = screens;
  const { set } = story;
  const dt = 1 / 60;
  let act = null;
  let clock = 0;
  let pageAt = story.state.page;
  let finger = null;
  /** What the hand still has to do, one thing a picture. */
  let plan = [];
  let rest = 1.2;

  const start = set.start.bind(set);
  set.start = (run) => {
    act = start(run);
    return act;
  };
  const wait = async () => {
    while (w.__loading > 0) await new Promise((go) => { setTimeout(go, 3); });
  };
  const put = (x, y, down) => {
    finger = { x, y };
    screens.touch(x, y, down);
  };
  const lift = () => {
    if (finger) screens.lift();
    finger = null;
  };
  const along = (points, k) => {
    const long = points.slice(1).map((p, i) => Math.hypot(p.x - points[i].x, p.y - points[i].y));
    let far = k * long.reduce((a, b) => a + b, 0);
    let i = 0;
    while (i < long.length - 1 && far > long[i]) {
      far -= long[i];
      i += 1;
    }
    const q = long[i] ? Math.min(1, far / long[i]) : 1;
    const [a, b] = [points[i], points[i + 1]];
    return { x: a.x + (b.x - a.x) * q, y: a.y + (b.y - a.y) * q };
  };

  const byScript = () => {
    while (script.length && clock >= script[0].t) {
      const { what, x, y } = script.shift();
      const box = engine.canvas.getBoundingClientRect();
      if (what === 'up') lift();
      else if (what === 'step') story.step();
      else put(x * box.width, y * box.height, what === 'down');
    }
  };
  const planned = (hint) => {
    const [from] = hint.at;
    const frames = (n, move) => {
      for (let i = 0; i < n; i += 1) plan.push(() => move(i / (n - 1)));
    };
    plan.push(() => put(from.x, from.y, true));
    if (hint.kind === 'tap') frames(6, () => {});
    else if (hint.kind === 'hold') frames(100, () => put(from.x, from.y, false));
    else {
      const way = hint.path ?? [from, ...(hint.via ? [hint.via] : []), ...(hint.to ? [hint.to] : [])];
      frames(54, (k) => {
        const p = along(way, k);
        put(p.x, p.y, false);
      });
      frames(6, () => {});
    }
    plan.push(lift);
    rest = hint.kind === 'tap' ? 0.7 : 0.5;
  };
  const play = () => {
    if (script) {
      byScript();
      return;
    }
    if (hand === 'none' || !story.state.game || !act || act.done) {
      plan = [];
      lift();
      rest = 1.2;
      return;
    }
    if (plan.length) {
      plan.shift()();
      return;
    }
    rest -= dt;
    if (rest > 0) return;
    if (hand === 'step') {
      if (story.state.holding) story.step();
      rest = 1.5;
      return;
    }
    const hint = act.coach?.();
    if (hint) planned(hint);
  };

  await wait();
  w.__film = {
    /** Plays on to second `t`. False when the page was turned before that. */
    async to(t) {
      while (clock < t - 1e-6) {
        play();
        w.__sound(dt);
        screens.update(dt);
        clock += dt;
        if (w.__loading > 0) await wait();
        if (story.state.page !== pageAt) {
          pageAt = story.state.page;
          clock = 0;
          await wait();
          return false;
        }
        if (story.state.screen !== 'story') return false;
      }
      return true;
    },
    get finger() {
      return finger;
    },
    label() {
      const now = story.state;
      const game = now.holding ? '  [game waits]' : now.game ? '  [game]' : '';
      return `p${now.page + 1}  ${clock.toFixed(2)}s  sentence ${now.line + 1}${game}${now.read ? '  [read]' : ''}`;
    },
  };
};

/** One sheet: pictures in rows, each with its page, second and sentence, and a pink ring where the finger is. */
export const makeSheet = async ([start, end, every, cols, rows, cell, crop]) => {
  const { engine } = /** @type {any} */ (window).__pip;
  const film = /** @type {any} */ (window).__film;
  const TEXT = 18;
  const { canvas } = engine;
  const ratio = canvas.width / canvas.clientWidth;
  const [cx, cy, cw, ch] = crop ?? [0, 0, 1, 1];
  const from = [cx * canvas.width, cy * canvas.height, cw * canvas.width, ch * canvas.height];
  const wide = cell ?? (crop ? 420 : canvas.clientWidth >= canvas.clientHeight * 1.05 ? 512 : 380);
  const high = Math.round((wide * from[3]) / from[2]);
  const sheet = document.createElement('canvas');
  sheet.width = wide * cols;
  sheet.height = (high + TEXT) * rows;
  const pen = sheet.getContext('2d');
  pen.fillStyle = '#fff';
  pen.fillRect(0, 0, sheet.width, sheet.height);
  pen.font = '13px sans-serif';
  pen.strokeStyle = '#ff00d0';
  pen.lineWidth = 3;
  let more = true;
  let at = start;
  let i = 0;
  for (; i < cols * rows && at <= end + 1e-6; i += 1, at += every) {
    more = await film.to(at);
    if (!more) break;
    engine.render(true);
    const x = (i % cols) * wide;
    const y = Math.floor(i / cols) * (high + TEXT);
    pen.drawImage(canvas, ...from, x, y + TEXT, wide - 3, high - 1);
    pen.fillStyle = '#000';
    pen.fillText(film.label(), x + 3, y + 13);
    if (!film.finger) continue;
    const k = ((film.finger.x * ratio) - from[0]) / from[2];
    const l = ((film.finger.y * ratio) - from[1]) / from[3];
    if (k < 0 || k > 1 || l < 0 || l > 1) continue;
    pen.beginPath();
    pen.arc(x + k * wide, y + TEXT + l * high, 9, 0, 7);
    pen.stroke();
  }
  if (!i) return { more: false, at, picture: null };
  const cut = document.createElement('canvas');
  cut.width = sheet.width;
  cut.height = Math.ceil(i / cols) * (high + TEXT);
  cut.getContext('2d').drawImage(sheet, 0, 0);
  return { more: more && at <= end + 1e-6, at, picture: cut.toDataURL('image/jpeg', 0.9) };
};
