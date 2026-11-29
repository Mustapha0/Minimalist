const BEATS = [
  K.intro('intro', 'Chapter 1', 'Core Concepts',
    'What is a sentence, and what do speakers know when they know one?',
    '*The monkey is ate the banana'),
  K.points('sent', 'Utterance, sentence, proposition', 'Three things that are easy to confuse', [
    'An utterance is an actual use of a sentence: it can be heard or recorded.',
    'A sentence is an abstract, mental form that speakers of a language share.',
    'A proposition is the part of meaning that can be true or false.',
    { t: 'One sentence can express different propositions on different days.', e: 'It’s rather hot, today (said on Sunday, then on Monday)' },
  ]),
  K.sort('judge', 'Why is a string unacceptable?', 'Three kinds of unacceptable string', [
    { h: 'Ungrammatical', color: COL.bad },
    { h: 'Odd meaning', color: COL.whole },
    { h: 'Hard to parse', color: COL.int },
  ], [
    { s: '*The monkey is ate the banana', bin: 0 },
    { s: '*By is eaten monkey banana that the being', bin: 0 },
    { s: 'The amoeba coughed', bin: 1 },
    { s: 'I looked the number which you picked out … up', bin: 2 },
  ]),
  K.quiz('q1', 'Quick check', [{
    id: 'c-ate', q: 'Why is *The monkey is ate the banana starred?',
    o: ['It expresses a proposition that is false', 'The word after is has the wrong form: it should be eating', 'Look and up are too far apart to process'], a: 1,
    yes: 'Right: the relation the language requires between the words does not hold, so it is ungrammatical.',
    w: ['A star is not about truth: it claims the string is not a grammatical sentence.', 'Shortening distances cannot rescue this one, so a parsing explanation does not fit.'],
  }]),
  K.points('tacit', 'Tacit knowledge', 'Tacit knowledge of language', [
    'Speakers have tacit knowledge of language: unconscious and partly innate.',
    'Chomsky calls it I-language; a linguist’s theory of it is also called a grammar.',
    'Nobody teaches one-year-olds about subjects or nouns, yet they build complex sentences.',
    'Poverty of the Stimulus: what children hear is too poor to supply what they know.',
  ]),
  K.table('rules', 'Which rule do children use?', 'Making yes/no questions: three possible rules', [
    { h: 'Rule a child could try', w: 3 }, { h: 'Result', w: 3 }, { h: 'Used?', w: 1 },
  ], [
    ['1. Swap the first two words', '*Woman the who is singing is happy', 'No'],
    ['2. Swap the first verbal element with the first noun phrase', '*Is the woman who singing is happy', 'No'],
    ['3. Put the verbal element after the subject in front of it', 'Is the woman who is singing happy?', 'Yes'],
  ]),
  K.points('ug', 'Universal Grammar', 'Universal Grammar and recursion', [
    'UG is what all I-languages share: principles that hold across languages.',
    'Parameters are the few ways in which I-languages may differ.',
    'With few parameters, a child needs little input to fix them.',
    { t: 'A rule that reuses its own symbol is recursive, so sentences can keep growing.', e: 'S → You said that S' },
  ]),
  K.quiz('q2', 'Quick check', [{
    id: 'c-pos', q: 'What does a Poverty of the Stimulus argument claim?',
    o: ['Parents carefully teach children the rule for questions', 'Children learn language from word lists alone', 'The input is not rich enough to supply the knowledge children show'], a: 2,
    yes: 'Right: the knowledge children show cannot plausibly come from the data they hear.',
    w: ['The chapter stresses that this knowledge is not taught by anyone.', 'The argument is about the input being too poor, not about word lists.'],
  }]),
  K.summary('wrap', [
    'A sentence is an abstract form; utterances use it and propositions can be true or false.',
    'Tacit knowledge, I-language, is unconscious, partly innate and assigns structure to strings.',
    'A theory of UG, with principles, parameters and recursion, should explain Poverty of the Stimulus facts.',
  ]),
  K.quiz('final', 'Chapter practice', [
    { id: 'p-rule', q: 'Which rule for yes/no questions did the children in the experiments use?',
      o: ['Put the verbal element that follows the subject in front of it', 'Swap the first two words around', 'Swap the first verbal element with the first noun phrase'], a: 0,
      yes: 'Right: it is the third and most complicated rule, yet even three-year-olds used it.',
      w: ['That rule would give *Woman the who is singing is happy, which never occurred.', 'That rule would give *Is the woman who singing is happy, which never occurred.'] },
    { id: 'p-rec', q: 'What makes the rule S → You said that S recursive?',
      o: ['It contains the word said', 'The symbol S occurs on both sides of the arrow', 'It can only apply once in a sentence'], a: 1,
      yes: 'Right: S can be rewritten as a sentence containing S, so there is no limit on length.',
      w: ['Recursion is about the repeated symbol, not about any particular word.', 'The opposite: the rule can reapply to its own output.'] },
  ], true),
  K.finish(),
];
