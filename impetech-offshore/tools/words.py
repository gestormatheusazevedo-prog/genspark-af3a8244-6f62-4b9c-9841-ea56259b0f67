import json, sys, os
from faster_whisper import WhisperModel
L = json.load(open('lines.json')); m = WhisperModel('large-v3', device='cpu', compute_type='int8')
out = {}
for l in L:
    segs, _ = m.transcribe(os.path.join('voices', l['id'] + '.wav'), language='pt', word_timestamps=True, initial_prompt=l['text'])
    ws = [w for s in segs for w in s.words]; heard = ''.join(w.word for w in ws).strip()
    mine = l['text'].split()
    times = [round(w.start, 2) for w in ws]
    if len(times) != len(mine): times = [round(i * (times[-1] if times else 1) / max(1, len(mine) - 1), 2) for i in range(len(mine))]
    out[l['id']] = [[w, max(0, t - times[0])] for w, t in zip(mine, times)]
    print(l['id'], '|', l['text'], '|', heard, flush=True)
json.dump(out, open('voices/words.json', 'w'), ensure_ascii=False)
