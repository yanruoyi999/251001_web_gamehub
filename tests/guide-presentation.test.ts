import crypto from 'node:crypto';
import fs from 'node:fs';
import { readFile } from 'node:fs/promises';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

import { getGuidePresentation } from '@/lib/guide-presentation';
import { getSeoLandingPage } from '@/lib/seo-landing-content';

const guidePageSource = await readFile(
  new URL('../app/[locale]/guides/[slug]/page.tsx', import.meta.url),
  'utf8',
);
describe('guide presentation', () => {
  it('uses the first section as the quick answer without repeating it in guide details', () => {
    const page = getSeoLandingPage('google-snake-mods');
    const content = page?.locales.en;

    expect(content).toBeDefined();

    const presentation = getGuidePresentation(content!);

    expect(presentation.quickAnswer.title).toBe(content!.sections[0].title);
    expect(presentation.detailSections).toEqual(content!.sections.slice(1));
    expect(presentation.detailSections).not.toContain(content!.sections[0]);
  });

  it('features the maintained mod page before offering the clearly labelled standard game', () => {
    const page = getSeoLandingPage('google-snake-mods');

    expect(page?.locales.en.quickAnswerLink).toMatchObject({
      href: 'https://googlesnakemods.com/',
      label: 'Play modded Snake on DarkSnakeGang (external)',
    });
    expect(page?.locales.zh.quickAnswerLink).toMatchObject({
      href: 'https://googlesnakemods.com/',
      label: '去 DarkSnakeGang 玩模组版（站外）',
    });
    expect(page?.locales.en.externalLinks?.map((link) => link.href)).not.toContain(
      'https://googlesnakemods.com/',
    );
    expect(page?.embedGame).toBeUndefined();
    expect(page?.retiredMirrorPlayer).toBe(true);
    expect(guidePageSource).toContain('https://www.google.com/fbx?fbx=snake_arcade');
  });

  it('describes how the only playable iPhone guide entry saves its best score', () => {
    const page = getSeoLandingPage('best-free-iphone-games');

    expect(page?.locales.en.faqs).toEqual(expect.arrayContaining([
      expect.objectContaining({
        question: 'Does Draw a Perfect Circle save my best score?',
        answer: expect.stringContaining('Clearing site data removes the score'),
      }),
    ]));
    expect(page?.locales.zh.faqs).toEqual(expect.arrayContaining([
      expect.objectContaining({
        question: '画圆会保存我的最高分吗？',
        answer: expect.stringContaining('清除网站数据会删除最高分'),
      }),
    ]));
  });

  it('publishes three distinct source-checked Telemount images with a stable date', () => {
    const page = getSeoLandingPage('telemount-walkthrough');
    const screenshots = page?.locales.en.screenshots ?? [];
    const hashes = screenshots.map((screenshot) => {
      const filePath = path.join(process.cwd(), 'public', screenshot.url);
      expect(fs.existsSync(filePath)).toBe(true);
      expect(screenshot.sourceUrl).toBe('https://hempuli.itch.io/telemount');
      return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
    });

    expect(page?.updatedAt).toBe('2026-07-21T00:00:00.000Z');
    expect(screenshots).toHaveLength(3);
    expect(new Set(hashes).size).toBe(3);
  });
});
