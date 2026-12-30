/** @file Kleine geluidjes, ter plekke gemaakt: geen opnames. */
export function createSound() {
  let ctx = null; let on = true;
  const wake = () => { if (!ctx) { const C = window.AudioContext ?? window.webkitAudioContext; if (C) ctx = new C(); } if (ctx?.state === 'suspended') ctx.resume(); };
  const tone = (from, to, at, long, peak, type = 'sine') => { const o = ctx.createOscillator(); const g = ctx.createGain(); const t = ctx.currentTime + at; o.type = type; o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + long); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + long); o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + long + 0.03); };
  const hiss = (freq, at, long, peak, q = 1.2) => { const n = Math.ceil(ctx.sampleRate * long); const b = ctx.createBuffer(1, n, ctx.sampleRate); const d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.sin((i / n) * Math.PI); const s = ctx.createBufferSource(); const f = ctx.createBiquadFilter(); const g = ctx.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q; g.gain.value = peak; s.connect(f).connect(g).connect(ctx.destination); s.start(ctx.currentTime + at); };
  const book = {
    pop: () => { tone(320, 760, 0, 0.12, 0.1); }, yip: () => { tone(620, 1050, 0, 0.09, 0.07, 'triangle'); tone(760, 1250, 0.13, 0.1, 0.06, 'triangle'); },
    growl: () => { tone(170, 120, 0, 0.32, 0.12, 'triangle'); tone(120, 165, 0.28, 0.25, 0.09, 'triangle'); }, giggle: () => [660, 780, 700, 880].forEach((f, i) => tone(f, f * 1.12, i * 0.085, 0.08, 0.05, 'triangle')),
    soft: () => { tone(520, 660, 0, 0.3, 0.05); }, rattle: () => [0, 0.11, 0.2, 0.33, 0.42].forEach((a) => hiss(420, a, 0.06, 0.5, 3)), door: () => { tone(210, 330, 0, 0.5, 0.03, 'sawtooth'); hiss(300, 0.42, 0.1, 0.3); },
    click: () => { hiss(1900, 0, 0.03, 0.4, 2); tone(880, 880, 0.02, 0.25, 0.03); }, munch: () => [0, 0.14, 0.27].forEach((a) => hiss(1500, a, 0.08, 0.35, 1.5)), sniff: () => [0, 0.24, 0.42].forEach((a) => hiss(2600, a, 0.14, 0.16, 1)),
    snore: () => { hiss(260, 0, 0.9, 0.35, 2.5); hiss(900, 1, 0.7, 0.07, 1); }, turn: () => { hiss(1700, 0, 0.26, 0.12, 0.7); },
  };
  return { wake, set(v) { on = v; }, play(name) { if (!on || !ctx || ctx.state !== 'running') return; book[name]?.(); } };
}
