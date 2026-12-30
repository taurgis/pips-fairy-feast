"""Hoeveel lijkt de stem op de echte: cosinus van stemafdrukken (de stemmeter van Chatterbox)."""
import sys, glob, json, os, numpy as np, torch, librosa
from chatterbox.models.voice_encoder import VoiceEncoder
from safetensors.torch import load_file
torch.set_num_threads(4); v = VoiceEncoder(); v.load_state_dict(load_file('cb/ve.safetensors') if os.path.exists('cb/ve.safetensors') else torch.load('cb/ve.pt', map_location='cpu', weights_only=True)); v.eval()
def e(f): w, _ = librosa.load(f, sr=16000); return v.embeds_from_wavs([w], sample_rate=16000).mean(0)
R = e('ref/rdh.wav'); s = json.load(open('sim.json')) if os.path.exists('sim.json') else {}
for f in sum([sorted(glob.glob(f'raw/{d}/*.wav')) for d in sys.argv[1].split(',')], []):
    if f not in s: q = e(f); s[f] = float(q@R/np.linalg.norm(q)/np.linalg.norm(R))
json.dump(s, open('sim.json', 'w')); 
for d in sys.argv[1].split(','): x = [s[f] for f in s if f.startswith(f'raw/{d}/')]; print(d, round(np.mean(x), 3), round(min(x), 2), round(max(x), 2))
