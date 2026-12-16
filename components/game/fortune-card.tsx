'use client';

import * as React from 'react';
import { trackInteraction } from '@/lib/analytics/events';
import {
  formatFullUsd,
  getProductById,
  type Purchase,
  type SpendGameLocale,
} from '@/lib/games/spend-bill-gates-money';

export function FortuneCard({
  purchases,
  total,
  locale,
  identity,
}: {
  purchases: Purchase[];
  total: number;
  locale: SpendGameLocale;
  identity: string;
}) {
  const ref = React.useRef<HTMLCanvasElement>(null);
  const zh = locale === 'zh';
  const [png, setPng] = React.useState<string>();
  const [error, setError] = React.useState(false);
  React.useEffect(() => {
    const ctx = ref.current?.getContext('2d');
    if (!ctx) {
      setPng(undefined);
      setError(true);
      return;
    }
    const bg = ctx.createLinearGradient(0, 0, 1080, 980);
    bg.addColorStop(0, '#0d4942');
    bg.addColorStop(0.65, '#09282c');
    bg.addColorStop(1, '#051a23');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1080, 980);
    ctx.strokeStyle = '#ffd78436';
    ctx.lineWidth = 2;
    for (let i = 0; i < 24; i++) {
      ctx.beginPath();
      ctx.ellipse(940, 120, 200, 60, (i * Math.PI) / 24, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.strokeStyle = '#efd189';
    ctx.strokeRect(24, 24, 1032, 932);
    const text = (
      s: string,
      x: number,
      y: number,
      size: number,
      color = '#fff9e9',
      width = 920
    ) => {
      ctx.font = 'bold ' + size + 'px system-ui, sans-serif';
      ctx.fillStyle = color;
      ctx.fillText(s, x, y, width);
    };
    text('LUMA  /  $100B CHALLENGE', 72, 104, 32, '#ffdb88');
    text(identity, 72, 214, 68);
    text(zh ? '我的总消费' : 'I SPENT', 72, 300, 34, '#9dedce');
    text(formatFullUsd(total, locale), 72, 406, 108, '#ffe093');
    const top = purchases
      .map(p => ({ p, item: getProductById(p.productId) }))
      .sort(
        (a, b) =>
          (b.item?.price ?? 0) * b.p.count - (a.item?.price ?? 0) * a.p.count
      )
      .slice(0, 3);
    top.forEach(({ p, item }, i) => {
      if (!item) return;
      const y = 502 + i * 103,
        amount = item.price * p.count;
      text(
        item.emoji + ' ' + item.name[locale] + ' ×' + p.count,
        72,
        y,
        40,
        '#fff9e9',
        535
      );
      ctx.textAlign = 'right';
      text(formatFullUsd(amount, locale), 1008, y, 35, '#ffdb88', 370);
      ctx.textAlign = 'left';
      ctx.fillStyle = '#38605d';
      ctx.fillRect(72, y + 22, 936, 12);
      ctx.fillStyle = ['#ffda85', '#8eedd0', '#ffa77e'][i];
      ctx.fillRect(72, y + 22, (936 * amount) / total, 12);
    });
    text(
      zh ? '换你来，能刚好花光吗？' : 'Can you spend every last dollar?',
      72,
      851,
      48
    );
    text(
      'lumagamehub.com' + (zh ? '' : '/en') + '/games/spend-bill-gates-money',
      72,
      918,
      30,
      '#a7d7ca'
    );
    try {
      const data = ctx.canvas.toDataURL('image/png');
      if (!data.startsWith('data:image/png')) throw new Error('PNG unavailable');
      setPng(data);
      setError(false);
    } catch {
      setPng(undefined);
      setError(true);
    }
  }, [purchases, total, locale, identity, zh]);
  return (
    <div className="mx-auto mt-4 max-w-md">
      <canvas
        ref={ref}
        width={1080}
        height={980}
        className="w-full rounded-xl"
        aria-label={
          zh ? '消费战绩和前三笔最大开销' : 'Spending card and top purchases'
        }
        role="img"
      />
      {png && (
        <a
          href={png}
          download="luma-100b.png"
          data-testid="save-fortune"
          className="inline-flex min-h-11 items-center font-bold text-amber-200 underline underline-offset-4"
          onClick={() => trackInteraction('billionaire_card_download_click', {
            locale,
            source: 'spend_bill_gates_money',
          })}
        >
          {zh ? '保存战绩图 PNG' : 'Save my scorecard · PNG'}
        </a>
      )}
      {error && (
        <p role="alert">
          {zh
            ? '请截屏保存，或直接分享链接。'
            : 'Take a screenshot or share the link instead.'}
        </p>
      )}
    </div>
  );
}
