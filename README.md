# Core Syntax: animated lessons

Ten silent, animated "whiteboard" lessons (one per chapter, four units) with quick checks and chapter practice.
An unofficial study guide after David Adger's *Core Syntax: A Minimalist Approach*. Built on the papermorph engine.

## Folder layout

```
index.html            cover and contents (generated)
unit-art.js           chalk sketches for the four unit headers
ch01/ … ch10/         one index.html per chapter (generated)
lib/
  engine.js engine.css contents.js contents.css units.js units.css
  volume.js volume.css book.css math.js      the papermorph engine: unchanged
  kit.js                                     the only new library file: shared drawing helpers
tools/
  book.json             book title, units, chapter titles, minutes
  body/chNN.js          each chapter's lesson: just `const BEATS = [ ... ]`
  index.template.html   contents-page template
  build.py              regenerates chNN/index.html and index.html
  tests/                Playwright scripts used to test the site
SIMPLIFIED.md           what was simplified or left out of the book
```

Run locally from this folder: `python3 -m http.server 8000`, then open http://localhost:8000/.

## Adding a chapter

1. Add the chapter (number, title, minutes) to a unit in `tools/book.json`. Add a new unit there too if needed (and a sketch in `unit-art.js`).
2. Write `tools/body/chNN.js` containing `const BEATS = [ ... ]`, built from the kit helpers below. End with `K.finish()`.
3. Run `python3 tools/build.py`. It writes `chNN/index.html` and refreshes `index.html` and the "next chapter" links.
4. Check it: `python3 -m http.server 8766 &` then `python3 tools/tests/test.py http://localhost:8766 out chNN`.

## Kit helpers (lib/kit.js)

| Helper | Use |
|---|---|
| `K.intro(id, kicker, title, hook, example?)` | chapter number, title, hook line, optional example sentence |
| `K.points(id, title, head, items)` | statements revealed one by one; an item is a string or `{t, e}` (e = example line) |
| `K.compare(id, title, head, cols)` | two or three columns of items |
| `K.table(id, title, head, cols, rows)` | header plus rows revealed one by one |
| `K.sort(id, title, head, bins, items)` | chips fly into labelled bins |
| `K.chain(id, title, head, sentence, boxes)` | boxes joined by arrows |
| `K.tree(id, title, root, steps, arrows)` | auto-laid-out tree; see below |
| `K.quiz(id, title, questions, practice?)` | multiple choice; `practice = true` for the end-of-chapter pair |
| `K.summary(id, [3 strings])`, `K.finish()` | numbered summary; finish card |

Trees: build with `K.N(label, kids, {id})` (phrase), `K.W(cat, word, {id})` (head over a word),
`K.TR(cat, word, id)` (dim trace) and `K.TRI(cat, words, {id})` (triangle). `steps` is a list of
`{t: caption, hl: [node ids], arr: [arrow ids]}`; `arrows` is a list of `{id, from, to, kind}` with kind
`move`, `head`, `abar` or `agree` (colour only). Positions are computed from the tree and scaled to fit; keep trees to 9 levels or fewer.

Questions: `{id, q, o: [3 options], a: index of the right one, yes: why it is right, w: [reason for each wrong option, in option order]}`.
The kit places each reason at its own option's position, and throws if a question does not have exactly 3 options and 2 wrong-answer reasons.

The kit warns in the console when text overflows a page, so a clean console means nothing is clipped.
Beats are silent: each helper registers its own timings, so there are no audio files.
Reduced motion: if the browser asks for it, everything the kit draws appears at once with no sliding.
