// Evaluates each chapter page's BEATS with a recording stub of K and prints structured JSON.
const fs = require('fs'), path = require('path');
const root = process.argv[2];
const out = {};
for (const d of fs.readdirSync(root).filter(x => /^ch\d\d$/.test(x)).sort()) {
  const html = fs.readFileSync(path.join(root, d, 'index.html'), 'utf8');
  const m = [...html.matchAll(/<script>\n'use strict';([\s\S]*?)<\/script>/g)].pop();
  const code = m[1].replace(/K\.boot\(BEATS\);/, '');
  const rec = k => (...a) => ({ kind: k, args: a });
  const nodes = { N: () => ({}), W: () => ({}), TR: () => ({}), TRI: () => ({}) };
  const K = new Proxy(nodes, { get: (t, p) => (p in t ? t[p] : rec(p)) });
  const COL = new Proxy({}, { get: () => '#000' });
  const { CHAPTER, BEATS } = new Function('K', 'COL', code + '\nreturn { CHAPTER, BEATS };')(K, COL);
  out[d] = { chapter: CHAPTER, beats: BEATS.map(b => ({ kind: b.kind, id: b.kind === 'finish' ? 'finish' : b.args[0],
    args: (b.kind === 'finish' ? b.args : b.args.slice(1)).map(x => (x && x.kind ? undefined : x)) })) };
}
console.log(JSON.stringify(out, null, 1));
