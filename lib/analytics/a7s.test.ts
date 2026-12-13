import { afterEach, expect, it, vi } from 'vitest';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetModules();
});
it('loads once, rechecks permission and accepts only deliberate public views', async () => {
  const { mirrorPage } = await import('./a7s');
  const script = { dataset: {}, onload: () => {} };
  const appendChild = vi.fn();
  const url = 'https://www.lumagamehub.com/en';
  const event = { name: 'pageview', url };
  const host = {
    a7s: undefined as undefined | (() => void),
    lumaAllowPage: (_e: typeof event): unknown => null,
  };
  vi.stubGlobal('location', new URL(url));
  vi.stubGlobal('window', host);
  vi.stubGlobal('document', {
    visibilityState: 'visible',
    head: { appendChild },
    createElement: () => script,
  });
  mirrorPage(() => false);
  expect(appendChild).not.toHaveBeenCalled();
  let granted = true;
  mirrorPage(() => granted);
  expect(script.dataset).toMatchObject({
    urlPrivacy: 'strict',
    cookieless: '',
  });
  granted = false;
  const send = vi.fn(() => {
    expect(host.lumaAllowPage({ ...event, name: 'click' })).toBeNull();
    expect(host.lumaAllowPage({ ...event, url: url + '/private' })).toBeNull();
    expect(host.lumaAllowPage(event)).toEqual(event);
  });
  host.a7s = Object.assign(send, { ready: 1 });
  script.onload();
  expect(send).not.toHaveBeenCalled();
  mirrorPage(() => true);
  expect(send).toHaveBeenCalledTimes(1);
  expect(host.lumaAllowPage(event)).toBeNull();
  expect(appendChild).toHaveBeenCalledTimes(1);
});
