import { describe, expect, it } from 'vitest';

import { getGameEditorialContent } from '@/lib/games/editorial-content';
import { getSeoLandingPage } from '@/lib/seo-landing-content';

describe('Big Tower Tiny Square long-tail support', () => {
  it.each(['en', 'zh'] as const)('teaches wall contact in the original guide and controls (%s)', locale => {
    const guide = getSeoLandingPage('big-tower-tiny-square-walkthrough')!.locales[locale];
    const detail = getGameEditorialContent('big-tower-tiny-square', locale)!;
    const wall = locale === 'en' ? /wall/i : /墙/;
    const jump = locale === 'en' ? /Space/ : /空格/;
    for (const item of [guide.subheading, guide.sections[0].body, guide.faqs, detail.controls, detail.faqs]) {
      expect(JSON.stringify(item)).toMatch(wall);
      expect(JSON.stringify(item)).toMatch(jump);
    }
    const sequel = getSeoLandingPage('big-tower-tiny-square-2-walkthrough')!.locales[locale];
    expect(JSON.stringify([guide, detail, sequel])).not.toMatch(/double[ -]jump|second jump|二段跳|第二段?跳/i);
  });

  it('adds ending and game-order answers to the existing guide without a new URL', () => {
    const page = getSeoLandingPage('big-tower-tiny-square-walkthrough');
    const english = page?.locales.en;
    const text = [
      ...(english?.sections.flatMap(section => [
        section.title,
        section.body,
        ...(section.bullets ?? []),
      ]) ?? []),
      ...(english?.faqs.flatMap(faq => [faq.question, faq.answer]) ?? []),
    ].join(' ');

    expect(page?.keywords).toEqual(
      expect.arrayContaining([
        'big tower tiny square ending',
        'big tower tiny square games in order',
      ]),
    );
    expect(text).toMatch(/Ending and Game Order/);
    expect(text).toMatch(/Does Big Tower Tiny Square have an ending/);
    expect(text).toMatch(/play Big Tower Tiny Square first/);
  });
});
