import { expect, test } from '@playwright/test';

const path = '/en/games/pitty-pat';

test('Pitty Pat offers a full round, replay, and two teaching hands', async ({ page }) => {
  await page.addInitScript(() => { Math.random = () => 0.261; });
  await page.goto(path);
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
  await lesson.getByRole('button', { name: 'Play 4♣ and win immediately with the retained kings' }).click();
  await expect(lesson.getByRole('status')).toContainText('Complete');
  await expect(lesson.getByText('Correct ·', { exact: false })).toHaveCount(2);
  expect(await page.locator('body').evaluate(el => el.scrollWidth <= window.innerWidth)).toBe(true);
});

test('Pitty Pat is an English-only, noindex trial linked from Crazy Eights', async ({ page, request }) => {
  await page.goto('/en/guides/crazy-eights-rules');
  await page.getByRole('link', { name: 'Play Pitty Pat', exact: false }).click();
  await expect(page).toHaveURL(new RegExp(path + '$'));
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, follow');
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', new RegExp(path + '$'));
  await expect(page.locator('link[rel="alternate"][hreflang]')).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'Crazy Eights rules' })).toHaveAttribute('href', '/en/guides/crazy-eights-rules');
  await expect(page.locator('header a[href="/zh/games/pitty-pat"]')).toHaveCount(0);
  const sitemap = await request.get('/sitemap.xml');
  expect(sitemap.ok()).toBe(true);
  expect(await sitemap.text()).not.toContain('/games/pitty-pat');
  expect((await request.get('/zh/games/pitty-pat')).status()).toBe(404);
});
