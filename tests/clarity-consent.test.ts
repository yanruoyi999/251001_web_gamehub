import { afterEach, describe, expect, it, vi } from 'vitest';

function stubBrowser(hostname: string, savedConsent: string | null = null, pathname = '/en') {
  vi.doMock('react', () => ({
    useEffect: (effect: () => void) => effect(),
    useLayoutEffect: (effect: () => void) => effect(),
    useRef: (initial: unknown) => ({ current: initial }),
  }));
  vi.doMock('next/navigation', () => ({ usePathname: () => pathname }));
  const insertBefore = vi.fn();

  vi.stubGlobal('window', {
    location: { hostname, pathname },
    localStorage: { getItem: vi.fn(() => savedConsent), setItem: vi.fn() },
  });
  vi.stubGlobal('document', {
    createElement: vi.fn(() => ({ addEventListener: vi.fn() })),
    getElementsByTagName: vi.fn(() => [{ parentNode: { insertBefore } }]),
  });

  return { insertBefore };
}

describe('ClarityConsent', () => {
  afterEach(() => {
    vi.doUnmock('react');
    vi.doUnmock('next/navigation');
    vi.resetModules();
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it('does not load the production project on localhost', async () => {
    vi.stubEnv('NEXT_PUBLIC_GAMEHUB_CLARITY_PROJECT_ID', 'test-project');
    const { insertBefore } = stubBrowser('localhost');

    const { ClarityConsent } = await import('@/components/analytics/ClarityConsent');
    ClarityConsent();

    expect(insertBefore).not.toHaveBeenCalled();
  });

  it('loads on the canonical production host without an interactive prompt', async () => {
    vi.stubEnv('NEXT_PUBLIC_GAMEHUB_CLARITY_PROJECT_ID', 'test-project');
    const { insertBefore } = stubBrowser('www.lumagamehub.com');

    const { ClarityConsent } = await import('@/components/analytics/ClarityConsent');
    ClarityConsent();

    expect(insertBefore).toHaveBeenCalledOnce();
  });

  it('also loads when the legacy consent key is already granted', async () => {
    vi.stubEnv('NEXT_PUBLIC_GAMEHUB_CLARITY_PROJECT_ID', 'test-project');
    const { insertBefore } = stubBrowser('www.lumagamehub.com', 'granted');

    const { ClarityConsent } = await import('@/components/analytics/ClarityConsent');
    ClarityConsent();

    expect(insertBefore).toHaveBeenCalledOnce();
  });

  it('never installs the recorder on Pitty Pat even with the production project enabled', async () => {
    vi.stubEnv('NEXT_PUBLIC_GAMEHUB_CLARITY_PROJECT_ID', 'test-project');
    const { insertBefore } = stubBrowser('www.lumagamehub.com', null, '/en/games/pitty-pat');

    const { ClarityConsent } = await import('@/components/analytics/ClarityConsent');
    ClarityConsent();

    expect(insertBefore).not.toHaveBeenCalled();
  });

  it('stops an existing recorder on a same-document navigation to Pitty Pat', async () => {
    vi.stubEnv('NEXT_PUBLIC_GAMEHUB_CLARITY_PROJECT_ID', 'test-project');
    const { insertBefore } = stubBrowser('www.lumagamehub.com', null, '/en/games/pitty-pat');
    window.clarity = vi.fn();

    const { ClarityConsent } = await import('@/components/analytics/ClarityConsent');
    ClarityConsent();

    expect(window.clarity).toHaveBeenCalledExactlyOnceWith('stop');
    expect(insertBefore).not.toHaveBeenCalled();
  });
});
