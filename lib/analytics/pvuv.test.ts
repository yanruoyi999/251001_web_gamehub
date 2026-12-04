import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
let pvuv: typeof import('./pvuv');

const host = 'www.lumagamehub.com';
const path = '/en/games';
const store = new Map<string, string>();
const request = vi.fn().mockResolvedValue({});
function visit(url: string) {
  Object.assign(window, { location: new URL(url) });
}
function count() {
  return pvuv.reportPageCount(window.location.pathname);
}

describe('PVUV page counts', () => {
  beforeEach(async () => {
    vi.resetModules();
    pvuv = await import('./pvuv');
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubGlobal('window', {});
    vi.stubGlobal('navigator', {});
    vi.stubGlobal('document', { querySelector: () => null });
    vi.stubGlobal('fetch', request);
    store.clear();
    request.mockReset().mockResolvedValue(new Response(null, { status: 204 }));
    const storage = {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => store.set(k, v),
      removeItem: (k: string) => store.delete(k),
    };
    vi.stubGlobal('localStorage', storage);
    Object.assign(window, { localStorage: storage });
    visit('https://' + host + path);
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    vi.useRealTimers();
  });
  it('rechecks only a grant from this origin’s local storage and stops on cleanup', () => {
    const events = new EventTarget();
    window.addEventListener = events.addEventListener.bind(events);
    window.removeEventListener = events.removeEventListener.bind(events);
    const check = vi.fn();
    const stop = pvuv.onPageCountGrant(check);
    const change = (
      key: string,
      newValue: string | null,
      storageArea: object = localStorage
    ) => {
      events.dispatchEvent(
        Object.assign(new Event('storage'), { key, newValue, storageArea })
      );
    };
    change('unrelated', 'yes');
    change('pvuv-permission-v1', null);
    change('pvuv-permission-v1', 'yes', {});
    expect(check).not.toHaveBeenCalled();
    change('pvuv-permission-v1', 'yes');
    expect(check).toHaveBeenCalledOnce();
    stop();
    change('pvuv-permission-v1', 'yes');
    expect(check).toHaveBeenCalledOnce();
  });
  it('sends a real public page with only five documented fields after explicit consent', () => {
    expect(count()).toBe(false);
    expect(store.size).toBe(0);
    pvuv.setPageCountPermission(true);
    expect(count()).toBe(true);
    expect(request).toHaveBeenCalledOnce();
    const [url, options] = request.mock.calls[0];
    expect(url).toBe('https://in.pvuv.ai/in');
    expect(options).toMatchObject({
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      redirect: 'error',
    });
    const data = JSON.parse(options.body);
    expect(data).toEqual({
      s: 'BF7JR89e',
      e: 'pageview',
      u: 'https://' + host + path,
      vid: expect.any(String),
      sid: expect.any(String),
    });
    expect(data.vid).not.toEqual(data.sid);
    pvuv.setPageCountPermission(false);
    expect(Object.fromEntries(store)).toEqual({ 'pvuv-permission-v1': 'no' });
    expect(count()).toBe(false);
  });
  it('counts after a positive default without persisting a grant', async () => {
    request.mockResolvedValueOnce(Response.json({ enabled: true }));

    expect(count()).toBe(false);
    await expect(pvuv.loadPageCountDefault(path)).resolves.toBe(true);
    expect(request).toHaveBeenCalledExactlyOnceWith(
      '/api/pvuv-default',
      expect.objectContaining({
        cache: 'no-store',
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
        redirect: 'error',
      })
    );
    expect(count()).toBe(true);
    expect(request.mock.calls[1][0]).toBe('https://in.pvuv.ai/in');
    expect(store.has('pvuv-permission-v1')).toBe(false);
  });

  it.each([
    [Response.json({ enabled: false })],
    [Response.json({ enabled: 'true' })],
    [new Response('unavailable', { status: 503 })],
  ])(
    'fails closed for a negative, malformed or unavailable default',
    async response => {
      request.mockResolvedValueOnce(response);

      await expect(pvuv.loadPageCountDefault(path)).resolves.toBe(false);
      expect(count()).toBe(false);
      expect(request).toHaveBeenCalledOnce();
      expect(store.size).toBe(0);
    }
  );

  it.each(['yes', 'no'])(
    'skips the default lookup for a saved %s',
    async preference => {
      pvuv.setPageCountPermission(preference === 'yes');

      await expect(pvuv.loadPageCountDefault(path)).resolves.toBe(false);
      expect(request).not.toHaveBeenCalled();
      expect(count()).toBe(preference === 'yes');
    }
  );

  it('honours an explicit opt-out during a pending default request', async () => {
    request.mockResolvedValueOnce(Response.json({ enabled: true }));
    const pendingDefault = pvuv.loadPageCountDefault(path);
    pvuv.setPageCountPermission(false);
    await pendingDefault;

    expect(count()).toBe(false);
    expect(request).toHaveBeenCalledOnce();
    expect(Object.fromEntries(store)).toEqual({ 'pvuv-permission-v1': 'no' });
  });

  it.each([
    { doNotTrack: '1' },
    { globalPrivacyControl: true },
    { webdriver: true },
  ])(
    'skips the default lookup when the browser suppresses it %o',
    async flags => {
      vi.stubGlobal('navigator', flags);
      await expect(pvuv.loadPageCountDefault(path)).resolves.toBe(false);
      expect(request).not.toHaveBeenCalled();
    }
  );

  it.each([
    '/en/games/saved',
    '/en/search',
    '/en/games/unresolved',
    '/en/games?token=secret',
    '/en/games#secret',
  ])('skips the default lookup on an ineligible page %s', async pathname => {
    visit('https://' + host + pathname);
    await expect(
      pvuv.loadPageCountDefault(window.location.pathname)
    ).resolves.toBe(false);
    expect(request).not.toHaveBeenCalled();
  });

  it.each(['?token=secret', '#secret', '?qa=1', '?q=private'])(
    'skips query and fragment URLs %s',
    suffix => {
      pvuv.setPageCountPermission(true);
      visit('https://' + host + path + suffix);
      expect(count()).toBe(false);
      expect(request).not.toHaveBeenCalled();
    }
  );
  it.each([
    '/admin',
    '/en/search',
    '/en/unknown-token',
    '/api/download/secret',
    '/en/support',
    '/en/games/samurai/pdf',
    '/en/games/saved',
  ])('never sends %s', pathname => {
    pvuv.setPageCountPermission(true);
    visit('https://' + host + pathname);
    expect(count()).toBe(false);
    expect(request).not.toHaveBeenCalled();
  });
  it.each([
    { doNotTrack: '1' },
    { globalPrivacyControl: true },
    { webdriver: true },
  ])('honours browser or QA suppression %o', flags => {
    pvuv.setPageCountPermission(true);
    vi.stubGlobal('navigator', flags);
    expect(count()).toBe(false);
    expect(request).not.toHaveBeenCalled();
  });
  it('fails closed on preview hosts, preview builds, and blocked storage', () => {
    pvuv.setPageCountPermission(true);
    visit('https://preview.vercel.app' + path);
    expect(count()).toBe(false);
    visit('https://' + host + path);
    vi.stubEnv('NEXT_PUBLIC_VERCEL_ENV', 'preview');
    expect(count()).toBe(false);
    vi.stubEnv('NEXT_PUBLIC_VERCEL_ENV', 'production');
    vi.stubGlobal('localStorage', {
      getItem() {
        throw new Error('denied');
      },
    });
    expect(pvuv.hasPageCountPermission()).toBe(false);
    expect(count()).toBe(false);
    expect(request).not.toHaveBeenCalled();
  });
  it('reuses real IDs, rotates visits after 30 minutes and visitors after 30 days', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-11-01T00:00:00Z'));
    pvuv.setPageCountPermission(true);
    function ids() {
      expect(count()).toBe(true);
      const data = JSON.parse(request.mock.lastCall![1].body);
      return [data.vid, data.sid];
    }
    const first = ids();
    expect(ids()).toEqual(first);
    vi.advanceTimersByTime(31 * 60000);
    const later = ids();
    expect(later[0]).toBe(first[0]);
    expect(later[1]).not.toBe(first[1]);
    vi.advanceTimersByTime(30 * 86400000);
    expect(ids()[0]).not.toBe(first[0]);
  });
  it('requires a resolved catalogue page for dynamic slugs', () => {
    pvuv.setPageCountPermission(true);
    visit('https://' + host + '/en/guides/scopa-card-game-rules');
    expect(count()).toBe(false);
    vi.stubGlobal('document', {
      querySelector: () => ({
        dataset: { pvuvPublicPath: window.location.pathname },
      }),
    });
    expect(count()).toBe(true);
    visit('https://' + host + '/en/admin/private');
    expect(count()).toBe(false);
    visit('https://' + host + '/games/saved');
    expect(count()).toBe(false);
  });
});
