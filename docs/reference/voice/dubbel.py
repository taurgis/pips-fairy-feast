"""Klinkt het dubbel? Hoe helder de stem is (harmonischen tegen ruis, dB) en hoe scherp elke stemtik (crest van de LPC-rest), voor en na uitrekken."""
import sys, numpy as np, parselmouth, subprocess
def meet(f):
    s = parselmouth.Sound(f); h = s.to_harmonicity_cc(0.01, 75); v = h.values[h.values > -100]; hn = float(np.median(v[v > 0]))
    y, sr = np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout,np.float32), 16000; n = 480; out = []
    p = s.to_pitch_ac(0.01, 75, pitch_ceiling=400)
    for i in range(0, len(y)-n, 160):
        t = (i+n/2)/sr; f0 = p.get_value_at_time(t)
        if not f0 or np.isnan(f0): continue
        w = y[i:i+n]*np.hanning(n)
        if np.sqrt(np.mean(w**2)) < .01: continue
        c = np.correlate(w, w, 'full')[n-1:n+16]; T = c[np.abs(np.subtract.outer(np.arange(16), np.arange(16)))]+np.eye(16)*c[0]*1e-4; a = np.r_[1, -np.linalg.solve(T, c[1:])]; r = np.convolve(w, a)[:n]; m = r[80:400]; out.append(np.max(np.abs(m))/np.sqrt(np.mean(m**2)))
    return hn, float(np.mean(out))
if __name__ == '__main__':
    for f in sys.argv[1:]: print(f, 'helder %.1f dB  tik %.2f' % meet(f))
