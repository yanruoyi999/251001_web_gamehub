import { it, expect } from 'vitest';
import { assemble, puzzles } from '@/lib/games/split-mosaic';
it('has 24 distinct starting boards, each with one legal cut and transformation', () => {
  expect(new Set(puzzles.map(p => p.grid.join())).size).toBe(24);
  for (const { grid, target } of puzzles) {
    const solutions = [];
    for (let i = 1; i < grid[0].length; i++)
      for (let j = 0; j < 8; j++)
        if (assemble(grid, i, j).join() === target.join())
          solutions.push([i, j]);
    expect(solutions).toHaveLength(1);
    expect(target).not.toEqual(grid);
  }
  expect(assemble(puzzles[0].grid, 1, 1)).toEqual(puzzles[0].target);
});
import sitemap from '@/app/sitemap';
import {
  buildOriginalExperimentMetadata,
  getOriginalExperimentPage,
} from '@/lib/games/luma-original-experiment-pages';
it('exposes all four URLs and links both puzzle directions', async () => {
  const urls = (await sitemap()).map(e => e.url);
  for (const locale of ['en', 'zh'] as const) {
    const page = getOriginalExperimentPage('split-mosaic', locale);
    const mix = getOriginalExperimentPage('color-mixing-game', locale);
    expect(page.copy.related.some(r => r.href === mix.path)).toBe(true);
    expect(mix.copy.related.some(r => r.href === page.path)).toBe(true);
    const meta = buildOriginalExperimentMetadata(page, locale);
    expect(meta.robots).toMatchObject({ index: true });
    expect(urls).toContain(meta.alternates?.canonical);
    expect(urls).toContain(
      String(meta.alternates?.canonical).replace(
        'games/split-mosaic',
        'guides/blokia-designer-freelance'
      )
    );
  }
});
