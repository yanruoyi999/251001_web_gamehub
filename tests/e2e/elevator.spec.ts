import { test, expect } from './fixtures';

for (const lang of ['/en', '']) {
  test('door timing and retry ' + (lang || 'zh'), async ({ page }) => {
    const path = lang + '/guides/the-last-elevator-guide';
    await page.goto(path);
    await expect(page.locator('link[rel=canonical]')).toHaveAttribute(
      'href',
      new RegExp(path + '$')
    );
    const drill = page.getByTestId('elevator-practice');
    await expect(drill).toBeVisible();
    for (const reverse of [false, true]) {
      for (const close of [false, true, true, true]) {
        const buttons = drill.getByRole('button');
        await buttons.nth(close !== reverse ? 1 : 0).click();
        await expect(buttons.first()).toBeDisabled();
        await buttons.last().click();
      }
      await expect(drill.locator('strong')).toHaveText(
        reverse ? '0 / 4' : '4 / 4'
      );
      await drill.getByRole('button').click();
    }
    await expect(
      page
        .locator('a[href="https://tesaguridesu.com/games/fiftieth-floor/"]')
        .first()
    ).toBeVisible();
  });
}
