import { test, expect } from './fixtures';
for (const lang of ['/en', ''])
  test('mosaic and freelance ' + (lang || 'zh'), async ({ page }) => {
    await page.goto(lang + '/games/split-mosaic');
    const game = page.locator('[data-mosaic]');
    await game.getByRole('button', { name: '1', exact: true }).click();
    await game.getByRole('button', { name: /Turn left|左片/ }).click();
    await game.getByRole('button', { name: /Next puzzle|下一题/ }).click();
    await expect(page).toHaveURL(/#2$/);
    await page.reload();
    await expect(game.locator('select')).toHaveValue('1');
    await expect(
      game.getByRole('button', { name: /Turn left|左片/ })
    ).toBeDisabled();
    await page.goto(lang + '/guides/blokia-designer-freelance');
    await expect(page.locator('h1')).toContainText('Blokia');
    await expect(page.locator('body')).toContainText('7/10');
    await expect(
      page.locator('a[href="https://outstar.itch.io/blokia-designer"]').first()
    ).toBeVisible();
  });
