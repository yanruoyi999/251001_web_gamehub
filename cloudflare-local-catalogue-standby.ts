import { accessError, protectedResponse } from './cloudflare-preview-access.mjs';
import { serveLocalCatalogueApi } from './lib/games/local-catalogue-http';

const previewHost = 'luma-local-catalogue-standby-20261207.yanruoyi999.workers.dev';

const worker = {
  fetch(request: Request, env: { LUMA_PREVIEW_PASSWORD: string }) {
    const blocked = accessError(request, env, true, previewHost);
    if (blocked) return blocked;

    const response = serveLocalCatalogueApi(request) ?? new Response(null, { status: 404 });
    return protectedResponse(response, 'edge-local-catalogue', request);
  },
};

export default worker;
