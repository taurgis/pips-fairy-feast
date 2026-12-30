"""De diepere Vlaamse man, levendiger: VoxCPM2 leest met zijn klankkleur en een aanwijzing per rol. levend.py <uit> <bladen> <aantal pogingen> [stijl a|b]"""
import sys, json, time, os, torch, soundfile as sf
torch.jit.script = getattr(torch.jit, 'script', lambda f=None, **k: f); torch.set_num_threads(4)
from voxcpm import VoxCPM
U = json.load(open(os.environ.get('UNITS', 'units.json'))); name, which, N = sys.argv[1], [int(p) for p in sys.argv[2].split(',')], int(sys.argv[3]); only = set(os.environ.get('ONLY', '').split(',')) - {''}; off = int(os.environ.get('OFF', 0))
todo = [(p, i, u, k) for p in which for i, u in enumerate(U[p]) for k in range(off, off+N) if (not only or f'{p}-{i}' in only) and not os.path.exists(f'raw/{name}/{p}-{i}-{k}.wav')]
if not todo: sys.exit()
os.makedirs(f'raw/{name}', exist_ok=True); m = VoxCPM('vox', enable_denoiser=False, optimize=False, device='cpu'); sr = m.tts_model.sample_rate
for p, i, u, k in todo:
    torch.manual_seed(p*1000+i*10+k); t = time.time(); a = m.generate(text=f"({u['style']}){u['text']}", reference_wav_path='ref/rdh.wav', cfg_value=float(os.environ.get('CFG', 2.0)), inference_timesteps=10); sf.write(f'raw/{name}/{p}-{i}-{k}.wav', a, sr); print(p, i, k, round(len(a)/sr, 1), 's in', round(time.time()-t), 's', flush=True)
