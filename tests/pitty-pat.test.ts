import { describe, expect, it } from 'vitest';
import {
  cardId, chooseBotMove, dealRound, legalMoves, playMove,
  type Card, type Round,
} from '@/lib/games/pitty-pat';

const four: Card = { rank: '4', suit: 'clubs' };
const flippedFour: Card = { rank: '4', suit: 'hearts' };
const nine: Card = { rank: '9', suit: 'hearts' };
const kingSpades: Card = { rank: 'K', suit: 'spades' };
const kingDiamonds: Card = { rank: 'K', suit: 'diamonds' };
const three: Card = { rank: '3', suit: 'clubs' };

function hand(overrides: Partial<Round> = {}): Round {
  return {
    hands: [[four, kingSpades, kingDiamonds], [three]],
    retained: [[kingSpades, kingDiamonds], []],
    up: nine,
    stock: [flippedFour],
    discards: [],
    seat: 0,
    phase: 'match',
    turn: 1,
    consecutivePasses: 0,
    ...overrides,
  };
}

describe('Pitty Pat', () => {
  it('flips onto the table and wins with the retained pair before the second discard', () => {
    const before = hand();
    expect(playMove(before, 1, { type: 'flip' })).toBe(before);
    expect(playMove(before, 0, { type: 'pass' })).toBe(before);
    const flipped = playMove(before, 0, { type: 'flip' });
    expect(flipped.up).toBe(flippedFour);
    expect(flipped.hands[0]).toEqual(before.hands[0]);
    expect(playMove(flipped, 0, { type: 'flip' })).toBe(flipped);
    expect(playMove(flipped, 0, { type: 'pass' })).toBe(flipped);
    const won = playMove(flipped, 0, { type: 'match', card: four });
    expect(won).toMatchObject({ phase: 'won', seat: 0, up: four });
    expect(won.hands[0]).toEqual([kingSpades, kingDiamonds]);
    expect(legalMoves(won)).toEqual([]);
  });

  it('requires a free discard, protects retained cards, then ends the round when only the pair remains', () => {
    const before = hand({ up: flippedFour, hands: [[four, three, kingSpades, kingDiamonds], []] });
    expect(playMove(before, 0, { type: 'flip' })).toBe(before);
    const matched = playMove(before, 0, { type: 'match', card: four });
    expect(matched.phase).toBe('discard');
    expect(playMove(matched, 0, { type: 'discard', card: kingSpades })).toBe(matched);
    expect(playMove(matched, 0, { type: 'discard', card: three })).toMatchObject({ phase: 'won', up: three });
  });

  it('recycles older cards, preserves the former up-card and passes only after a failed flip', () => {
    const before = hand({ stock: [], discards: [three] });
    const flipped = playMove(before, 0, { type: 'flip' });
    expect(flipped).toMatchObject({ up: three, stock: [], discards: [nine], phase: 'flipped' });
    expect(playMove(flipped, 0, { type: 'flip' })).toBe(flipped);
    const passed = playMove(flipped, 0, { type: 'pass' });
    expect(passed).toMatchObject({ seat: 1, turn: 2, phase: 'match', up: three });
    expect(playMove(passed, 1, { type: 'match', card: three })).toMatchObject({ phase: 'won', seat: 1 });
  });

  it('ends a blocked round without leaving a bot turn scheduled', () => {
    const before = hand({ up: nine, phase: 'flipped', stock: [], discards: [] });
    const drawn = playMove(before, 0, { type: 'pass' });
    expect(drawn.phase).toBe('drawn');
    expect(chooseBotMove(drawn)).toBeUndefined();
  });

  it('deals 52 unique cards and preserves every card until each simulated round ends', () => {
    for (let seed = 1; seed <= 16; seed++) {
      let state = seed;
      const random = () => {
        state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
        return state / 2 ** 32;
      };
      let round = dealRound(random);
      expect(round.hands.map(cards => cards.length)).toEqual([5, 5]);

      for (let step = 0; step < 600; step++) {
        const cards = [...round.hands.flat(), round.up, ...round.stock, ...round.discards];
        expect(cards).toHaveLength(52);
        expect(new Set(cards.map(cardId)).size).toBe(52);
        const move = chooseBotMove(round);
        if (!move) break;
        round = playMove(round, round.seat, move, random);
      }
      expect(['won', 'drawn']).toContain(round.phase);
    }
  });
});
