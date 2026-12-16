import * as React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import CategoryPage from '@/app/[locale]/games/category/[slug]/page';
import TagPage from '@/app/[locale]/games/tag/[slug]/page';
import { buildAbsoluteUrl } from '@/lib/seo';

describe('category and tag guide links', () => {
  beforeAll(() => { vi.stubGlobal('React', React); });
  afterAll(() => { vi.unstubAllGlobals(); });

  for (const locale of ['zh', 'en']) {
    const prefix = locale === 'en' ? '/en' : '';
    it.each([
      ['category', 'racing', 'drive-mad', 'drive-mad-walkthrough'],
      ['category', 'adventure', 'big-tower-tiny-square', 'big-tower-tiny-square-walkthrough'],
      ['tag', 'exploration', 'apple-knight-mini-dungeons', 'apple-knight-mini-dungeons-guide'],
      ['tag', 'short-session', 'drive-mad', 'drive-mad-walkthrough'],
    ])(`${locale} %s/%s links the %s title, action and ListItem to its guide`, async (kind, slug, game, guide) => {
      const Page = kind === 'category' ? CategoryPage : TagPage;
      const html = renderToStaticMarkup(await Page({ params: Promise.resolve({ locale, slug }) }));
      const href = `${prefix}/guides/${guide}`;
      const links = Array.from(html.matchAll(/<a [^>]*href="([^"]+)"[^>]*>(.*?)<\/a>/g));
      const labels = links.filter((link) => link[1] === href).map((link) => link[2]);

      expect(labels).toHaveLength(2);
      expect(labels[1]).toContain(locale === 'en' ? 'Read the guide' : '查看攻略');
      expect(html).not.toContain(`/games/${game}"`);
      const json = html.match(/<script type="application\/ld\+json">(.*?)<\/script>/)![1];
      expect(JSON.parse(json).mainEntity.itemListElement).toContainEqual(
        expect.objectContaining({ url: buildAbsoluteUrl(href) }),
      );
      expect(links.some((link) => link[1].startsWith(`${prefix}/games/`) &&
        link[2].includes(locale === 'en' ? 'Read the guide' : '查看攻略'))).toBe(true);
      expect(html).not.toContain(locale === 'en' ? 'Open game details' : '打开游戏详情');
    });
  }
});
