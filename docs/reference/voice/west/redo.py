"""More takes for pieces that none of the five passed: redo.py fr:pigs:9-5 ... (the recorder must not run)."""
import json, sys, time
import soundfile as sf, torch
from record import REF, VoxCPM, WhisperModel, judge

voice = VoxCPM('vox', enable_denoiser=False, optimize=False, device='cpu')
ear = WhisperModel('whisper', compute_type='int8', cpu_threads=4)
sr = voice.tts_model.sample_rate
for job in sys.argv[1:]:
    lang, tale, key = job.split(':')
    p, i = map(int, key.split('-'))
    piece = json.load(open(f'{lang}/{tale}.json'))[p]['pieces'][i]
    book = f'{lang}/{tale}.checks.json'
    checks = json.load(open(book))
    for k in range(5, 17):
        name = f'{key}-{k}'
        if name not in checks:
            torch.manual_seed(p * 1000 + i * 10 + k * 7919 + (500000 if lang == 'fr' else 0))
            began = time.time()
            a = voice.generate(text=f"({piece['style']}){piece['text']}", reference_wav_path=REF[lang],
                               cfg_value=2.0, inference_timesteps=10)
            sf.write(f'raw/{lang}/{tale}/{name}.wav', a, sr)
            checks[name] = {'text': piece['text'], **judge(f'raw/{lang}/{tale}/{name}.wav', piece['text'], lang, ear)}
            json.dump(checks, open(book, 'w'), ensure_ascii=False, indent=1)
        c = checks[name]
        print(job, name, c['faults'] or 'ok', c['heard'], flush=True)
        if not c['faults'] and c['wrong'] <= 1:
            break
