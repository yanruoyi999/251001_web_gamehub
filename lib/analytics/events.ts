"use client";

import { track } from '@vercel/analytics';
import { trackEvent } from '@/lib/gtag';
import { shouldLoadProductionTelemetry, shouldRecordClarity } from '@/lib/analytics/runtime';

type AnalyticsValue = string | number | boolean;
type AnalyticsProperties = Record<string, AnalyticsValue | null | undefined>;
type WindowWithClarity = Window & {
  clarity?: (...args: unknown[]) => void;
};

function cleanProperties(properties?: AnalyticsProperties): Record<string, AnalyticsValue> {
  if (!properties) return {};

  return Object.fromEntries(
    Object.entries(properties).filter(([, value]) => value !== null && value !== undefined),
  ) as Record<string, AnalyticsValue>;
}

function runTelemetrySafely(callback: () => void) {
  try {
    callback();
  } catch {
    // Analytics is best-effort and must never block navigation or game controls.
  }
}

function getGa4Properties(properties: Record<string, AnalyticsValue>) {
  const { source, ...ga4Properties } = properties;

  if (source !== undefined && ga4Properties.interaction_source === undefined) {
    ga4Properties.interaction_source = source;
  }

  return ga4Properties;
}

export function trackInteraction(
  eventName: string,
  properties?: AnalyticsProperties,
  ...gaOptions: [options?: Parameters<typeof trackEvent>[2]]
) {
  const cleanedProperties = cleanProperties(properties);

  const canSendBrowserTelemetry =
    typeof window === 'undefined' ||
    shouldLoadProductionTelemetry(window.location?.hostname ?? '');

  if (canSendBrowserTelemetry) {
    runTelemetrySafely(() => track(eventName, cleanedProperties));
  }
  runTelemetrySafely(() => trackEvent(eventName, getGa4Properties(cleanedProperties), ...gaOptions));

  if (typeof window !== 'undefined' && shouldRecordClarity(window.location?.pathname)) {
    const clarity = (window as WindowWithClarity).clarity;
    if (typeof clarity === 'function') {
      runTelemetrySafely(() => clarity('event', eventName));
    }
  }
}
