import { expect, it } from 'vitest';
import { boards, blocker } from '@/lib/games/arrow-puzzle';
it('traces past gaps, stops at edges and clears every board', () => {
  expect(blocker(boards[0], 0)).toBe(2);
  expect(blocker('→→↑↑', 1)).toBe(-1);
  expect(new Set(boards).size).toBe(6);
  for (let board of boards) {
    expect(Number.isInteger(Math.sqrt(board.length))).toBe(true);
    expect(board).toMatch(/^[.↑↓←→]+$/);
    while (board.replaceAll('.', '')) {
      const i = [...board].findIndex(
        (a, j) => a !== '.' && blocker(board, j) === -1
      );
      expect(i).toBeGreaterThanOrEqual(0);
      board = board.slice(0, i) + '.' + board.slice(i + 1);
    }
  }
});
