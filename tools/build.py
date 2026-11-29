#!/usr/bin/env python3
"""Regenerate chNN/index.html and index.html from tools/book.json and tools/body/chNN.js.
Run from anywhere:  python3 tools/build.py"""
import json, pathlib, re
ROOT = pathlib.Path(__file__).resolve().parent.parent
BOOK = json.loads((ROOT / 'tools' / 'book.json').read_text())
chapters = [c for u in BOOK['units'] for c in u['chapters']]

CH = '''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title} · {book}</title>
<link rel="stylesheet" href="../lib/engine.css">
<link rel="expect" href="#bar" blocking="render">
</head>
<body>
<script src="../lib/engine.js"></script>
<script src="../lib/kit.js"></script>
<script>
'use strict';
const CHAPTER = {{ number: {n}, title: {jt}, minutes: {minutes}, next: {nxt} }};

{body}

K.boot(BEATS);
</script>
</body>
</html>
'''
for i, c in enumerate(chapters):
    nn = f"{c['n']:02d}"
    f = ROOT / 'tools' / 'body' / f'ch{nn}.js'
    if not f.exists():
        print('skip ch' + nn + ' (no body yet)'); continue
    nxt = json.dumps(f"../ch{chapters[i+1]['n']:02d}/") if i + 1 < len(chapters) and (ROOT / 'tools' / 'body' / f"ch{chapters[i+1]['n']:02d}.js").exists() else 'null'
    d = ROOT / f'ch{nn}'; d.mkdir(exist_ok=True)
    (d / 'index.html').write_text(CH.format(title=c['title'].replace('&', '&amp;'), book=BOOK['title'], n=c['n'], jt=json.dumps(c['title']),
                                            minutes=c['minutes'], nxt=nxt, body=f.read_text().strip()))
    print('built ch' + nn)

# the contents page
units_js = ',\n'.join("    [%s, [\n%s\n    ]]" % (json.dumps(u['title']), '\n'.join("      [%s, %d]," % (json.dumps(c['title']), c['minutes']) for c in u['chapters'])) for u in BOOK['units'])
tpl = (ROOT / 'tools' / 'index.template.html').read_text()
(ROOT / 'index.html').write_text(tpl.replace('/*UNITS*/', units_js).replace('{{N}}', str(len(chapters))))
print('built index.html')
