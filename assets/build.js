/* Turns a chapter's embedded JSON into Lesson sections, using Kit widgets. */
(function () {
  'use strict';
  var node = document.getElementById('chapter');
  var ch = JSON.parse(node.textContent);

  function leaves(n) {
    var kids = n.kids || [];
    if (!kids.length) return 1;
    return kids.reduce(function (a, k) { return a + leaves(k); }, 0);
  }
  function treeWidth(n) {
    var L = leaves(n);
    return Math.max(300, 40 + L * 100);
  }

  function toStep(s) {
    if (s.k === 'tree') {
      return Fig.figure({ cap: s.cap, say: s.say, alt: s.alt, tree: s.tree, lines: s.lines || [] });
    }
    if (s.k === 'points') return Kit.pts(s.cap, s.items || [], s.say);
    if (s.k === 'summary') {
      var w = Kit.summary(s.items || []);
      w.cap = s.cap || 'Summary';
      w.say = s.say || (s.items || []).join(' ');
      return w;
    }
    if (s.k === 'finish') {
      var f = Kit.finish({ n: ch.n, title: ch.title, next: s.next });
      f.say = s.say || 'End of chapter.';
      return f;
    }
    throw new Error('unknown step kind: ' + s.k);
  }

  var sections = ch.sections.map(function (sec) {
    return { title: sec.title, steps: sec.steps.map(toStep) };
  });

  Kit.run({ n: ch.n, title: ch.title, sections: sections });
})();
