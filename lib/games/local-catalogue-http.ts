import { parseCatalogueRequest, parseSearchRequest } from '@/lib/games/catalogue-request';
import { listFallbackGames } from '@/lib/games/fallback-list';
import { searchFallbackGames } from '@/lib/games/fallback-search';
import { getRequestedSavedGameSummaries } from '@/lib/retention/saved-games';

export function serveLocalCatalogueApi(request: Request): Response | undefined {
  if (request.method !== 'GET') return undefined;

  const { pathname, searchParams } = new URL(request.url);
  switch (pathname) {
    case '/api/games':
      return Response.json({ ...listFallbackGames(parseCatalogueRequest(searchParams)), degraded: false });
    case '/api/search': {
      const options = parseSearchRequest(searchParams);
      if (!options.query) return Response.json({ error: 'q (query) is required' }, { status: 400 });
      return Response.json(searchFallbackGames(options));
    }
    case '/api/games/saved':
      return Response.json({ games: getRequestedSavedGameSummaries(searchParams.get('slugs')), source: 'local' }, {
        headers: { 'Cache-Control': 'no-store' },
      });
    default:
      return undefined;
  }
}
