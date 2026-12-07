import { access, copyFile, cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { assetDirectories, hybridHost, rootAssets, snapshot, standbyHost } from '../cloudflare-free-standby-routes.mjs';

const application = '.next/server/app';
const sourceAssets = '.open-next/assets';
const [, , modeOrPlan, configuredPlan] = process.argv;
const hybrid = modeOrPlan === '--hybrid';
const production = modeOrPlan === '--production';
const output = production
  ? '.open-next/production-candidate-assets'
  : hybrid ? '.open-next/hybrid-standby-assets' : '.open-next/free-standby-assets';
const pageOutput = join(output, snapshot);
const pilotRoutes = [
  '/', '/en', '/games/2-player-unblocked', '/en/games/2-player-unblocked',
  '/en/games/pitty-pat', '/en/games/spend-bill-gates-money',
  '/en/guides/google-snake-mods', '/en/guides/best-free-iphone-games',
  '/guides/google-snake-mods', '/guides/best-free-iphone-games',
  '/games/rolling-ball', '/games/solitaire', '/games/tag/exploration',
  '/guides/booray-card-game-rules', '/guides/euchre-strategy', '/guides/games-like-ovo',
  '/guides/keyboard-only-browser-games', '/guides/ovo-walkthrough', '/guides/quick-play-guide',
  '/guides/robby-cross-the-road-for-brainrot-guide', '/guides/stuttgarter-meaning',
  '/guides/word-chain-game-examples',
];
const planFile = hybrid || production ? configuredPlan : modeOrPlan;
if ((hybrid || production) && !planFile) throw new Error('Pass the route plan after the build mode');
const plan = planFile
  ? JSON.parse(await readFile(planFile, 'utf8'))
  : pilotRoutes.map(path => ({ path }));
const publicOrigin = 'https://www.lumagamehub.com';
const renderOrigin = process.env.LUMA_RELEASE_RENDER_ORIGIN ?? 'http://127.0.0.1:3285';
const knownRoutes = new Set();

async function renderPage(route, locale) {
  const renderPath = locale === 'zh' ? '/zh' + (route.pathname === '/' ? '' : route.pathname) : route.pathname;
  const url = new URL(renderPath + route.search, renderOrigin);
  const html = await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(15000) });
  if (!html.ok || !html.headers.get('Content-Type')?.startsWith('text/html')) {
    throw new Error(`HTML render returned ${html.status}`);
  }
  const content = await html.text();
  url.searchParams.set('_rsc', 'standby');
  const rsc = await fetch(url, {
    headers: { RSC: '1' },
    redirect: 'manual',
    signal: AbortSignal.timeout(15000),
  });
  if (!rsc.ok || !rsc.headers.get('Content-Type')?.startsWith('text/x-component')) {
    throw new Error(`RSC render returned ${rsc.status}`);
  }
  return [content, Buffer.from(await rsc.arrayBuffer())];
}

await access(join(sourceAssets, '_next/static'));
await rm(output, { force: true, recursive: true });
await mkdir(pageOutput, { recursive: true });
for (const name of [...assetDirectories, ...rootAssets]) {
  await cp(join(sourceAssets, name), join(output, name), { recursive: true });
}
if (hybrid || production) await cp(join(sourceAssets, 'BUILD_ID'), join(output, 'BUILD_ID'));

const headers = await readFile(join(sourceAssets, '_headers'), 'utf8');
const fullPreviewOrigin = 'https://luma-opennext-standby-20261207.yanruoyi999.workers.dev';
if (!production && !headers.includes(fullPreviewOrigin)) throw new Error('Generate the source preview headers before exporting');
const host = hybrid ? hybridHost : standbyHost;
const targetHeaders = production
  ? headers.replaceAll(' ' + fullPreviewOrigin, '')
  : headers.replaceAll(fullPreviewOrigin, 'https://' + host);
await writeFile(join(output, '_headers'), targetHeaders);

if (production) {
  for (const name of ['robots.txt', 'sitemap.xml']) {
    const response = await fetch(new URL('/' + name, renderOrigin), {
      redirect: 'manual', signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) throw new Error(`Cannot capture production ${name}: HTTP ${response.status}`);
    await writeFile(join(output, name), Buffer.from(await response.arrayBuffer()));
  }
}

const pages = Object.create(null);
const missing = [];
const rendered = [];
for (const row of plan) {
  const { path, redirect } = row;
  const route = new URL(path, publicOrigin);
  route.searchParams.sort();
  const key = route.pathname + route.search;
  const isGameFilter = route.pathname === '/en/games' && /^\?categoryId=[0-9]+$/.test(route.search);
  if (route.origin !== publicOrigin || route.hash || key !== path || knownRoutes.has(key)
      || !/^\/[a-z0-9/-]*$/.test(route.pathname) || (route.search && !isGameFilter)) {
    throw new Error('Unexpected snapshot path ' + path);
  }
  knownRoutes.add(key);
  if (redirect) {
    if (![301, 308].includes(redirect.status) || !/^\/(en\/)?guides\/[a-z0-9-]+$/.test(redirect.location)) {
      throw new Error('Unexpected standby redirect at ' + path);
    }
    pages[key] = { redirect };
    continue;
  }
  const locale = route.pathname === '/en' || route.pathname.startsWith('/en/') ? 'en' : 'zh';
  const source = join(application, locale === 'en' ? route.pathname : route.pathname === '/' ? 'zh' : 'zh' + route.pathname);
  const inputs = [source + '.html', source + '.rsc'];
  let html;
  let flight;
  try {
    if (route.search) throw Object.assign(new Error('Query requires a separate render'), { code: 'ENOENT' });
    [html, flight] = await Promise.all([readFile(inputs[0], 'utf8'), readFile(inputs[1])]);
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    if (!planFile) {
      missing.push({ path, reason: 'Missing build files' });
      continue;
    }
    try {
      [html, flight] = await renderPage(route, locale);
      rendered.push(path);
    } catch (failure) {
      missing.push({ path, reason: failure.message });
      continue;
    }
  }

  const canonical = publicOrigin + (route.pathname === '/' ? '' : route.pathname);
  if (!html.includes(`rel="canonical" href="${canonical}"`) || flight.length === 0) {
    missing.push({ path, reason: 'Canonical or RSC payload verification failed' });
    continue;
  }
  const file = String(Object.keys(pages).length);
  await writeFile(join(pageOutput, file + '.html'), html);
  await writeFile(join(pageOutput, file + '.rsc'), flight);
  const edgeBrowse = !route.search && /^\/(?:en\/)?(?:games|search)$/.test(route.pathname)
    && /data-edge-browse="(?:games|search)"/.test(html);
  pages[key] = { file, locale, ...(edgeBrowse ? { edgeBrowse } : {}) };
}
for (const { redirect } of Object.values(pages)) {
  if (redirect && !pages[redirect.location]?.file) {
    missing.push({ path: redirect.location, reason: 'Missing redirect destination' });
  }
}
if (production) {
  for (const route of ['/games', '/en/games', '/search', '/en/search']) {
    if (!pages[route]?.edgeBrowse) missing.push({ path: route, reason: 'Static browse build missing' });
  }
}
console.log(JSON.stringify({ pages: Object.keys(pages), rendered, missing }, null, 2));
if (planFile && missing.length > 0) {
  process.exitCode = 1;
} else {
  await writeFile(join(output, '.assetsignore'), '/_standby-snapshot/manifest.json\n');
  await writeFile(join(pageOutput, 'manifest.json'), JSON.stringify(pages, null, 2) + '\n');
}
