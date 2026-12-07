const { copyFile, mkdir, writeFile } = require('node:fs/promises');
const path = require('node:path');
// The runtime iframe has an opaque origin in Safari, so add only the exact test origin.
if (process.env.LUMA_WORKER_PREVIEW === '1') {
  process.env.VERCEL_URL = 'luma-opennext-standby-20261207.yanruoyi999.workers.dev';
} else if (process.env.LUMA_CI_RELEASE === '1') {
  process.env.VERCEL_URL = 'luma-ci-staging.yanruoyi999.workers.dev';
}
const nextConfig = require('./next.config.js');

function headerBlock(pattern, headers, replace = false) {
  return [pattern, ...headers.flatMap(({ key, value }) => [
    ...(replace ? [`  ! ${key}`] : []),
    `  ${key}: ${value}`,
  ])].join('\n');
}

async function writeStaticAssetHeaders() {
  const rules = await nextConfig.headers();
  const base = rules.find(({ source }) => source === '/(.*)');
  const gameRuntime = rules.find(({ source }) => source === '/games-runtime/:path*');
  if (!base || !gameRuntime) {
    throw new Error('Expected the default and game runtime header rules in next.config.js');
  }

  const blocks = [
    headerBlock('/*', base.headers),
    headerBlock('/games-runtime/*', gameRuntime.headers, true),
    ...rules.filter(({ source }) => source.startsWith('/og/'))
      .map(({ source, headers }) => headerBlock(source, headers)),
  ];
  const assets = path.join(__dirname, '.open-next', 'assets');
  if (process.env.LUMA_RELEASE_HEADERS !== '1') {
    const prerender = path.join(__dirname, '.next', 'server', 'app', 'en', 'games');
    const previewArtifacts = path.join(assets, 'cdn-cgi', 'luma-preview');
    await mkdir(previewArtifacts, { recursive: true });
    await Promise.all(['html', 'rsc'].map(extension =>
      copyFile(path.join(prerender, `pitty-pat.${extension}`), path.join(previewArtifacts, `pitty-pat.${extension}`))
    ));
  }
  const destination = path.join(assets, '_headers');
  await writeFile(destination, `# Generated from next.config.js\n${blocks.join('\n\n')}\n`);
  console.log(`Wrote ${blocks.length} static header rules`);
}

writeStaticAssetHeaders().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
