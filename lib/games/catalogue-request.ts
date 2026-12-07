import { sanitizeSearchQuery, validatePagination } from '@/lib/utils/validation';
import type { ListGamesOptions } from '@/services/game.service';

function parseInteger(value: string | null) {
  if (!value) return undefined;
  const parsed = Number(value);
  return Number.isInteger(parsed) ? parsed : undefined;
}

function parseSortBy(value: string | null): ListGamesOptions['sortBy'] {
  if (value === 'publishedAt' || value === 'playCount' || value === 'averageRating' || value === 'title') return value;
}

function parseStatus(value: string | null): ListGamesOptions['status'] {
  if (value === 'active' || value === 'inactive' || value === 'pending' || value === 'all') return value;
}

function parseBoolean(value: string | null) {
  if (value === 'true') return true;
  if (value === 'false') return false;
}

function pagination(params: URLSearchParams) {
  return validatePagination(parseInteger(params.get('page')), parseInteger(params.get('limit')));
}

export function parseCatalogueRequest(params: URLSearchParams, isAdmin = false): ListGamesOptions {
  const { page, limit } = pagination(params);
  const sortOrder = params.get('sortOrder');
  return {
    page,
    limit,
    status: isAdmin ? parseStatus(params.get('status')) : 'active',
    publicCatalogue: !isAdmin,
    categoryId: parseInteger(params.get('categoryId')),
    tagId: parseInteger(params.get('tagId')),
    search: sanitizeSearchQuery(params.get('search') ?? '') || undefined,
    sortBy: parseSortBy(params.get('sortBy')),
    sortOrder: sortOrder === 'asc' || sortOrder === 'desc' ? sortOrder : undefined,
    featured: parseBoolean(params.get('featured')),
    isNew: parseBoolean(params.get('isNew')),
    isHot: parseBoolean(params.get('isHot')),
    onlyFavorites: params.get('favoritesOnly') === 'true',
    favoriteGameIds: [],
  };
}

export function parseSearchRequest(params: URLSearchParams) {
  const { page, limit } = pagination(params);
  const query = sanitizeSearchQuery(params.get('q') ?? params.get('query') ?? '');
  return { query, page, limit };
}
