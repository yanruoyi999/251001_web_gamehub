import { mockGames } from '@/lib/mock-games';
import { getGameCover } from '@/lib/games/cover-art';
import { getOriginalExperimentPage, ORIGINAL_EXPERIMENT_PAGE_SUMMARIES } from '@/lib/games/luma-original-experiment-pages';
import { shouldPromoteGameInCollections } from '@/lib/games/quality-policy';
import { sanitizeSearchQuery, validatePagination } from '@/lib/utils/validation';

export interface FallbackSearchOptions {
  query: string;
  page?: number;
  limit?: number;
}

type MockGame = (typeof mockGames)[number];
type SearchableGame = Pick<MockGame,
  'id' | 'title' | 'titleEn' | 'slug' | 'description' | 'descriptionEn' | 'categories' | 'tags' |
  'featured' | 'isNew' | 'isHot'
> & {
  aliases?: string[];
  developerName: string | null;
  thumbnailUrl: string | null;
};

const catalogueGames = mockGames.filter(shouldPromoteGameInCollections);
const catalogueSlugs = new Set(catalogueGames.map(({ slug }) => slug));
const originalGames = ORIGINAL_EXPERIMENT_PAGE_SUMMARIES.flatMap((page, index): SearchableGame[] => {
  if (page.pageType !== 'game' || !('indexable' in page && page.indexable) || catalogueSlugs.has(page.slug)) {
    return [];
  }

  const { locales: { en, zh } } = getOriginalExperimentPage(page.slug, 'en');
  return [{
    // Search links use the slug. Negative IDs keep result keys distinct from catalogue IDs.
    id: -(index + 1),
    slug: page.slug,
    title: zh.title,
    titleEn: en.title,
    description: zh.metaDescription,
    descriptionEn: en.metaDescription,
    aliases: [page.keyword, ...en.keywords, ...zh.keywords],
    thumbnailUrl: getGameCover(page.slug) ?? null,
    categories: [],
    tags: [],
    developerName: null,
    featured: false,
    isHot: false,
    isNew: false,
  }];
});
const searchableGames: SearchableGame[] = [...catalogueGames, ...originalGames];

function normalizeText(value: string | null | undefined) {
  return (value ?? '').toLowerCase();
}

function buildSearchCorpus(game: SearchableGame) {
  const title = normalizeText([game.title, game.titleEn].filter(Boolean).join(' '));
  const description = normalizeText([game.description, game.descriptionEn].filter(Boolean).join(' '));
  const taxonomy = normalizeText([
    ...(game.aliases ?? []),
    ...game.categories.map((category) => `${category.name} ${category.nameEn}`),
    ...game.tags.map((tag) => `${tag.name} ${tag.nameEn}`),
  ].join(' '));
  const developer = normalizeText(game.developerName);

  return {
    title,
    description,
    taxonomy,
    developer,
    all: [title, description, taxonomy, developer].filter(Boolean).join(' '),
  };
}

function scoreGame(game: SearchableGame, normalizedQuery: string, tokens: string[]) {
  const corpus = buildSearchCorpus(game);

  if (!tokens.every((token) => corpus.all.includes(token))) {
    return 0;
  }

  let score = 0;

  if (corpus.title === normalizedQuery) score += 100;
  if (corpus.title.includes(normalizedQuery)) score += 60;
  if (corpus.taxonomy.includes(normalizedQuery)) score += 24;
  if (corpus.description.includes(normalizedQuery)) score += 12;
  if (corpus.developer.includes(normalizedQuery)) score += 8;

  for (const token of tokens) {
    if (corpus.title.includes(token)) score += 12;
    if (corpus.taxonomy.includes(token)) score += 7;
    if (corpus.description.includes(token)) score += 3;
    if (corpus.developer.includes(token)) score += 2;
  }

  if (game.featured) score += 4;
  if (game.isHot) score += 3;
  if (game.isNew) score += 1;

  return score;
}

export function searchFallbackGames({ query, page = 1, limit = 20 }: FallbackSearchOptions) {
  const normalizedQuery = sanitizeSearchQuery(query).toLowerCase();
  const tokens = normalizedQuery.split(' ').filter(Boolean);
  const { page: safePage, limit: safeLimit } = validatePagination(page, limit);

  if (!normalizedQuery || tokens.length === 0) {
    return { games: [], total: 0, page: safePage, limit: safeLimit, source: 'fallback' as const };
  }

  const rows = searchableGames
    .map((game) => ({ game, score: scoreGame(game, normalizedQuery, tokens) }))
    .filter(({ score }) => score > 0)
    .sort((a, b) =>
      b.score - a.score ||
      Number(b.game.isHot) - Number(a.game.isHot) ||
      Number(b.game.featured) - Number(a.game.featured) ||
      a.game.title.localeCompare(b.game.title),
    )
    .map(({ game }) => ({
      id: game.id,
      title: game.title,
      titleEn: game.titleEn,
      slug: game.slug,
      status: 'active',
      thumbnailUrl: game.thumbnailUrl,
      isNew: game.isNew,
      isHot: game.isHot,
    }));

  const total = rows.length;
  const totalPages = Math.max(1, Math.ceil(total / safeLimit));
  const currentPage = Math.min(safePage, totalPages);
  const offset = (currentPage - 1) * safeLimit;

  return {
    matchedSlugs: rows.map(row => row.slug),
    games: rows.slice(offset, offset + safeLimit),
    total,
    page: currentPage,
    limit: safeLimit,
    source: 'fallback' as const,
  };
}
