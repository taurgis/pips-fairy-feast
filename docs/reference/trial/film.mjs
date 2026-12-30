// node film.mjs <blad> <seconden> <uit.mp4> [breedte hoogte fps]  : speelt een blad beeld voor beeld, zonder geluid.
import pw from 'playwright';
import { createServer } from 'vite'; import { spawn } from 'node:child_process';
const [n, long, out, w = 600, h = 400, fps = 15] = process.argv.slice(2);
const port = 5400 + Number(n) + (w % 50); const s = await createServer({ server: { port }, logLevel: 'error' }); await s.listen();
const b = await pw.chromium.launch(); const p = await b.newPage({ viewport: { width: +w, height: +h } });
p.on('pageerror', (e) => console.log('FOUT', e.message)); p.on('console', (m) => m.type() === 'error' && console.log(m.text().slice(0, 300)));
await p.goto(`http://localhost:${port}/`); await p.waitForFunction(() => window.__proef, null, { timeout: 15000 });
await p.addStyleTag({ content: '#page,#start{display:none!important}' });
await p.evaluate(([n, w, h]) => { window.requestAnimationFrame = () => 0; const P = window.__proef; document.getElementById('book').dataset.screen = 'story'; P.stage.size(w, h); P.film(n); }, [+n, +w, +h]);
const f = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-r', fps, '-i', '-', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', out]);
for (let i = 0; i < long * fps; i++) { const u = await p.evaluate((dt) => { const P = window.__proef; for (let k = 0; k < 2; k++) P.tick(dt / 2, k === 1); return document.getElementById('scene').toDataURL('image/jpeg', 0.92); }, 1 / fps); f.stdin.write(Buffer.from(u.split(',')[1], 'base64')); }
f.stdin.end(); await new Promise((r) => f.on('close', r)); await b.close(); await s.close(); process.exit();
