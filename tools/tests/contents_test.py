import sys
from playwright.sync_api import sync_playwright
base = sys.argv[1]
with sync_playwright() as p:
    b = p.chromium.launch()
    for name, vp in (('desktop', {'width': 1280, 'height': 800}), ('phone', {'width': 390, 'height': 844})):
        pg = b.new_page(viewport=vp); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.on('console', lambda m: errs.append(m.text) if m.type in ('error', 'warning') else None)
        pg.goto(base + '/'); pg.wait_for_timeout(1200)
        links = pg.evaluate('[...document.querySelectorAll("a[href]")].map(a => [a.getAttribute("href"), a.innerText.replace(/\\s+/g," ").trim().slice(0,60)])')
        ch = [l for l in links if 'ch' in l[0]]
        print(name, 'chapter links:', len(ch), 'errors:', errs)
        for h, t in ch: 
            r = pg.request.get(base + '/' + h.lstrip('./'))
            print('  ', h, r.status, '|', t)
        pg.screenshot(path=f'/tmp/work/index_{name}.png', full_page=False)
        pg.close()
    b.close()
