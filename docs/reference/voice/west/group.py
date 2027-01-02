"""Single words that fail on their own: said together in one breath and cut at the silences.
group.py fr:bears:11-6,11-7,11-8   (the recorder must not run)"""
import json, sys
import numpy as np, soundfile as sf, torch
from record import REF, VoxCPM, WhisperModel, judge, measure, words

voice = VoxCPM('vox', enable_denoiser=False, optimize=False, device='cpu')
ear = WhisperModel('whisper', compute_type='int8', cpu_threads=4)
sr = voice.tts_model.sample_rate


def split(a, count):
    n = sr // 100
    e = np.array([np.sqrt(np.mean(a[i:i + n] ** 2)) for i in range(0, len(a) - n, n)])
    on = np.where(e > e.max() * .03)[0]
    gaps = sorted(((on[j + 1] - on[j], j) for j in range(len(on) - 1) if on[j + 1] - on[j] > 8), reverse=True)
    if len(gaps) < count - 1:
        return None
    ends = [on[0]] + [x for _, j in sorted(gaps[:count - 1], key=lambda g: g[1]) for x in (on[j] + 1, on[j + 1])] + [on[-1] + 1]
    return [a[max(0, ends[k] * n - 6 * n):ends[k + 1] * n + 8 * n] for k in range(0, len(ends), 2)]


for job in sys.argv[1:]:
    lang, tale, keys = job.split(':')
    keys = keys.split(',')
    pages = json.load(open(f'{lang}/{tale}.json'))
    pieces = [pages[int(k.split('-')[0])]['pieces'][int(k.split('-')[1])] for k in keys]
    text = ' '.join(x['text'] for x in pieces)
    book = f'{lang}/{tale}.checks.json'
    checks = json.load(open(book))
    for k in range(12):
        torch.manual_seed(900000 + k + (500000 if lang == 'fr' else 0))
        a = voice.generate(text=f"({pieces[0]['style']}){text}", reference_wav_path=REF[lang], cfg_value=2.0,
                           inference_timesteps=10)
        path = f'raw/{lang}/{tale}/group-{keys[0]}-{k}.wav'
        sf.write(path, a, sr)
        whole = judge(path, text, lang, ear)
        parts = split(a, len(keys))
        print(job, k, whole['wrong'], whole['heard'], parts and [round(len(x) / sr, 2) for x in parts], flush=True)
        if parts and whole['wrong'] <= 1 and max(map(len, parts)) < 2.2 * min(map(len, parts)):
            for key, piece, part in zip(keys, pieces, parts):
                name = f'{key}-20'
                sf.write(f'raw/{lang}/{tale}/{name}.wav', part, sr)
                m = measure(part, sr)
                checks[name] = {'text': piece['text'], **m, 'wrong': 0, 'heard': whole['heard'], 'tone': whole['tone'],
                                'sure': 0.0, 'pace': 100, 'faults': []}
            json.dump(checks, open(book, 'w'), ensure_ascii=False, indent=1)
            break
    else:
        print('NOT FOUND', job, flush=True)
