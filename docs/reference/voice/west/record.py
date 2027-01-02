"""Reads the pieces of English and French tales and checks every take at once. In the working folder:
record.py en:red fr:red ...    (pieces.mjs has written <lang>/<tale>.json; vox/, whisper/ and ref/ are there)

One take of every piece, and more, up to five, while none passes. A take that is there is not made again.
TAKES=2 reads every piece at least twice."""
import difflib, json, os, re, sys, time, unicodedata
import librosa, numpy as np, parselmouth, soundfile as sf, torch
torch.jit.script = getattr(torch.jit, 'script', lambda f=None, **k: f)
torch.set_num_threads(int(os.environ.get('THREADS', 4)))
from faster_whisper import WhisperModel
from voxcpm import VoxCPM

REF = {'en': 'ref/voorbeeld-alba.wav', 'fr': 'ref/voorbeeld-fr.wav'}
TAKES, MOST = int(os.environ.get('TAKES', 1)), 5
NUMBERS = {'en': 'zero one two three four five six seven eight nine ten eleven twelve'.split(),
           'fr': 'zéro un deux trois quatre cinq six sept huit neuf dix onze douze'.split()}


def words(text, lang):
    """The words as they sound, without marks, accents or capitals."""
    text = re.sub(r'\d+', lambda m: NUMBERS[lang][int(m[0])] if int(m[0]) <= 12 else m[0], text.lower())
    text = text.replace('’', "'").replace('œ', 'oe').replace('æ', 'ae')
    text = ''.join(c for c in unicodedata.normalize('NFD', text) if not unicodedata.combining(c))
    return re.findall(r'[a-z0-9]+', text.replace("'", ''))


def measure(a, sr):
    """Where the speech begins and ends, its longest silence, and whether it is cut off hard."""
    n = sr // 100
    e = np.array([np.sqrt(np.mean(a[i:i + n] ** 2)) for i in range(0, len(a) - n, n)])
    on = np.where(e > e.max() * .03)[0]
    gaps = np.diff(on) if len(on) > 1 else np.array([1])
    return {'start': float(on[0] * .01), 'end': float((on[-1] + 1) * .01), 'pause': float((gaps.max() - 1) * .01),
            'head': float(e[:3].mean() / e.max()), 'tail': float(e[-3:].mean() / e.max())}


def judge(path, text, lang, ear):
    a, sr = sf.read(path, dtype='float32')
    m = measure(a, sr)
    heard = list(ear.transcribe(librosa.resample(a, orig_sr=sr, target_sr=16000), language=lang, beam_size=5,
                                condition_on_previous_text=False)[0])
    said = ' '.join(s.text.strip() for s in heard)
    want, got = ''.join(words(text, lang)), ''.join(words(said, lang))
    same = difflib.SequenceMatcher(None, want, got, autojunk=False)
    wrong = sum(max(i2 - i1, j2 - j1) for op, i1, i2, j1, j2 in same.get_opcodes() if op != 'equal')
    f0 = parselmouth.Sound(a.astype('float64'), sr).to_pitch_ac(0.01, 50).selected_array['frequency']
    tone = round(float(np.median(f0[f0 > 0]))) if (f0 > 0).any() else 0
    sure = float(np.mean([s.avg_logprob for s in heard])) if heard else -9.0
    return weigh({**m, 'wrong': wrong, 'heard': said, 'tone': tone, 'sure': round(sure, 3)}, text, lang)


def weigh(check, text, lang):
    """What is wrong with a take, from what was measured. A few letters are mostly the recogniser's spelling of the
    same sound, and a short sentence is quick by its nature."""
    count, long = len(words(text, lang)), len(''.join(words(text, lang)))
    pace = count / max(.3, check['end'] - check['start']) * 60
    faults = []
    if check['wrong'] > max(2, .03 * long) or check['wrong'] > .25 * long:
        faults.append('words')
    if check['pause'] > 1.1:
        faults.append('pause')
    if check['head'] > .5:
        faults.append('start')
    if check['tail'] > .12:
        faults.append('cut')
    if pace > 310 or (pace > 240 and count > 8) or (pace < 70 and count > 4):
        faults.append('pace')
    return {**check, 'pace': round(pace), 'faults': faults}


def main():
    voice = VoxCPM('vox', enable_denoiser=False, optimize=False, device='cpu')
    ear = WhisperModel('whisper', compute_type='int8', cpu_threads=int(os.environ.get('THREADS', 4)))
    sr = voice.tts_model.sample_rate
    for job in sys.argv[1:]:
        lang, tale = job.split(':')
        pages = json.load(open(f'{lang}/{tale}.json'))
        folder = f'raw/{lang}/{tale}'
        os.makedirs(folder, exist_ok=True)
        book = f'{lang}/{tale}.checks.json'
        checks = json.load(open(book)) if os.path.exists(book) else {}
        checks = {n: weigh(c, c['text'], lang) for n, c in checks.items()}
        json.dump(checks, open(book, 'w'), ensure_ascii=False, indent=1)
        for p, page in enumerate(pages):
            for i, piece in enumerate(page['pieces']):
                for k in range(MOST):
                    name = f'{p}-{i}-{k}'
                    made = [c for n, c in checks.items() if n.rsplit('-', 1)[0] == f'{p}-{i}']
                    if k >= TAKES and any(not c['faults'] for c in made):
                        break
                    if name in checks and checks[name]['text'] == piece['text']:
                        continue
                    torch.manual_seed(p * 1000 + i * 10 + k + (500000 if lang == 'fr' else 0))
                    began = time.time()
                    a = voice.generate(text=f"({piece['style']}){piece['text']}", reference_wav_path=REF[lang],
                                       cfg_value=2.0, inference_timesteps=10)
                    sf.write(f'{folder}/{name}.wav', a, sr)
                    checks[name] = {'text': piece['text'], **judge(f'{folder}/{name}.wav', piece['text'], lang, ear)}
                    json.dump(checks, open(book, 'w'), ensure_ascii=False, indent=1)
                    c = checks[name]
                    print(job, name, f"{len(a) / sr:.1f}s in {time.time() - began:.0f}s", c['faults'] or 'ok',
                          c['heard'] if c['faults'] else '', flush=True)
        print('DONE', job, flush=True)


if __name__ == '__main__':
    main()
