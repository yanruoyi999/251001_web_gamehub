import { expect, test } from './fixtures';

for (const prefix of ['', '/en']) {
  test('catalogue and search include playable games ' + (prefix || 'zh'), async ({page}) => {
    for (const [path, game] of [
      ['/games','spend-bill-gates-money'],
      ['/search?q=bill%20gates','spend-bill-gates-money'],
      ['/search?q=solitaire','daily-solitaire'],
    ]) {
      await page.goto(prefix + path, {waitUntil:'domcontentloaded'});
      await expect(page.locator('[data-playable-picks] a[href="' + prefix + '/games/' + game + '"]').first()).toBeVisible();
      await expect(page.getByText(/^(Playable|可游玩)$/)).toHaveCount(0);
    }
  });
  test('external resources and solitaire ' + (prefix || 'zh'), async ({page}) => {
    for (const [path, target] of [
      ['/games/solitaire', prefix + '/games/daily-solitaire'],
      ['/games/monster-survivors','https://www.onlinegames.io/monster-survivors/'],
      ['/guides/0h-h1-binary-puzzle-guide','https://0hh1.com/'],
      ['/guides/how-to-play-popcorn-game','https://www.youtube.com/watch'],
    ]) {
      await page.goto(prefix + path, {waitUntil:'domcontentloaded'});
      await expect(page.locator('a[href^="' + target + '"]').first()).toBeVisible();
      await expect(page.locator('iframe[src*="playpager"],iframe[src*="onlinegames.io"],iframe[src*="youtube"],iframe[src*="0hh1"]')).toHaveCount(0);
    }
  });
}
test('analytics choices default on, opt out separately, and persist', async ({page}) => {
  await page.goto('/en/privacy');
  const ga = page.getByRole('switch', {name:/Google Analytics/});
  const clarity = page.getByRole('switch', {name:/Microsoft Clarity/});
  await expect(ga).toHaveAttribute('aria-checked','true');
  await expect(clarity).toHaveAttribute('aria-checked','true');
  await ga.click();
  await expect(ga).toHaveAttribute('aria-checked','false');
  await page.reload();
  await expect(ga).toHaveAttribute('aria-checked','false');
  await expect(clarity).toHaveAttribute('aria-checked','true');
  await ga.click();
  await expect(ga).toHaveAttribute('aria-checked','true');
});
