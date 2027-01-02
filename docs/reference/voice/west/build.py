"""One mp3 a page from the best takes, with the time of every word and sentence and how loud it is. In the working
folder: build.py <repository> en:red fr:red ...    (record.py has made the takes)

Never stretched or squeezed. The choice of takes and what is in doubt go to <lang>/<tale>.report.json."""
import difflib, json, os, statistics, subprocess, sys

import librosa, numpy as np, soundfile as sf
from faster_whisper import WhisperModel

from record import judge, words

SR = 44100
LEAD, GAP, END, SLEEP_SLOWER = .35, .45, .6, 1.6
LOUDNESS, SLEEP_SOFTER = .085, .85


def load(path):
    a, sr = sf.read(path, dtype='float32')
    return librosa.resample(a, orig_sr=sr, target_sr=SR, res_type='soxr_hq')


def trim(a):
    n = SR // 100
    e = np.array([np.sqrt(np.mean(a[i:i + n] ** 2)) for i in range(0, len(a) - n, n)])
    on = np.where(e > e.max() * .02)[0]
    a = a[max(0, on[0] * n - int(.06 * SR)):min(len(a), (on[-1] + 1) * n + int(.09 * SR))].copy()
    k = int(.015 * SR)
    a[:k] *= np.linspace(0, 1, k)
    a[-k * 3:] *= np.linspace(1, 0, k * 3)
    return a


def level(a, want):
    n = SR // 20
    e = np.array([np.mean(a[i:i + n] ** 2) for i in range(0, len(a) - n, n)])
    return a * (want / np.sqrt(np.mean(e[e > e.max() * .01])))


def mp3(a, path):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    sf.write('page.wav', a, SR)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'page.wav', '-c:a', 'libmp3lame', '-b:a', '64k', '-ar', str(SR), path], check=True)


def align(ear, a, tokens, spans, lang):
    """Begin and end of every shown word. spans: for each word the piece it is in, so a guess stays inside it."""
    heard = ear.transcribe(librosa.resample(a, orig_sr=SR, target_sr=16000), language=lang, beam_size=5,
                           word_timestamps=True, condition_on_previous_text=False)[0]
    got = [(''.join(words(w.word, lang)), w.start, w.end) for s in heard for w in s.words]
    got = [g for g in got if g[0]]
    # Letter by letter, so that it does not matter where the recogniser cuts the words.
    want = [''.join(words(t, lang)) for t in tokens]
    mine = [(c, i) for i, w in enumerate(want) for c in w]
    theirs = [(c, j) for j, g in enumerate(got) for c in g[0]]
    same = difflib.SequenceMatcher(None, ''.join(c for c, _ in mine), ''.join(c for c, _ in theirs), autojunk=False)
    at = [None] * len(tokens)
    for block in same.get_matching_blocks():
        for n in range(block.size):
            i, j = mine[block.a + n][1], theirs[block.b + n][1]
            word, start, end = got[j]
            if not (spans[i][0] < end and start < spans[i][1] + .1):
                continue
            # The part of the heard word that this letter is.
            k = sum(1 for c, x in theirs[:block.b + n] if x == j)
            x, y = start + (end - start) * k / len(word), start + (end - start) * (k + 1) / len(word)
            at[i] = [x, y] if at[i] is None else [min(at[i][0], x), max(at[i][1], y)]
    lost = [tokens[i] for i, w in enumerate(want) if w and at[i] is None]
    i = 0
    while i < len(tokens):
        if at[i] is not None:
            i += 1
            continue
        e = i
        while e < len(tokens) and at[e] is None and spans[e] == spans[i]:
            e += 1
        s0 = max(spans[i][0], at[i - 1][1] if i else 0)
        s1 = at[e][0] if e < len(tokens) and spans[e] == spans[i] else spans[i][1] - .09
        s1 = max(s1, s0 + .05 * (e - i))
        length = [len(want[q]) + 1 for q in range(i, e)]
        c = s0
        for q in range(i, e):
            d = (s1 - s0) * length[q - i] / sum(length)
            at[q] = [c, c + d]
            c += d
        i = e
    for q in range(len(tokens)):
        a0, a1 = max(spans[q][0], at[q][0]), min(spans[q][1], at[q][1])
        if q == 0 or spans[q] != spans[q - 1]:
            a0 = spans[q][0] + .02
        at[q] = [a0, max(a1, a0 + .05)]
    return at, lost


def cost(check, middle):
    """Lower is better: words first, then the other faults, then a voice that stays itself."""
    away = abs(12 * np.log2(check['tone'] / middle)) if middle and check['tone'] else 0
    return (len(check['faults']) * 10 + check['wrong'] + max(0, away - 3)) - check['sure']


def choose(pages, checks, lang):
    """The best take of every piece, and what is still in doubt about it."""
    told = [c['tone'] for n, c in checks.items() for p, i, _ in [map(int, n.split('-'))]
            if p < len(pages) and pages[p]['pieces'][i]['who'] == 'narrator' and not c['faults']]
    middle = statistics.median(told) if told else 0
    chosen, doubts = {}, []
    for p, page in enumerate(pages):
        for i, piece in enumerate(page['pieces']):
            takes = [(cost(c, middle if piece['who'] == 'narrator' else 0), n) for n, c in checks.items()
                     if n.rsplit('-', 1)[0] == f'{p}-{i}' and c['text'] == piece['text']]
            if not takes:
                raise SystemExit(f'no take yet of page {p} piece {i}: {piece["text"]}')
            name = min(takes)[1]
            chosen[f'{p}-{i}'] = name
            if checks[name]['faults']:
                doubts.append({'piece': f'{p}-{i}', 'take': name, 'faults': checks[name]['faults'],
                               'text': piece['text'], 'heard': checks[name]['heard']})
    return chosen, doubts


def main():
    repo = sys.argv[1]
    ear = WhisperModel('whisper', compute_type='int8', cpu_threads=int(os.environ.get('THREADS', 4)))
    for job in sys.argv[2:]:
        lang, tale = job.split(':')
        pages = json.load(open(f'{lang}/{tale}.json'))
        checks = json.load(open(f'{lang}/{tale}.checks.json'))
        chosen, doubts = choose(pages, checks, lang)
        folder = f'raw/{lang}/{tale}'
        if tale == 'los':
            for i, piece in enumerate(pages[0]['pieces']):
                a = level(trim(load(f'{folder}/{chosen[f"0-{i}"]}.wav')), LOUDNESS)
                mp3(np.clip(a, -.97, .97), f'{repo}/public/voice/feast/{lang}/los/wie-{piece["who"]}.mp3')
            json.dump({'chosen': chosen, 'doubts': doubts}, open(f'{lang}/{tale}.report.json', 'w'), ensure_ascii=False, indent=1)
            print(job, 'doubts', doubts, flush=True)
            continue
        out, unheard, total = [], [], 0
        for p, page in enumerate(pages):
            sleep = p == len(pages) - 1
            t = LEAD
            parts = [np.zeros(int(LEAD * SR), np.float32)]
            tokens, spans, lines = [], [], []
            for i, piece in enumerate(page['pieces']):
                c = level(trim(load(f'{folder}/{chosen[f"{p}-{i}"]}.wav')), LOUDNESS * (SLEEP_SOFTER if sleep else 1))
                end = t + len(c) / SR
                for line in piece['lines']:
                    # As the book cuts it: at a space, so that a French mark stays with its word.
                    shown = page['shown'][line].split(' ')
                    tokens += shown
                    spans += [(t, end)] * len(shown)
                    lines += [line] * len(shown)
                gap = (END if i == len(page['pieces']) - 1 else GAP) * (SLEEP_SLOWER if sleep else 1)
                parts += [c, np.zeros(int(gap * SR), np.float32)]
                t = end + int(gap * SR) / SR
            a = np.concatenate(parts)
            if np.abs(a).max() > .95:
                a = np.tanh(a * 1.05) * .95
            at, lost = align(ear, a, tokens, spans, lang)
            if lost:
                unheard.append({'page': p, 'words': lost})
            times = []
            for line in range(len(page['shown'])):
                q = [k for k in range(len(tokens)) if lines[k] == line]
                times.append([round(float(at[q[0]][0]), 2), round(float(at[q[-1]][1]) + .08, 2)])
            for x, y in zip(times, times[1:]):
                x[1] = min(x[1], y[0])
            n = SR // 25
            e = np.array([np.sqrt(np.mean(a[i:i + n] ** 2)) for i in range(0, len(a) - n, n)])
            e = np.clip(e / np.percentile(e[e > .01], 92), 0, 1)
            mp3(a, f'{repo}/public/voice/{tale}/{lang}/{p}.mp3')
            out.append({'words': [[round(float(x), 2), round(float(y), 2)] for x, y in at], 'lines': times,
                        'loud': ''.join(str(int(round(x * 9))) for x in e)})
            total += len(a) / SR
        os.makedirs(f'{repo}/src/tales/{tale}/voice', exist_ok=True)
        with open(f'{repo}/src/tales/{tale}/voice/{lang}.json', 'w') as f:
            json.dump({'pages': out}, f, separators=(',', ':'))
        json.dump({'chosen': chosen, 'doubts': doubts, 'unheard': unheard, 'seconds': round(total)},
                  open(f'{lang}/{tale}.report.json', 'w'), ensure_ascii=False, indent=1)
        print(job, f'{total:.0f} s', 'doubts', len(doubts), 'unheard', unheard, flush=True)


main()
