"""Knipt 'Luister goed.' van de opening: het langste stil stukje na 'goed'."""
import sys, glob, numpy as np, soundfile as sf, os
src, dst = (sys.argv[1:]+['leve', 'levf'])[:2] if len(sys.argv) > 2 else ('leve', 'levf')
for f in sorted(glob.glob(f'raw/{src}/*.wav')):
    a, sr = sf.read(f); n = sr//100; e = np.array([np.sqrt(np.mean(a[i:i+n]**2)) for i in range(0, len(a)-n, n)]); q = e < e.max()*.03
    runs = []; s = None
    for i, x in enumerate(q):
        if x and s is None: s = i
        if not x and s is not None: runs.append((i-s, s, i)) if s > 40 and i < 260 else None; s = None
    r = max(runs) if runs else None; print(f, r and [r[1]/100, r[2]/100], round(len(a)/sr, 1))
    if r: os.makedirs(f'raw/{dst}', exist_ok=True); sf.write(f'raw/{dst}/{os.path.basename(f)}', a[max(0, r[2]*n-int(.08*sr)):], sr)
