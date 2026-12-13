'use client';

import { Suspense, useEffect, useRef, useState } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import {
  canCountHere,
  canOfferPageCounts,
  hasPageCountPermission,
  loadPageCountDefault,
  onPageCountGrant,
  reportPageCount,
  setPageCountPermission,
} from '@/lib/analytics/pvuv';

function PageCountListener() {
  const [choicePath, showChoice] = useState<string | null>(null);
  const [counting, setCounting] = useState(false);
  const pathname = usePathname();
  const params = useSearchParams();
  const current = useRef({ key: '', sent: false });
  useEffect(() => {
    if (!pathname) return;
    let active = true;
    const countVisiblePage = () => {
      const { pathname: path, search, hash } = window.location;
      const key = path + (search || hash ? '?' : '');
      if (current.current.key !== key) current.current = { key, sent: false };
      const visit = current.current;
      if (
        visit.sent ||
        search ||
        hash ||
        document.visibilityState !== 'visible'
      )
        return;

      visit.sent = reportPageCount(pathname);
      if (visit.sent) {
        setCounting(true);
        showChoice(pathname);
      } else {
        void loadPageCountDefault(pathname).then(enabled => {
          if (active && current.current === visit && !visit.sent) {
            setCounting(false);
            showChoice(canOfferPageCounts(pathname) ? pathname : null);
          }
          if (
            enabled &&
            active &&
            current.current === visit &&
            !visit.sent &&
            document.visibilityState === 'visible'
          ) {
            visit.sent = reportPageCount(pathname);
            if (visit.sent) {
              setCounting(true);
              showChoice(pathname);
            }
          }
        });
      }
    };
    window.addEventListener('page-count-accepted', countVisiblePage);
    const stopWatchingGrants = onPageCountGrant(countVisiblePage);
    countVisiblePage();
    const navigation = (window as Window & { navigation?: EventTarget })
      .navigation;
    navigation?.addEventListener('currententrychange', countVisiblePage);
    window.addEventListener('hashchange', countVisiblePage);
    window.addEventListener('popstate', countVisiblePage);
    document.addEventListener('visibilitychange', countVisiblePage);
    return () => {
      active = false;
      window.removeEventListener('page-count-accepted', countVisiblePage);
      stopWatchingGrants();
      navigation?.removeEventListener('currententrychange', countVisiblePage);
      window.removeEventListener('hashchange', countVisiblePage);
      window.removeEventListener('popstate', countVisiblePage);
      document.removeEventListener('visibilitychange', countVisiblePage);
    };
  }, [pathname, params]);
  useEffect(() => {
    const hide = (event: Event) => {
      if (event.type === 'storage') {
        const { key, newValue } = event as StorageEvent;
        if (key !== 'pvuv-permission-v1' || newValue === 'yes') return;
      }
      showChoice(null);
    };
    window.addEventListener('storage', hide);
    window.addEventListener('hashchange', hide);
    return () => {
      window.removeEventListener('storage', hide);
      window.removeEventListener('hashchange', hide);
    };
  }, []);
  if (!pathname || choicePath !== pathname || params?.toString()) return null;
  const isZh = !pathname.startsWith('/en');
  function choose(allow: boolean) {
    try {
      setPageCountPermission(allow);
      showChoice(null);
      window.dispatchEvent(new Event('page-count-accepted'));
    } catch {
      // Storage unavailable: leave counting off.
      showChoice(null);
    }
  }
  return (
    <aside className="mx-auto my-4 max-w-3xl rounded-xl border p-4 text-sm print:hidden">
      <p>{counting ? (isZh ? 'PVUV + A7s 统计已开启。PVUV 在本浏览器保存随机编号。' : 'PVUV + A7s usage counts are on. PVUV stores random IDs in this browser.') : (isZh ? '允许使用 PVUV + A7s 统计访问吗？PVUV 会在此浏览器保存随机编号。可随时在隐私页关闭。' : 'Allow PVUV + A7s usage counts? PVUV stores random IDs in this browser. You can opt out anytime in Privacy.')}</p>
      <div className="mt-2 flex flex-wrap items-center gap-3">
        {!counting && (<button type="button" className="min-h-11 rounded border px-4" onClick={() => choose(true)}>{isZh ? '允许统计' : 'Allow counts'}</button>)}
        <button type="button" className="min-h-11 rounded border px-4" onClick={() => choose(false)}>{counting ? (isZh ? '关闭统计' : 'Turn off counts') : (isZh ? '不允许' : 'Decline')}</button>
        <a className="underline" href={isZh ? '/privacy' : '/en/privacy'}>{isZh ? '隐私说明' : 'Privacy'}</a>
      </div>
    </aside>
  );
}

export function PvuvPageCount() {
  return (
    <Suspense fallback={null}>
      <PageCountListener />
    </Suspense>
  );
}

export function PageCountPreference({ isZh }: { isZh: boolean }) {
  const [allowed, setAllowed] = useState<boolean | null>(null);
  const [available, setAvailable] = useState<boolean | null>(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    let active = true;
    const update = () => {
      setAvailable(canCountHere());
      void loadPageCountDefault().then(() => {
        if (!active) return;
        setAllowed(hasPageCountPermission());
      });
    };
    update();
    window.addEventListener('storage', update);
    return () => {
      active = false;
      window.removeEventListener('storage', update);
    };
  }, []);
  const savePreference = (allowed: boolean) => {
    try {
      setPageCountPermission(allowed);
      setAllowed(allowed);
      setError(false);
    } catch {
      setError(true);
    }
  };

  const messages = isZh
    ? {
        unavailable: '当前浏览环境已停用 PVUV 统计。',
        checking: '正在检查 PVUV 页面访问统计设置。',
        on: 'PVUV 页面访问统计已开启。',
        off: 'PVUV 页面访问统计已关闭。',
      }
    : {
        unavailable: 'PVUV counting is disabled in this browsing context.',
        checking: 'Checking the PVUV page counts setting.',
        on: 'PVUV page counts are on.',
        off: 'PVUV page counts are off.',
      };
  let status = messages.checking;
  if (allowed !== null) status = allowed ? messages.on : messages.off;
  if (available === false) status = messages.unavailable;

  return (
    <div className="mt-3 space-y-2">
      <p role="status">{status}</p>
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          disabled={!available}
          onClick={() => savePreference(true)}
        >
          {isZh ? '允许 PVUV 页面访问统计' : 'Allow PVUV page counts'}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => savePreference(false)}
        >
          {isZh ? '关闭 PVUV 页面访问统计' : 'Turn off PVUV page counts'}
        </Button>
      </div>
      {error && (
        <p role="status">
          {isZh
            ? '浏览器未能保存此设置。'
            : 'The browser could not save this setting.'}
        </p>
      )}
    </div>
  );
}
