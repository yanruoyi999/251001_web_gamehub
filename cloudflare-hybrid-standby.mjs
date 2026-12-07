import openNextWorker from './.open-next/worker.js';
import { accessError, protectedResponse } from './cloudflare-preview-access.mjs';
import { serveSnapshot } from './cloudflare-snapshot.mjs';
import pages from './.open-next/hybrid-standby-assets/_standby-snapshot/manifest.json';
import { hybridHost } from './cloudflare-free-standby-routes.mjs';
import { serveLocalCatalogueApi } from './lib/games/local-catalogue-http';

export * from './.open-next/worker.js';

const dynamicRoutes = /^(?:(?:\/en)?\/(?:games|game|guides|search)(?:\/|$)|\/api\/|\/sitemap\.xml$|\/_next\/image$)/;

export default {
  async fetch(request, env, context) {
    const blocked = accessError(request, env, true, hybridHost);
    if (blocked) return blocked;

    const staticResponse = await serveSnapshot(request, env, pages);
    if (staticResponse) return staticResponse;

    if (env.GAME_CATALOG_MODE === 'local') {
      const catalogueResponse = serveLocalCatalogueApi(request);
      if (catalogueResponse) return protectedResponse(catalogueResponse, 'edge-local-catalogue', request);
    }

    const url = new URL(request.url);
    if (!dynamicRoutes.test(url.pathname)) {
      return protectedResponse(new Response(null, { status: 404 }), 'hybrid-route', request);
    }

    const headers = new Headers(request.headers);
    headers.delete('Authorization');
    headers.delete('x-vercel-ip-country');
    const response = await openNextWorker.fetch(new Request(request, { headers }), env, context);
    return protectedResponse(response, 'hybrid-opennext', request);
  },
};
