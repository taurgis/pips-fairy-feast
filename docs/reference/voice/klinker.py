"""Klinkt 'Rood' als 'roet'? F1 en F2 in de klinker van elk 'Rood…'. klinker.py <wav...>"""
import sys, re, numpy as np, parselmouth, subprocess
from faster_whisper import WhisperModel
m = WhisperModel('whisper', compute_type='int8', cpu_threads=2)
for f in sys.argv[1:]:
    a = np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout,np.float32)
    a = np.array(a); s = parselmouth.Sound(a.astype(float), 16000); F = s.to_formant_burg(0.005, 4, 3600, 0.03); P = s.to_pitch_ac(0.01, 60, pitch_ceiling=400); I = s.to_intensity(75)
    for x in m.transcribe(a, language='nl', word_timestamps=True, condition_on_previous_text=False)[0]:
        for w in x.words:
            if re.match(r'\W*r(o|oe)[eo]?[dt]', w.word.strip().lower()):
                T = np.arange(w.start+.02, min(w.end, w.start+.45), .005); T = [t for t in T if P.get_value_at_time(t) == P.get_value_at_time(t)]; L = [(I.get_value(t) or 0) for t in T]
                if not len(T): continue
                T = [t for t, l in zip(T, L) if l > np.nanmax(L)-5][:40]; print(f, w.word, f'{w.start:.2f}', 'F1 %d F2 %d' % (np.nanmedian([F.get_value_at_time(1, t) for t in T]), np.nanmedian([F.get_value_at_time(2, t) for t in T])), flush=True)
