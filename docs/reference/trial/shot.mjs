// node shot.mjs <breedte> <hoogte> <uit-map> [blad:seconden ...]
import pw from 'playwright';
import { createServer } from 'vite';
const [w, h, out, ...want] = process.argv.slice(2);
const s = await createServer({ server: { port: 5300 + (w % 97) } }); await s.listen();
const b = await pw.chromium.launch(); const p = await b.newPage({ viewport: { width: +w, height: +h } });
p.on('pageerror', (e) => console.log('FOUT', e.message)); p.on('console', (m) => m.type() !== 'debug' && !/vite|GL Driver/.test(m.text()) && console.log(m.text().slice(0, 300)));
await p.goto(`http://localhost:${5300 + (w % 97)}/`); await p.waitForFunction(() => window.__proef, null, { timeout: 9000 }); await p.waitForTimeout(500);
for (const q of want) { const [n, t] = q.split(':');
  await p.evaluate(([n, t]) => { const P = window.__proef; if (n === 's') return; const b = document.getElementById('book'); if (b.dataset.screen !== 'story') P.start(false); P.open(+n, true); for (let i = 0; i < t * 30; i++) { const r = P.stage.renderer.render; P.stage.renderer.render = () => {}; P.stage.frame(1 / 30); P.stage.renderer.render = r; } }, [n, +t]);
  await p.waitForTimeout(250); await p.screenshot({ path: `${out}/${w}-${n}-${t}.png` }); }
await b.close(); await s.close(); process.exit();
