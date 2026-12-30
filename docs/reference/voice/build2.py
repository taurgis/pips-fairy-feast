"""Zinnen -> één mp3 per blad en per stem, met de tijd van elk woord."""
import json, sys, os, re, subprocess, numpy as np, soundfile as sf
from faster_whisper import WhisperModel
SR = 44100; OUT = '../trial/public/audio'
pages = json.load(open('lines.json')); info = json.load(open('voices-info.json')); only = sys.argv[1].split(',') if len(sys.argv) > 1 else None
m = WhisperModel('whisper', compute_type='int8', cpu_threads=int(os.environ.get('T', 4)))
def load(f, sr, tempo=1): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,*([] if tempo == 1 else ['-af',f'rubberband=tempo={tempo}:formant=preserved:pitchq=quality:transients=smooth']),'-ac','1','-ar',str(sr),'-f','f32le','-'],capture_output=True).stdout,np.float32).copy()
def trim(a, sr):
    n = int(sr*.01); e = np.array([np.sqrt(np.mean(a[i:i+n]**2)) for i in range(0, len(a)-n, n)]); on = np.where(e > e.max()*.02)[0]
    s, t = max(0, on[0]*n-int(.06*sr)), min(len(a), (on[-1]+1)*n+int(.09*sr)); a = a[s:t].copy(); k = int(.015*sr); a[:k] *= np.linspace(0,1,k); a[-k*3:] *= np.linspace(1,0,k*3); return a
def loud(a):
    n = SR//20; e = np.array([np.mean(a[i:i+n]**2) for i in range(0, len(a)-n, n)]); return np.sqrt(np.mean(e[e > e.max()*.01]))
plain = lambda s: re.sub(r"[^a-z]", '', s.lower().replace('ë','e').replace('é','e'))
def align(a, toks, spans):
    """Begin en eind van elk woord op een heel blad. spans: per woord de zin (begin, eind), zodat een gok nooit buiten zijn zin valt."""
    b = np.interp(np.arange(0, len(a), SR/16000), np.arange(len(a)), a).astype(np.float32)
    seg, _ = m.transcribe(b, language='nl', beam_size=5, word_timestamps=True, condition_on_previous_text=False)
    seg = list(seg); got = [(plain(w.word), w.start, w.end) for s in seg for w in s.words]; P = {plain(t) for t in toks}; g2 = []
    for g in got:
        g = ('een' if g[0] == 'n' else g[0], *g[1:])
        if not g[0]: continue
        if g2 and g2[-1][0]+g[0] in P and not (g2[-1][0] in P and g[0] in P) or g2 and g2[-1][0] == 'zo' and g[0] == 'een': g2[-1] = ('zon' if g[0] == 'een' else g2[-1][0]+g[0], g2[-1][1], g[2])
        else: g2.append(g)
    got = []; T2 = {plain(a)+plain(b): plain(a) for a, b in zip(toks, toks[1:])}
    for w, x, y in g2:
        if w in T2 and w not in P: h = x+(y-x)*len(T2[w])/len(w); got += [(T2[w], x, h), (w[len(T2[w]):], h, y)]
        else: got.append((w, x, y))
    n, k = len(toks), len(got)
    ok = lambda i, j: plain(toks[i]) == got[j][0] and spans[i][0] < got[j][2] and got[j][1] < spans[i][1]+.1
    D = np.zeros((n+1, k+1))
    for i in range(n-1, -1, -1):
        for j in range(k-1, -1, -1): D[i, j] = max(D[i+1, j], D[i, j+1], D[i+1, j+1]+1 if ok(i, j) else 0)
    at = [None]*n; i = j = 0; used = set()
    while i < n and j < k:
        if ok(i, j) and D[i, j] == D[i+1, j+1]+1: at[i] = [max(got[j][1], spans[i][0]), min(got[j][2], spans[i][1])]; used.add(j); i += 1; j += 1
        elif D[i+1, j] >= D[i, j+1]: i += 1
        else: j += 1
    lost = {spans[q] for q in range(n) if at[q] is None}; miss = [toks[q] for q in range(n) if at[q] is None]; extra = [got[q][0] for q in range(k) if q not in used]; i = 0
    while i < n:
        if at[i] is None:
            e = i
            while e < n and at[e] is None and spans[e] == spans[i]: e += 1
            s0 = max(spans[i][0], at[i-1][1] if i else 0); s1 = at[e][0] if e < n and spans[e] == spans[i] else spans[i][1]-.09; s1 = max(s1, s0+.05*(e-i)); L = [len(plain(t))+2 for t in toks[i:e]]; c = s0
            for q in range(i, e): d = (s1-s0)*L[q-i]/sum(L); at[q] = [c, c+d]; c += d
            i = e
        else: i += 1
    for q in range(n):
        if q == 0 or spans[q] != spans[q-1]: at[q][0] = spans[q][0]+.02
        at[q][1] = max(at[q][1], at[q][0]+.05)
    return at, miss, extra, lost
flags = []
res = json.load(open('voices-out.json')) if os.path.exists('voices-out.json') else {}
for v in info:
    if only and v['id'] not in only: continue
    out = []; total = count = talk = 0; bad = []
    os.makedirs(f"{OUT}/{v['id']}", exist_ok=True)
    clips = [[trim(load(f"raw/{v['cast'].get(who, v['cast']['v'])}/{p}-{i}.wav", SR, v.get('tempo', {}).get(v['cast'].get(who, v['cast']['v']), 1)), SR) for i, (who, _, _2) in enumerate(pg)] for p, pg in enumerate(pages)]
    by = {}
    for pg, cs in zip(pages, clips):
        for (who, *_), c in zip(pg, cs): by.setdefault(v['cast'].get(who, v['cast']['v']), []).append(c)
    gain = {k: .085/loud(np.concatenate(c)) for k, c in by.items()}
    for p, pg in enumerate(pages):
        t = .3; parts = [np.zeros(int(.3*SR), np.float32)]; TK = []; SP = []; LN = []
        for i, (who, _, shown) in enumerate(pg):
            c = clips[p][i]*gain[v['cast'].get(who, v['cast']['v'])]; end = t+len(c)/SR; k = shown.split(); TK += k; SP += [(t, end)]*len(k); LN.append([round(t, 2), round(end, 2)]); talk += end-t
            nxt = pg[i+1] if i+1 < len(pg) else None
            gap = .6 if not nxt else .16 if nxt[2][0].islower() else .62 if nxt[0] != who else .5
            if p == 7: gap *= 1.35
            parts += [c, np.zeros(int(gap*SR), np.float32)]; t += len(c)/SR+int(gap*SR)/SR
        a = np.concatenate(parts); a = np.tanh(a*1.05)*.95 if np.abs(a).max() > .95 else a; total += len(a)/SR; at, miss, extra, lost = align(a, TK, SP); flags += [[p, i, v['cast'].get(pg[i][0], v['cast']['v'])] for i, x in enumerate(LN) if any(abs(x[0]-q[0]) < .02 for q in lost)]; count += len(TK); W = [[round(x, 2), round(y, 2)] for x, y in at]; bad += [f'{p}: {miss} hoorde {extra}'] if miss or extra else []
        sf.write(f'/tmp/page{os.getpid()}.wav', a, SR); subprocess.run(['ffmpeg','-v','error','-y','-i',f'/tmp/page{os.getpid()}.wav','-c:a','libmp3lame','-b:a','64k','-ar','44100',f"{OUT}/{v['id']}/{p}.mp3"], check=True)
        out.append({'words': W, 'lines': LN})
    res[v['id']] = out; st = json.load(open('stats.json')) if os.path.exists('stats.json') else {}; st[v['id']] = [round(total), round(count/talk*60), sum(len(eval(b.split(': ',1)[1].split(' hoorde ')[0])) for b in bad), count, bad]; json.dump(st, open('stats.json', 'w'), ensure_ascii=False)
    print(v['id'], f'{total:.0f} s, {count/talk*60:.0f} w/min', bad, flush=True)
json.dump(res, open('voices-out.json', 'w'))
json.dump([{'id': v['id'], 'name': v['name'], 'about': v['about'], 'pages': res[v['id']]} for v in info if v['id'] in res], open('../trial/src/voices.json', 'w'), ensure_ascii=False)

json.dump(flags, open(f'flags-{(only or ["all"])[0]}.json', 'w')); print(flags)
