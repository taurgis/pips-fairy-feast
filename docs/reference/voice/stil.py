"""Pauzes binnen een lezing: stil.py <wav...> geeft elke stilte langer dan 60 ms."""
import sys, numpy as np, soundfile as sf
for f in sys.argv[1:]:
    a, sr = sf.read(f); n=sr//100; e=np.array([np.sqrt(np.mean(a[i:i+n]**2)) for i in range(0,len(a)-n,n)]); q=e<np.percentile(e,95)*.06; out=[]; s=None
    for i,x in enumerate(q):
        if x and s is None: s=i
        if not x and s is not None:
            if i-s>6: out.append(f'{s/100:.2f}+{(i-s)*10}')
            s=None
    print(f, round(len(a)/sr,2), ' '.join(out))
