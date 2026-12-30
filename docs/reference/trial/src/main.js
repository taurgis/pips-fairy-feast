/** @file Het boek: start, bladen, voorlezen met meelichtende woorden, en zelf lezen. */
import './style.css';
import { PAGES } from './story.js';
import { createSound } from './sound.js';
import { createStage } from './stage.js';
import VOICES from './voices.json';

const $ = (id) => document.getElementById(id);
const book = $('book'); const canvas = $('scene'); const text = $('text');
const sound = createSound(); const stage = createStage(canvas, sound);
const audio = new Audio(); audio.preload = 'auto';
const PLAY = 'M8 5.500v13l10.500-6.500z'; const STOP = 'M7 6h3.600v12H7zM13.400 6H17v12h-3.600z';
/** Waar het geluid staat: los naast de pagina, of in de pagina zelf. */
const fileOf = (voice, page) => window.PIP_AUDIO?.[`${voice}/${page}`] ?? `audio/${voice}/${page}.mp3`;

const voice = VOICES[0];
let page = 0; let reading = false; let words = []; let lit = -1; let spoken = -1; let stopAt = 0; let turnIn = 0;
const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
stage.setCalm(calm.matches); calm.addEventListener?.('change', () => stage.setCalm(calm.matches));

const timing = () => voice?.pages[page];
/** Wanneer elke zin begint en eindigt: van de stem, of geschat voor wie zelf leest. */
function clock() {
  if (reading && timing()) return timing().lines;
  let t = 0.8; return PAGES[page].lines.map(([, line]) => { const now = t; t += line.split(' ').length * 0.5 + 0.8; return [now, t - 0.6]; });
}
const show = (instant, cover) => { const c = cover ? [] : clock(); stage.show(page, c.map(([x]) => x), instant, cover, c.map(([, y]) => y)); };
/** Hoe luid het nu klinkt: 25 cijfers per seconde, van 0 tot 9. */
const loudness = (at) => Number(timing()?.loud?.[Math.floor(at * 25)] ?? 5) / 9;
/** De woorden van dit blad, per spreker op een eigen regel. */
function rows() {
  const words = []; text.textContent = '';
  let row = null; let talker = 'v';
  PAGES[page].lines.forEach(([who, line], l) => line.split(' ').forEach((word, k) => {
    // Wie iets anders zegt, begint op een nieuwe regel; "zei Roodkapje" hoort bij wat ze zei.
    if (!row || (k === 0 && who !== talker && !/^[a-z]/.test(word))) { row = document.createElement('span'); row.className = 'row'; text.append(row); talker = who; }
    const s = document.createElement('span'); s.textContent = word; const i = words.length;
    s.addEventListener('click', () => sayWord(i)); words.push({ s, l, who }); row.append(s, ' ');
  }));
  return words;
}
function write() {
  words = rows();
  [...$('dots').children].forEach((d, i) => d.classList.toggle('now', i === page));
  $('back').disabled = page === 0; $('next').classList.remove('ready');
  $('next').setAttribute('aria-label', page === PAGES.length - 1 ? 'Terug naar het begin' : 'Volgend blad');
  fit();
}
/** De grootste letter waarmee elk blad past: overal even groot, zodat het verhaal niet springt. */
let sized = '';
function fit() {
  if (book.dataset.screen !== 'story') return;
  const box = $('page').getBoundingClientRect(); const key = `${Math.round(box.width)}x${Math.round(box.height)}`; if (key === sized || !box.height) return;
  sized = key; const side = window.innerWidth > window.innerHeight && window.innerHeight <= 520; const extra = side ? 62 : 0;
  const room = box.height - 48 - extra - 34; const kept = [...text.childNodes]; const here = page; let size = window.innerWidth >= 700 ? 34 : 27;
  for (page = 0; page < PAGES.length; page++) { rows(); for (; size > 15; size -= 1) { text.style.setProperty('--size', `${size}px`); if (text.scrollHeight - extra <= room) break; } }
  page = here; text.replaceChildren(...kept); window.__letter = size;
}
function light(i) { if (i === lit) return; words[lit]?.s.classList.remove('lit'); lit = i; words[i]?.s.classList.add('lit'); }
function icon() { $('play-icon').setAttribute('d', reading && !audio.paused ? STOP : PLAY); }
function open(next, instant) {
  page = next; stopAt = 0; turnIn = 0; spoken = -1; audio.pause(); write(); light(-1);
  show(instant);
  if (reading) { audio.src = fileOf(voice.id, page); audio.play().catch(() => { reading = false; icon(); }); }
  icon();
}
function sayWord(i) {
  const w = timing()?.words[i]; if (!w) return; sound.wake(); turnIn = 0;
  const was = audio.src; const src = fileOf(voice.id, page); if (!was.endsWith(src)) audio.src = src;
  reading = false; stopAt = w[1] + 0.06; light(i);
  const run = () => { audio.currentTime = Math.max(0, w[0] - 0.03); audio.play().catch(() => {}); };
  if (audio.readyState >= 1) run(); else audio.addEventListener('loadedmetadata', run, { once: true });
  icon();
}
function start(read) { sound.wake(); reading = read && Boolean(voice); book.dataset.screen = 'story'; size(); open(0, true); }
function home() { audio.pause(); reading = false; book.dataset.screen = 'start'; page = 0; size(); show(true, true); }
$('listen').addEventListener('click', () => start(true));
$('self').addEventListener('click', () => start(false));
$('home').addEventListener('click', home);
$('next').addEventListener('click', () => { sound.play('turn'); if (page < PAGES.length - 1) open(page + 1); else home(); });
$('back').addEventListener('click', () => { sound.play('turn'); open(Math.max(0, page - 1)); });
$('play').addEventListener('click', () => {
  sound.wake(); if (!voice) return;
  if (reading && !audio.paused) { audio.pause(); turnIn = 0; } else if (reading && audio.currentTime > 0 && !audio.ended) audio.play(); else { reading = true; open(page); }
  icon();
});
audio.addEventListener('ended', () => { light(-1); icon(); if (!reading) return; if (page < PAGES.length - 1) turnIn = page === 6 ? 3.6 : 2.2; $('next').classList.add('ready'); });
window.addEventListener('keydown', (e) => { if (book.dataset.screen !== 'story') return; if (e.key === 'ArrowRight') $('next').click(); if (e.key === 'ArrowLeft') $('back').click(); });
canvas.addEventListener('pointerdown', (e) => { const r = canvas.getBoundingClientRect(); sound.wake(); stage.touch(e.clientX - r.left, e.clientY - r.top); });

$('dots').append(...PAGES.map(() => document.createElement('li')));
function size() { const r = $('picture').getBoundingClientRect(); if (r.width && r.height) stage.size(Math.round(r.width), Math.round(r.height)); fit(); }
window.addEventListener('resize', size);
document.addEventListener('visibilitychange', () => { if (document.hidden && !audio.paused) { audio.pause(); icon(); } });
let last = 0;
function frame(at) {
  const dt = Math.min(0.05, (at - last) / 1000); last = at;
  if (!audio.paused && book.dataset.screen === 'story') {
    const t = audio.currentTime + 0.04; const time = timing();
    if (stopAt && t > stopAt) { audio.pause(); stopAt = 0; light(-1); }
    else if (!stopAt && time) {
      let i = -1; time.words.forEach(([a], n) => { if (t >= a) i = n; });
      if (i >= 0 && t > time.words[i][1] + 0.35) i = -1; light(i);
      const l = time.lines.findIndex(([a, b]) => t >= a && t < b);
      if (l >= 0 && l !== spoken) { spoken = l; stage.say(PAGES[page].lines[l][0], time.lines[l][1] - t); }
      if (l >= 0) stage.loud(PAGES[page].lines[l][0], loudness(t));
    }
  }
  if (turnIn > 0) { turnIn -= dt; if (turnIn <= 0) { sound.play('turn'); open(page + 1); } }
  stage.frame(dt); requestAnimationFrame(frame);
}
size(); show(true, true); document.fonts?.ready.then(() => { sized = ''; fit(); }); requestAnimationFrame(frame);
window.__proef = { stage, open, start, PAGES,
  /** Voor films: een blad op de tijd van de stem, zonder geluid. */
  film(n) { page = n; reading = true; show(true); this.at = 0; spoken = -1; },
  tick(dt, draw) { this.at += dt; const time = timing(); const l = time ? time.lines.findIndex(([a, b]) => this.at >= a && this.at < b) : -1; if (l >= 0) { const who = PAGES[page].lines[l][0]; if (l !== spoken) { spoken = l; stage.say(who, time.lines[l][1] - this.at); } stage.loud(who, loudness(this.at)); } stage.frame(dt, draw); } };
