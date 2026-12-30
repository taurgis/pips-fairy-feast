"""Zinnen die bij elkaar horen in één adem laten lezen, met per rol een aanwijzing voor de verteller."""
import json
P = json.load(open('lines.json')); T = 'expressive storyteller reading a fairy tale to children, '
S = {'v': T+'lively and warm, lots of intonation', 'mama': T+'kind and caring', 'rood': T+'bright and curious, higher voice, like a little girl', 'pip': T+'cheerful, quick and excited, higher voice', 'wolf': T+'playing a sly friendly wolf, very low growling voice, slow', 'oma': T+'playing a funny cheerful old grandmother, high voice'}
X = {(4, 0): T+'curious, a little mysterious', (4, 2): T+'playing the wolf who pretends to be grandmother, high creaky voice', (4, 4): T+'playing the wolf who pretends to be grandmother, high creaky voice', (4, 1): T+'amazed, higher voice', (4, 3): T+'even more amazed, higher voice', (5, 0): T+'suspicious, quietly', (5, 1): T+'surprised and excited, loud', (6, 0): T+'sad and sorry', (6, 1): T+'playing a sorry, sad wolf, low voice', (6, 2): T+'amused, laughing', (6, 4): T+'happy and warm'}
out = []
for p, pg in enumerate(P):
    us = []; talker = None
    for i, (who, text, shown) in enumerate(pg):
        new = talker is None or (who != talker and not shown[0].islower())
        if new and p == 3 and i == 4: pass
        if new: us.append({'who': who, 'lines': [i], 'text': text}); talker = who
        else:
            u = us[-1]; prev = pg[u['lines'][-1]][2]
            if shown[0].islower() and prev.endswith(','): u['text'] = u['text'].rstrip('.')+','
            u['text'] += ' '+text; u['lines'].append(i)
    for i, u in enumerate(us): u['style'] = X.get((p, i), S[u['who']]) if p < 7 else T+'very soft, calm and sleepy, slowly, almost whispering'
    out.append(us)
json.dump(out, open('units.json', 'w'), ensure_ascii=False, indent=1)
for p, us in enumerate(out):
    for i, u in enumerate(us): print(p, i, u['who'], u['lines'], u['text'])
