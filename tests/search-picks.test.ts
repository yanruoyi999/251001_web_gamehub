import { expect, it } from 'vitest';
import { searchFallbackGames } from '@/lib/games/fallback-search';
import { matchingGames } from '@/components/game/playable-picks';

it('deduplicates play links against all pages of the local catalogue', () => {
  const pages = [1, 2].map(page => searchFallbackGames({ query: 'game', page, limit: 1 }));
  expect(pages[0].total).toBeGreaterThan(1);
  expect(pages[0].matchedSlugs).toEqual(pages[1].matchedSlugs);
  for (const page of pages) expect(page.matchedSlugs).toContain(page.games[0].slug);
  expect(matchingGames('Bill Gates')[0][0]).toBe('spend-bill-gates-money');
  expect(matchingGames('接龙')[0][0]).toBe('daily-solitaire');
});
