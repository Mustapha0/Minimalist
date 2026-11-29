// Chalk sketches for the unit headers on the contents page, drawn in the unit's colour (viewBox 0 0 600 180).
'use strict';
(() => {
  let k = 0;
  const P = (d, cls = '', extra = '') => `<path class="d ${cls}" pathLength="1" style="--k:${k++}" d="${d}" ${extra}/>`;
  const Tx = (x, y, s, size = 24, cls = '', anchor = 'start') => `<text class="t ${cls}" style="--k:${k++}" x="${x}" y="${y}" font-size="${size}" text-anchor="${anchor}">${s}</text>`;
  const reset = s => { k = 0; return s; };

  window.UNIT_ART = [
    // 1 Foundations: a starred string and a small feature bracket
    reset(
      Tx(150, 80, '*That monkeys is eating', 30, 'a') +
      P('M146 96H446', 'faint') +
      Tx(150, 150, '[ N , pl ]', 30) +
      P('M300 120Q330 108 360 120', 'a')
    ),
    // 2 Building structure: two things merge into a phrase
    reset(
      P('M300 36 240 92M300 36 360 92', 'a') +
      P('M240 110V140M360 110V140') +
      Tx(286, 32, 'VP', 26) + Tx(226, 104, 'V', 24, 'a') + Tx(344, 104, 'DP', 24, 'a') +
      Tx(226, 164, 'eat', 20, 'faint') + Tx(322, 164, 'the banana', 20, 'faint')
    ),
    // 3 Clause and noun phrase: TP with a subject and a head T
    reset(
      P('M300 28 220 84M300 28 380 84', 'a') +
      P('M380 100 340 146M380 100 420 146') +
      P('M220 100V140') +
      Tx(286, 24, 'TP', 26) + Tx(204, 96, 'DP', 24, 'a') + Tx(366, 96, 'T′', 24) +
      Tx(326, 168, 'T', 22) + Tx(406, 168, 'vP', 22) + Tx(204, 160, 'D  NP', 20, 'faint')
    ),
    // 4 Clauses and movement: a wh-word moving up and out
    reset(
      P('M300 28 230 78M300 28 370 78', 'a') +
      P('M370 96 330 142M370 96 410 142') +
      P('M410 152Q380 200 236 112 L244 122 M236 112 L250 108', 'a') +
      Tx(286, 24, 'CP', 26) + Tx(206, 90, 'what', 24, 'a') + Tx(356, 90, 'C′', 24) +
      Tx(316, 160, 'C', 22) + Tx(394, 160, 'TP', 22) + Tx(430, 176, 't', 20, 'faint')
    ),
  ];
})();
