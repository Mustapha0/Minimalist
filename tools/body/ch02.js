const BEATS = [
  K.intro('intro', 'Chapter 2', 'Morphosyntactic Features',
    'What do agreement patterns tell us about the building blocks of syntax?',
    '*The pigs grunts'),
  K.points('agree', 'Agreement', 'Agreement is not about word shapes', [
    { t: 'The same pattern appears with completely different words.', e: 'The bear snuffles. / The bears snuffle. / *The bears snuffles' },
    'It also holds when the plural is a vowel change (man, men) or -ren (child, children).',
    'So agreement cannot relate word shapes: it relates something more abstract.',
    'That abstract property is a morphosyntactic feature, such as singular or plural.',
  ]),
  K.table('numtab', 'Number features', 'Number: features and what they mean', [
    { h: 'Number', w: 2 }, { h: 'Features', w: 3 }, { h: 'Reading', w: 3 },
  ], [
    ['Singular', '[singular]', 'one entity'],
    ['Plural', '[plural]', 'a group of entities'],
    ['Dual (Arabic, Hopi)', '[singular, plural]', 'a pair of entities'],
    ['Hopi dual example', 'plural noun + singular verb', 'Those two men ran'],
  ]),
  K.points('system', 'Feature systems', 'How many number features do we need?', [
    'English could use [singular] and [plural], but why no word with both? *blurg',
    'One feature, [plural], is simpler for English: no feature means singular.',
    'Arabic and Hopi have three numbers, which one feature cannot make.',
    'A default rule adds [singular] to a noun that has no number feature.',
  ]),
  K.quiz('q1', 'Quick check', [{
    id: 'c-default', q: 'What does the default rule (add [singular] to a noun with no number feature) achieve?',
    o: ['It lets English nouns be dual', 'Two features yield three number categories, not four', 'It gives every noun both features'], a: 1,
    yes: 'Right: a word that already has a number feature never gets the default, so only three categories surface.',
    w: ['The rule does not add duals to English: a word with [plural] never receives [singular].', 'The aim is the opposite: stopping a fourth category from appearing.'],
  }]),
  K.table('cats', 'Category features', 'Evidence for the category features', [
    { h: 'Class', w: 2 }, { h: 'Feature', w: 1.4 }, { h: 'Evidence from the book', w: 6 },
  ], [
    ['Noun', '[N]', 'takes plural -s: emotions, removals; but *emotioned, *emotioner'],
    ['Verb', '[V]', 'takes -ed: listened, destroyed; but *listenest'],
    ['Adjective', '[A]', 'many take -er and -est: shorter, shortest'],
    ['Preposition', '[P]', 'no such endings: *atter, *onned, *byest'],
  ]),
  K.points('interp', 'Interface rules', 'Features link form and meaning', [
    'Interface rules map features to a pronounced form and to a meaning.',
    'Example: pronounce a [plural] noun as the stem plus s; read it as a group.',
    'Interpretable features affect meaning: number, person and gender.',
    'Case ([nom], [acc]) is uninterpretable: it only regulates syntactic position.',
  ]),
  K.quiz('q2', 'Quick check', [{
    id: 'c-case', q: 'Which feature tells us nothing about meaning and only regulates syntactic position?',
    o: ['Nominative or accusative case', 'Number', 'Person'], a: 0,
    yes: 'Right: case is the chapter’s clear example of an uninterpretable feature.',
    w: ['Number is interpretable: it affects whether we mean one or more.', 'Person is interpretable too: it affects who is being referred to.'],
  }]),
  K.summary('wrap', [
    'Agreement relates abstract features, not shapes: -s, vowel change and sheep all agree alike.',
    'Feature systems are judged by simplicity: two number features plus a default give three numbers.',
    'Features are motivated by form and meaning; interface rules map them to sound and meaning.',
  ]),
  K.quiz('final', 'Chapter practice', [
    { id: 'p-man', q: 'In The man chuckles but *The men chuckles, the plural is a vowel change, not -s. What does this show?',
      o: ['Agreement cannot be about the ending -s alone', 'Agreement works only with regular plurals', 'The word men has no number feature'], a: 0,
      yes: 'Right: man and men follow the same pattern as pig and pigs, so agreement is about features.',
      w: ['Irregular plurals like men take part in exactly the same pattern.', 'Men patterns like other plurals, so it carries the plural feature.'] },
    { id: 'p-hopi', q: 'How does Hopi express the dual in the book’s example?',
      o: ['A singular noun with a plural verb', 'A third, separate number feature', 'A plural noun with a singular verb'], a: 2,
      yes: 'Right: the plural noun plus the singular verb gives Those two men ran.',
      w: ['The example has it the other way round.', 'The dual is built from [singular] and [plural] together, not from a new feature.'] },
  ], true),
  K.finish(),
];
