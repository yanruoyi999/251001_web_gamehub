import { expect, test } from './fixtures';

for (const locale of ['en', 'zh'] as const) {
  test(`word ladder completes and replays in ${locale}`, async ({ page }) => {
    const prefix = locale === 'en' ? '/en' : '';
    const events: string[] = [];
    await page.exposeFunction('captureLadderEvent', (name: string) => { events.push(name); });
    await page.addInitScript(() => {
      const target = window as typeof window & {
        captureLadderEvent: (name: string) => Promise<void>;
        clarity?: (...args: unknown[]) => void;
      };
      target.clarity = (command, name) => {
        if (command === 'event' && String(name).startsWith('word_ladder_')) {
          void target.captureLadderEvent(String(name));
        }
      };
    });
    await page.goto(`${prefix}/guides/word-chain-game-examples`);
    await page.getByRole('link', { name: /Play Word Ladder|玩英文单词字梯/ }).click();
    await expect(page).toHaveURL(new RegExp(`${prefix}/games/word-ladder$`));
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'index, follow');
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `https://www.lumagamehub.com${prefix}/games/word-ladder`, { timeout: 20_000 });
    await expect(page.locator('link[hreflang="en"]')).toHaveAttribute('href', 'https://www.lumagamehub.com/en/games/word-ladder');
    await expect(page.locator('link[hreflang="x-default"]')).toHaveAttribute('href', 'https://www.lumagamehub.com/en/games/word-ladder');
    await expect(page.locator('link[hreflang="zh-CN"]')).toHaveAttribute('href', 'https://www.lumagamehub.com/games/word-ladder');

    const game = page.getByRole('region', { name: /Word Ladder puzzle|英文单词字梯游戏/ });
    const input = game.getByRole('textbox');
    await input.fill('warm');
    await game.getByRole('button', { name: /Add word|加入单词/ }).click();
    await expect(game.getByRole('status')).toContainText(/exactly one letter|只替换一个字母/);
    await game.getByRole('button', { name: /Hint|提示/ }).click();
    await expect(game.getByRole('status')).toContainText(/CORD/);
    for (const word of ['cord', 'card', 'ward', 'warm']) {
      await input.fill(word);
      await input.press('Enter');
    }
    await expect(game.getByRole('status')).toContainText(/Ladder completed|字梯完成/);
    await expect(input).toBeDisabled();
    await expect.poll(() => [...events]).toEqual(['word_ladder_hint', 'word_ladder_started', 'word_ladder_completed']);
    await game.getByRole('button', { name: /Undo|撤销/ }).click();
    await input.fill('warm');
    await input.press('Enter');
    await expect(input).toBeDisabled();
    await game.getByRole('button', { name: /Next puzzle|下一题/ }).click();
    await expect(input).toBeEnabled();
    await expect(game).toContainText(/Puzzle 2\/48|挑战 2\/48/);
    await input.fill('heal');
    await game.getByRole('button', { name: /Add word|加入单词/ }).click();
    await expect(game).toContainText(/HEAL/i);
    await game.getByRole('button', { name: /Undo|撤销/ }).click();
    await expect(game.getByRole('listitem')).toHaveCount(1);
    await expect.poll(() => [...events]).toEqual([
      'word_ladder_hint', 'word_ladder_started', 'word_ladder_completed', 'word_ladder_select', 'word_ladder_started', 'word_ladder_replay',
    ]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      page.viewportSize()!.width,
    );
  });
}

test('word ladder routes enter the sitemap exactly once', async ({ request }) => {
  const response = await request.get('/sitemap.xml');
  expect(response.ok()).toBe(true);
  const xml=await response.text();
  for(const prefix of ['', '/en']) expect(xml.split(`<loc>https://www.lumagamehub.com${prefix}/games/word-ladder</loc>`)).toHaveLength(2);
});

for (const prefix of ['/en','']) {
  test('daily, detour review and spoiler-free friend link '+prefix, async ({page})=>{
    await page.addInitScript(()=>{
      Object.defineProperty(navigator,'share',{configurable:true,value:async (data: ShareData)=>{
        document.documentElement.dataset.shared=JSON.stringify(data);
      }});
    });
    const url=prefix+'/games/word-ladder';
    await page.goto(url);
    const game=page.getByRole('region',{name:/Word Ladder puzzle|英文单词字梯游戏/});
    const daily=game.getByRole('button',{name:/Daily puzzle|每日一题/});
    await daily.click();
    await expect(daily).toHaveAttribute('aria-pressed','true');
    const select=game.getByRole('combobox');
    await select.selectOption('1');
    await select.selectOption('0');
    const input=game.getByRole('textbox');
    for(const word of ['cord','core','care','card','ward','warm']){
      await input.fill(word);
      await input.press('Enter');
    }
    await expect(input).toBeDisabled();
    await game.getByRole('button',{name:/Review shortest path|复盘最短路径/}).click();
    await expect(game).toContainText(/Extra moves 2|多走步数 2/);
    await expect(game.locator('mark')).toHaveCount(4);
    await game.getByRole('button',{name:/Challenge a friend|挑战好友/}).click();
    await expect(page.locator('html')).toHaveAttribute('data-shared',/#ladder-1/);
    const share=JSON.parse((await page.locator('html').getAttribute('data-shared'))!);
    expect(share.text).not.toMatch(/cord|warm|card/i);
    expect(share.url).toBe(page.url()+'#ladder-1');
    await page.goto(share.url);
    await page.reload();
    await expect(game).toContainText(/Friend challenge|好友挑战/);
    await expect(game.getByRole('listitem')).toHaveCount(1);
    await expect(input).toBeEnabled();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);
  });
}
