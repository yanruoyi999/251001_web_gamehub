import { expect, it } from 'vitest';
import { blend, miss, recipes } from '@/lib/games/color-mixing';
import {
  getOriginalExperimentPage,
  buildOriginalExperimentMetadata,
} from '@/lib/games/luma-original-experiment-pages';
import sitemap from '@/app/sitemap';
it('has one exact unordered recipe per target', () => {
  for (const recipe of recipes) {
    const solutions = new Set<string>();
    for (let code = 0; code < 4 ** recipe.length; code++) {
      const drops = recipe.map((_, i) => Math.floor(code / 4 ** i) % 4);
      if (miss(drops, recipe).every(x => x === 0))
        solutions.add(drops.sort().join());
    }
    expect([...solutions]).toEqual([[...recipe].sort().join()]);
  }
  expect(blend([0, 1])).toEqual([238, 125, 69]);
});
it('links both directions and indexes each localized game', async () => {
  const urls = (await sitemap()).map(i => i.url);
  for (const locale of ['en', 'zh'] as const) {
    const page = getOriginalExperimentPage('color-mixing-game', locale);
    const old = getOriginalExperimentPage('color-matching-game', locale);
    expect(page.copy.related.some(x => x.href === old.path)).toBe(true);
    expect(old.copy.related.some(x => x.href === page.path)).toBe(true);
    const meta = buildOriginalExperimentMetadata(page, locale);
    expect(meta.robots).toMatchObject({ index: true });
    expect(urls).toContain(meta.alternates?.canonical);
  }
});
