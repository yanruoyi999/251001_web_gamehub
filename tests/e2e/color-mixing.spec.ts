import { test, expect } from './fixtures';
for (const en of [true, false])
  test('mix visible targets ' + (en ? 'en' : 'zh'), async ({ page }) => {
    await page.addInitScript(() =>
      Object.defineProperty(navigator, 'clipboard', {
        value: {
          writeText: async (s: string) => {
            document.body.dataset.copied = s;
          },
        },
      })
    );
    const path = (en ? '/en' : '') + '/games/color-mixing-game';
    await page.goto(path);
    const game = page.getByRole('region', {
      name: en ? 'Paint studio' : '调色室',
    });
    const clicks = game.getByRole('button');
    const act = async (n: number) => clicks.nth(n).click();
    await act(0);
    await act(0);
    await act(0);
    await expect(clicks.first()).toBeDisabled();
    await act(4);
    await expect(game).toContainText(en ? 'Rose + Rose' : '玫红 + 玫红');
    await act(5);
    for (const row of [
      [0, 1, 1],
      [3, 3, 2, 0],
      [1, 1, 3, 2, 2],
    ]) {
      for (const i of row) await act(i);
      if (row.length < 5)
        await game
          .getByRole('button', { name: en ? 'Next recipe' : '下一关' })
          .click();
    }
    await game
      .getByRole('button', { name: en ? 'Copy challenge' : '复制挑战' })
      .click();
    await expect(page.locator('body')).toHaveAttribute(
      'data-copied',
      (en
        ? 'I solved all 3 paint recipes! Can you?'
        : '三关配方全解开了！你也来试试？') +
        ' ' +
        new URL(page.url()).origin +
        path
    );
    await act(5);
    await expect(game).toContainText('0 / 3');
  });
