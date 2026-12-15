'use client';
import { useState } from 'react';
import { trackEvent } from '@/lib/gtag';

export function MoonCycle({ locale }: { locale: string }) {
  const en = locale === 'en';
  const [out, setOut] = useState('');
  return (
    <form
      className="my-6 rounded-xl border p-5"
      onChange={() => setOut('')}
      onSubmit={e => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        const [before, t, after, u, cost] = Array.from({ length: 5 }, (_, i) =>
          Number(data.get('v' + i))
        );
        // Compare hundredths exactly, including rates such as 0.1/0.3 and 0.3/0.9.
        const cents = (v: number) => BigInt(Math.round(v * 100));
        const gain =
          (60 * Number(cents(after) * cents(t) - cents(before) * cents(u))) /
          Number(cents(t) * cents(u));
        const show = (x: number) =>
          Number(x.toPrecision(4)).toLocaleString(en ? 'en-US' : 'zh-CN', {
            maximumSignificantDigits: 4,
          });
        setOut(
          show((60 * before) / t) +
            ' → ' +
            show((60 * after) / u) +
            (en ? ' per minute. ' : ' 每分钟。') +
            (gain > 0
              ? (en ? 'Payback in ' : '回本约需 ') +
                show(cost / gain) +
                (en ? ' minutes.' : ' 分钟。')
              : en
                ? 'No payback at these rates.'
                : '当前收益无法回本。')
        );
        trackEvent('moon_cycle_compare', {
          locale,
          improved: gain > 0 ? 'yes' : 'no',
        });
      }}
    >
      <h2 className="text-xl font-bold">
        {en ? 'Compare your runs' : '比较两次清扫'}
      </h2>
      <p>
        {en
          ? 'Replace the example with your totals. Use the same currency throughout.'
          : '请将示例换成实测总数，收入和花费使用同一货币。'}
      </p>
      <div className="my-4 grid gap-3 sm:grid-cols-2">
        {(en
          ? [
              'Before · earnings',
              'Before · seconds',
              'After · earnings',
              'After · seconds',
              'Upgrade cost',
            ]
          : ['原收入', '原耗时（秒）', '新收入', '新耗时（秒）', '升级成本']
        ).map((x, i) => (
          <label key={i}>
            {x}
            <input
              className="block min-h-11 w-full rounded border bg-background px-3"
              required
              type="number"
              name={'v' + i}
              min={i === 0 || i === 2 ? 0 : 0.01}
              max={1000000000}
              step="0.01"
              defaultValue={[100, 60, 150, 75, 400][i]}
            />
          </label>
        ))}
      </div>
      <button className="rounded-lg bg-primary px-4 py-3 text-primary-foreground">
        {en ? 'Calculate payback' : '计算回本时间'}
      </button>
      <output className="mt-3 block font-bold" aria-live="polite">
        {out}
      </output>
    </form>
  );
}
