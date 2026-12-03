export const PITTY_PAT_PATH = '/games/pitty-pat';

const ranks = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'] as const;
const suits = ['clubs', 'diamonds', 'hearts', 'spades'] as const;

export type Card = { rank: (typeof ranks)[number]; suit: (typeof suits)[number] };
export type Seat = 0 | 1;
export type Round = {
  hands: [Card[], Card[]];
  retained: [Card[], Card[]];
  up: Card;
  stock: Card[];
  discards: Card[];
  seat: Seat;
  phase: 'match' | 'flipped' | 'discard' | 'won' | 'drawn';
  turn: number;
  consecutivePasses: number;
};
export type Move =
  | { type: 'match' | 'discard'; card: Card }
  | { type: 'flip' | 'pass' };

export function cardId(card: Card) {
  return `${card.rank}-${card.suit}`;
}

function shuffle(cards: Card[], random: () => number) {
  const result = [...cards];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function originalPair(hand: Card[]) {
  for (const card of hand) {
    const pair = hand.filter(other => other.rank === card.rank).slice(0, 2);
    if (pair.length === 2) return pair;
  }
  return [];
}

export function dealRound(random = Math.random): Round {
  const deck = shuffle(suits.flatMap(suit => ranks.map(rank => ({ rank, suit }))), random);
  const hands: Round['hands'] = [deck.slice(0, 5), deck.slice(5, 10)];
  return {
    hands,
    retained: [originalPair(hands[0]), originalPair(hands[1])],
    up: deck[10],
    stock: deck.slice(11),
    discards: [],
    seat: 0,
    phase: 'match',
    turn: 1,
    consecutivePasses: 0,
  };
}

export function isRetained(round: Round, seat: Seat, card: Card) {
  const pair = round.retained[seat];
  return pair.includes(card) && pair.every(held => round.hands[seat].includes(held));
}

export function legalMoves(round: Round): Move[] {
  const hand = round.hands[round.seat];
  if (round.phase === 'discard') {
    return hand.filter(card => !isRetained(round, round.seat, card))
      .map(card => ({ type: 'discard', card }));
  }
  if (round.phase !== 'match' && round.phase !== 'flipped') return [];
  const matches: Move[] = hand.filter(card => card.rank === round.up.rank)
    .map(card => ({ type: 'match', card }));
  if (matches.length) return matches;
  return [{ type: round.phase === 'match' ? 'flip' : 'pass' }];
}

function nextTurn(round: Round, consecutivePasses: number): Round {
  if (consecutivePasses > 0) {
    const ranksInPlay = new Set([round.up, ...round.stock, ...round.discards].map(card => card.rank));
    const canMatch = round.hands.some(hand => hand.some(card => ranksInPlay.has(card.rank)));
    if (!canMatch || consecutivePasses >= 104) return { ...round, phase: 'drawn', consecutivePasses };
  }
  return {
    ...round,
    seat: round.seat === 0 ? 1 : 0,
    turn: round.turn + 1,
    phase: 'match',
    consecutivePasses,
  };
}

export function playMove(round: Round, seat: Seat, move: Move, random = Math.random): Round {
  if (seat !== round.seat) return round;
  const allowed = legalMoves(round).find(candidate => candidate.type === move.type &&
    (!('card' in candidate) || ('card' in move && cardId(candidate.card) === cardId(move.card))));
  if (!allowed) return round;

  if (allowed.type === 'flip') {
    const recycling = round.stock.length === 0;
    const [up, ...stock] = recycling ? shuffle(round.discards, random) : round.stock;
    if (!up) return { ...round, phase: 'drawn' };
    return { ...round, up, stock, discards: recycling ? [round.up] : [...round.discards, round.up], phase: 'flipped' };
  }
  if (allowed.type === 'pass') return nextTurn(round, round.consecutivePasses + 1);
  if (!('card' in allowed)) return round;

  const card = allowed.card;
  const hand = round.hands[seat].filter(held => held !== card);
  const hands: Round['hands'] = seat === 0 ? [hand, round.hands[1]] : [round.hands[0], hand];
  const retainedPairWins = hand.length === 2 && round.retained[seat].length === 2 &&
    hand.every(held => round.retained[seat].includes(held));
  const updated: Round = { ...round, hands, up: card, discards: [...round.discards, round.up] };
  if (hand.length === 0 || retainedPairWins) return { ...updated, phase: 'won' };
  return allowed.type === 'match' ? { ...updated, phase: 'discard' } : nextTurn(updated, 0);
}

export function chooseBotMove(round: Round): Move | undefined {
  const moves = legalMoves(round);
  return moves.find(move => !('card' in move) || !isRetained(round, round.seat, move.card)) ?? moves[0];
}
