import openNextWorker from './.open-next/worker.js';

export * from './.open-next/worker.js';

const staticShareAliases = new Set([
  '/og/spend-bill-gates-money',
  '/og/luma-snake-3d',
]);

export default {
  fetch(request, env, context) {
    const url = new URL(request.url);

    // Workers Static Assets resolves the PNG itself, without the Next.js rewrite.
    if (staticShareAliases.has(url.pathname)) {
      url.pathname += '.png';
      return env.ASSETS.fetch(new Request(url, request));
    }

    // OpenNext's image handler reads the optimizer's source from Static Assets.
    if (url.pathname === '/_next/image') {
      const source = url.searchParams.get('url');
      if (staticShareAliases.has(source)) {
        url.searchParams.set('url', `${source}.png`);
        request = new Request(url, request);
      }
    }

    return openNextWorker.fetch(request, env, context);
  },
};
