/* Syntax figures: trees with stepped bullets, in the shape of the phonology course. */
(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  function el(tag, cls, html) { var n = document.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; return n; }
  function sv(tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    Object.keys(attrs || {}).forEach(function (k) { n.setAttribute(k, attrs[k]); });
    if (parent) parent.appendChild(n);
    return n;
  }

  // ---- layout: leaves get a slot, parents sit over their children ----
  function layout(root, W) {
    var nodes = [], edges = [], leaf = 0;
    (function walk(n, depth, parentId) {
      var kids = n.kids || [];
      var x;
      if (kids.length) {
        var xs = kids.map(function (k) { return walk(k, depth + 1, n.id); });
        x = xs.reduce(function (a, b) { return a + b; }, 0) / xs.length;
      } else {
        x = leaf * 100; leaf++;
      }
      var label = n.t || '';
      var sub = n.sub || '';
      var w = Math.max(64, Math.min(150, label.length * 10 + 34));
      if (sub) w = Math.max(w, Math.min(150, sub.length * 7.4 + 26));
      nodes.push({ id: n.id, t: label, sub: sub, x: x, y: 34 + depth * 88, w: w, h: sub ? 58 : 44, k: n.k || (kids.length ? 'cat' : 'leaf') });
      if (parentId) edges.push({ a: parentId, b: n.id });
      return x;
    })(root, 0, null);
    var minX = Math.min.apply(null, nodes.map(function (n) { return n.x - n.w / 2; }));
    nodes.forEach(function (n) { n.x += 30 - minX; });
    var maxX = Math.max.apply(null, nodes.map(function (n) { return n.x + n.w / 2; }));
    var H = Math.max.apply(null, nodes.map(function (n) { return n.y; })) + 74;
    return { nodes: nodes, edges: edges, W: Math.max(W || 0, maxX + 26), H: H };
  }

  function draw(spec) {
    var g = layout(spec.tree, 300);
    var svg = sv('svg', { viewBox: '0 0 ' + g.W + ' ' + g.H, class: 'fig-svg', role: 'img', 'aria-label': spec.alt || 'Tree' });
    var byId = {};
    g.nodes.forEach(function (n) { byId[n.id] = n; });
    g.edges.forEach(function (e) {
      var a = byId[e.a], b = byId[e.b];
      var y1 = a.y + a.h / 2, y2 = b.y - b.h / 2, my = (y1 + y2) / 2;
      sv('path', {
        d: 'M' + a.x + ' ' + y1 + ' C' + a.x + ' ' + my + ' ' + b.x + ' ' + my + ' ' + b.x + ' ' + y2,
        class: 'fig-edge', 'data-edge': e.a + '>' + e.b
      }, svg);
    });
    g.nodes.forEach(function (n) {
      var grp = sv('g', { class: 'fig-node k-' + n.k, 'data-node': n.id }, svg);
      sv('rect', { x: n.x - n.w / 2, y: n.y - n.h / 2, width: n.w, height: n.h, rx: 10 }, grp);
      var t = sv('text', { x: n.x, y: n.sub ? n.y - 3 : n.y + 6, 'text-anchor': 'middle' }, grp);
      t.textContent = n.t;
      if (n.sub) {
        var s = sv('text', { x: n.x, y: n.y + 16, 'text-anchor': 'middle', class: 'fig-sub' }, grp);
        s.textContent = n.sub;
      }
    });
    return svg;
  }

  function figure(o) {
    return {
      type: 'widget',
      cap: '<span class="kick">' + o.cap + '</span>',
      say: o.say || o.cap,
      build: function (box) {
        var fig = el('div', 'fig');
        box.appendChild(fig);
        var ul = el('ul', 'figlines');
        (o.lines || []).forEach(function (l) { ul.appendChild(el('li', '', l.t)); });
        box.appendChild(ul);
        var ctl = el('div', 'figctl');
        var replay = el('button', 'btn ghost', '↻ Replay');
        var all = el('button', 'btn ghost', 'Show all');
        ctl.appendChild(replay); ctl.appendChild(all); box.appendChild(ctl);

        var svg = null, lis = Array.prototype.slice.call(ul.children), timers = [];

        function state(k) {
          if (!svg) return;
          var l = (o.lines || [])[k] || {};
          var hl = l.hl || [], off = l.off || [], show = l.show;
          Array.prototype.forEach.call(svg.querySelectorAll('[data-node]'), function (n) {
            var id = n.getAttribute('data-node');
            n.classList.toggle('hl', hl.indexOf(id) >= 0);
            n.classList.toggle('dim', off.indexOf(id) >= 0);
            n.style.display = (show && show.indexOf(id) < 0) ? 'none' : '';
          });
          Array.prototype.forEach.call(svg.querySelectorAll('[data-edge]'), function (n) {
            var e = n.getAttribute('data-edge').split('>');
            var visible = (!show || (show.indexOf(e[0]) >= 0 && show.indexOf(e[1]) >= 0));
            n.style.opacity = visible ? (hl.indexOf(e[1]) >= 0 ? 1 : .55) : 0;
          });
        }

        function show(k) {
          lis.forEach(function (li, j) { li.classList.toggle('on', j <= k); li.classList.toggle('cur', j === k); });
          state(k);
        }
        function reset() {
          timers.forEach(clearTimeout); timers = [];
          lis.forEach(function (li) { li.classList.remove('on', 'cur'); });
          fig.innerHTML = ''; svg = null;
        }
        function play() {
          reset();
          svg = draw(o); fig.appendChild(svg);
          lis.forEach(function (li) { li.classList.remove('on', 'cur'); });
          var gap = o.gap || 1500;
          var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
          if (reduce || !lis.length) { show(lis.length - 1); return; }
          lis.forEach(function (_, k) { timers.push(setTimeout(function () { if (fig.isConnected) show(k); }, 120 + k * gap)); });
        }
        replay.onclick = play;
        all.onclick = function () { timers.forEach(clearTimeout); show(lis.length - 1); };
        play();
      }
    };
  }

  window.Fig = { figure: figure, draw: draw };
})();
