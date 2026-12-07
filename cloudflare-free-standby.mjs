import { accessError, protectedResponse } from './cloudflare-preview-access.mjs';
import { standbyHost } from './cloudflare-free-standby-routes.mjs';
import { serveSnapshot } from './cloudflare-snapshot.mjs';
import pages from './.open-next/free-standby-assets/_standby-snapshot/manifest.json';

export default {
  async fetch(request, env) {
    const blocked = accessError(request, env, true, standbyHost);
    if (blocked) return blocked;
    return serveSnapshot(request, env, pages)
      ?? protectedResponse(new Response(request.method === 'HEAD' ? null : 'This route is unavailable in the static standby preview.', { status: 503 }), 'static-standby', request);
  },
};
