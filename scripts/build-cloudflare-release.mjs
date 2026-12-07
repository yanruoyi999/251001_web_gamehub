import { spawn, spawnSync } from 'node:child_process';
import { cp, mkdtemp, rm, symlink, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';

const require = createRequire(import.meta.url);
const origin = 'http://127.0.0.1:3286';
const publicOrigin = 'https://www.lumagamehub.com';
const environment = {
  ...process.env,
  NODE_ENV: 'production',
  GAME_CATALOG_MODE: 'local',
  CACHE_MODE: 'local',
  LUMA_RELEASE_RENDER_ORIGIN: origin,
  LUMA_RELEASE_HEADERS: '1',
};

function run(script, ...args) {
  const result = spawnSync(process.execPath, [script, ...args], { env: environment, stdio: 'inherit' });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`${script} failed (${result.status ?? result.signal})`);
}

async function waitForSitemap(server) {
  for (let attempt = 0; attempt < 60; attempt += 1) {
    if (server.exitCode !== null || server.signalCode !== null) throw new Error('The local Next server exited');
    const response = await fetch(`${origin}/sitemap.xml`, {
      redirect: 'manual', signal: AbortSignal.timeout(2000),
    }).catch(() => null);
    if (response?.ok) return response.text();
    await delay(500);
  }
  throw new Error('Could not render the local sitemap');
}

run('cloudflare-preview-headers.cjs');
const temp = await mkdtemp(join(tmpdir(), 'luma-release-'));
let server;
try {
  // Render internal locale routes only on loopback. Leave the deployed middleware intact.
  await cp('.next', join(temp, '.next'), {
    recursive: true,
    filter: source => !/^\.(?:\/|\\)next(?:\/|\\)(cache|standalone)$/.test(source),
  });
  await writeFile(join(temp, '.next/server/middleware-manifest.json'), JSON.stringify({
    version: 3, middleware: {}, functions: {}, sortedMiddleware: [],
  }));
  for (const file of ['next.config.js', 'package.json', 'node_modules', 'public']) {
    await symlink(resolve(file), join(temp, file));
  }
  server = spawn(process.execPath, [require.resolve('next/dist/bin/next'), 'start', temp, '-H', '127.0.0.1', '-p', '3286'], {
    env: environment, stdio: 'inherit',
  });
  const sitemap = await waitForSitemap(server);
  const items = new Map();
  for (const [, location] of sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)) {
    const url = new URL(location);
    if (url.origin !== publicOrigin || url.search || url.hash) throw new Error(`Unexpected sitemap URL ${location}`);
    if (items.has(url.pathname)) throw new Error(`Duplicate sitemap URL ${location}`);
    items.set(url.pathname, { path: url.pathname });
  }
  if (!items.has('/') || !items.has('/en')) throw new Error('The sitemap must include both home pages');
  const sitemapSize = items.size;
  for (const path of ['/games', '/en/games', '/search', '/en/search', '/games/saved', '/en/games/saved']) {
    items.set(path, { path });
  }
  const redirects = await require('../next.config.js').redirects();
  for (const rule of redirects) {
    if (!/^\/(en\/)?games\/[a-z0-9-]+$/.test(rule.source) ||
        !/^\/(en\/)?guides\/[a-z0-9-]+$/.test(rule.destination) || rule.statusCode !== 301) continue;
    if (items.has(rule.source)) throw new Error(`The sitemap includes a redirect ${rule.source}`);
    items.set(rule.source, { path: rule.source, redirect: { status: 301, location: rule.destination } });
    items.set(rule.destination, { path: rule.destination });
  }
  const plan = join(temp, 'routes.json');
  await writeFile(plan, JSON.stringify([...items.values()]));
  console.log(`Snapshot plan: ${sitemapSize} sitemap URLs, ${items.size} total routes`);
  run('scripts/build-cloudflare-free-standby.mjs', '--production', plan);
} finally {
  server?.kill();
  await rm(temp, { recursive: true, force: true });
}
