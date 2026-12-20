import { test, expect } from './fixtures';

const guides = [
  ['ovo-walkthrough', ['jump_level46']],
  ['google-snake-mods', ['jump_menu', 'jump_loader', 'jump_fix']],
  ['google-snake-level-editor', ['jump_preset', 'jump_save', 'jump_mobile']],
  ['big-tower-tiny-square-walkthrough', ['jump_hazards', 'jump_sequel', 'jump_ending']],
] as const;

for (const [slug, actions] of guides) {
  for (const locale of ['en', 'zh']) {
    test(`${locale} ${slug} topic shortcuts and intent count`, async ({ page }) => {
      const path = `${locale === 'zh' ? '' : '/en'}/guides/${slug}`;
      const response = await page.goto(path);
      expect(response?.status()).toBe(200);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://www.lumagamehub.com' + path);
      await page.evaluate(() => {
        const target = window as typeof window & { guideClicks?: string[]; clarity?: (...args: unknown[]) => void };
        target.guideClicks = [];
        target.clarity = (command, name) => {
          if (command === 'event' && (name === 'guide_topic_open' || name === 'guide_intent_click')) target.guideClicks!.push(name);
        };
      });
      const count = () => page.evaluate(() => (window as typeof window & { guideClicks: string[] }).guideClicks);
      await expect(page.locator('[data-guide-jumps] a')).toHaveCount(actions.length);
      const events: string[] = [];
      for (const action of actions) {
        const link = page.locator(`[data-guide-jumps] a[href="#${action}"]`);
        await expect(link).toHaveAttribute('data-guide-intent-action', action);
        await link.click();
        await expect(page.locator('#' + action + ' h2')).toBeInViewport();
        events.push('guide_topic_open');
        await expect.poll(count).toEqual(events);
      }
      if (slug.startsWith('big-tower')) {
        const hint = page.locator('details:has([data-guide-intent-action="wall_hint"])');
        await hint.locator('summary').click();
        await expect(hint.locator('p')).toBeVisible();
        events.push('guide_topic_open');
        await expect.poll(count).toEqual(events);
        await hint.locator('summary').click();
        await expect(hint.locator('p')).toBeHidden();
        expect(await count()).toEqual(events);
        await page.locator('[data-guide-intent-action="read_guide"]').click();
        events.push('guide_topic_open');
        await expect.poll(count).toEqual(events);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
    });
  }
}

for (const locale of ['en','zh']) {
  test('OvO 46 route ' + locale, async ({page}) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto((locale === 'en' ? '/en' : '') + '/guides/ovo-walkthrough');
    const demo = page.locator('#jump_level46 [data-portal-route]');
    await page.evaluate(() => {
      const target = window as typeof window & { routeEvents: string[]; clarity?: (...args: unknown[]) => void };
      target.routeEvents = [];
      target.clarity = (cmd, name) => {
        if (cmd === 'event' && name === 'guide_topic_open') target.routeEvents.push(name);
      };
    });
    const eventCount = () => page.evaluate(() =>
      (window as typeof window & { routeEvents: string[] }).routeEvents.length);
    const toggle = demo.getByRole('button').last();
    await expect(demo).toBeVisible();
    await expect(demo.locator('button span')).toHaveText(locale === 'en'
      ? ['1. Middle green','2. Middle green','3. Bottom green','4. Top green','5. Top blue','6. Only blue']
      : ['1. 中间绿门','2. 中间绿门','3. 底部绿门','4. 顶部绿门','5. 顶部蓝门','6. 唯一蓝门']);
    await expect(page.locator('#jump_level46')).toContainText('Recursion');
    await toggle.click();
    await expect(demo.locator('circle')).toHaveCSS('animation-name','none');
    await demo.getByRole('button').nth(1).click();
    await expect(demo.locator('button[aria-pressed=true]')).toContainText('2.');
    await toggle.click();
    await expect(toggle).toHaveText(locale === 'en' ? 'Replay route' : '再看一次', {timeout:16000});
    await expect(demo.locator('button[aria-pressed=true]')).toContainText('6.');
    expect(await eventCount()).toBe(4); // play, manual step, play, finish
    await toggle.click();
    await toggle.click();
    expect(await eventCount()).toBe(5); // replay, then stop without finishing
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();
  });
}
