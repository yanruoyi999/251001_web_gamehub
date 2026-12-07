import { accessError, protectedResponse } from './cloudflare-preview-access.mjs';
import { publicAsset, standbyHost, snapshot } from './cloudflare-free-standby-routes.mjs';
import pages from './.open-next/free-standby-pages.json';
import { cloudflarePvuvDefaultResponse } from './lib/analytics/pvuv-default';

async function serveAsset(request, env, finish, pathname, pageHeaders) {
  const assetUrl = new URL(pathname, 'https://assets.local');
  const response = await env.ASSETS.fetch(new Request(assetUrl, {
    method: request.method,
    headers: { 'Accept-Encoding': request.headers.get('Accept-Encoding') ?? '' },
  }));
  if (!pageHeaders || !response.ok) return finish(response);

  const headers = new Headers(response.headers);
  for (const [name, value] of Object.entries(pageHeaders)) headers.set(name, value);
  return finish(new Response(response.body, { status: response.status, headers }));
}

export function serveSnapshot(request, env, { preview = true } = {}) {
  const finish = response => preview ? protectedResponse(response, 'static-standby', request) : response;
  const reply = (body, status, headers) => finish(
    new Response(request.method === 'HEAD' ? null : body, { status, headers }),
  );
  const { pathname, searchParams } = new URL(request.url);
  if (preview && pathname === '/robots.txt') {
    return reply('User-agent: *\nDisallow: /\n', 200, { 'Content-Type': 'text/plain' });
  }
  if (!preview && (pathname === '/robots.txt' || pathname === '/sitemap.xml')) {
    const type = pathname === '/robots.txt' ? 'text/plain; charset=utf-8' : 'application/xml; charset=utf-8';
    return serveAsset(request, env, finish, pathname, { 'Content-Type': type });
  }
  if (pathname === '/api/pvuv-default') {
    const response = cloudflarePvuvDefaultResponse(request, !preview);
    if (request.method === 'HEAD') return reply(null, response.status, response.headers);
    return finish(response);
  }

  if (pathname === '/_next/image') {
    const source = searchParams.get('url') ?? '';
    if (publicAsset(source) && /^\/(game-covers|game-screenshots|guide-screenshots|images|og)\//.test(source)) {
      return serveAsset(request, env, finish, source.endsWith('/luma-snake-3d') || source.endsWith('/spend-bill-gates-money') ? source + '.png' : source);
    }
  }
  if (publicAsset(pathname)) {
    const source = pathname === '/og/spend-bill-gates-money' || pathname === '/og/luma-snake-3d' ? pathname + '.png' : pathname;
    return serveAsset(request, env, finish, source);
  }
  if (pathname.startsWith(snapshot)) {
    return reply('Not found', 404);
  }

  const rsc = request.headers.get('RSC') === '1';
  if (rsc) searchParams.delete('_rsc');
  searchParams.sort();
  const browseShell = env.EDGE_BROWSE_SHELL === '1' && Object.hasOwn(pages, pathname) && pages[pathname].edgeBrowse;
  const query = browseShell ? '' : searchParams.toString();
  const route = query ? pathname + '?' + query : pathname;
  const page = Object.hasOwn(pages, route) ? pages[route] : null;
  if (!page) return null;
  if (page.redirect) {
    return reply(null, page.redirect.status, { Location: page.redirect.location });
  }

  const file = snapshot + page.file + (rsc ? '.rsc' : '.html');
  return serveAsset(request, env, finish, file, {
    'Content-Type': rsc ? 'text/x-component' : 'text/html; charset=utf-8',
    'Content-Language': page.locale,
    'Vary': 'RSC, Next-Router-State-Tree, Next-Router-Prefetch, Accept-Encoding',
    ...(!preview && { 'Cache-Control': 'public, max-age=0, must-revalidate' }),
  });
}

export default {
  async fetch(request, env) {
    const blocked = accessError(request, env, true, standbyHost);
    if (blocked) return blocked;
    return serveSnapshot(request, env)
      ?? protectedResponse(new Response(request.method === 'HEAD' ? null : 'This route is unavailable in the static standby preview.', { status: 503 }), 'static-standby', request);
  },
};
