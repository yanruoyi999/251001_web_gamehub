import { getLocalizedPath, type Locale } from '@/i18n/config';
import legacyGuideRedirects from '@/lib/games/legacy-guide-redirects.json';
import { mockGames, type MockCategory, type MockGame, type MockTag } from '@/lib/mock-games';
import { shouldPromoteGameInCollections } from '@/lib/games/quality-policy';

export const MIN_INDEXABLE_TAG_GAME_COUNT = 3;

export interface TaxonomyEntry<TItem> {
  item: TItem;
  games: MockGame[];
}

function buildTaxonomyEntries<TItem extends { slug: string }>(
  pickItems: (game: MockGame) => TItem[],
): TaxonomyEntry<TItem>[] {
  const entries = new Map<string, TaxonomyEntry<TItem>>();

  for (const game of mockGames.filter((item) => shouldPromoteGameInCollections(item))) {
    for (const item of pickItems(game)) {
      const existing = entries.get(item.slug);
      if (existing) {
        existing.games.push(game);
      } else {
        entries.set(item.slug, { item, games: [game] });
      }
    }
  }

  return Array.from(entries.values()).sort((left, right) =>
    left.item.slug.localeCompare(right.item.slug),
  );
}

export function getCategoryEntries(): TaxonomyEntry<MockCategory>[] {
  return buildTaxonomyEntries((game) => game.categories);
}

export function getTagEntries(): TaxonomyEntry<MockTag>[] {
  return buildTaxonomyEntries((game) => game.tags);
}

export function getCategoryEntry(slug: string): TaxonomyEntry<MockCategory> | undefined {
  const normalized = slug.trim().toLowerCase();
  return getCategoryEntries().find((entry) => entry.item.slug === normalized);
}

export function getTagEntry(slug: string): TaxonomyEntry<MockTag> | undefined {
  const normalized = slug.trim().toLowerCase();
  return getTagEntries().find((entry) => entry.item.slug === normalized);
}

export function shouldIndexTagEntry(entry: TaxonomyEntry<MockTag>) {
  return entry.games.length >= MIN_INDEXABLE_TAG_GAME_COUNT;
}

export function getTaxonomyGameLink(locale: Locale, slug: string) {
  if (Object.hasOwn(legacyGuideRedirects, slug)) {
    const guide = legacyGuideRedirects[slug as keyof typeof legacyGuideRedirects];
    return {
      href: getLocalizedPath(locale, `/guides/${guide}`),
      label: locale === 'zh' ? '查看攻略' : 'Read the guide',
    };
  }
  return {
    href: getLocalizedPath(locale, `/games/${slug}`),
    label: locale === 'zh' ? '打开游戏详情' : 'Open game details',
  };
}

export function pickLocalizedLabel(
  locale: string,
  primary?: string | null,
  english?: string | null,
): string {
  return locale === 'en'
    ? english?.trim() || primary?.trim() || ''
    : primary?.trim() || english?.trim() || '';
}
