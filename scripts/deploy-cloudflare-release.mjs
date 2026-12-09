import { execFileSync } from 'node:child_process';
import { appendFile, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { webkit } from '@playwright/test';

const target = process.argv[2];
if (target !== 'production' && target !== 'staging') throw new Error('Pass production or staging');
const staging = target === 'staging';
const publisherId = staging ? '' : (process.env.ADSENSE_PUBLISHER_ID ?? '').trim().replace(/^ca-/, '');
const worker = staging ? 'luma-ci-staging' : 'luma-production-candidate';
const host = staging ? 'luma-ci-staging.yanruoyi999.workers.dev' : 'www.lumagamehub.com';
const config = ['--config', 'wrangler.production-candidate.jsonc', ...(staging ? ['--env', 'ci'] : [])];
const sha = process.env.GITHUB_SHA;
const { CLOUDFLARE_ACCOUNT_ID: account, CLOUDFLARE_API_TOKEN: token, LUMA_PREVIEW_PASSWORD: password } = process.env;
if (!/^[a-f0-9]{40}$/.test(sha ?? '') || !/^[a-f0-9]{32}$/.test(account ?? '') || !token || (staging && !password)) {
  throw new Error('The release requires an exact commit, account, deploy token, and a staging password on staging');
}
const uuid = /^[a-f0-9-]{36}$/i;
const api = `https://api.cloudflare.com/client/v4/accounts/${account}/workers/scripts/${worker}`;
const previewAuthorization = staging ? `Basic ${Buffer.from(`luma:${password}`).toString('base64')}` : null;

function wrangler(args) {
  const output = execFileSync('pnpm', ['exec', 'wrangler', ...args, ...config], {
    encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'], env: { ...process.env, NO_COLOR: '1' },
  });
  console.log(output.trimEnd());
  return output;
}

async function cloudflare(path) {
  const response = await fetch(api + path, {
    headers: { Authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(20000),
  });
  const body = await response.json();
  if (!response.ok || !body.success) throw new Error(`Cloudflare ${path} returned ${response.status}`);
  return body.result;
}

async function activeVersion() {
  const { deployments } = await cloudflare('/deployments');
  const versions = deployments[0]?.versions;
  const current = versions?.length === 1 && versions[0].percentage === 100 && versions[0].version_id;
  if (!uuid.test(current || '')) throw new Error('Expected one active Worker version at 100%');
  return current;
}

async function readActiveVersion() {
  for (let attempt = 0; ; attempt += 1) {
    try {
      return await activeVersion();
    } catch (error) {
      if (attempt >= 3) throw error;
      await delay(5000);
    }
  }
}

function requireCurrentHead() {
  const branch = staging ? 'codex/luma-cloudflare-ci' : 'main';
  const head = execFileSync('git', ['ls-remote', 'origin', `refs/heads/${branch}`], { encoding: 'utf8' }).split(/\s+/)[0];
  if (head !== sha) throw new Error(`The ${branch} head changed; ${sha} was not promoted`);
}

async function site(path, authorize = staging) {
  return fetch(`https://${host}${path}`, {
    redirect: 'manual', signal: AbortSignal.timeout(15000),
    headers: {
      'Cache-Control': 'no-cache',
      DNT: '1',
      ...(authorize ? { Authorization: previewAuthorization } : {}),
    },
  });
}

async function verifySite() {
  const release = await site(`/.well-known/luma-release?commit=${sha}`);
  if (!release.ok || (await release.text()).trim() !== sha || release.headers.has('x-vercel-id')) {
    throw new Error('The public Worker did not report the expected commit');
  }
  if (publisherId) {
    const ads = await site('/ads.txt');
    if (!ads.ok || (await ads.text()).trim() !== `google.com, ${publisherId}, DIRECT, f08c47fec0942fa0`) {
      throw new Error('Production ads.txt did not contain the configured AdSense publisher');
    }
  }
  if (staging) {
    const locked = await site('/en', false);
    const asset = await site('/favicon.ico', false);
    if (locked.status !== 401 || asset.status !== 401 || !locked.headers.get('x-robots-tag')?.includes('noindex')) {
      throw new Error('The staging website is not protected');
    }
  }
  for (const [path, marker] of [['/', 'form.typeform.com'], ['/en', 'form.typeform.com'],
    ['/en/search?q=snake', 'data-edge-browse="search"'], ['/api/search?q=snake', 'google-snake'],
    ['/api/search?q=Country%20Shape%20Quiz', 'country-shape-quiz'],
    ['/sitemap.xml', '<loc>https://www.lumagamehub.com/en</loc>']]) {
    const response = await site(path);
    if (!response.ok || response.headers.has('x-vercel-id') || !(await response.text()).includes(marker) ||
        (!staging && response.headers.has('x-robots-tag'))) throw new Error(`Smoke failed for ${path}`);
  }
}

async function verifyStagingGame() {
  const origin = `https://${host}`;
  const browser = await webkit.launch();
  try {
    const context = await browser.newContext();
    await context.route('**/*', route => {
      const request = route.request();
      if (new URL(request.url()).origin !== origin) return route.abort();
      return route.continue({ headers: { ...request.headers(), authorization: previewAuthorization } });
    });
    const page = await context.newPage();
    const response = await page.goto(`${origin}/en/games/2-player-unblocked`, {
      waitUntil: 'domcontentloaded', timeout: 25000,
    });
    console.log(`Staging WebKit game page returned ${response?.status() ?? 'no response'}`);
    if (!response?.ok()) throw new Error('Could not open the protected game page');
    const start = page.locator('[data-two-player-start]');
    await start.click({ timeout: 15000 });
    const frame = page.frameLocator('iframe[data-two-player-runtime="classic-pong-duel"]');
    await frame.locator('#board').waitFor({ state: 'visible', timeout: 15000 });
    console.log('Staging WebKit loaded the production Pong game runtime');
  } catch (error) {
    throw new Error(`Staging WebKit game check failed: ${String(error).split('Call log:')[0]}`);
  } finally {
    await browser.close();
  }
}

const temp = staging ? await mkdtemp(join(tmpdir(), 'luma-ci-secrets-')) : null;
let version;
let previous;
try {
  const secrets = temp ? ['--secrets-file', join(temp, 'secrets.json')] : [];
  if (temp) await writeFile(secrets[1], JSON.stringify({ LUMA_PREVIEW_PASSWORD: password }), { mode: 0o600 });
  requireCurrentHead();
  const output = wrangler(['versions', 'upload', '--minify', '--upload-source-maps=false',
    '--var', `LUMA_RELEASE_SHA:${sha}`, '--tag', sha, '--message', `GitHub Actions ${sha}`,
    ...(publisherId ? ['--var', `ADSENSE_PUBLISHER_ID:${publisherId}`] : []), ...secrets]);
  version = /(?:Worker Version ID|Version ID):\s*([a-f0-9-]{36})/i.exec(output)?.[1];
  if (!version) throw new Error('Wrangler did not report a Worker version ID');
  previous = await readActiveVersion();
  requireCurrentHead();
  console.log(`Promoting Cloudflare ${target} from ${previous} to ${version}`);
  wrangler(['versions', 'deploy', `${version}@100%`, '--yes', '--message', `GitHub Actions ${sha}`]);
  for (let attempt = 0; ; attempt += 1) {
    try {
      if (await activeVersion() !== version) throw new Error('The new version is not active yet');
      await verifySite();
      break;
    } catch (error) {
      if (attempt >= 5) throw error;
      await delay(5000);
    }
  }
  if (staging) await verifyStagingGame();
  const receipt = `Cloudflare ${target} verified: ${sha} → ${version} (100%) at https://${host}`;
  console.log(receipt);
  if (process.env.GITHUB_STEP_SUMMARY) await appendFile(process.env.GITHUB_STEP_SUMMARY, `${receipt}\n`);
} catch (error) {
  if (previous) {
    try {
      if (await readActiveVersion() === version) {
        wrangler(['versions', 'deploy', `${previous}@100%`, '--yes', '--message', `Rollback failed smoke for ${sha}`]);
        if (await readActiveVersion() !== previous) throw new Error('Cloudflare did not confirm rollback');
        console.error(`Restored ${previous} after failed release ${sha}`);
      }
    } catch (rollbackError) {
      throw new AggregateError([error, rollbackError], `Could not reconcile Cloudflare release ${version} with the previous version ${previous}`);
    }
  }
  throw error;
} finally {
  if (temp) await rm(temp, { recursive: true, force: true });
}
