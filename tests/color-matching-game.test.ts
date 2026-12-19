import { expect, it } from 'vitest';
import { palette, points, differences } from '@/lib/games/color-matching-game';
it('uses a stable daily set of five colors', () => {
  const a = palette('2026-12-19');
  expect(a).toEqual(palette('2026-12-19'));
  expect(a).not.toEqual(palette('2026-12-20'));
  expect(new Set(a.map(c => c[0])).size).toBe(5);
  expect(a.reduce((s, c) => s + points(c, c), 0)).toBe(500);
});
it('uses the shortest hue correction and weights it by saturation', () => {
  expect(differences([10, 50, 40], [350, 58, 39])).toEqual([20, -8, 1]);
  expect(points([10, 50, 40], [350, 58, 39])).toBe(95);
  expect(points([0, 100, 100], [180, 0, 0])).toBe(0);
});
