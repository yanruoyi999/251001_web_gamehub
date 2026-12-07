import openNextWorker from './.open-next/worker.js';
import { serveSnapshot } from './cloudflare-snapshot.mjs';
import { accessError, protectedResponse } from './cloudflare-preview-access.mjs';
import pages from './.open-next/production-candidate-assets/_standby-snapshot/manifest.json';
import { serveLocalCatalogueApi } from './lib/games/local-catalogue-http';

export * from './.open-next/worker.js';

const canonicalHost = 'www.lumagamehub.com';

export default {
  async fetch(request, env, context) {
    const url = new URL(request.url);
    const previewHost = env.LUMA_CI_PREVIEW_HOST;
    const preview = Boolean(previewHost);
    if (preview) {
      const blocked = accessError(request, env, false, previewHost);
      if (blocked) return blocked;
    } else if (url.hostname === 'lumagamehub.com') {
      url.hostname = canonicalHost;
      url.protocol = 'https:';
      url.port = '';
      return Response.redirect(url, 308);
    } else if (url.hostname !== canonicalHost) {
      return new Response(null, { status: 404 });
    }

    if (request.method === 'GET' || request.method === 'HEAD') {
      if (url.pathname === '/.well-known/luma-release' && /^[a-f0-9]{40}$/.test(env.LUMA_RELEASE_SHA ?? '')) {
        return new Response(request.method === 'GET' ? `${env.LUMA_RELEASE_SHA}\n` : null, {
          headers: {
            'Content-Type': 'text/plain; charset=utf-8',
            'Cache-Control': 'no-store',
            'X-Robots-Tag': 'noindex, nofollow',
          },
        });
      }
      const snapshot = await serveSnapshot(request, env, pages, { preview, hasSitemap: true });
      if (snapshot) return snapshot;
      if (env.GAME_CATALOG_MODE === 'local') {
        const response = serveLocalCatalogueApi(request);
        if (response) return preview ? protectedResponse(response, 'edge-local-catalogue', request) : response;
      }
    }
    if (!preview) return openNextWorker.fetch(request, env, context);
    const headers = new Headers(request.headers);
    headers.delete('Authorization');
    const response = await openNextWorker.fetch(new Request(request, { headers }), env, context);
    return protectedResponse(response, 'ci-opennext', request);
  },
};
