'use strict';
/* kit.js: shared drawing helpers for this book's chapters. Loaded after engine.js.
   A chapter is a list of beats built with K.intro, K.points, K.compare, K.table, K.sort, K.chain, K.tree,
   K.quiz, K.summary and K.finish, then K.boot(BEATS). Beats are silent: each helper registers its own timings.

   Trees:  K.N('TP', [kids], {id})        phrase or intermediate node
           K.W('T', 'will', {id})         head or word: category over word
           K.TR('T', 'will', id)          trace / lower copy, drawn dim
           K.TRI('DP', 'the monkey', {id}) collapsed subtree: category over a triangle over the words
   Steps:  { t: caption, hl: [node ids to ring], arr: [arrow ids to draw] }
   Arrows: { id, from, to, kind: 'move' | 'head' | 'abar' | 'agree' }  (from = lower copy, to = landing site)  */
const K = (() => {
  const REG = {};
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;   // reduced motion: appear at once, no sliding
  const dd = s => (RM ? .01 : s);
  const sl = v => (RM ? 0 : v);
  const X0 = 130, X1 = SW - 130, W_ = X1 - X0;
  const warn = m => console.warn('kit: ' + m);
  const readT = s => 1.5 + String(s).length * .045;   // seconds to read one statement

  /* ---------- drawing primitives ---------- */
  const txt = (p, str, x, y, t0, { size = 34, fill = COL.chalk, anchor = 'start', weight = 500 } = {}) => {
    const e = T(p, str, { x, y, size, fill, anchor, weight, o: 0 });
    show(e, t0, dd(.5));
    return e;
  };
  // a line that draws itself
  const ln = (p, x1, y1, x2, y2, t0, { stroke = COL.dim, w = 3, dur = .5 } = {}) => {
    const e = path(p, `M${x1} ${y1}L${x2} ${y2}`, { stroke, 'stroke-width': w }, { d: 0 });
    draw(e, t0, dd(dur));
    return e;
  };
  const curve = (p, d, t0, stroke, w, dur = .9) => {
    const e = path(p, d, { stroke, 'stroke-width': w }, { d: 0 });
    draw(e, t0, dd(dur));
    return e;
  };
  const dot = (p, x, y, r, fill, t0) => {
    const e = put(mk('circle', { cx: x, cy: y, r, fill }, p), { o: 0 });
    show(e, t0, dd(.3));
    return e;
  };
  const wrap = (str, size, maxW) => {
    const out_ = [];
    let cur = '';
    for (const w of String(str).split(' ')) {
      const t = cur ? cur + ' ' + w : w;
      if (cur && uiW(t, size) * 1.0 > maxW) { out_.push(cur); cur = w; } else cur = t;
    }
    if (cur) out_.push(cur);
    return out_;
  };
  const KIND = { move: COL.task, head: COL.good, abar: COL.whole, agree: COL.int };

  /* ---------- intro: chapter number, title, a hook sentence and optionally an example ---------- */
  function intro(id, kicker, title, hook, ex) {
    REG[id] = { marks: { sub: 2.2, ex: 4.2 }, dur: ex ? 8.5 : 6.5 };
    return [id, 'Introduction', (m, D) => {
      const g = G(scene, { o: 0, y: sl(24) });
      T(g, kicker, { x: SW / 2, y: SH * 0.24, size: 28, fill: COL.dim, anchor: 'middle' });
      wrap(title, 62, 1300).forEach((l, i) => T(g, l, { x: SW / 2, y: SH * 0.34 + i * 70, size: 62, weight: 700, anchor: 'middle' }));
      tw(g, { o: 1, y: 0 }, .2, dd(1.1), out);
      const nT = wrap(title, 62, 1300).length;
      const r = G(scene, { o: 0 });
      wrap(hook, 34, 1250).forEach((l, i) => T(r, l, { x: SW / 2, y: SH * 0.34 + nT * 70 + 20 + i * 46, size: 34, fill: COL.dim, anchor: 'middle' }));
      show(r, m('sub'), dd(.6));
      if (ex) {
        const e = G(scene, { o: 0 });
        T(e, ex, { x: SW / 2, y: SH * 0.74, size: 44, fill: COL.good, weight: 600, anchor: 'middle' });
        show(e, m('ex'), dd(.6));
        hide(e, D - .9, dd(.8));
      }
      hide(g, D - .9, dd(.8));
      hide(r, D - .9, dd(.8));
    }, { dur: ex ? 8.5 : 6.5 }];
  }

  /* ---------- points: statements that appear one by one (optional example line under each) ---------- */
  function points(id, title, head, items) {
    const marks = {};
    let t = 1.3;
    items.forEach((it, i) => { marks['p' + i] = t; t += readT(typeof it === 'string' ? it : it.t + (it.e || '')) + (typeof it === 'string' ? 0 : .6); });
    const dur = t + 1.2;
    REG[id] = { marks, dur };
    return [id, title, (m) => {
      const p = panel(0);
      txt(p, head, SW / 2, 118, .2, { size: 44, fill: COL.task, anchor: 'middle', weight: 700 });
      // choose the largest type size that fits the page
      const lay = size => {
        let y = 205;
        const rows = items.map(it => {
          const s = typeof it === 'string' ? it : it.t, ex = typeof it === 'string' ? null : it.e;
          const lines = wrap(s, size, W_ - 60);
          const row = { lines, ex, y };
          y += lines.length * size * 1.3 + (ex ? size * 1.25 : 0) + 24;
          return row;
        });
        return { rows, bottom: y };
      };
      let size = 46, L = lay(size);
      for (const s of [42, 39, 36, 33, 30, 27]) { if (L.bottom <= 660) break; size = s; L = lay(s); }
      if (L.bottom > 680) warn(`points '${id}' overflows (${Math.round(L.bottom)})`);
      L.rows.forEach((r, i) => {
        const g = G(p, { o: 0, x: sl(-20) });
        mk('circle', { cx: X0, cy: r.y - size * .3, r: 11, fill: COL.task }, g);
        r.lines.forEach((l, j) => T(g, l, { x: X0 + 34, y: r.y + j * size * 1.3, size, weight: 500 }));
        if (r.ex) T(g, r.ex, { x: X0 + 34, y: r.y + r.lines.length * size * 1.3, size: size - 2, fill: COL.good, weight: 600 });
        tw(g, { o: 1, x: 0 }, m('p' + i), dd(.6), out);
      });
    }, { dur }];
  }

  /* ---------- compare: two or three columns, rows appear one by one ---------- */
  function compare(id, title, head, cols) {
    const marks = {};
    let t = 1.2, n = 0;
    cols.forEach((c, i) => {
      marks['h' + i] = t; t += 1.2;
      c.items.forEach((it, j) => { marks[`r${i}_${j}`] = t; t += readT(it); });
      n = Math.max(n, c.items.length);
    });
    const dur = t + 1.4;
    REG[id] = { marks, dur };
    return [id, title, (m) => {
      const p = panel(0);
      txt(p, head, SW / 2, 110, .2, { size: 42, fill: COL.task, anchor: 'middle', weight: 700 });
      const k = cols.length, gap = 40, cw = (W_ - gap * (k - 1)) / k, size = k > 2 ? 27 : 30;
      cols.forEach((c, i) => {
        const x = X0 + i * (cw + gap);
        txt(p, c.h, x, 205, m('h' + i), { size: 36, fill: c.color || COL.good, weight: 700 });
        ln(p, x, 224, x + cw, 224, m('h' + i), { stroke: c.color || COL.good, w: 3 });
        let y = 275;
        c.items.forEach((it, j) => {
          const lines = wrap(it, size, cw - 30);
          const g = G(p, { o: 0, y: sl(12) });
          lines.forEach((l, q) => T(g, l, { x, y: y + q * size * 1.3, size }));
          tw(g, { o: 1, y: 0 }, m(`r${i}_${j}`), dd(.5), out);
          y += lines.length * size * 1.3 + 22;
        });
        if (y > 700) warn(`compare '${id}' column ${i} overflows (${Math.round(y)})`);
      });
    }, { dur }];
  }

  /* ---------- table: header plus rows that appear one by one. cols: [{h, w}], rows: [[cell, ...]] ---------- */
  function table(id, title, head, cols, rows) {
    const marks = {};
    let t = 1.4;
    rows.forEach((r, i) => { marks['r' + i] = t; t += 1 + r.join(' ').length * .035; });
    const dur = t + 1.6;
    REG[id] = { marks, dur };
    return [id, title, (m) => {
      const p = panel(0);
      txt(p, head, SW / 2, 110, .2, { size: 42, fill: COL.task, anchor: 'middle', weight: 700 });
      const tot = cols.reduce((a, c) => a + (c.w || 1), 0);
      const xs = []; let acc = X0;
      cols.forEach(c => { xs.push(acc); acc += W_ * (c.w || 1) / tot; });
      xs.push(X1);
      const tot_ = rows.reduce((a, r) => a + r.length, 0);
      const heightAt = sz => rows.reduce((a, r) => a + Math.max(...r.map((c, j) => wrap(c, sz, xs[j + 1] - xs[j] - 28).length)) * sz * 1.25 + 34, 270);
      let size = 28;
      for (const sz of [38, 35, 32, 30, 28]) { size = sz; if (heightAt(sz) <= 690) break; }
      cols.forEach((c, i) => txt(p, c.h, xs[i] + 10, 190, .5, { size: Math.min(34, size + 2), fill: c.color || COL.good, weight: 700 }));
      ln(p, X0, 208, X1, 208, .5, { stroke: COL.dim, w: 3 });
      let y = 266;
      rows.forEach((r, i) => {
        const cells = r.map((c, j) => wrap(c, size, xs[j + 1] - xs[j] - 28));
        const hh = Math.max(...cells.map(c => c.length)) * size * 1.25;
        const g = G(p, { o: 0, y: sl(10) });
        cells.forEach((lines, j) => lines.forEach((l, q) => T(g, l, { x: xs[j] + 10, y: y + q * size * 1.25, size, weight: j === 0 ? 700 : 500, fill: j === 0 ? COL.chalk : COL.chalk })));
        mk('path', { d: `M${X0} ${y + hh - size * .55}H${X1}`, stroke: COL.faint, 'stroke-width': 1.5, fill: 'none' }, g);
        tw(g, { o: 1, y: 0 }, m('r' + i), dd(.5), out);
        y += hh + 34;
      });
      if (y > 700) warn(`table '${id}' overflows (${Math.round(y)})`);
    }, { dur }];
  }

  /* ---------- sort: chips fly one by one from the middle into their bin. bins: [{h, color}], items: [{s, bin}] ---------- */
  function sort(id, title, head, bins, items) {
    const marks = {};
    let t = 1.6;
    items.forEach((_, i) => { marks['i' + i] = t; t += 2.4; });
    const dur = t + 1.6;
    REG[id] = { marks, dur };
    return [id, title, (m) => {
      const p = panel(0);
      txt(p, head, SW / 2, 110, .2, { size: 42, fill: COL.task, anchor: 'middle', weight: 700 });
      const k = bins.length, gap = 24, XL = 80, cw = (SW - 2 * XL - gap * (k - 1)) / k;
      bins.forEach((b, i) => {
        const x = XL + i * (cw + gap);
        txt(p, b.h, x + cw / 2, 330, .5, { size: 32, fill: b.color || COL.good, weight: 700, anchor: 'middle' });
        const r = put(mk('rect', { x, y: 350, width: cw, height: 300, rx: 18, fill: 'none', stroke: b.color || COL.good, 'stroke-width': 3 }, p), { o: 0 });
        show(r, .5, dd(.5));
      });
      const used = bins.map(() => 392);
      items.forEach((it, i) => {
        const size = 25, lines = wrap(it.s, size, cw - 60), lh = 30;
        const w = Math.max(...lines.map(l => uiW(l, size))) + 36, h = 28 + lines.length * lh;
        const bi = it.bin, bx = XL + bi * (cw + gap);
        const slotY = used[bi]; used[bi] += h + 16;
        if (slotY + h > 690) warn(`sort '${id}' item ${i} does not fit its bin`);
        const g = G(p, { o: 0, x: SW / 2 - w / 2, y: 190 });
        mk('rect', { x: 0, y: -26, width: w, height: h, rx: 22, fill: COL.board, stroke: bins[bi].color || COL.good, 'stroke-width': 2.5 }, g);
        lines.forEach((l, j) => T(g, l, { x: w / 2, y: j * lh, size, weight: 600, anchor: 'middle' }));
        tw(g, { o: 1 }, m('i' + i), dd(.4), out);
        tw(g, { x: bx + (cw - w) / 2, y: slotY }, m('i' + i) + 1.2, dd(.8));
      });
    }, { dur }];
  }

  /* ---------- trees ---------- */
  const N = (l, k, o = {}) => ({ l, k: k || null, ...o });
  const W = (l, w, o = {}) => ({ l, k: null, w, ...o });
  const TR = (l, w, id) => ({ l, k: null, w, tr: 1, id });
  const TRI = (l, w, o = {}) => ({ l, k: null, w, tri: 1, ...o });

  // x/y are computed from the tree: leaves get slots left to right, parents sit over their children,
  // the type size shrinks until the whole tree fits x 100-1500, y 110-620.
  function layoutTree(root) {
    const FS = 30, em = s => uiW(s, FS) / FS;
    const flat = [], byId = {}, edges = [];
    let cursor = 0, maxD = 0, hasTri = false;
    const go = (n, d) => {
      const o = { ...n, d };
      maxD = Math.max(maxD, d);
      if (!n.k) {
        const w = Math.max(em(n.l), em(n.w || '') * (n.tri ? 1 : .9)) + (n.tri ? 1.3 : 1.0);
        o.x = cursor + w / 2; cursor += w;
        if (n.tri) hasTri = true;
      } else { o.k = n.k.map(c => go(c, d + 1)); o.x = (o.k[0].x + o.k[o.k.length - 1].x) / 2; }
      flat.push(o);
      if (n.id) byId[n.id] = o;
      return o;
    };
    const r = go(root, 0);
    (function walk(n) { if (n.k) n.k.forEach(c => { edges.push([n, c]); walk(c); }); })(r);
    const tail = hasTri ? 2.0 : 1.7;
    const f = Math.min(54, 1400 / cursor, 500 / (2.15 * maxD + tail));
    const ys = f * 2.15, ox = 100 + (1400 - cursor * f) / 2;
    const off = Math.max(0, (510 - (maxD * ys + f * tail)) * .5);   // short trees sit mid-band
    flat.forEach(n => { n.px = ox + n.x * f; n.py = 110 + off + n.d * ys; });
    return { flat, byId, edges, f, ys, maxD };
  }

  function tree(id, title, root, steps, arrows = []) {
    const L0 = layoutTree(root);
    const base = 1.8 + L0.maxD * .35;
    const marks = {};
    let t = base + .8;
    steps.forEach((s, i) => { marks['s' + i] = t; t += Math.max(4.2, readT(s.t) + 1.6) + ((s.arr || []).length ? .8 : 0); });
    const dur = t + 1;
    REG[id] = { marks, dur };
    return [id, title, (m) => {
      const p = panel(0);
      const L = layoutTree(root), f = L.f;
      if (f < 24) warn(`tree '${id}' is small (type size ${Math.round(f)}): abbreviate it`);
      // edges draw top-down, then labels fade in with their level
      L.edges.forEach(([a, b]) => {
        const e0 = a.px, y0 = a.py + f * .28, y1 = b.py - f * .85;
        ln(p, e0, y0, b.px, y1, .2 + a.d * .35, { stroke: COL.dim, w: Math.max(2, f / 11), dur: .45 });
      });
      L.flat.forEach(n => {
        const t0 = .3 + n.d * .35 + (n.d ? .15 : 0);
        txt(p, n.l, n.px, n.py, t0, { size: f, fill: n.tr ? COL.dim : COL.chalk, anchor: 'middle', weight: 700 });
        if (n.tri) {
          const hw = uiW(n.w, f * .9) / 2 + f * .2;
          const e = path(p, `M${n.px} ${n.py + f * .22}L${n.px - hw} ${n.py + f * 1.12}L${n.px + hw} ${n.py + f * 1.12}Z`, { stroke: COL.dim, 'stroke-width': Math.max(2, f / 11), 'stroke-linejoin': 'round' }, { d: 0 });
          draw(e, t0 + .1, dd(.5));
          txt(p, n.w, n.px, n.py + f * 1.85, t0 + .2, { size: f * .9, fill: COL.dim, anchor: 'middle', weight: 600 });
        } else if (n.w) {
          txt(p, n.w, n.px, n.py + f * 1.0, t0 + .1, { size: f * .9, fill: n.tr ? COL.faint : COL.dim, anchor: 'middle', weight: 600 });
        }
      });
      const bottom = n => (n.tri ? n.py + f * 1.95 : n.w ? n.py + f * 1.2 : n.py + f * .3);
      steps.forEach((s, i) => {
        const t0 = m('s' + i), t1 = i < steps.length - 1 ? m('s' + (i + 1)) : null;
        const cap = G(p, { o: 0 });
        wrap(s.t, 34, SW - 260).forEach((l, j) => T(cap, l, { x: SW / 2, y: 690 + j * 44, size: 34, anchor: 'middle', weight: 600 }));
        show(cap, t0, dd(.5));
        if (t1 != null) hide(cap, t1 - .1, dd(.3));
        (s.hl || []).forEach(nid => {
          const n = L.byId[nid];
          if (!n) throw new Error(`tree ${id}: no node ${nid}`);
          const w = Math.max(uiW(n.l, f) + f * .5, 1);
          const ring = put(mk('rect', { x: n.px - w / 2, y: n.py - f * .88, width: w, height: f * 1.2, rx: f * .3, fill: 'none', stroke: COL.task, 'stroke-width': Math.max(2.5, f / 14) }, p), { o: 0 });
          show(ring, t0, dd(.3));
          const e1 = txt(p, n.l, n.px, n.py, t0, { size: f, fill: COL.task, anchor: 'middle', weight: 800 });
          const ex = [ring, e1];
          if (n.w) ex.push(txt(p, n.w, n.px, n.py + (n.tri ? f * 1.85 : f * 1.0), t0, { size: f * .9, fill: COL.task, anchor: 'middle', weight: 700 }));
          if (t1 != null) ex.forEach(e => hide(e, t1 - .1, dd(.3)));
        });
        (s.arr || []).forEach(aid => {
          const a = arrows.find(x => x.id === aid);
          if (!a) throw new Error(`tree ${id}: no arrow ${aid}`);
          const A = L.byId[a.from], B = L.byId[a.to];
          if (!A || !B) throw new Error(`tree ${id}: arrow ${aid} node missing`);
          const y1 = bottom(A) + f * .15, y2 = bottom(B) + f * .15;
          const cx = (A.px + B.px) / 2, cy = Math.min(Math.max(y1, y2) + f * 1.5 + Math.abs(A.px - B.px) * .1, 650);
          const col = KIND[a.kind || 'move'];
          const sw = Math.max(3, f / 9);
          curve(p, `M${A.px} ${y1}Q${cx} ${cy} ${B.px} ${y2}`, t0 + .3, col, sw);
          const th = Math.atan2(y2 - cy, B.px - cx), c = Math.cos(th), s_ = Math.sin(th), hl_ = f * .55, hw = f * .26;
          const bx = B.px - hl_ * c, by = y2 - hl_ * s_;
          const head_ = put(mk('path', { d: `M${B.px} ${y2}L${bx - hw * s_} ${by + hw * c}L${bx + hw * s_} ${by - hw * c}Z`, fill: col }, p), { o: 0 });
          show(head_, t0 + 1.1, dd(.2));
        });
      });
    }, { dur }];
  }

  /* ---------- chain: boxes joined by arrows, appearing one by one ---------- */
  function chain(id, title, head, sentence, boxes) {
    const marks = {};
    let t = 2.2;
    boxes.forEach((b, i) => { marks['b' + i] = t; t += readT(b.l + (b.s || '')) + .6; });
    const dur = t + 1.4;
    REG[id] = { marks, dur };
    return [id, title, (m) => {
      const p = panel(0);
      txt(p, head, SW / 2, 118, .2, { size: 44, fill: COL.task, anchor: 'middle', weight: 700 });
      if (sentence) txt(p, sentence, SW / 2, 230, .5, { size: 44, anchor: 'middle', weight: 600 });
      const n = boxes.length, gap = 54, bw = (W_ - gap * (n - 1)) / n, bh = 300, y = sentence ? 300 : 250;
      boxes.forEach((b, i) => {
        const x = X0 + i * (bw + gap), g = G(p, { o: 0, y: sl(14) }), last = i === n - 1;
        mk('rect', { x, y, width: bw, height: bh, rx: 16, fill: 'none', stroke: last ? COL.task : COL.dim, 'stroke-width': 3.5 }, g);
        const size = n > 4 ? 28 : n > 3 ? 32 : 36;
        const l1 = wrap(b.l, size, bw - 28);
        l1.forEach((l, j) => T(g, l, { x: x + bw / 2, y: y + 52 + j * size * 1.25, size, weight: 700, anchor: 'middle', fill: last ? COL.task : COL.chalk }));
        if (b.s) wrap(b.s, size - 3, bw - 28).forEach((l, j) => T(g, l, { x: x + bw / 2, y: y + 62 + l1.length * size * 1.25 + j * (size - 3) * 1.25, size: size - 3, anchor: 'middle', fill: COL.dim, weight: 500 }));
        tw(g, { o: 1, y: 0 }, m('b' + i), dd(.6), out);
        if (i > 0) {
          const ay = y + bh / 2;
          ln(p, x - gap + 8, ay, x - 8, ay, m('b' + i), { stroke: COL.whole, w: 4 });
          const h2 = put(mk('path', { d: `M${x - 4} ${ay}l-16 -11v22z`, fill: COL.whole }, p), { o: 0 });
          show(h2, m('b' + i) + .4, dd(.2));
        }
      });
    }, { dur }];
  }

  /* ---------- quiz and practice ----------
     q: { id, q, o: [3 options], a: index of the right one, yes: why it is right, w: [why each WRONG option is wrong, in option order] }
     The engine wants no[i] to belong to option i, so the kit puts each reason at its option's position. */
  function quizBeat(id, title, qs, practice) {
    qs.forEach(q => {
      if (q.o.length !== 3) throw new Error(`question ${q.id}: needs exactly 3 options`);
      if (!(q.a >= 0 && q.a < 3)) throw new Error(`question ${q.id}: bad answer index`);
      if (!q.w || q.w.length !== 2 || !q.yes) throw new Error(`question ${q.id}: needs yes and two wrong-answer reasons in w`);
    });
    const build = q => {
      let k = 0;
      const no = q.o.map((_, i) => (i === q.a ? null : q.w[k++]));
      const yes = q.yes.replace(/^Right:\s*/i, '').replace(/^./, c => c.toUpperCase());   // the engine already says 'Correct. '
      return { id: q.id, prompt: [q.q], build: choice(q.o.map(o => [o]), q.a, yes, no) };
    };
    return [id, title, () => { panel(0); }, { dur: practice ? 10 : 8, ask: done => quiz(SCREEN, qs.map(build), done, practice ? 'Chapter practice' : undefined) }];   // SCREEN: the engine's BAND card squeezes a long prompt beside its answers
  }

  /* ---------- summary: three numbered points ---------- */
  function summary(id, items) {
    const marks = {};
    let t = 1;
    items.forEach((s, i) => { marks['w' + i] = t; t += readT(s) + .6; });
    const dur = t + 1.5;
    REG[id] = { marks, dur };
    return [id, 'Summary', (m) => {
      const p = panel(0);
      txt(p, 'Summary', SW / 2, 118, .2, { size: 44, fill: COL.task, anchor: 'middle', weight: 700 });
      let y = 225;
      items.forEach((s, i) => {
        const lines = wrap(s, 34, W_ - 110);
        const g = G(p, { x: sl(-16), y, o: 0 });
        mk('circle', { cx: X0, cy: -12, r: 26, fill: COL.task }, g);
        T(g, String(i + 1), { x: X0, y: -1, size: 30, fill: COL.board, weight: 700, anchor: 'middle' });
        lines.forEach((l, j) => T(g, l, { x: X0 + 56, y: j * 44, size: 34, weight: 600 }));
        tw(g, { o: 1, x: 0 }, m('w' + i), dd(.6));
        y += lines.length * 44 + 46;
      });
      if (y > 700) warn(`summary '${id}' overflows (${Math.round(y)})`);
    }, { dur }];
  }

  const finish = () => ['finish', 'Finished', () => { panel(0); }, { dur: 6, ask: finishCard }];

  function boot_(BEATS) {
    window.TIMINGS ??= {};
    const seen = new Set();
    BEATS.forEach((b, i) => {
      const [id, title, run, extra] = b;
      if (seen.has(id)) throw new Error('duplicate beat id ' + id);
      seen.add(id);
      const reg = REG[id] || {};
      BEATS[i] = { id, title, run, dur: reg.dur ?? 6, ...extra };
      if (!TIMINGS[id]) TIMINGS[id] = { dur: BEATS[i].dur, marks: reg.marks || {}, cues: [], silent: true };
    });
    boot();
  }

  return { intro, points, compare, table, sort, tree, chain, quiz: quizBeat, summary, finish, boot: boot_, N, W, TR, TRI };
})();
