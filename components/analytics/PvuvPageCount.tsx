'use client';

import { Suspense, useEffect, useRef, useState } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import {
  canCountHere,
  hasPageCountPermission,
  loadPageCountDefault,
  onPageCountGrant,
  reportPageCount,
  setPageCountPermission,
} from '@/lib/analytics/pvuv';

function PageCountListener() {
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
      if (!visit.sent) {
        void loadPageCountDefault(pathname).then(enabled => {
          if (
            enabled &&
            active &&
            current.current === visit &&
            !visit.sent &&
            document.visibilityState === 'visible'
          ) {
            visit.sent = reportPageCount(pathname);
          }
        });
      }
    };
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
      stopWatchingGrants();
      navigation?.removeEventListener('currententrychange', countVisiblePage);
      window.removeEventListener('hashchange', countVisiblePage);
      window.removeEventListener('popstate', countVisiblePage);
      document.removeEventListener('visibilitychange', countVisiblePage);
    };
  }, [pathname, params]);
  return null;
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
