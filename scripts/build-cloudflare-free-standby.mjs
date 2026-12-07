import { access, copyFile, cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { assetDirectories, rootAssets, snapshot, standbyHost } from '../cloudflare-free-standby-routes.mjs';

const application = '.next/server/app';
const sourceAssets = '.open-next/assets';
const output = '.open-next/free-standby-assets';
const pageOutput = join(output, snapshot);
const routes = [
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

await access(join(sourceAssets, '_next/static'));
await rm(output, { force: true, recursive: true });
await mkdir(pageOutput, { recursive: true });
for (const name of [...assetDirectories, ...rootAssets]) {
  await cp(join(sourceAssets, name), join(output, name), { recursive: true });
}

const headers = await readFile(join(sourceAssets, '_headers'), 'utf8');
const fullPreviewOrigin = 'https://luma-opennext-standby-20261207.yanruoyi999.workers.dev';
if (!headers.includes(fullPreviewOrigin)) throw new Error('Generate the source preview headers before exporting');
await writeFile(join(output, '_headers'), headers.replaceAll(fullPreviewOrigin, 'https://' + standbyHost));

const pages = Object.create(null);
const missing = [];
for (const route of routes) {
  const locale = route === '/en' || route.startsWith('/en/') ? 'en' : 'zh';
  const source = join(application, locale === 'en' ? route : route === '/' ? 'zh' : 'zh' + route);
  const inputs = [source + '.html', source + '.rsc'];
  try {
    await Promise.all(inputs.map(input => access(input)));
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    missing.push(route);
    continue;
  }

  const html = await readFile(inputs[0], 'utf8');
  if (!html.includes('rel="canonical"') || !html.includes('https://www.lumagamehub.com')) {
    throw new Error('Expected production canonical on ' + route);
  }
  const file = String(Object.keys(pages).length);
  await copyFile(inputs[0], join(pageOutput, file + '.html'));
  await copyFile(inputs[1], join(pageOutput, file + '.rsc'));
  pages[route] = { file, locale };
}
await writeFile('.open-next/free-standby-pages.json', JSON.stringify(pages, null, 2) + '\n');
console.log(JSON.stringify({ pages: Object.keys(pages), missing }, null, 2));
