"""Kiest per stuk de beste lezing: goed verstaan, dezelfde stem, veel melodie, een gewoon tempo."""
import json, glob, re, collections
R = json.load(open('oordeel.json')); S = json.load(open('sim.json')); C = collections.defaultdict(list); U = json.load(open('units.json'))
for f, r in R.items():
    m = re.search(r'raw/(lev\w*)/(\d)-(\d+)-(\d+)\.wav', f)
    if not m or m[1] == 'levA': continue
    n = len(U[int(m[2])][int(m[3])]['text']); s = S.get(f, 0); w = r['wpm']; soft = m[2] == '7'
    p = -12*max(0, r['fout']-1)/n*4 + 6*min(s, .86) + .22*min(r['spreid'], 6.5) - max(0, w-(140 if soft else 175))/25 - max(0, (90 if soft else 115)-w)/20 + r['zeker']
    C[f'{m[2]}-{m[3]}'].append((round(p, 2), f, r['fout'], round(s, 2), round(r['spreid'], 1), round(w), r['hoor'] if r['fout'] else ''))
best = {}
for k in sorted(C):
    c = sorted(C[k], reverse=True); best[k] = c[0][1]; print(k, *[f'\n   {x}' for x in c])
json.dump(best, open('keuze.json', 'w'), indent=1)
