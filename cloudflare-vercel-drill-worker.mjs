import { accessError, protectedResponse } from './cloudflare-preview-access.mjs';

const vercelDrillOrigin = 'https://luma-failover-drill.lumagamehub.com';

function vercelRequest(request) {
  const { pathname, search } = new URL(request.url);
  const upstream = new URL(vercelDrillOrigin);
  upstream.pathname = pathname;
  upstream.search = search;
  const headers = new Headers();
  for (const key of ['accept', 'accept-language', 'dnt', 'sec-gpc', 'user-agent']) {
    const value = request.headers.get(key);
    if (value) headers.set(key, value);
  }
  return new Request(upstream, { method: request.method, headers, redirect: 'manual' });
}

export default {
  async fetch(request, env) {
    const blocked = accessError(request, env, false, env.LUMA_DRILL_HOST);
    if (blocked) return blocked;
    const response = await fetch(vercelRequest(request), { cf: { cacheTtl: 0 } });
    return protectedResponse(response, 'vercel-drill-origin', request);
  },
};
