#!/usr/bin/env python3
"""Test harness: python3 test.py BASEURL OUTDIR ch01 ch02 ...
Per chapter and per viewport (desktop 1280x800, phone 390x844): step through every beat to its end state, check text
geometry (clipped / overlapping labels, empty screens), answer every question (every wrong option, then the right one),
then play the whole chapter through at 10x. Page errors and console errors/warnings are collected."""
import sys, json, pathlib
from playwright.sync_api import sync_playwright
base, out, chs = sys.argv[1], pathlib.Path(sys.argv[2]), sys.argv[3:]
out.mkdir(parents=True, exist_ok=True)

GEOM = r'''() => {
  const st = document.getElementById('stage').getBoundingClientRect();
  const vis = el => { for (let n = el; n && n.id !== 'stage'; n = n.parentNode) {
      if (n.nodeType !== 1) break;
      const o = n.getAttribute && n.getAttribute('opacity'); if (o !== null && o !== undefined && +o < .5) return false;
      if (n.style && (n.style.visibility === 'hidden' || n.style.display === 'none')) return false; }
    return true; };
  const items = [...document.querySelectorAll('#scene text')].filter(vis).map(t => {
    const r = t.getBoundingClientRect(); return { s: t.textContent, x: r.left, y: r.top, w: r.width, h: r.height, fs: +t.getAttribute('font-size') || 0 }; })
    .filter(i => i.w > 1 && i.s.trim());
  const problems = [];
  for (const i of items) if (i.x < st.left - 2 || i.y < st.top - 2 || i.x + i.w > st.right + 2 || i.y + i.h > st.bottom + 2) problems.push('clipped: ' + i.s);
  for (let a = 0; a < items.length; a++) for (let b = a + 1; b < items.length; b++) {
    const A = items[a], B = items[b]; if (A.s === B.s) continue;
    const w = Math.min(A.x + A.w, B.x + B.w) - Math.max(A.x, B.x), h = Math.min(A.y + A.h, B.y + B.h) - Math.max(A.y, B.y);
    if (w > 0 && h > 0 && w * h > .18 * Math.min(A.w * A.h, B.w * B.h)) problems.push(`overlap: "${A.s}" / "${B.s}"`);
  }
  return { n: items.length, problems, minfs: Math.min(...items.map(i => i.fs).filter(Boolean), 999) };
}'''

def run(pw, ch, vp, vpname, report):
    b = pw.chromium.launch()
    ctx = b.new_context(viewport=vp)
    pg = ctx.new_page()
    errs = []
    pg.on('pageerror', lambda e: errs.append('PAGEERROR ' + str(e)))
    pg.on('console', lambda m: errs.append('CONSOLE.' + m.type + ' ' + m.text) if m.type in ('error', 'warning') else None)
    pg.on('requestfailed', lambda r: errs.append('REQFAILED ' + r.url))
    resp = pg.goto(f'{base}/{ch}/'); pg.wait_for_timeout(700)
    if resp.status != 200: errs.append('HTTP ' + str(resp.status))
    ids = pg.evaluate('BEATS.map(b => b.id + (b.ask ? "*" : ""))')
    pg.evaluate('hideCover()')
    info = {'ch': ch, 'vp': vpname, 'beats': ids, 'geom': [], 'quiz': [], 'min_fs': 999}
    tot = 0
    for i, bid in enumerate(ids):
        pg.evaluate(f'seek({i}, false); evalTo(' + ('TIMINGS[BEATS[%d].id].dur - 1.3' % i if bid == 'intro' else 'Infinity') + ')')
        pg.wait_for_timeout(120)
        tot += pg.evaluate('SND.len[%d] || 0' % i)
        g = pg.evaluate(GEOM)
        isq = bid.endswith('*')
        if not isq and g['n'] == 0: info['geom'].append(f'{bid}: EMPTY SCREEN')
        for pr in g['problems']: info['geom'].append(f'{bid}: {pr}')
        if not isq: info['min_fs'] = min(info['min_fs'], g['minfs'])
        pg.screenshot(path=str(out / f'{ch}_{vpname}_{i:02d}_{bid.strip("*")}.png'))
        if isq and not bid.startswith('finish'):
            nq = 0
            while True:
                opts = pg.query_selector_all('.card .opt')
                if not opts: break
                nq += 1
                fbs = []
                correct = pg.evaluate('(() => { const c = document.querySelector(".card"); return -1; })()')
                # click each option in turn: wrong ones give feedback and lock themselves; the right one resolves
                labels = [o.inner_text() for o in opts]
                right = None
                import os
                order = list(range(len(opts)))[::-1] if os.environ.get('REV') else list(range(len(opts)))
                for k in order:
                    o = opts[k]; o.click(); pg.wait_for_timeout(60)
                    fb = pg.inner_text('.card .fb')
                    fbs.append((labels[k].replace('\n', ' ')[:40], fb[:110]))
                    if fb.startswith('Correct'): right = k; break
                info['quiz'].append({'beat': bid, 'q': nq, 'feedback': fbs, 'right_index': right})
                pg.click('.card .acts .btn.go'); pg.wait_for_timeout(80)
            tot += 15 * nq
    info['est_minutes'] = round(tot / 60, 1)
    # natural playthrough at 10x: answer questions when they appear, stop when the finish card shows
    pg.evaluate('hideCover(); seek(0, true); setSpeed(10)')
    seen = set(); done = False
    for step in range(900):
        pg.wait_for_timeout(100)
        i = pg.evaluate('P.i'); seen.add(i)
        if pg.query_selector('.card .opt'):
            if pg.evaluate('BEATS[P.i].id') == 'finish': break
            opts = pg.query_selector_all('.card .opt')
            for o in opts:
                o.click(); pg.wait_for_timeout(40)
                if pg.inner_text('.card .fb').startswith('Correct'): break
            btn = pg.query_selector('.card .acts .btn.go')
            if btn: btn.click()
        if pg.evaluate('BEATS[P.i].id') == 'finish' and pg.query_selector('.finwrap, .card'):
            done = True; break
    info['playthrough'] = {'beats_seen': len(seen), 'of': len(ids), 'reached_finish': done}
    info['errors'] = errs
    b.close()
    report.append(info)

with sync_playwright() as pw:
    report = []
    for ch in chs:
        for name, vp in (('desktop', {'width': 1280, 'height': 800}), ('phone', {'width': 390, 'height': 844})):
            run(pw, ch, vp, name, report)
    (out / 'report.json').write_text(json.dumps(report, indent=1))
    for r in report:
        print(f"{r['ch']} {r['vp']:7} beats={len(r['beats'])} ~{r['est_minutes']}min minfs={r['min_fs']:.0f} geom={len(r['geom'])} errors={len(r['errors'])} play={r['playthrough']}")
        for g in r['geom'][:12]: print('    GEOM', g)
        for e in r['errors'][:8]: print('    ERR', e)
