import { expect, test } from './fixtures';

const path = '/en/games/pitty-pat';

test('Pitty Pat offers a full round, replay, and two teaching hands', async ({ page, baseURL }) => {
  const formalProduction = baseURL && new URL(baseURL).hostname === 'www.lumagamehub.com';
  if (formalProduction) {
    await page.route('https://www.googletagmanager.com/**', route => route.abort());
  }
  await page.addInitScript(() => { Math.random = () => 0.261; });
  await page.goto(path);
  if (formalProduction) {
    await page.evaluate(() => {
      localStorage.setItem('luma-ga4-v1', 'yes');
      window.dataLayer = [];
      window.gtag = (...args) => window.dataLayer?.push(args);
    });
  }
  const game = page.getByRole('region', { name: 'Play against the bot' });
  const lesson = page.getByRole('region', { name: 'Practice with two hands' });

  await game.getByRole('button', { name: 'Start a round' }).focus();
  await page.keyboard.press('Enter');
  await expect(game.getByRole('status')).toContainText('Play a matching rank.');
  await game.getByRole('button', { name: 'Match with 3 of diamonds' }).click();
  await game.getByRole('button', { name: 'Discard 4 of spades' }).click();
  await expect(game.getByRole('status')).toContainText('Bot’s turn');
  await game.getByRole('button', { name: 'Match with 7 of diamonds' }).click();
  await expect(game.getByRole('status')).toHaveText('You won the round.');
  await game.getByRole('button', { name: 'Deal another round' }).click();
  await expect(game.getByText('Turn 1 · Bot has 5 cards')).toBeVisible();

  await lesson.getByRole('button', { name: 'Start the first hand' }).click();
  await lesson.getByRole('button', { name: 'Mira can play 6♣' }).click();
  await expect(lesson.getByText('Only Mira can act.', { exact: false })).toBeVisible();
  await lesson.getByRole('button', { name: 'Discard 8♥ and win with the retained queens' }).click();
  await lesson.getByRole('button', { name: 'Start the second hand' }).click();
  await lesson.getByRole('button', { name: 'Flip one stock card onto the table' }).click();
  await expect(lesson.getByRole('list', { name: 'Answers and explanations' })).toHaveCount(0);
  await expect(lesson.getByText('Ivo has flipped', { exact: false })).toHaveCount(0);
  await lesson.getByRole('button', { name: 'Play 4♣ and win immediately with the retained kings' }).click();
  await expect(lesson.getByRole('status')).toContainText('Complete');
  await expect(lesson.getByText('Correct ·', { exact: false })).toHaveCount(2);
  expect(await page.locator('body').evaluate(el => el.scrollWidth <= window.innerWidth)).toBe(true);
  if (formalProduction) {
    const events = await page.evaluate(() => (window.dataLayer ?? [])
      .filter((call): call is [string, string, Record<string, unknown>] =>
        Array.isArray(call) && call[0] === 'event' && call[2]?.game_slug === 'pitty_pat'));
    expect(events.filter(([, name]) => name === 'game_start')).toHaveLength(2);
    expect(events.filter(([, name]) => name === 'new_round')).toHaveLength(1);
    expect(events.filter(([, name]) => name === 'round_finish')).toHaveLength(1);
    expect(events.filter(([, name]) => name === 'tutorial_finish')).toEqual([
      ['event', 'tutorial_finish', { game_slug: 'pitty_pat', outcome: 'independent_pass' }],
    ]);
    const allowedKeys = ['action', 'game_slug', 'lesson_hand', 'lesson_step', 'outcome', 'player_count', 'turn_index'];
    expect(events.every(([, , params]) => Object.keys(params).every(key => allowedKeys.includes(key)))).toBe(true);
    await expect(page.locator('script[src*="clarity.ms/tag/"]')).toHaveCount(0);
  }

});

test('Pitty Pat is an indexable English-only page linked from Crazy Eights', async ({ page, request }) => {
  await page.goto('/en/guides/crazy-eights-rules');
  await page.getByRole('link', { name: 'Play Pitty Pat', exact: false }).click();
  await expect(page).toHaveURL(new RegExp(path + '$'));
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'index, follow');
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', new RegExp(path + '$'));
  await expect(page.locator('link[rel="alternate"][hreflang]')).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'Crazy Eights rules' })).toHaveAttribute('href', '/en/guides/crazy-eights-rules');
  const chineseLinks = page.getByRole('banner').getByRole('link', { name: '中文', includeHidden: true });
  await expect(chineseLinks.first()).toHaveAttribute('href', '/games');
  for (const link of await chineseLinks.all()) await expect(link).toHaveAttribute('href', '/games');
  const sitemap = await request.get('/sitemap.xml');
  expect(sitemap.ok()).toBe(true);
  const xml = await sitemap.text();
  expect(xml.match(/<loc>[^<]*\/en\/games\/pitty-pat<\/loc>/g)).toHaveLength(1);
  expect(xml).not.toContain('/zh/games/pitty-pat');
  expect((await request.get('/zh/games/pitty-pat')).status()).toBe(404);
});
