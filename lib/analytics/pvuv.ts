import { mirrorPage } from './a7s';
import { normalizePublicPathname } from '@/i18n/config';
import { shouldLoadProductionTelemetry } from '@/lib/analytics/runtime';
// PVUV's documented browser protocol: github.com/qiayue/pvuv.ai/blob/main/PROJECT_PLAN.md#5-ingest-endpoint-in
const endpoint = 'https://in.pvuv.ai/in';
const preference = 'pvuv-permission-v1';
const visitorKey = 'pvuv-visitor-v1';
const sessionKey = 'pvuv-session-v1';
const publicPages = new Set([
  '/',
  '/game/popcorn/how-to-play',
  '/games',
  '/games/2-player-unblocked',
  '/games/asmr-games',
  '/games/chinese-checkers',
  '/games/connect-the-dots',
  '/games/country-shape-quiz',
  '/games/color-matching-game',
  '/games/split-mosaic',
  '/games/color-mixing-game',
  '/games/daily-solitaire',
  '/games/draw-a-perfect-circle',
  '/games/mahjong-connect',
  '/games/monster-survivors',
  '/games/snake-3d',
  '/games/solitaire',
  '/games/sorting-games',
  '/games/spend-bill-gates-money',
  '/games/stacker-game',
  '/games/steal-a-brainrot-unblocked',
  '/games/tunnel-rush',
  '/games/two-player-games',
  '/games/word-ladder',
  '/guides',
  '/guides/keyboard-only-browser-games',
  '/guides/no-download-games',
  '/guides/quick-play-guide',
]);

let defaultEnabled = false;
let defaultRequest: Promise<boolean> | undefined;

function readPageCountPreference() {
  try {
    return localStorage.getItem(preference);
  } catch {
    return 'no';
  }
}

export function hasPageCountPermission(): boolean {
  const saved = readPageCountPreference();
  return saved === 'yes' || (saved === null && defaultEnabled);
}

export function onPageCountGrant(countVisiblePage: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (
      event.key === preference &&
      event.newValue === 'yes' &&
      event.storageArea === window.localStorage
    ) {
      countVisiblePage();
    }
  };
  window.addEventListener('storage', onStorage);
  return () => window.removeEventListener('storage', onStorage);
}

export function setPageCountPermission(allowed: boolean) {
  localStorage.setItem(preference, allowed ? 'yes' : 'no');
  if (!allowed) {
    localStorage.removeItem(visitorKey);
    localStorage.removeItem(sessionKey);
  }
}

export function canCountHere() {
  if (
    window.top !== window.self ||
    process.env.NEXT_PUBLIC_VERCEL_ENV === 'preview'
  )
    return false;
  if (
    !shouldLoadProductionTelemetry(window.location.hostname) ||
    window.location.origin !== 'https://www.lumagamehub.com'
  )
    return false;
  const nav = navigator as Navigator & {
    globalPrivacyControl?: boolean;
    msDoNotTrack?: string;
  };
  return (
    !nav.webdriver &&
    !nav.globalPrivacyControl &&
    ![
      nav.doNotTrack,
      nav.msDoNotTrack,
      (window as Window & { doNotTrack?: string }).doNotTrack,
    ].some(v => v === '1' || v === 'yes')
  );
}

function publicPath(pathname: string) {
  const path = pathname.replace(/^\/en(?=\/|$)/, '') || '/';
  if (publicPages.has(path)) return true;
  // Dynamic catalogue pages supply their published path only after a successful lookup.
  if (
    !/^\/(?:games|guides)\/[a-z0-9]+(?:-[a-z0-9]+)*$/.test(path) ||
    path === '/games/saved'
  )
    return false;
  const page = document.querySelector<HTMLElement>('[data-pvuv-public-path]');
  return page?.dataset.pvuvPublicPath === pathname;
}

function isCountablePage(routerPath: string) {
  const { pathname, search, hash } = window.location;
  return (
    normalizePublicPathname(routerPath) === pathname &&
    !search &&
    !hash &&
    publicPath(pathname)
  );
}

async function fetchPageCountDefault(): Promise<boolean> {
  try {
    const response = await fetch('/api/pvuv-default', {
      method: 'GET',
      cache: 'no-store',
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      redirect: 'error',
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return false;

    const result: unknown = await response.json();
    defaultEnabled =
      typeof result === 'object' &&
      result !== null &&
      'enabled' in result &&
      result.enabled === true;
    return defaultEnabled;
  } catch {
    return false;
  }
}

export async function loadPageCountDefault(
  routerPath?: string
): Promise<boolean> {
  if (
    !canCountHere() ||
    readPageCountPreference() !== null ||
    (routerPath !== undefined && !isCountablePage(routerPath))
  )
    return false;
  return (defaultRequest ??= fetchPageCountDefault());
}

// Only locally minted UUIDs may enter an event, even when existing storage is malformed.
function readOrCreateId(key: string, lifetime: number, refresh: boolean) {
  const now = Date.now();
  const [storedId, expiry] = (localStorage.getItem(key) || '').split('|');
  const valid =
    /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      storedId
    ) &&
    Number(expiry) > now &&
    Number(expiry) <= now + lifetime;
  const id = valid ? storedId : crypto.randomUUID();
  if (!valid || refresh) localStorage.setItem(key, id + '|' + (now + lifetime));
  return id;
}

export function reportPageCount(routerPath: string) {
  if (
    !canCountHere() ||
    !hasPageCountPermission() ||
    !isCountablePage(routerPath)
  )
    return false;
  const { pathname, origin } = window.location;
  try {
    const vid = readOrCreateId(visitorKey, 30 * 24 * 60 * 60 * 1000, false);
    const sid = readOrCreateId(sessionKey, 30 * 60 * 1000, true);
    void fetch(endpoint, {
      method: 'POST',
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      redirect: 'error',
      headers: { 'Content-Type': 'text/plain' },
      keepalive: true,
      body: JSON.stringify({
        s: 'BF7JR89e',
        e: 'pageview',
        u: origin + pathname,
        vid,
        sid,
      }),
    }).catch(() => {});
    mirrorPage(
      () =>
        canCountHere() &&
        hasPageCountPermission() &&
        isCountablePage(routerPath)
    );
    return true;
  } catch {
    // Storage restrictions also disable collection.
    return false;
  }
}

export function canOfferPageCounts(routerPath: string) {
  return !defaultEnabled && readPageCountPreference() === null &&
    canCountHere() && isCountablePage(routerPath);
}
