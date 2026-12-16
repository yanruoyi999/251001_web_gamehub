import { test, expect } from './fixtures';

const guides = [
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
        events.push('guide_intent_click');
        await expect.poll(count).toEqual(events);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
    });
  }
}
