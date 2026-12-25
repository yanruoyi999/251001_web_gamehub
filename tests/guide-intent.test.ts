import { describe, expect, it, vi } from 'vitest';
const { trackInteraction } = vi.hoisted(() => ({ trackInteraction: vi.fn() }));
vi.mock('@/lib/analytics/events', () => ({ trackInteraction }));
import { getGuideIntentProperties } from '@/lib/guide-intent';
import { GuideIntentLink } from '@/components/seo/guide-intent-link';

describe('bounded guide intent', () => {
  it('uses only finite guide, action, locale and schema values', () => {
    expect(getGuideIntentProperties('google-snake-mods', 'mod_web', 'en')).toEqual({
      guide_slug: 'google-snake-mods', action: 'mod_web', locale: 'en', schema_version: 2,
    });
    expect(getGuideIntentProperties('private/path?email=x', 'mod_web', 'en')).toBeNull();
    expect(getGuideIntentProperties('google-snake-mods', 'https://unknown.test/', 'en')).toBeNull();
    expect(getGuideIntentProperties('google-snake-mods', 'mod_web', 'unknown')).toBeNull();
  });
  it('keeps a native destination and queues one event for one activation', () => {
    trackInteraction.mockClear();
    const link = GuideIntentLink({ guideSlug: 'google-snake-mods', action: 'mod_web', locale: 'en', href: 'https://googlesnakemods.com/', children: 'Open', target: '_blank', rel: 'noopener noreferrer' });
    expect(link.type).toBe('a');
    expect(link.props.href).toBe('https://googlesnakemods.com/');
    link.props.onClick();
    expect(trackInteraction).toHaveBeenCalledTimes(1);
    expect(trackInteraction).toHaveBeenCalledWith('guide_intent_click', { guide_slug: 'google-snake-mods', action: 'mod_web', locale: 'en', schema_version: 2 });
  });
  it.each([
    ['games-to-play-when-bored', 'play_country_shape'],
    ['best-browser-games-5-minute-break', 'play_country_shape'],
    ['brainrot-games', 'play_brainrot_reflex'],
  ])('measures one navigation from %s in either language', (guideSlug, action) => {
    for (const locale of ['en', 'zh']) {
      trackInteraction.mockClear();
      const link = GuideIntentLink({ guideSlug, locale, action, href: '/games/example', clientNavigation: true, children: 'Play' });
      expect(trackInteraction).not.toHaveBeenCalled();
      link.props.onNavigate();
      expect(trackInteraction).toHaveBeenCalledExactlyOnceWith('guide_intent_click', {
        guide_slug: guideSlug, action, locale, schema_version: 2,
      }, { waitForInitialization: true });
    }
  });

  it.each(['open_daily', 'open_roblox', 'prove_practice'])('keeps early Krillion selection %s until GA is ready', action => {
    trackInteraction.mockClear();
    const link = GuideIntentLink({ guideSlug: 'krillion', locale: 'en', action, waitForInitialization: true, children: 'Play' });
    link.props.onClick();
    expect(trackInteraction).toHaveBeenCalledExactlyOnceWith('guide_intent_click', {
      guide_slug: 'krillion', action, locale: 'en', schema_version: 2,
    }, { waitForInitialization: true });
  });
  it.each(['en', 'zh'])('counts one original Big Tower publisher click in %s', locale => {
    trackInteraction.mockClear();
    const guideSlug = 'big-tower-tiny-square-walkthrough';
    const link = GuideIntentLink({
      guideSlug, locale, action: 'publisher_play', waitForInitialization: true,
      href: 'https://evilobjective.itch.io/bigtowertinysquarefree', target: '_blank', children: 'Play',
    });
    expect(trackInteraction).not.toHaveBeenCalled();
    link.props.onClick();
    expect(trackInteraction).toHaveBeenCalledExactlyOnceWith('guide_intent_click', {
      guide_slug: guideSlug, action: 'publisher_play', locale, schema_version: 2,
    }, { waitForInitialization: true });
  });
  it('does not collect events on unrelated guides', () => {
    trackInteraction.mockClear();
    GuideIntentLink({ guideSlug: 'other-guide', action: 'source_status', locale: 'en', href: '#details', children: 'Read' }).props.onClick();
    expect(trackInteraction).not.toHaveBeenCalled();
  });

  it('queues the Scopa hub event on same-tab navigation only', () => {
    trackInteraction.mockClear();
    const link = GuideIntentLink({
      guideSlug: 'scopa-card-game-rules',
      action: 'open_from_guides',
      locale: 'en',
      href: '/en/guides/scopa-card-game-rules',
      clientNavigation: true,
      children: 'Scopa',
    });
    expect(link.props.onClick).toBeUndefined();
    expect(link.props.prefetch).toBe(false);
    expect(trackInteraction).not.toHaveBeenCalled();
    link.props.onNavigate();
    expect(trackInteraction).toHaveBeenCalledExactlyOnceWith('guide_intent_click', {
      guide_slug: 'scopa-card-game-rules', action: 'open_from_guides', locale: 'en', schema_version: 2,
    }, { waitForInitialization: true });
  });

  it.each([
    ['word-chain-game-examples', 'read_guide'],
    ['word-chain-game-examples', 'practice_entry'],
    ['word-chain-game-examples', 'browse_games'],
    ['three-player-spades', 'read_guide'],
    ['three-player-spades', 'browse_games'],
    ['drive-mad-walkthrough', 'publisher_play'],
    ['drive-mad-level-tips', 'publisher_play'],
    ['apple-knight-mini-dungeons-guide', 'publisher_play'],
    ['farkle-scoring', 'score_check'],
  ])('allows the bounded %s / %s entry in both locales', (guideSlug, action) => {
    for (const locale of ['en', 'zh']) {
      expect(getGuideIntentProperties(guideSlug, action, locale)).toEqual({
        guide_slug: guideSlug, action, locale, schema_version: 2,
      });
    }
  });

  it.each([
    ['three-player-spades', 'practice_entry', 'en'],
    ['word-chain-game-examples', 'game_start', 'en'],
    ['three-player-spades', 'game_complete', 'zh'],
    ['categories-game-topics', 'browse_games', 'en'],
    ['word-chain-game-examples', 'https://unknown.test/', 'en'],
    ['word-chain-game-examples', 'practice_entry', 'en-US'],
    ['drive-mad-walkthrough', 'source_status', 'en'],
    ['big-tower-tiny-square-walkthrough', 'source_status', 'en'],
    ['big-tower-tiny-square-2-walkthrough', 'publisher_play', 'en'],
    ['apple-knight-mini-dungeons-guide', 'publisher_play', 'en-US'],
    ['farkle-scoring', 'score_check', 'en-US'],
    ['cribbage-scoring-chart', 'score_check', 'en'],
  ])('rejects unapproved entry context %s / %s / %s', (guideSlug, action, locale) => {
    expect(getGuideIntentProperties(guideSlug, action, locale)).toBeNull();
  });

  it('reports one practice entry activation without changing its native target', () => {
    trackInteraction.mockClear();
    const link = GuideIntentLink({
      guideSlug: 'word-chain-game-examples', action: 'practice_entry', locale: 'en',
      href: '#word-chain-practice', children: 'Try the eight puzzles',
    });
    expect(link.type).toBe('a');
    expect(link.props.href).toBe('#word-chain-practice');
    expect(trackInteraction).not.toHaveBeenCalled();
    link.props.onClick();
    expect(trackInteraction).toHaveBeenCalledExactlyOnceWith('guide_intent_click', {
      guide_slug: 'word-chain-game-examples', action: 'practice_entry',
      locale: 'en', schema_version: 2,
    });
  });
});

it.each([
  ['google-snake-mods', 'jump_menu'],
  ['google-snake-level-editor', 'jump_preset'],
  ['big-tower-tiny-square-walkthrough', 'jump_hazards'],
])('separates %s topics from publisher activity', (guideSlug, action) => {
  for (const locale of ['zh', 'en']) {
    trackInteraction.mockClear();
    const link = GuideIntentLink({
      guideSlug, action, locale, eventName: 'guide_topic_open',
      href: '#' + action, children: 'Jump', waitForInitialization: true,
    });
    link.props.onClick();
    expect(trackInteraction).toHaveBeenCalledExactlyOnceWith('guide_topic_open', {
      guide_slug: guideSlug, action, locale, schema_version: 2,
    }, { waitForInitialization: true });
  }
});

it('bounds OvO route signals and keeps demo completion separate from game completion', () => {
  for (const action of ['jump_level46', 'route_play', 'route_step', 'route_finish']) {
    expect(getGuideIntentProperties('ovo-walkthrough', action, 'en')).toEqual({
      guide_slug: 'ovo-walkthrough', action, locale: 'en', schema_version: 2,
    });
  }
  expect(getGuideIntentProperties('ovo-walkthrough', 'level_complete', 'en')).toBeNull();
});
