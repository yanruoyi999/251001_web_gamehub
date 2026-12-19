import { test, expect } from './fixtures';
for (const en of [true, false])
  test('color memory ' + (en ? 'en' : 'zh'), async ({ page }) => {
    await page.addInitScript(() =>
      Object.defineProperty(navigator, 'clipboard', {
        value: {
          writeText: async (text: string) => {
            document.body.dataset.challenge = text;
          },
        },
      })
    );
    await page.clock.install();
    await page.goto((en ? '/en' : '') + '/games/color-matching-game');
    const game = page.getByRole('region', {
      name: en ? 'Color memory' : '记忆配色',
    });
    await game
      .getByRole('button', { name: en ? 'Start round 1' : '开始第一轮' })
      .click();
    for (let i = 0; i < 5; i++) {
      await expect(game.getByRole('heading')).toContainText(en ? 'Remember this color' : '记住这个颜色');
      await page.clock.fastForward(3200);
      const slider = game.getByRole('slider').first();
      await expect(slider).toBeVisible({ timeout: 9000 });
      await slider.press('ArrowRight');
      await expect(slider).toHaveValue('181');
      await game
        .getByRole('button', { name: en ? 'Check my match' : '查看匹配度' })
        .click();
      if (i < 4)
        await game
          .getByRole('button', { name: en ? 'Next color' : '下一个颜色' })
          .click();
    }
    await game
      .getByRole('button', { name: en ? 'Copy challenge' : '复制挑战' })
      .click();
    await expect(page.locator('body')).toHaveAttribute(
      'data-challenge',
      /UTC .*\/500 .*\/games\/color-matching-game$/
    );
    await game
      .getByRole('button', { name: en ? 'Play again' : '再玩一次' })
      .click();
    await expect(game).toContainText(en ? 'Practice' : '练习');
  });
