import { timingSafeEqual } from 'node:crypto';

const previewHost = 'luma-opennext-standby-20261207.yanruoyi999.workers.dev';

function isAuthorized(request, password) {
  if (!password) return false;
  const actual = Buffer.from(request.headers.get('Authorization') ?? '');
  const expected = Buffer.from(`Basic ${Buffer.from(`luma:${password}`).toString('base64')}`);
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

export function protectedResponse(response, mode, request) {
  const headers = new Headers(response.headers);
  const originalCachePolicy = headers.get('cache-control');
  if (originalCachePolicy) headers.set('x-luma-origin-cache-control', originalCachePolicy);
  headers.set('X-Robots-Tag', 'noindex, nofollow');
  headers.set('Cache-Control', 'private, no-store');
  headers.set('X-Luma-Serving-Mode', mode);
  if (request.cf?.colo) headers.set('X-Luma-Colo', request.cf.colo);
  return new Response(response.body, { status: response.status, headers });
}

export function accessError(request, env, allowLocal = false, expectedHost = previewHost) {
  const { hostname } = new URL(request.url);
  if (hostname !== expectedHost && !(allowLocal && hostname === '127.0.0.1')) {
    return protectedResponse(new Response('Unknown preview host', { status: 404 }), 'guard', request);
  }
  if (!isAuthorized(request, env.LUMA_PREVIEW_PASSWORD)) {
    const response = new Response('Preview credentials required', {
      status: 401,
      headers: { 'WWW-Authenticate': 'Basic realm="Luma standby preview"' },
    });
    return protectedResponse(response, 'guard', request);
  }
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return protectedResponse(new Response('Read-only preview', { status: 405 }), 'guard', request);
  }
  return null;
}
