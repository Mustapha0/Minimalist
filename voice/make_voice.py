#!/usr/bin/env python3
"""
Voice the Minimalist Syntax lessons.

  python3 voice/make_voice.py plan                       # (re)build voice/plan.json from the chapter pages (needs node)
  python3 voice/make_voice.py synth --engine edge        # Microsoft Edge TTS, en-GB-RyanNeural (online)
  python3 voice/make_voice.py synth --engine kokoro \
          --model kokoro-v1.0.onnx --voices voices-v1.0.bin   # Kokoro, bm_george (local)
  python3 voice/make_voice.py synth --engine silent      # no TTS: timed silence, to test the wiring

Options: --chapter 01 (just one chapter)  --voice NAME  --rate -5%  (edge)  --speed 0.95 (kokoro)

For every beat it writes   chNN/audio/en/<beat-id>.mp3
and per chapter            chNN/audio/en/timings.js   (clip length, when each statement appears, captions)
Each sentence is synthesised separately, so the on-screen statements are timed to the exact moment the voice
reaches them, whatever engine is used. Run it from the repository root (the folder holding index.html).
"""
import argparse, asyncio, hashlib, json, re, subprocess, sys, wave
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
VOICE_DIR = ROOT / 'voice'
SR = 24000
GAP = 0.45        # silence between sentences (s)
TAIL = 0.7        # silence after the last sentence (s)
MARK_EARLY = 0.12 # a statement appears this long before its first word

# ---------------------------------------------------------------- spoken-form normalisation
def spoken(s: str) -> str:
    s = s.replace('’', "'").replace('‘', "'").replace('…', '.').replace('–', ' ').replace('·', '.')
    s = re.sub(r'\[([^\]]+)\]', lambda m: m.group(1).replace(',', ' and'), s)       # [wh, epp] -> wh and epp
    s = s.replace('e.g.', 'for example').replace('i.e.', 'that is').replace('vs.', 'versus').replace('etc.', 'and so on')
    s = s.replace(' + ', ' plus ')
    s = s.replace('θ', 'theta').replace('φ', 'phi').replace('ø', 'null')
    s = re.sub(r'\b[cC]-command', 'see command', s)
    s = s.replace(' / ', ', ')
    s = re.sub(r'(?<=[A-Za-z])/(?=[A-Za-z])', ' or ', s)
    s = s.replace(' > ', ' over ').replace('→', 'rewrites as')
    s = re.sub(r'(?<=\w)\*', ' star', s)
    s = re.sub(r'\bPIC\b', 'P I C', s); s = re.sub(r'\bUG\b', 'U G', s); s = re.sub(r'\bVSO\b', 'V S O', s)
    s = re.sub(r'\bnP\b', 'little n P', s); s = re.sub(r'\b(of|AP)-P\b', r'\1 P', s)
    s = re.sub(r'\bu([NVPDTC])\b', r'uninterpretable \1', s)
    s = re.sub(r'\bv′', 'little v bar', s)
    s = re.sub(r'(?<=[A-Za-z])′', ' bar', s)
    s = re.sub(r'\bvP', 'little v P', s)
    s = re.sub(r'\bForceP', 'Force P', s); s = re.sub(r'\bTopP', 'Topic P', s); s = re.sub(r'\bFocP', 'Focus P', s)
    s = re.sub(r'\bTnsP', 'Tense P', s); s = re.sub(r'\bTns\b', 'Tense', s); s = re.sub(r'\btns\b', 'tense', s)
    s = re.sub(r'\bepp\b', 'E P P', s, flags=re.I)
    s = re.sub(r'\bECM\b', 'E C M', s); s = re.sub(r'\bPF\b', 'P F', s); s = re.sub(r'\bLF\b', 'L F', s)
    s = re.sub(r'\bPRO\b', 'big pro', s)
    s = re.sub(r'\b([ACTVDNP])Ps\b', r'\1 Ps', s)                    # CPs -> C Ps
    s = re.sub(r'\b([ACTVDNP])P\b', r'\1 P', s)                       # CP -> C P
    s = re.sub(r'(?<=[A-Za-z])-to-(?=[A-Z])', ' to ', s)             # T-to-C
    s = re.sub(r'\b(A|T|C|V|P|D|N|Q)-(?=[a-zA-Z])', lambda m: {'A': 'ay '}.get(m.group(1), m.group(1) + ' '), s)  # A-bar, T-bar, D-pronouns
    s = re.sub(r'\b[Ww]h-', lambda m: 'W H ', s); s = re.sub(r'\b[Ww]h\b', 'W H', s)
    s = re.sub(r'\bspec-', 'spec ', s, flags=re.I)
    s = re.sub(r'(^|[\s(])\*(?=\S)', r'\1starred ', s)            # *The monkey is ate... (ungrammatical)
    s = re.sub(r'([.?!])\.+', r'\1', s)
    s = re.sub(r'\s{2,}', ' ', s).strip()
    return s[:1].upper() + s[1:]

NUM = ['zero', 'one', 'two', 'three', 'four', 'five']

# ---------------------------------------------------------------- plan: beats -> sentences
def sentences_for(kind, id_, a, ch):
    """Return (lead_silence, [ {mark, text, min} ]). `mark` names the beat mark that the sentence starts."""
    S = lambda text, mark=None, min_=0: {'mark': mark, 'text': text, 'min': min_}
    n, title = ch['number'], ch['title']
    if kind == 'intro':
        _, t, sub = a[:3]
        out = [S(f'Chapter {n}. {t}.'), S(sub, 'sub', 2.2)]
        if len(a) > 3 and a[3]: out.append(S('For example: ' + a[3], 'ex', 4.2))
        return 0.5, out
    if kind == 'points':
        title_, head, items = a
        out = [S(head + '.')]
        for i, it in enumerate(items):
            t, e = (it, None) if isinstance(it, str) else (it['t'], it.get('e'))
            out.append(S(t, f'p{i}', 1.4 if i == 0 else 0))
            if e: out.append(S('For example: ' + e + '.'))
        return 0.4, out
    if kind == 'compare':
        _, head, cols = a
        out = [S(head + '.')]
        for i, c in enumerate(cols):
            out.append(S(c['h'] + '.', f'h{i}', 1.2))
            for j, it in enumerate(c['items']): out.append(S(it, f'r{i}_{j}'))
        return 0.4, out
    if kind == 'tree':
        title_, _root, steps = a[:3]
        out = [S(title_ + '.')]
        for i, st in enumerate(steps): out.append(S(st['t'], f's{i}', 3.0 if i == 0 else 0))   # tree draws first
        return 0.3, out
    if kind == 'table':
        _, head, cols, rows = a
        out = [S(head + '.')]
        for i, r in enumerate(rows):
            parts = []
            for k, cell in enumerate(r):
                lab = cols[k]['h'].rstrip(':') if k else ''
                parts.append((lab + (' ' if lab.endswith('?') else ': ') + cell) if lab else cell)
            out.append(S('. '.join(parts) + '.', f'r{i}', 1.4 if i == 0 else 0))
        return 0.4, out
    if kind == 'sort':
        _, head, bins, items = a
        out = [S(head + '.')]
        for i, it in enumerate(items):
            out.append(S(f"{it['s']}. Goes under: {bins[it['bin']]['h']}.", f'i{i}', 1.6 if i == 0 else 0))
        return 0.4, out
    if kind == 'chain':
        _, head, sentence, boxes = a
        out = [S(head + '.'), S(sentence + '.')]
        for i, b in enumerate(boxes):
            out.append(S(b['l'] + ('. ' + b['s'] if b.get('s') else '') + '.', f'b{i}', 2.2 if i == 0 else 0))
        return 0.4, out
    if kind == 'quiz':
        title_, qs, practice = (a + [False])[:3] if len(a) == 2 else a
        if practice or len(qs) > 1:
            return 0.4, [S(f'{title_}.'), S(f'{NUM[len(qs)] if len(qs) < 6 else len(qs)} questions follow. Choose an answer to each, then check it.')]
        q = qs[0]
        opts = [S(f'Option {NUM[i + 1]}: {o}.') for i, o in enumerate(q['o'])]
        return 0.4, [S(f'{title_}.'), S(q['q'])] + opts
    if kind == 'summary':
        out = [S('Summary.')]
        for i, it in enumerate(a[0]): out.append(S(it, f'w{i}', 1.0 if i == 0 else 0))
        return 0.4, out
    if kind == 'finish':
        return 0.5, [S(f"That's the end of Chapter {n}, {title}. Well done.")]
    raise ValueError(kind)

def build_plan():
    r = subprocess.run(['node', str(VOICE_DIR / 'extract_beats.js'), str(ROOT)], capture_output=True, text=True, check=True)
    raw = json.loads(r.stdout)
    plan = {}
    for ch_id, v in raw.items():
        beats = []
        for b in v['beats']:
            lead, sents = sentences_for(b['kind'], b['id'], b['args'], v['chapter'])
            for s in sents: s['say'] = spoken(s['text'])
            beats.append({'id': b['id'], 'kind': b['kind'], 'lead': lead, 'sentences': sents})
        plan[ch_id] = {'number': v['chapter']['number'], 'title': v['chapter']['title'], 'beats': beats}
    (VOICE_DIR / 'plan.json').write_text(json.dumps(plan, ensure_ascii=False, indent=1), encoding='utf-8')
    n = sum(len(b['sentences']) for c in plan.values() for b in c['beats'])
    print(f'plan.json: {len(plan)} chapters, {n} sentences')

# ---------------------------------------------------------------- synthesis back-ends -> wav (24 kHz mono)
def ffmpeg(*args):
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', *args], check=True)

def wav_len(p):
    with wave.open(str(p)) as w: return w.getnframes() / w.getframerate()

class Silent:
    key = 'silent'
    def __init__(self, a): pass
    def render(self, jobs):                         # jobs: [(text, wav_path)]
        for text, p in jobs:
            secs = max(1.0, len(text.split()) / 2.6)   # ~156 wpm
            with wave.open(str(p), 'wb') as w:
                w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(b'\0\0' * int(SR * secs))

class Edge:
    def __init__(self, a):
        import edge_tts; self.edge = edge_tts
        self.voice, self.rate = a.voice or 'en-GB-RyanNeural', a.rate
        self.key = f'edge-{self.voice}-{self.rate}'
    def render(self, jobs):
        async def one(sem, text, p):
            async with sem:
                for attempt in range(4):
                    try:
                        mp3 = p.with_suffix('.mp3')
                        await self.edge.Communicate(text, self.voice, rate=self.rate).save(str(mp3))
                        ffmpeg('-i', str(mp3), '-ar', str(SR), '-ac', '1', str(p)); mp3.unlink(); return
                    except Exception as e:
                        if attempt == 3: raise
                        await asyncio.sleep(2 + attempt * 2)
        async def run():
            sem = asyncio.Semaphore(4)
            await asyncio.gather(*(one(sem, t, p) for t, p in jobs))
        asyncio.run(run())

class Kokoro:
    def __init__(self, a):
        from kokoro_onnx import Kokoro as K
        self.k = K(a.model, a.voices); self.voice = a.voice or 'bm_george'; self.speed = a.speed
        self.key = f'kokoro-{self.voice}-{self.speed}'
    def render(self, jobs):
        import numpy as np
        for text, p in jobs:
            samples, sr = self.k.create(text, voice=self.voice, speed=self.speed, lang='en-gb')
            pcm = (np.clip(samples, -1, 1) * 32767).astype('<i2').tobytes()
            tmp = p.with_suffix('.raw.wav')
            with wave.open(str(tmp), 'wb') as w:
                w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes(pcm)
            ffmpeg('-i', str(tmp), '-ar', str(SR), '-ac', '1', str(p)); tmp.unlink()

ENGINES = {'edge': Edge, 'kokoro': Kokoro, 'silent': Silent}

# ---------------------------------------------------------------- synth
def read_pcm(p):
    with wave.open(str(p)) as w: return w.readframes(w.getnframes())

def silence(secs): return b'\0\0' * int(SR * secs)

def synth(a):
    plan = json.loads((VOICE_DIR / 'plan.json').read_text(encoding='utf-8'))
    eng = ENGINES[a.engine](a)
    cache = VOICE_DIR / 'cache' / eng.key; cache.mkdir(parents=True, exist_ok=True)
    chapters = [c for c in plan if not a.chapter or c == f'ch{int(a.chapter):02d}']
    for ch_id in chapters:
        beats = plan[ch_id]['beats']
        out_dir = ROOT / ch_id / 'audio' / 'en'; out_dir.mkdir(parents=True, exist_ok=True)
        old = {}
        if a.missing and (out_dir / 'timings.js').exists():   # keep clips that already exist, add only the rest
            txt = (out_dir / 'timings.js').read_text(encoding='utf-8')
            old = json.loads(txt[txt.index(', {', txt.index('Object.assign')) + 2: txt.rindex('}') + 1])
        # 1. every sentence of the chapter, rendered once (cached by text)
        todo, seen = [], set()
        for b in beats:
            if b['id'] in old and (out_dir / f"{b['id']}.mp3").exists(): continue
            for s in b['sentences']:
                h = hashlib.sha1(s['say'].encode()).hexdigest()[:16]
                s['wav'] = cache / f'{h}.wav'
                if not s['wav'].exists() and h not in seen: todo.append((s['say'], s['wav'])); seen.add(h)
        if todo: print(f'{ch_id}: synthesising {len(todo)} sentences...', flush=True); eng.render(todo)
        # 2. each beat: lead + sentences + gaps -> one mp3, with marks and cues
        out_dir = ROOT / ch_id / 'audio' / 'en'; out_dir.mkdir(parents=True, exist_ok=True)
        timings = {}
        for b in beats:
            if b['id'] in old and (out_dir / f"{b['id']}.mp3").exists():
                timings[b['id']] = old[b['id']]; continue
            pcm, t, marks, cues = bytearray(silence(b['lead'])), b['lead'], {}, []
            for k, s in enumerate(b['sentences']):
                if s['min'] > t:                                  # e.g. let the tree finish drawing first
                    pcm += silence(s['min'] - t); t = s['min']
                elif k: pcm += silence(GAP); t += GAP
                if s['mark']: marks[s['mark']] = round(max(0.2, t - MARK_EARLY), 2)
                cues.append([round(t, 2), s['text']])
                d = read_pcm(s['wav']); pcm += d; t += len(d) / 2 / SR
            pcm += silence(TAIL); t += TAIL
            tmpwav = out_dir / f"{b['id']}.wav"
            with wave.open(str(tmpwav), 'wb') as w:
                w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(bytes(pcm))
            ffmpeg('-i', str(tmpwav), '-codec:a', 'libmp3lame', '-q:a', '4', str(out_dir / f"{b['id']}.mp3")); tmpwav.unlink()
            timings[b['id']] = {'dur': round(t, 2), 'marks': marks, 'cues': cues}
        js = "// generated by voice/make_voice.py (%s): narration length, mark times and captions per beat\nwindow.TIMINGS = Object.assign(window.TIMINGS || {}, %s);\n" % (eng.key, json.dumps(timings, ensure_ascii=False, indent=1))
        (out_dir / 'timings.js').write_text(js, encoding='utf-8')
        print(f'{ch_id}: {len(beats)} clips, {sum(v["dur"] for v in timings.values()) / 60:.1f} min of narration')

if __name__ == '__main__':
    p = argparse.ArgumentParser(); p.add_argument('cmd', choices=['plan', 'synth'])
    p.add_argument('--engine', choices=list(ENGINES), default='edge'); p.add_argument('--chapter')
    p.add_argument('--voice'); p.add_argument('--missing', action='store_true', help='keep existing clips, voice only the beats that have none'); p.add_argument('--rate', default='-5%'); p.add_argument('--speed', type=float, default=0.95)
    p.add_argument('--model', default='kokoro-v1.0.onnx'); p.add_argument('--voices', default='voices-v1.0.bin')
    a = p.parse_args()
    build_plan() if a.cmd == 'plan' else synth(a)
