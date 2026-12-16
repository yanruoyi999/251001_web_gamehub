import { shouldLoadProductionTelemetry } from '@/lib/analytics/runtime';

export const GA_TRACKING_ID = process.env.NEXT_PUBLIC_GA_ID ?? '';
export const GA_READY_EVENT = 'luma:ga-ready';

type GtagParams = {
  page_path: string;
  page_location: string;
  page_title: string;
};

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

type EventParams = Record<string, string | number | boolean | undefined>;

export const pageview = (url: string) => {
  if (
    !GA_TRACKING_ID ||
    typeof window === 'undefined' ||
    !hasAnalyticsPermission() ||
    !shouldLoadProductionTelemetry(window.location?.hostname ?? '')
  ) return;

  if (typeof window.gtag !== 'function') return;

  window.gtag('event', 'page_view', {
    page_path: url,
    page_location: window.location.href,
    page_title: document.title,
  } satisfies GtagParams);
};

export const trackEvent = (
  action: string,
  params: EventParams = {},
  { waitForInitialization = false }: { waitForInitialization?: boolean } = {}
) => {
  if (
    !GA_TRACKING_ID ||
    typeof window === 'undefined' ||
    !hasAnalyticsPermission() ||
    !shouldLoadProductionTelemetry(window.location?.hostname ?? '')
  ) return;
  if (typeof window.gtag === 'function') {
    window.gtag('event', action, params);
  } else if (waitForInitialization) {
    window.addEventListener(
      GA_READY_EVENT,
      () => {
        try {
          trackEvent(action, params);
        } catch {
          // A queued event must not throw during analytics initialization.
        }
      },
      { once: true }
    );
  }
};

function hasAnalyticsPermission() {
  try { return window.localStorage.getItem('luma-ga4-v1') === 'yes'; } catch { return false; }
}
