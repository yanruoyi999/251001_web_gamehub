import { expect, test } from './fixtures';

for (const prefix of ['', '/en']) {
  const destination = prefix + '/guides/drive-mad-walkthrough';
  const legacy = prefix + '/games/drive-mad';

  test(`${prefix || 'zh'} saved picks and search results open the same localized guide`, async ({ page }) => {
    await page.goto(prefix || '/');
    const card = page.locator('[data-recommendation-card="drive-mad"]');
    await card.locator('[data-favorite-toggle]').click();
    await expect.poll(() => page.evaluate(() => localStorage.getItem('gamehub:favorites'))).toContain('slug:drive-mad');
    await page.getByRole('link', { name: prefix ? 'View saved games' : '查看我的收藏' }).click();
    await expect(page).toHaveURL(prefix + '/games/saved');
    const pick = page.getByRole('link', { name: 'Drive Mad', exact: true });
    await expect(pick).toHaveAttribute('href', destination);
    await pick.click();
    await expect(page).toHaveURL(destination);

    await page.goto(prefix + '/search?q=Drive%20Mad');
    const results = page.locator('main');
    await expect(results.getByRole('link', { name: 'Drive Mad', exact: true })).toHaveAttribute('href', destination);
    await expect(results.getByRole('link', { name: prefix ? 'Read the guide' : '查看攻略', exact: true })).toHaveAttribute('href', destination);
    await expect(results.locator(`a[href="${legacy}"]`)).toHaveCount(0);
  });

  test(`${prefix || 'zh'} search suggestion navigates without a legacy redirect`, async ({ page }) => {
    await page.goto(prefix || '/');
    const search = page.locator('[data-site-search]:visible').first();
    await search.locator('input').fill('Drive Mad');
    const suggestion = search.getByRole('button', { name: 'Drive Mad', exact: true });
    await expect(suggestion).toBeVisible();
    const paths: string[] = [];
    page.on('request', request => paths.push(new URL(request.url()).pathname));
    await suggestion.click();
    await expect(page).toHaveURL(destination);
    expect(paths).not.toContain(legacy);
  });
}
