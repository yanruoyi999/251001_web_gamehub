import { describe, expect, it } from 'vitest';
import { getSeoLandingPage } from '@/lib/seo-landing-content';
import { getGuideIntentProperties } from '@/lib/guide-intent';

describe('cutthroat Euchre', () => {
  const slug = 'three-handed-euchre';
  it('connects the indexable guide in both directions', () => {
    const guide = getSeoLandingPage(slug)!;
    expect(guide.indexable).toBe(true);
    for (const other of ['euchre-strategy', 'three-player-spades']) {
      expect(getSeoLandingPage(other)?.relatedSlugs).toContain(slug);
      expect(guide.relatedSlugs).toContain(other);
    }
    for (const text of Object.values(guide.locales)) {
      expect(JSON.stringify(text.sections)).toContain('J♥');
      expect(JSON.stringify(text.sections)).toContain('J♦');
    }
  });
  it('bounds answer metadata', () => {
    for (const lang of ['zh', 'en']) {
      for (const action of [
        'first_correct',
        'first_incorrect',
        'second_correct',
        'second_incorrect',
        'practice_complete',
      ])
        expect(getGuideIntentProperties(slug, action, lang)).toMatchObject({
          action,
          locale: lang,
        });
      expect(getGuideIntentProperties(slug, 'A♦', lang)).toBeNull();
    }
  });
});
