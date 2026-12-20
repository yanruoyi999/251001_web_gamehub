'use client';

import { useCallback, useEffect, useState } from 'react';
import { trackInteraction } from '@/lib/analytics/events';
import { getGuideIntentProperties } from '@/lib/guide-intent';
import styles from './portal-route.module.css';

const green = '#58e8ac';
const blue = '#7ecaff';
const gates = [
  [green, 69, 'Middle green', '中间绿门'],
  [green, 69, 'Middle green', '中间绿门'],
  [green, 103, 'Bottom green', '底部绿门'],
  [green, 35, 'Top green', '顶部绿门'],
  [blue, 35, 'Top blue', '顶部蓝门'],
  [blue, 69, 'Only blue', '唯一蓝门'],
] as const;

export function PortalRoute({ locale }: { locale: string }) {
  const zh = locale === 'zh';
  const [step, setStep] = useState(0);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);
  const record = useCallback(
    (action: string) => {
      const data = getGuideIntentProperties('ovo-walkthrough', action, locale);
      if (data)
        trackInteraction('guide_topic_open', data, {
          waitForInitialization: true,
        });
    },
    [locale]
  );

  useEffect(() => {
    if (!running) return;
    const timer = window.setTimeout(() => {
      if (step < gates.length - 1) setStep(step + 1);
      else {
        setRunning(false);
        setDone(true);
        record('route_finish');
      }
    }, 1500);
    return () => window.clearTimeout(timer);
  }, [running, step, record]);

  return (
    <figure
      className="my-4 max-w-xl rounded-2xl bg-[#102036] p-3 text-white"
      data-portal-route
    >
      <figcaption className="flex items-center justify-between gap-2 px-1">
        <strong>
          {zh ? '第 46 关 · 选门顺序' : 'Level 46 · Portal order'}
        </strong>
        <span className="text-xs text-slate-300">
          {zh ? '路线示意' : 'Route diagram'}
        </span>
      </figcaption>
      <div className="grid grid-cols-3 gap-1">
        {gates.map(([color, y, en, cn], i) => (
          <button
            type="button"
            key={en + i}
            aria-pressed={step === i}
            className="min-h-12 rounded-lg text-sm font-bold focus-visible:ring-2"
            style={{
              backgroundColor: step === i ? color : '#233b56',
              color: step === i ? '#102036' : 'white',
            }}
            onClick={() => {
              setRunning(false);
              setDone(false);
              setStep(i);
              record('route_step');
            }}
          >
            <svg
              viewBox="0 0 120 144"
              aria-hidden="true"
              className="mx-auto w-full max-w-28"
            >
              <rect
                x="3"
                y="10"
                width="114"
                height="125"
                rx="12"
                fill="#192f49"
                stroke={step === i ? color : '#334b62'}
              />
              {[35, 69, 103].map(h =>
                i === gates.length - 1 && h !== y ? null : (
                  <g key={h}>
                    <rect
                      x="78"
                      y={h - 13}
                      width="18"
                      height="26"
                      rx="8"
                      fill="#09182b"
                      stroke={h === y ? color : '#61758c'}
                      strokeWidth="3"
                    />
                    {h === y && (
                      <rect
                        x="84"
                        y={h - 7}
                        width="6"
                        height="14"
                        rx="3"
                        fill={color}
                      />
                    )}
                  </g>
                )
              )}
              <path
                d={`M19 ${y} H69 m-9 -7 9 7 -9 7`}
                fill="none"
                stroke={color}
                strokeWidth="3"
                strokeLinecap="round"
              />
              {running && step === i && (
                <circle
                  cx="19"
                  cy={y}
                  r="5"
                  fill="white"
                  className={styles.marker}
                />
              )}
            </svg>
            <span className="block py-2">
              {i + 1}. {zh ? cn : en}
            </span>
          </button>
        ))}
      </div>
      <button
        type="button"
        className="mt-2 min-h-11 w-full rounded-lg bg-white font-semibold text-slate-900"
        onClick={() => {
          if (running) {
            setRunning(false);
            return;
          }
          setStep(0);
          setDone(false);
          setRunning(true);
          record('route_play');
        }}
      >
        {running
          ? zh
            ? '停止演示'
            : 'Stop demo'
          : done
            ? zh
              ? '再看一次'
              : 'Replay route'
            : zh
              ? '播放路线'
              : 'Play route'}
      </button>
    </figure>
  );
}
