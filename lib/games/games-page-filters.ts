export const GAME_SORT_OPTIONS = ['publishedAt', 'playCount', 'averageRating', 'title'] as const;

function positiveId(value: string | null) {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : undefined;
}

export function parseGamesPageFilters(params: Pick<URLSearchParams, 'get'>, showCommunityMetrics: boolean) {
  const requestedSort = params.get('sortBy');
  const sortBy = showCommunityMetrics
    ? GAME_SORT_OPTIONS.find(option => option === requestedSort)
    : undefined;
  const requestedOrder = params.get('sortOrder');
  const sortOrder: 'asc' | 'desc' = requestedOrder === 'asc' || requestedOrder === 'desc'
    ? requestedOrder
    : sortBy === 'title' ? 'asc' : 'desc';

  return {
    page: positiveId(params.get('page')),
    categoryId: positiveId(params.get('categoryId')),
    tagId: positiveId(params.get('tagId')),
    search: params.get('search') ?? '',
    showNew: params.get('isNew') === '1',
    showHot: params.get('isHot') === '1',
    showFeatured: params.get('featured') === '1',
    sortBy,
    sortOrder,
  };
}

export type GamesPageFilters = ReturnType<typeof parseGamesPageFilters>;

export function gamesPageRequest(filters: GamesPageFilters): string | null {
  const params = new URLSearchParams();
  if (filters.page && filters.page > 1) params.set('page', String(filters.page));
  if (filters.categoryId) params.set('categoryId', String(filters.categoryId));
  if (filters.tagId) params.set('tagId', String(filters.tagId));
  if (filters.search.trim()) params.set('search', filters.search.trim());
  if (filters.showNew) params.set('isNew', 'true');
  if (filters.showHot) params.set('isHot', 'true');
  if (filters.showFeatured) params.set('featured', 'true');
  if (filters.sortBy) params.set('sortBy', filters.sortBy);
  if (filters.sortOrder === 'asc' || filters.sortBy) params.set('sortOrder', filters.sortOrder);
  if (!params.size) return null;

  params.set('limit', '12');
  return '/api/games?' + params;
}
