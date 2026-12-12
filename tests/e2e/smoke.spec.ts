import { expect, test } from './fixtures';

test.describe('Luma Game Hub smoke tests', () => {
  test('homepage renders title', async ({ page }) => {
    const response = await page.goto('/');

    expect(response?.ok()).toBe(true);
    await expect(page).toHaveURL('/');
    await expect(page).toHaveTitle(/Luma Game Hub/i);
  });

  test('homepage exposes distinct recommendation shelves without mobile overflow', async ({
    page,
  }) => {
    await page.goto('/en');

    await expect(page.getByText("Today's picks", { exact: true })).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'Popular games today' }),
    ).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'Popular guides' }),
    ).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'More games and guides' }),
    ).toBeVisible();
    await expect(page.getByRole('link', { name: 'View saved games' })).toHaveAttribute(
      'href',
      '/en/games/saved',
    );

    await expect(
      page.locator(
        'section[aria-labelledby="popular-guides"] a[href^="/en/guides/"]',
      ),
    ).toHaveCount(5);
    await expect(
      page.locator(
        'section[aria-labelledby="more-games"] a[href^="/en/games/"], section[aria-labelledby="more-games"] a[href^="/en/guides/"]',
      ),
    ).toHaveCount(3);

    const layout = await page.evaluate(() => ({
      viewportWidth: window.innerWidth,
      documentWidth: document.documentElement.scrollWidth,
      shelfOverflow: Array.from(
        document.querySelectorAll<HTMLElement>('.game-shelf-scroll'),
      ).map(node => ({
        scrollWidth: node.scrollWidth,
        clientWidth: node.clientWidth,
      })),
    }));
    expect(layout.documentWidth).toBeLessThanOrEqual(layout.viewportWidth);
    expect(layout.shelfOverflow.length).toBeGreaterThanOrEqual(3);
  });

  test('homepage covers and accessible recommendation links work in both languages', async ({ page, request }) => {
    for (const prefix of ['', '/en']) {
      await page.goto(prefix || '/');
      const site = 'https://www.lumagamehub.com';
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', site + prefix);
      for (const [language, path] of [['zh-CN', ''], ['en', '/en'], ['x-default', '/en']]) {
        await expect(page.locator(`link[hreflang="${language}"]`)).toHaveAttribute('href', site + path);
      }
      const homeImages = page.locator('[data-recommendation-surface="home"] img, [data-catalog-shelf] img');
      await expect(homeImages).toHaveCount(14);
      const editorialCovers = page.locator('main img[src^="/game-covers/"]');
      await expect(editorialCovers).toHaveCount(12);
      const coverSources = new Set(await editorialCovers.evaluateAll(images =>
        images.map(image => (image as HTMLImageElement).src)
      ));
      expect(coverSources.size).toBe(10);
      if (prefix === '/en') {
        for (const source of coverSources) {
          const response = await request.get(source);
          expect(response.ok()).toBe(true);
          expect(response.headers()['content-type']).toContain('image/webp');
        }
      }

      const cards = page.locator('[data-recommendation-card]');
      await expect(cards.first()).toBeVisible();
      for (const card of await cards.all()) {
        const title = await card.locator('h3 a').innerText();
        const slug = await card.getAttribute('data-recommendation-card');
        const thumbnailLink = card.locator('a').filter({ has: page.locator('img') });
        await expect(thumbnailLink.locator('img')).toHaveAttribute('alt', '');
        await expect(thumbnailLink).toHaveAccessibleName(title);
        const destination = slug === 'drive-mad'
          ? `${prefix}/guides/drive-mad-walkthrough`
          : `${prefix}/games/${slug}`;
        await expect(thumbnailLink).toHaveAttribute('href', destination);
        await expect(card.locator(`a[href="${destination}"]`)).toHaveCount(3);
      }
    }
  });

  test('retained game and guide templates keep the controls and navigation visible', async ({
    page,
  }) => {
    await page.goto('/en/games/tunnel-rush');
    await expect(page.locator('[data-legacy-game-guide]')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Controls' })).toBeVisible();
    await expect(page.locator('main iframe')).toHaveCount(0);

    await page.goto('/en/guides/google-snake-mods');
    await expect(page.locator('#guide-details')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Featured Picks' })).toBeVisible();
  });
});
