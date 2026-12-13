import { afterEach, expect, it, vi } from 'vitest';
import { GET } from '@/app/api/pvuv-default/route';
import { cloudflarePvuvDefaultResponse } from '@/lib/analytics/pvuv-default';

afterEach(() => vi.unstubAllEnvs());

it.each([
  { env: 'production', country: 'US', enabled: true },
  { env: 'production', country: 'HK', enabled: true },
  { env: 'production', country: 'JP', enabled: true },
  { env: 'production', country: 'AU', enabled: true },
  { env: 'production', country: 'NZ', enabled: true },
  { env: 'production', country: 'CN', enabled: false },
  { env: 'production', country: 'FR', enabled: false },
  { env: 'production', country: 'HK, US', enabled: false },
  { env: 'production', country: 'CA', enabled: false },
  { env: 'production', country: 'XX', enabled: false },
  { env: 'production', country: 'US, US', enabled: false },
  { env: 'production', country: undefined, enabled: false },
  { env: 'preview', country: 'US', enabled: false },
  { env: undefined, country: 'US', enabled: false },
])(
  'returns only the uncached default for $env / $country',
  async ({ env, country, enabled }) => {
    vi.stubEnv('VERCEL_ENV', env);
    const headers = new Headers({ host: 'www.lumagamehub.com' });
    if (country) headers.set('x-vercel-ip-country', country);
    const response = GET(
      new Request('http://localhost/api/pvuv-default', { headers })
    );

    expect(response.status).toBe(200);
    expect(response.headers.get('cache-control')).toBe('private, no-store');
    await expect(response.json()).resolves.toEqual({ enabled });
  }
);

it.each([
  { country: 'US', production: true, path: 'www.lumagamehub.com', enabled: true },
  { country: 'HK', production: true, path: 'www.lumagamehub.com', enabled: true },
  { country: 'JP', production: true, path: 'www.lumagamehub.com', enabled: true },
  { country: 'AU', production: true, path: 'www.lumagamehub.com', enabled: true },
  { country: 'NZ', production: true, path: 'www.lumagamehub.com', enabled: true },
  { country: 'CN', production: true, path: 'www.lumagamehub.com', enabled: false },
  { country: 'FR', production: true, path: 'www.lumagamehub.com', enabled: false },
  { country: 'HK, US', production: true, path: 'www.lumagamehub.com', enabled: false },
  { country: undefined, production: true, path: 'www.lumagamehub.com', enabled: false },
  { country: 'US', production: false, path: 'www.lumagamehub.com', enabled: false },
  { country: 'US', production: true, path: 'luma-test.workers.dev', enabled: false },
])('uses trusted Cloudflare geography for $path / $country', async ({ country, production, path, enabled }) => {
  const request = Object.assign(new Request(`https://${path}/api/pvuv-default`, {
    headers: { 'cf-ipcountry': 'US', 'x-vercel-ip-country': 'US' },
  }), { cf: { country } });
  const response = cloudflarePvuvDefaultResponse(request, production);
  expect(response.headers.get('cache-control')).toBe('private, no-store');
  await expect(response.json()).resolves.toEqual({ enabled });
});

it.each([
  ['luma-deploy.vercel.app', {}],
  ['www.lumagamehub.com', { DNT: '1' }],
  ['www.lumagamehub.com', { 'Sec-GPC': '1' }],
] as const)(
  'fails closed for a non-production host or a privacy signal',
  async (host, signal) => {
    vi.stubEnv('VERCEL_ENV', 'production');
    const response = GET(
      new Request('http://localhost/api/pvuv-default', {
        headers: { host, 'x-vercel-ip-country': 'US', ...signal },
      })
    );

    await expect(response.json()).resolves.toEqual({ enabled: false });
  }
);

it('stops the temporary IN default in May 2027', async () => {
  vi.stubEnv('VERCEL', '1');
  vi.stubEnv('VERCEL_ENV', 'production');
  const now = vi.spyOn(Date, 'now');
  try {
    for (const offset of [-1, 0]) {
      now.mockReturnValue(Date.UTC(2027, 4, 1) + offset);
      const response = GET(new Request('https://www.lumagamehub.com/api/pvuv-default', {
        headers: { host: 'www.lumagamehub.com', 'x-vercel-ip-country': 'IN' },
      }));
      expect(await response.json()).toEqual({ enabled: offset < 0 });
    }
  } finally {
    now.mockRestore();
  }
});
