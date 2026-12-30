"""Eén stem, per stuk de beste lezing -> mp3 per blad, tijd van elk woord en hoe luid het klinkt. build3.py <map>
Nooit uitrekken: dat klinkt dubbel (gehoord, en te zien aan 'tik' in dubbel.py)."""
import sys; exec(open('build2.py').read().split('\nflags = []')[0])
import shutil, glob
name = sys.argv[1]; ID = 'vlaamse-man-levendig'
U = json.load(open('units.json')); best = json.load(open('keuze.json')); os.makedirs(f'{OUT}/{ID}', exist_ok=True); res = []; bad = []; total = talk = count = 0
for p, us in enumerate(U):
    t = .35; parts = [np.zeros(int(.35*SR), np.float32)]; TK = []; SP = []; LI = []
    for i, u in enumerate(us):
        c = trim(load(best[f'{p}-{i}'], SR, 1), SR); c = c*(.085*(.85 if p == 7 else 1)/loud(c)); end = t+len(c)/SR
        for l in u['lines']: k = pages[p][l][2].split(); TK += k; SP += [(t, end)]*len(k); LI += [l]*len(k)
        gap = .6 if i == len(us)-1 else .45; gap *= 1.6 if p == 7 else 1; g = int(gap*SR); parts += [c, np.zeros(g, np.float32)]; talk += end-t; t = end+g/SR
    a = np.concatenate(parts); a = np.tanh(a*1.05)*.95 if np.abs(a).max() > .95 else a; at, miss, extra, _ = align(a, TK, SP); total += len(a)/SR; count += len(TK)
    if miss or extra: bad.append(f'{p}: {miss} hoorde {extra}')
    LN = []
    for l in range(len(pages[p])): q = [k for k in range(len(TK)) if LI[k] == l]; LN.append([round(float(at[q[0]][0]), 2), round(float(at[q[-1]][1])+.08, 2)])
    for x, y in zip(LN, LN[1:]): x[1] = min(x[1], y[0])
    n = SR//25; e = np.array([np.sqrt(np.mean(a[i:i+n]**2)) for i in range(0, len(a)-n, n)]); e = np.clip(e/np.percentile(e[e > .01], 92), 0, 1)
    sf.write('/tmp/page3.wav', a, SR); subprocess.run(['ffmpeg','-v','error','-y','-i','/tmp/page3.wav','-c:a','libmp3lame','-b:a','64k','-ar','44100',f'{OUT}/{ID}/{p}.mp3'], check=True)
    res.append({'words': [[round(x, 2), round(y, 2)] for x, y in at], 'lines': LN, 'loud': ''.join(str(int(round(x*9))) for x in e)}); print(p, f'{len(a)/SR:.1f} s', LN, flush=True)
json.dump([{'id': ID, 'name': 'Man · Vlaams, levendig', 'pages': res}], open('../trial/src/voices.json', 'w'), ensure_ascii=False)
print(f'{total:.0f} s, {count/talk*60:.0f} w/min', bad)
