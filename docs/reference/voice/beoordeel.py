"""Verstaan, melodie en gelijkenis per ingelezen stuk. beoordeel.py <map>"""
import sys, glob, json, re, os, subprocess, numpy as np, soundfile as sf, parselmouth
from faster_whisper import WhisperModel
U = json.load(open('units.json')); m = WhisperModel('whisper', compute_type='int8', cpu_threads=4)
norm = lambda s: re.sub('[^a-z]', '', s.lower().replace('é', 'e').replace('ë', 'e').replace(" 'n ", ' een '))
def dist(a, b):
    d = list(range(len(b)+1))
    for i, x in enumerate(a, 1):
        p, d[0] = d[0], i
        for j, y in enumerate(b, 1): p, d[j] = d[j], min(d[j]+1, d[j-1]+1, p+(x != y))
    return d[-1]
def pitch(f):
    f0 = parselmouth.Sound(f).to_pitch_ac(0.01, 50, voicing_threshold=.5, pitch_ceiling=450).selected_array['frequency']; f0 = f0[f0 > 0]
    if len(f0) < 10: return 0, 0, 0
    st = 12*np.log2(f0/np.median(f0)); lo, hi = np.percentile(st, [5, 95]); return np.median(f0), st.std(), hi-lo
sim = json.load(open('sim.json')) if os.path.exists('sim.json') else {}; res = json.load(open('oordeel.json')) if os.path.exists('oordeel.json') else {}
for f in sorted(glob.glob(f'raw/{sys.argv[1]}/*.wav')):
    if f not in res:
        p, i, k = map(int, os.path.basename(f)[:-4].split('-')); a = np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout,np.float32)
        s = list(m.transcribe(a, language='nl', beam_size=5, condition_on_previous_text=False)[0]); h = ' '.join(x.text.strip() for x in s); t = U[p][i]['text']; F = pitch(f)
        res[f] = dict(fout=dist(norm(t), norm(h)), zeker=float(np.mean([x.avg_logprob for x in s])) if s else -9, hoor=h, toon=float(F[0]), spreid=float(F[1]), bereik=float(F[2]), wpm=len(t.split())/(len(a)/16000)*60)
    r = res[f]; print(f.split('/')[-1], f"fout {r['fout']} toon {r['toon']:.0f} spreid {r['spreid']:.1f} bereik {r['bereik']:.1f} w/min {r['wpm']:.0f} lijkt {sim.get(f, 0):.2f}", r['hoor'] if r['fout'] else '', flush=True)
json.dump(res, open('oordeel.json', 'w'), ensure_ascii=False)
