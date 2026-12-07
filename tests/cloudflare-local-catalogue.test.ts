import { afterEach, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { GET as games } from '@/app/api/games/route';
import { GET as search } from '@/app/api/search/route';
import { GET as saved } from '@/app/api/games/saved/route';
import { serveLocalCatalogueApi } from '@/lib/games/local-catalogue-http';
import { gamesPageRequest, parseGamesPageFilters } from '@/lib/games/games-page-filters';
import { snapshotQuery } from '../cloudflare-free-standby-routes.mjs';

afterEach(() => vi.unstubAllEnvs());

it.each([
  ['/api/games?page=2&categoryId=1006&isHot=1', games],
  ['/api/search?query=snake&limit=4', search],
  ['/api/search', search],
  ['/api/games/saved?slugs=pitty-pat,pitty-pat,nosuchslug', saved],
] as const)('matches the local Next.js response for %s', async (path, handler) => {
  vi.stubEnv('GAME_CATALOG_MODE', 'local');
  const request = new NextRequest(`https://www.lumagamehub.com${path}`);
  const expected = await handler(request);
  const actual = serveLocalCatalogueApi(request);

  expect(actual?.status).toBe(expected.status);
  expect(actual?.headers.get('cache-control')).toBe(expected.headers.get('cache-control'));
  expect(await actual?.json()).toEqual(await expected.json());
});

it('only handles the catalogue read endpoints', () => {
  expect(serveLocalCatalogueApi(new Request('https://www.lumagamehub.com/api/games', { method: 'POST' }))).toBeUndefined();
  expect(serveLocalCatalogueApi(new Request('https://www.lumagamehub.com/api/favorites'))).toBeUndefined();
});

it('keeps the catalogue HTML filter semantics when requesting the same results at the edge', async () => {
  const filters = parseGamesPageFilters(new URLSearchParams('page=2&search=snake&isHot=1&sortBy=title'), false);
  const endpoint = gamesPageRequest(filters);
  expect(endpoint).toBe('/api/games?page=2&search=snake&isHot=true&limit=12');

  vi.stubEnv('GAME_CATALOG_MODE', 'local');
  const request = new NextRequest('https://www.lumagamehub.com' + endpoint);
  expect(await serveLocalCatalogueApi(request)?.json()).toEqual(await (await games(request)).json());
});

it('uses the prerendered first page for default and unsupported filters', () => {
  const filters = parseGamesPageFilters(new URLSearchParams('page=-1&categoryId=0&featured=false&sortBy=title'), false);
  expect(gamesPageRequest(filters)).toBeNull();
});

it('ignores attribution for snapshot lookup and retains it in the incoming URL', () => {
  const query = new URLSearchParams('utm_source=example&categoryId=7&gclid=value');
  expect(snapshotQuery(query)).toBe('categoryId=7');
  expect(query.get('utm_source')).toBe('example');
});
