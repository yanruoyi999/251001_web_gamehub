import openNextWorker from './.open-next/worker.js';
import { serveSnapshot } from './cloudflare-snapshot.mjs';
import pages from './.open-next/production-candidate-assets/_standby-snapshot/manifest.json';
import { serveLocalCatalogueApi } from './lib/games/local-catalogue-http';

export * from './.open-next/worker.js';

const canonicalHost = 'www.lumagamehub.com';

export default {
  async fetch(request, env, context) {
    const url = new URL(request.url);
    if (url.hostname === 'lumagamehub.com') {
      url.hostname = canonicalHost;
      url.protocol = 'https:';
      url.port = '';
      return Response.redirect(url, 308);
    }
    if (url.hostname !== canonicalHost) return new Response(null, { status: 404 });

    if (request.method === 'GET' || request.method === 'HEAD') {
      const snapshot = await serveSnapshot(request, env, pages, { preview: false });
      if (snapshot) return snapshot;
      if (env.GAME_CATALOG_MODE === 'local') {
        const response = serveLocalCatalogueApi(request);
        if (response) return response;
      }
    }
    return openNextWorker.fetch(request, env, context);
  },
};
