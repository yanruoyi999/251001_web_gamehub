// Mirror only the page views already accepted by the public-page counter.
// The SDK also watches History, so deny its automatic and click events.
type Client = ((name: string) => void) & { ready?: number };
type AnalyticsWindow = Window & {
  a7s?: Client;
  lumaAllowPage?: (event: { name: string; url: string }) => unknown;
};
let pending: (() => void) | undefined;
let allowedUrl = '';

export function mirrorPage(eligible: () => boolean) {
  try {
    const host = window as AnalyticsWindow;
    const url = location.origin + location.pathname;
    if (!eligible() || document.visibilityState !== 'visible') return;

    if (host.a7s?.ready && host.lumaAllowPage) {
      allowedUrl = url;
      try {
        host.a7s('pageview');
      } finally {
        allowedUrl = '';
      }
      return;
    }
    const current = () => {
      if (location.href === url && host.a7s?.ready) mirrorPage(eligible);
    };
    if (pending) {
      pending = current;
      return;
    }
    if (host.a7s) return;
    const script = document.createElement('script');
    script.src = 'https://a7s.ai/js/a7s-privacy.js';
    script.defer = true;
    script.referrerPolicy = 'no-referrer';
    script.dataset.site = 's_poy0hhyh';
    script.dataset.urlPrivacy = 'strict';
    script.dataset.cookieless = '';
    script.dataset.beforeSend = 'lumaAllowPage';
    host.lumaAllowPage = event =>
      allowedUrl && event.name === 'pageview' && event.url === allowedUrl
        ? { name: 'pageview', url: allowedUrl }
        : null;
    host.a7s = () => {};
    script.onload = () => {
      const latest = pending;
      pending = undefined;
      latest?.();
    };
    script.onerror = () => {
      pending = undefined;
      delete host.a7s;
      script.remove();
    };
    document.head.appendChild(script);
    pending = current;
  } catch {
    // An unavailable optional counter must not invalidate a PVUV view.
  }
}
