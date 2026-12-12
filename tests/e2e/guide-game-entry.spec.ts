import { expect, test } from './fixtures';

for (const prefix of ['/en', '']) {
  const language = prefix ? 'en' : 'zh';
  test(`localized game links work from indexable guides (${language})`, async ({ page }) => {
    for (const [guide, game] of [
      ['games-to-play-when-bored', 'country-shape-quiz'],
      ['best-browser-games-5-minute-break', 'country-shape-quiz'],
      ['brainrot-games', 'steal-a-brainrot-unblocked'],
    ]) {
      const res = await page.goto(`${prefix}/guides/${guide}`);
      expect(res?.status()).toBe(200);
      const href = `${prefix}/games/${game}`;
      expect((await res!.text()).includes(`href="${href}"`)).toBe(true);
      const link = page.locator(`a[href="${href}"]`);
      await expect(link).toHaveCount(1);
      await link.click();
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://www.lumagamehub.com' + href);
      // Some games use the default robots policy and omit the meta tag.
      const robots = page.locator('meta:is([name="robots" i], [name="googlebot" i])');
      const directives = await robots.evaluateAll(tags => tags.map(tag => tag.getAttribute('content')).join(','));
      expect(directives).not.toMatch(/\b(noindex|none)\b/i);
      const response = await page.request.get(href);
      expect(response.status()).toBe(200);
      expect(response.headers()['x-robots-tag'] ?? '').not.toMatch(/\b(noindex|none)\b/i);
      if (game === 'country-shape-quiz') {
        await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'index, follow');
        await expect(page.locator('meta[name="googlebot"]')).toHaveAttribute('content', 'index, follow');
        const board = page.getByRole('region', { name: /Country outline game|看轮廓猜国家游戏/ });
        await board.getByRole('combobox').selectOption('oceania');
        await board.getByRole('button', { name: /Australia|澳大利亚/ }).click();
        await expect(board.getByRole('button', { name: /Next outline|下一题/ })).toBeEnabled();
      } else {
        await page.getByRole('button', { name: /Start challenge|开始挑战/ }).click();
        await page.getByRole('button', { name: /Hit the colored target to score|点击彩色目标得分/ }).click();
      }
    }
  });
}
