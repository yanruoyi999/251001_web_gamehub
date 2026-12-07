import { accessError, protectedResponse } from './cloudflare-preview-access.mjs';
import openNextWorker from './.open-next/worker.js';

export * from './.open-next/worker.js';

const staticPrefixes = [
  '/_next/static/', '/game-covers/', '/game-screenshots/', '/games-runtime/',
  '/guide-screenshots/', '/images/', '/og/', '/printables/',
];
const rootAssets = new Set([
  '/favicon.ico', '/favicon.png', '/favicon.svg', '/og-gamehub.svg',
  '/icon-192x192.png', '/icon-512x512.png', '/9140751f1bbe87e8c99a338470f94cbc.txt',
]);
const staticShareAliases = new Set([
  '/og/spend-bill-gates-money',
  '/og/luma-snake-3d',
]);

export default {
  async fetch(request, env, context) {
    const blocked = accessError(request, env, true);
    if (blocked) return blocked;
    const url = new URL(request.url);

    const headers = new Headers(request.headers);
    headers.delete('Authorization');
    const safeRequest = new Request(request, { headers });

    if (staticShareAliases.has(url.pathname)) url.pathname += '.png';
    if (rootAssets.has(url.pathname) || staticPrefixes.some(prefix => url.pathname.startsWith(prefix))) {
      const response = await env.ASSETS.fetch(new Request(url, safeRequest));
      return protectedResponse(response, 'opennext', request);
    }
    if (url.pathname === '/_next/image') {
      const source = url.searchParams.get('url');
      if (staticShareAliases.has(source)) url.searchParams.set('url', `${source}.png`);
    }

    const response = await openNextWorker.fetch(new Request(url, safeRequest), env, context);
    return protectedResponse(response, 'opennext', request);
  },
};
