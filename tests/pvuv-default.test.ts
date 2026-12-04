import { afterEach, expect, it, vi } from 'vitest';
import { GET } from '@/app/api/pvuv-default/route';

afterEach(() => vi.unstubAllEnvs());

it.each([
  { env: 'production', country: 'US', enabled: true },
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
