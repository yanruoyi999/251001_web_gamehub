import { describe, it, expect } from 'vitest';
import { caps, deck, invitation, score } from '../lib/games/fortune-duel';
describe('Budget duel v1', () => {
  it('pins shared prices and checks every selection', () => {
    const prices = [1, 25, 75, 100, 150, 300, 500];
    expect(deck.map(x => x.price / 1e6)).toEqual(prices);
    caps.forEach((cap, level) => {
      const results: number[] = [];
      for (let m = 0; m < 128; m++) {
        const selected = prices.filter((_, i) => m & (2 ** i));
        const spent = selected.reduce((s, n) => s + n, 0) * 1e6;
        const valid = selected.length === 3 && spent <= cap;
        expect(invitation('#duel=1' + level + '-' + m)).toEqual(
          valid ? { spent, level } : null
        );
        if (valid) results.push(spent);
      }
      expect(Math.max(...results)).toBe([526, 475, 401][level] * 1e6);
    });
    expect(score(52).spent).toBe(525e6);
    expect(score(67).spent).toBe(526e6);
  });
  it('rejects malformed, unknown and overflowing scores', () => {
    for (const v of [
      '10-00',
      '13-7',
      '10-135',
      '10-9999',
      '10-7x',
      '20-7',
      '10--1',
      '10-7&score=9',
    ])
      expect(invitation('#duel=' + v)).toBeNull();
  });
});
