import { accessError, protectedResponse } from './cloudflare-preview-access.mjs';
import { publicAsset, standbyHost, snapshot } from './cloudflare-free-standby-routes.mjs';
import pages from './.open-next/free-standby-pages.json';
import { cloudflarePvuvDefaultResponse } from './lib/analytics/pvuv-default';

function reply(request, body, status, headers) {
  return protectedResponse(
    new Response(request.method === 'HEAD' ? null : body, { status, headers }),
    'static-standby',
    request,
  );
}

async function serveAsset(request, env, pathname, pageHeaders) {
  const assetUrl = new URL(pathname, 'https://assets.local');
  const response = await env.ASSETS.fetch(new Request(assetUrl, {
    method: request.method,
    headers: { 'Accept-Encoding': request.headers.get('Accept-Encoding') ?? '' },
  }));
  if (!pageHeaders || !response.ok) return protectedResponse(response, 'static-standby', request);

  const headers = new Headers(response.headers);
  for (const [name, value] of Object.entries(pageHeaders)) headers.set(name, value);
  return protectedResponse(new Response(response.body, { status: response.status, headers }), 'static-standby', request);
}

export function serveSnapshot(request, env) {
  const { pathname, searchParams } = new URL(request.url);
  if (pathname === '/robots.txt') {
    return reply(request, 'User-agent: *\nDisallow: /\n', 200, { 'Content-Type': 'text/plain' });
  }
  if (pathname === '/api/pvuv-default') {
    const response = cloudflarePvuvDefaultResponse(request, false);
    if (request.method === 'HEAD') return reply(request, null, response.status, response.headers);
    return protectedResponse(response, 'static-standby', request);
  }

  if (pathname === '/_next/image') {
    const source = searchParams.get('url') ?? '';
    if (publicAsset(source) && /^\/(game-covers|game-screenshots|guide-screenshots|images|og)\//.test(source)) {
      return serveAsset(request, env, source.endsWith('/luma-snake-3d') || source.endsWith('/spend-bill-gates-money') ? source + '.png' : source);
    }
  }
  if (publicAsset(pathname)) {
    const source = pathname === '/og/spend-bill-gates-money' || pathname === '/og/luma-snake-3d' ? pathname + '.png' : pathname;
    return serveAsset(request, env, source);
  }
  if (pathname.startsWith(snapshot)) {
    return reply(request, 'Unknown preview path', 404);
  }

  const rsc = request.headers.get('RSC') === '1';
  if (rsc) searchParams.delete('_rsc');
  searchParams.sort();
  const query = searchParams.toString();
  const route = query ? pathname + '?' + query : pathname;
  const page = Object.hasOwn(pages, route) ? pages[route] : null;
  if (!page) return null;
  if (page.redirect) {
    return reply(request, null, page.redirect.status, { Location: page.redirect.location });
  }

  return serveAsset(request, env, snapshot + page.file + (rsc ? '.rsc' : '.html'), {
    'Content-Type': rsc ? 'text/x-component' : 'text/html; charset=utf-8',
    'Content-Language': page.locale,
    'Vary': 'RSC, Next-Router-State-Tree, Next-Router-Prefetch, Accept-Encoding',
  });
}

export default {
  async fetch(request, env) {
    const blocked = accessError(request, env, true, standbyHost);
    if (blocked) return blocked;
    return serveSnapshot(request, env)
      ?? reply(request, 'This route is unavailable in the static standby preview.', 503);
  },
};
