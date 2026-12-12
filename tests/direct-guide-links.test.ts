import * as React from 'react';
import { renderToStaticMarkup as render } from 'react-dom/server';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import AboutPage from '@/app/[locale]/about/page';
import ContactPage from '@/app/[locale]/contact/page';
import GuidePage from '@/app/[locale]/guides/[slug]/page';
import { GamesCatalogue } from '@/components/game/games-catalogue';
import { DailyRecommendation } from '@/components/retention/daily-recommendation';
import { getCatalogueUiCapabilities } from '@/lib/games/catalog-mode';
import { listFallbackGames } from '@/lib/games/fallback-list';
import { parseGamesPageFilters } from '@/lib/games/games-page-filters';

vi.mock('use-intl/react', () => ({ useTranslations: () => (key: string) => key }));

function hrefs(html: string) {
  return Array.from(html.matchAll(/<a [^>]*?href="([^"]+)"/g), match => match[1]);
}

describe('direct internal destinations', () => {
  beforeAll(() => { vi.stubGlobal('React', React); });
  afterAll(() => { vi.unstubAllGlobals(); });
  for (const locale of ['zh', 'en'] as const) {
    const prefix = locale === 'en' ? '/en' : '';
    const drive = prefix + '/guides/drive-mad-walkthrough';
    it.each([
      ['brainrot-games', 'drive-mad', 'drive-mad-walkthrough'],
      ['brainrot-games', 'big-tower-tiny-square', 'big-tower-tiny-square-walkthrough'],
      ['0h-h1-binary-puzzle-guide', 'apple-knight-mini-dungeons', 'apple-knight-mini-dungeons-guide'],
    ])(`${locale} %s describes the destination of %s as a guide`, async (slug, game, guide) => {
      const html = render(await GuidePage({ params: Promise.resolve({ locale, slug }) }));
      const picks = html.split('id="recommendations"')[1].split('</section>')[0];
      const target = prefix + '/guides/' + guide;
      expect(hrefs(picks)).not.toContain(prefix + '/games/' + game);
      expect(hrefs(picks)).toContain(target);
      const cta = picks.split('href="' + target + '"').pop()!.split('</a>')[0];
      expect(cta).toContain(locale === 'en' ? 'Read the gameplay guide' : '看玩法攻略');
    });

    it(`${locale} keeps all three daily links and the original saved slug`, () => {
      const html = render(React.createElement(DailyRecommendation, {
        locale, surface: 'home', dateKey: '2026-12-13',
      }));
      expect(html).toContain('data-recommendation-card="drive-mad"');
      expect(hrefs(html).filter(url => url === drive)).toHaveLength(3);
      expect(hrefs(html).filter(url => url === prefix + '/games/spend-bill-gates-money')).toHaveLength(3);
    });

    it(`${locale} sends catalogue image and title to the same guide`, () => {
      const html = render(React.createElement(GamesCatalogue, {
        locale, list: listFallbackGames({ search: 'Drive Mad' }), categoryOptions: [], tagOptions: [],
        filters: parseGamesPageFilters(new URLSearchParams('search=Drive+Mad'), false),
        catalogueUi: getCatalogueUiCapabilities(),
      }));
      expect(hrefs(html).filter(url => url === drive)).toHaveLength(2);
      expect(hrefs(html)).not.toContain(prefix + '/games/drive-mad');
    });

    it(`${locale} links directly between company pages`, async () => {
      const params = Promise.resolve({ locale });
      expect(hrefs(render(await AboutPage({ params })))).toContain(prefix + '/contact');
      const links = hrefs(render(await ContactPage({ params })));
      for (const path of ['/about', '/privacy', '/games']) expect(links).toContain(prefix + path);
    });
  }
});
