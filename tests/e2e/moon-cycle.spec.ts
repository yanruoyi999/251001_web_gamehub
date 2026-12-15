import { test, expect } from './fixtures';

for (const prefix of ['', '/en']) {
  test(
    'Moon Sweepers solo and co-op rates ' + (prefix || 'zh'),
    async ({ page }) => {
      const path = prefix + '/guides/moon-sweepers-upgrades';
      await page.goto(path);
      await expect(page.locator('link[rel=canonical]')).toHaveAttribute(
        'href',
        new RegExp(path + '$')
      );
      const form = page
        .locator('form')
        .filter({ has: page.locator('input[name="v4"]') });
      const output = form.locator('output');
      const submit = form.locator('button');
      await submit.click();
      await expect(output).toContainText('20 ');
      for (const [i, x] of [300, 120, 360, 120, 450].entries())
        await form.locator('input').nth(i).fill(String(x));
      await expect(output).toBeEmpty();
      await submit.click();
      await expect(output).toContainText('15 ');
      await form.locator('input').nth(2).fill('300');
      await submit.click();
      await expect(output).toContainText(prefix ? 'No payback' : '无法回本');
      for (const [i, x] of [0.3, 0.9, 0.1, 0.3].entries())
        await form.locator('input').nth(i).fill(String(x));
      await submit.click();
      await expect(output).toContainText(prefix ? 'No payback' : '无法回本');
      await form.locator('input').nth(1).fill('0');
      await submit.click();
      await expect(output).toBeEmpty();
    }
  );
}
