import { test, expect } from './fixtures';
import { blocker, boards } from '../../lib/games/arrow-puzzle';
for (const prefix of ['/en', '']) {
  test(
    'arrow puzzle ' +
      (prefix || 'zh') +
      ' explains a blocked move and allows solo play',
    async ({ page }) => {
      const zh = !prefix;
      const path = prefix + '/games/arrow-puzzle';
      await page.goto(path, { waitUntil: 'load' });
      await expect(page.locator('link[rel=canonical]')).toHaveAttribute(
        'href',
        'https://www.lumagamehub.com' + path
      );
      await expect(page.locator('meta[name=robots]')).toHaveAttribute(
        'content',
        /noindex/
      );
      const game = page
        .locator('section')
        .filter({
          has: page.getByRole('button', {
            name: zh ? '重置棋盘' : 'Reset board',
          }),
        })
        .last();
      await game.getByRole('button', { name: /^A1 / }).click();
      await expect(game.getByRole('status')).toContainText('C1');
      await game.getByRole('button', { name: zh ? '提示' : 'Hint' }).click();
      await game
        .getByRole('button', { name: zh ? '重置棋盘' : 'Reset board' })
        .click();
      for (let level = 0; level < 2; level++) {
        let board = boards[level];
        const n = Math.sqrt(board.length);
        while (board.replaceAll('.', '')) {
          const i = [...board].findIndex(
            (a, j) => a !== '.' && blocker(board, j) === -1
          );
          const cell =
            String.fromCharCode(65 + (i % n)) + (1 + Math.floor(i / n));
          await game
            .getByRole('button', { name: new RegExp('^' + cell + ' ') })
            .click();
          board = board.slice(0, i) + '.' + board.slice(i + 1);
        }
        await expect(game).toContainText(
          level
            ? zh
              ? '未使用提示'
              : 'Solved without hints'
            : zh
              ? '使用过提示'
              : 'Solved with a hint'
        );
        await game
          .getByRole('button', { name: zh ? '下一关' : 'Next level' })
          .click();
      }
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth - window.innerWidth
        )
      ).toBeLessThanOrEqual(1);
    }
  );
}
