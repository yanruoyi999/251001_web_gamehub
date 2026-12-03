export const pittyPatLessons = [
  {
    title: 'Hand 1 · Learn the turn',
    steps: [
      {
        setup: 'Mira goes first, then Sol, then June. The table shows 6♦. Mira holds 6♣, 8♥, Q♣, and Q♦. Sol also has a six.',
        question: 'Who can act right now?',
        options: ['Sol can jump in with a six', 'Mira can play 6♣', 'Mira must flip from stock'],
        correct: 1,
        explanation: 'Only Mira can act. Her 6♣ matches the table card by rank, so she plays it without flipping from stock.',
      },
      {
        setup: 'Mira has played 6♣. She still holds 8♥ and the two queens she kept from her starting hand.',
        question: 'What should Mira do now?',
        options: ['Discard 8♥ and win with the retained queens', 'Reveal the queens before discarding', 'Let Sol play before she discards'],
        correct: 0,
        explanation: 'She must discard 8♥ first. The retained queens do not win while she still holds a third card. Once only those queens remain, they win the round.',
      },
    ],
  },
  {
    title: 'Hand 2 · Try it without hints',
    steps: [
      {
        setup: 'June has just ended her turn. Ivo is next, followed by Bea. The table shows 9♥. Ivo holds 4♣, K♠, and K♦. The kings are his retained pair.',
        question: 'What should Ivo do first?',
        options: ['Give Bea the turn', 'Reveal his pair immediately', 'Flip one stock card onto the table'],
        correct: 2,
        explanation: 'It is Ivo’s turn. He has no nine, so he flips one stock card onto the table. It does not enter his hand.',
      },
      {
        setup: 'The table now shows 4♥. It is still Ivo’s turn. His hand holds 4♣, K♠, and K♦.',
        question: 'How does the turn end?',
        options: ['Play 4♣ and win immediately with the retained kings', 'Play 4♣, discard a king, then pass', 'Wait for Bea to decide whether to take 4♥'],
        correct: 0,
        explanation: 'Ivo plays 4♣. Only his original retained kings remain, so he wins before the normal discard step.',
      },
    ],
  },
] as const;
