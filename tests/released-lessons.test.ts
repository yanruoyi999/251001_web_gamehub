import { expect, it } from 'vitest';
import sitemap from '@/app/sitemap';
import { getGuideIntentProperties } from '@/lib/guide-intent';
it('publishes each released lesson exactly once per locale', async () => {
  const paths = (await sitemap()).map(entry => new URL(entry.url).pathname);
  for (const slug of [
    '500-card-game-rules',
    'bid-euchre-rules',
    'pusoy-dos-rules',
    'scopa-card-game-rules',
    'minecraft-throwing-disc',
    '9-card-golf-rules',
    'okishima-1336',
    'gaming-era-quiz',
    'arrow-puzzle',
  ]) {
    for (const prefix of ['', '/en']) {
      const path =
        prefix +
        (['gaming-era-quiz', 'arrow-puzzle'].includes(slug)
          ? '/games/'
          : '/guides/') +
        slug;
      expect(
        paths.filter(p => p === path),
        path
      ).toHaveLength(1);
    }
  }
  expect(
    getGuideIntentProperties(
      '500-card-game-rules',
      'score_second_correct',
      'en'
    )
  ).toBeTruthy();
});
