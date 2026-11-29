const BEATS = [
  K.intro('intro', 'Chapter 8', 'Functional Categories III: CP',
    'What sits above TP, and what do non-finite clauses reveal?',
    'Medea tried to poison her children.'),
  K.points('comp', 'Complementizers', 'Every clause has a C', [
    'All clauses contain a C, so the hierarchy starts C > T > (Neg) > … > v > V.',
    'C holds the clause-type feature: it makes a CP a question or a statement.',
    { t: 'Verbs choose the kind of clause they accept.', e: 'Jason asked whether the potion was ready. / *Ron asked that …' },
    { t: 'That, whether and if are complementizers, not interchangeable.', e: 'Julie maintained that the barman was sober. / *… maintained if …' },
  ]),
  K.tree('sai', 'Subject-auxiliary inversion',
    K.N('CP', [
      K.W('C', 'had', { id: 'C' }),
      K.N('TP', [K.TRI('DP', 'the potion', { id: 'sub' }), K.N('T′', [K.TR('T', 'had', 'tT'), K.TRI('PerfP', 'boiled over')])]),
    ], { id: 'top' }),
    [
      { t: 'C bears the interpretable feature [Q]: this CP is a question.', hl: ['C'] },
      { t: 'T has an uninterpretable clause-type feature, valued by C as strong Q.', hl: ['tT'] },
      { t: 'A strong feature needs locality, so T moves to C over the subject.', hl: ['C'], arr: ['inv'] },
      { t: 'Result: Had the potion boiled over?' },
    ],
    [{ id: 'inv', from: 'tT', to: 'C', kind: 'head' }]),
  K.quiz('q1', 'Quick check', [{
    id: 'c-sai', q: 'What drives T-to-C movement in Had the potion boiled over?',
    o: ['Case checking on the subject', 'The EPP feature of C', 'A strong uninterpretable clause-type feature on T, valued as Q'], a: 2,
    yes: 'Right: strong Q on T needs a local match, so T moves to C.',
    w: ['In finite clauses the subject’s case is checked by finite T.', 'EPP is a feature of T that drives subjects into the specifier of TP.'],
  }]),
  K.points('nonfin', 'Non-finite clauses', 'Three kinds of non-finite clause', [
    { t: 'Control: the clause has a null subject, PRO, and a null C.', e: 'Medea tried [to PRO poison her children].' },
    { t: 'ECM: a verb takes a TP; its subject gets case from v[acc].', e: 'We believed [Zeus to be omnipotent].' },
    { t: 'Raising: the subject moves, driven by the EPP of the higher T.', e: 'Agamemnon seems to be a maniac.' },
    'V2 variation comes from the strength of a clause-type value on T and [top] on C.',
  ]),
  K.table('nf', 'Clause types compared', 'Non-finite clauses and their explanations', [
    { h: 'Clause', w: 1.6 }, { h: 'Example', w: 3.4 }, { h: 'Explanation', w: 4 },
  ], [
    ['Control', 'Medea tried to poison her children', 'headed by a null C[null]; the subject is PRO'],
    ['ECM', 'We believed Zeus to be omnipotent', 'selected by a V taking TP; case checked by v[acc]'],
    ['Raising', 'Agamemnon seems to be a maniac', 'EPP of the higher T drives the movement'],
  ]),
  K.quiz('q2', 'Quick check', [{
    id: 'c-pro', q: 'What is the subject of the non-finite clause in Medea tried to poison her children?',
    o: ['PRO, a null pronominal subject', 'A second, silent copy of the word Medea', 'The word to'], a: 0,
    yes: 'Right: a control clause has a null PRO subject.',
    w: ['The book stars sentences that write the subject twice, like *Medea tried [Medea to poison …].', 'To is the non-finite T, not a subject.'],
  }]),
  K.summary('wrap', [
    'All clauses have a C, which holds the clause-type feature: the hierarchy is C > T > … > v > V.',
    'Strong Q on T triggers T-to-C movement: subject-auxiliary inversion in yes/no questions.',
    'Control clauses have a null C and PRO; ECM subjects get case from v[acc]; raising is driven by EPP.',
  ]),
  K.quiz('final', 'Chapter practice', [
    { id: 'p-ask', q: 'Which verb takes a clause with whether but not with that?',
      o: ['maintain', 'ask', 'exclaim'], a: 1,
      yes: 'Right: Jason asked whether… is fine, while *Ron asked that… is not.',
      w: ['Maintain takes that: Julie maintained that the barman was sober.', 'Exclaim takes that; *Medea exclaimed if… is starred.'] },
    { id: 'p-ecm', q: 'In We believed Zeus to be omnipotent, where does Zeus get its case?',
      o: ['From non-finite T', 'From PRO', 'From the higher little v bearing [acc]'], a: 2,
      yes: 'Right: the ECM verb takes a TP, and v[acc] checks the subject’s case.',
      w: ['Finite T checks case in finite clauses; non-finite clauses lack it.', 'PRO is itself a null subject, not a case giver.'] },
  ], true),
  K.finish(),
];
