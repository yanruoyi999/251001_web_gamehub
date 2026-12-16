'use client';

import { useEffect, useState, useSyncExternalStore, type ReactNode } from 'react';

type Service = 'ga4' | 'clarity';
const keys = { ga4: 'luma-ga4-v1', clarity: 'luma-clarity-v1' };

function allowed(service: Service) {
  try { return localStorage.getItem(keys[service]) === 'yes'; } catch { return false; }
}

function subscribe(notify: () => void) {
  window.addEventListener('storage', notify);
  window.addEventListener('luma-analytics-choice', notify);
  return () => {
    window.removeEventListener('storage', notify);
    window.removeEventListener('luma-analytics-choice', notify);
  };
}

const off = () => false;
function usePermission(service: Service) {
  return useSyncExternalStore(subscribe, () => allowed(service), off);
}

export function WithPermission({ service, children }: { service: Service; children: ReactNode }) {
  const enabled = usePermission(service);
  const [revoked, setRevoked] = useState(false);
  useEffect(() => {
    if (!enabled || revoked) return;
    const stop = (event: Event) => {
      if (allowed(service)) return;
      if (service === 'clarity') {
        window.clarity?.('consentv2', { analytics_Storage: 'denied', ad_Storage: 'denied' });
        window.clarity?.('stop');
      } else {
        window.gtag?.('consent', 'update', { analytics_storage: 'denied' });
        window.gtag = undefined;
      }
      // Stop collection without discarding an in-progress game in another tab.
      if (event.type === 'storage') setRevoked(true);
    };
    window.addEventListener('storage', stop);
    window.addEventListener('luma-analytics-choice', stop);
    return () => {
      window.removeEventListener('storage', stop);
      window.removeEventListener('luma-analytics-choice', stop);
    };
  }, [enabled, service, revoked]);
  return enabled && !revoked ? children : null;
}

function Choice({service, label, isZh}: {service: Service; label: string; isZh: boolean}) {
  const enabled = usePermission(service);
  const [error, setError] = useState(false);
  function toggle() {
    try {
      localStorage.setItem(keys[service], enabled ? 'no' : 'yes');
    } catch {
      setError(true);
      return;
    }
    setError(false);
    window.dispatchEvent(new Event('luma-analytics-choice'));
    if (enabled) window.location.reload();
  }
  return (
    <div className="my-2 flex flex-wrap items-center justify-between gap-2">
      <span id={service + '-label'}>{label}</span>
      <button type="button" role="switch" aria-labelledby={service + '-label'} aria-checked={enabled}
        onClick={toggle} className="min-h-11 rounded-lg border border-current px-5 font-semibold">
        {enabled ? (isZh ? '已开启，点击关闭' : 'On · Turn off') : (isZh ? '已关闭，点击开启' : 'Off · Turn on')}
      </button>
      {error && <p role="alert">{isZh ? '浏览器未保存选择，请检查存储权限。' : 'Your browser could not save this choice. Check storage permissions.'}</p>}
    </div>
  );
}

export function AnalyticsChoice({isZh}: {isZh: boolean}) {
  return (
    <section className="my-6 rounded-xl border p-4" id="analytics-settings">
      <h2 className="text-xl font-semibold">{isZh ? '可选的访问分析' : 'Optional visitor analytics'}</h2>
      <p className="my-3">{isZh ? '以下两项默认关闭，开启后相应服务才会加载并可能使用 Cookie。选择保存在本浏览器。关闭会刷新本页，其他已打开的页面请刷新。无需开启就能玩游戏。下方的 PVUV 浏览量开关单独管理。' : 'Both services are off until you opt in. Each may use cookies when enabled. Your choice stays in this browser. Turning a service off reloads this page. Refresh other open tabs too. Games work either way. PVUV page counts have a separate setting below.'}</p>
      <Choice service="ga4" label={isZh ? 'Google Analytics · 页面访问与玩法互动' : 'Google Analytics · visits and gameplay events'} isZh={isZh} />
      <Choice service="clarity" label={isZh ? 'Microsoft Clarity · 热图和会话回放' : 'Microsoft Clarity · heatmaps and session replay'} isZh={isZh} />
    </section>
  );
}
