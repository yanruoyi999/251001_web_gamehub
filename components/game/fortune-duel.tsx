'use client';
import * as React from 'react';
import { caps, deck, score, invitation } from '@/lib/games/fortune-duel';
import { trackInteraction } from '@/lib/analytics/events';
import type { SpendGameLocale } from '@/lib/games/spend-bill-gates-money';
import { SpendBillGatesMoneyShareSheet } from './spend-bill-gates-money-share-sheet';

export type Duel = { level: number; spent?: number };
const money = (n: number) => '$' + n / 1e6 + 'M';
const action =
  'min-h-11 rounded-xl bg-amber-300 px-5 py-3 font-bold text-slate-950 disabled:bg-slate-600 disabled:text-slate-300';

export function useDuel(locale: SpendGameLocale) {
  const [game, set] = React.useState<Duel | null>(null);
  const seen = React.useRef('');
  React.useEffect(() => {
    const read = () => {
      const hash = window.location.hash;
      if (hash === seen.current) return;
      seen.current = hash;
      const parsed = invitation(hash);
      if (parsed) {
        set(parsed);
        trackInteraction(
          'billionaire_duel_open',
          { locale, level: parsed.level },
          { waitForInitialization: true }
        );
      } else set(null);
    };
    read();
    window.addEventListener('hashchange', read);
    return () => window.removeEventListener('hashchange', read);
  }, [locale]);
  function change(next: Duel | null) {
    if (location.hash.startsWith('#duel=')) {
      history.replaceState(
        history.state,
        '',
        location.pathname + location.search
      );
      seen.current = '';
    }
    set(next);
  }
  return { game, change };
}

export function FortuneDuel({
  locale,
  game,
  change,
}: {
  locale: SpendGameLocale;
  game: Duel;
  change: (g: Duel | null) => void;
}) {
  const zh = locale === 'zh';
  const [mask, setMask] = React.useState(0);
  const [done, finish] = React.useState(false);
  const [url, setUrl] = React.useState('');
  const active = React.useRef(false);
  const { level, spent: target } = game;
  const cap = caps[level];
  const { count, spent } = score(mask);
  const props = {
    locale,
    level,
    invited: target !== undefined,
    duel_version: 1,
  };
  const outcome =
    target === undefined
      ? 'solo'
      : spent === target
        ? 'tie'
        : spent > target
          ? 'win'
          : 'loss';
  const title = zh ? '三件定胜负' : 'Three picks. One budget.';
  const gap = cap - spent;
  const result = {
    solo: zh ? '你的战绩' : 'Your score',
    win: zh ? '你赢了' : 'You win',
    loss: zh ? '好友胜出' : 'Your friend wins',
    tie: zh ? '平局' : 'A tie',
  };
  function reset() {
    setMask(0);
    finish(false);
    setUrl('');
    active.current = false;
  }
  return (
    <div className="mx-auto max-w-2xl px-4 py-6 text-center">
      <div className="flex items-center justify-between text-sm text-amber-200">
        <button className="min-h-11 underline" onClick={() => change(null)}>
          ← {zh ? '自由模式' : 'Free play'}
        </button>
        <strong>{zh ? '好友挑战' : 'FRIEND CHALLENGE'}</strong>
      </div>
      <h2 className="text-2xl font-black">{title}</h2>
      <p className="my-2 text-sm text-slate-300">
        {zh
          ? '选三件不同商品，不超预算，余钱少的赢。同额平局。M 代表百万美元，价格为游戏设定。'
          : 'Pick three different items. Stay under or on budget. Least cash left wins. Equal scores tie. M = million fictional dollars.'}
      </p>
      {target === undefined ? (
        <div className="flex justify-center gap-2">
          {caps.map((c, i) => (
            <button
              key={c}
              aria-pressed={level === i}
              className="min-h-11 rounded-lg border border-white/20 px-3 aria-pressed:border-amber-300 aria-pressed:text-amber-300"
              onClick={() => {
                if (i !== level) {
                  reset();
                  change({ level: i });
                }
              }}
            >
              {money(c)}
            </button>
          ))}
        </div>
      ) : (
        <p className="text-amber-200">
          {zh ? '好友花费' : 'Friend spent'} {money(target)} / {money(cap)}
        </p>
      )}
      <FortuneSkyline lights={count} />
      <div className="my-3 overflow-hidden rounded-2xl border border-amber-200/30 bg-gradient-to-tr from-indigo-950 via-slate-900 to-teal-900 p-4">
        <div
          className="flex justify-between font-bold tabular-nums"
          aria-live="polite"
        >
          <span>
            {count}/3 · {money(spent)}
          </span>
          <span className="text-amber-200">
            {zh ? '剩余' : 'Left'} {money(gap)}
          </span>
        </div>
        <div className="mt-3 flex h-5 overflow-hidden rounded-md bg-black/40">
          {deck.map((item, i) => (
            <div
              key={item.id}
              style={{
                width: (mask & (1 << i) ? (100 * item.price) / cap : 0) + '%',
                backgroundColor: [
                  '#fde68a',
                  '#86efac',
                  '#fda4af',
                  '#a5b4fc',
                  '#67e8f9',
                  '#fb923c',
                  '#d8b4fe',
                ][i],
              }}
              className="transition-[width] duration-300 motion-reduce:transition-none"
            />
          ))}
        </div>
      </div>
      {done ? (
        <div role="status" className="my-6">
          <h3
            data-testid="duel-outcome"
            className="text-3xl font-black text-amber-200"
          >
            {result[outcome]}
          </h3>
          <p className="my-4">
            {deck
              .filter((_, i) => mask & (1 << i))
              .map(item => item.emoji + ' ' + money(item.price))
              .join(' + ')}{' '}
            = {money(spent)}
          </p>
          <button
            data-testid="duel-share"
            className={action}
            onClick={() => {
              setUrl(
                location.origin +
                  location.pathname +
                  '#duel=1' +
                  level +
                  '-' +
                  mask
              );
              trackInteraction('billionaire_duel_share_open', props);
            }}
          >
            {zh ? '发起好友挑战' : 'Challenge a friend'}
          </button>
          <button className="ml-3 min-h-11 underline" onClick={reset}>
            {zh ? '再试一次' : 'Try again'}
          </button>
          <p className="mt-3 text-sm text-slate-300">
            {zh
              ? '链接包含本局预算档和所选商品，仅供好友娱乐。'
              : 'The link contains the budget and your picks. Friendly scores only.'}
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-2">
            {deck.map((item, i) => {
              const picked = !!(mask & (1 << i));
              return (
                <button
                  key={item.id}
                  aria-pressed={picked}
                  data-testid={'duel-' + item.id}
                  disabled={!picked && (count === 3 || item.price > gap)}
                  className="flex min-h-16 items-center gap-2 rounded-xl border border-white/20 p-2 text-left text-sm aria-pressed:border-amber-300 aria-pressed:bg-amber-300/10 disabled:opacity-50"
                  onClick={() => {
                    if (!active.current) {
                      active.current = true;
                      trackInteraction('billionaire_duel_start', props);
                    }
                    setMask(mask ^ (1 << i));
                  }}
                >
                  <span aria-hidden="true" className="text-2xl">
                    {item.emoji}
                  </span>
                  <span>
                    {item.name[locale]}
                    <b className="block text-amber-200">
                      {picked ? '✓ ' : ''}
                      {money(item.price)}
                    </b>
                  </span>
                </button>
              );
            })}
            <button
              data-testid="duel-finish"
              disabled={count !== 3}
              className={action}
              onClick={() => {
                finish(true);
                trackInteraction('billionaire_duel_finish', {
                  ...props,
                  outcome,
                });
              }}
            >
              {zh ? '结算' : 'Score picks'}
            </button>
          </div>
          <p className="mt-3 text-sm text-slate-300">
            {zh
              ? '再点已选商品可撤销。若余钱不够选满三件，先换掉一件。'
              : 'Tap a pick again to undo it. If nothing fits, swap out a pick.'}
          </p>
        </>
      )}
      <SpendBillGatesMoneyShareSheet
        locale={locale}
        open={!!url}
        onClose={() => setUrl('')}
        shareUrl={url}
        shareTitle={title}
        shareText={
          zh
            ? '预算' +
              money(cap) +
              '，我用三件商品花了' +
              money(spent) +
              '，你能更接近上限吗？'
            : 'I spent ' +
              money(spent) +
              ' of ' +
              money(cap) +
              ' in three picks. Can you get closer?'
        }
        identityEmoji="🏆"
        identityLabel={title}
        totalSpentLabel={zh ? '花费' : 'Spent'}
        totalSpentValue={money(spent)}
        onShare={method =>
          trackInteraction('billionaire_duel_share_click', { ...props, method })
        }
      />
    </div>
  );
}

export function DuelHint({ locale }: { locale: SpendGameLocale }) {
  return (
    <details
      className="mx-auto mb-6 max-w-2xl rounded-xl border border-teal-300/30 bg-slate-900 p-5 text-slate-200"
      onToggle={e => {
        if (e.currentTarget.open)
          trackInteraction('billionaire_example_open', { locale });
      }}
    >
      <summary className="cursor-pointer font-bold text-teal-200">
        {locale === 'zh'
          ? '挑战提示 · 游艇组合只差 500 万，还能更近吗？'
          : 'Challenge hint · Can you beat a yacht with $5M left?'}
      </summary>
      {locale === 'zh' ? (
        <>
          <p className="mt-3">
            游戏虚构预算为 5.3 亿美元。游艇 3 亿、私人岛屿 1.5 亿、私人飞机 7500
            万，合计 5.25 亿。试试把三件全换掉。
          </p>
          <p className="mt-3">
            雇一万名厨师 5 亿，添一组跑车 2500 万，最后买一个黄金马桶 100
            万。合计 5.26 亿，还剩 400 万，刚好赢前一手 100 万。
          </p>
          <p className="mt-3">
            换到 4.75
            亿档，厨师已超预算。保留游艇和岛屿，第三件要多少钱才能刚好花光？
          </p>
        </>
      ) : (
        <>
          <p className="mt-3">
            With a fictional $530M budget, take a $300M yacht, a $150M island
            and a $75M jet. That’s $525M, leaving $5M. Can you beat it by
            replacing all three?
          </p>
          <p className="mt-3">
            Hire 10,000 chefs for $500M, add a $25M supercar collection and
            finish with a $1M golden toilet. The cheapest item makes the
            difference. You spent $526M and left $4M, beating the yacht by $1M.
          </p>
          <p className="mt-3">
            Try the $475M round. The chefs alone cost too much. Keep the yacht
            and island. What price must your last pick have to land exactly on
            budget?
          </p>
        </>
      )}
    </details>
  );
}

export function FortuneSkyline({ lights }: { lights: number }) {
  return (
    <svg
      viewBox="0 0 400 66"
      aria-hidden="true"
      className="mx-auto w-full max-w-md"
    >
      <circle cx="294" cy="39" r="32" fill="#ffcf79" />
      <path
        fill="#214353"
        d="M0 60L50 40 85 51 142 23 204 55 264 38 320 49 359 31 400 60V65H0Z"
      />
      {[23, 35, 27, 42, 25, 52, 39, 29, 46, 20, 36, 49, 26, 33, 17].map(
        (height, i) => (
          <g key={i} transform={`translate(${22 + i * 24} ${63 - height})`}>
            <path
              fill="#101a32"
              stroke="#538b97"
              d={`M0 ${height} V0 h19 V${height}`}
            />
            {height > 40 && <path stroke="#ffd279" d="M9 0v-8" />}
            {Array.from({ length: Math.floor(height / 7) }, (_, j) => (
              <path
                key={j}
                className="transition-colors duration-500 motion-reduce:transition-none"
                strokeDasharray="3 2"
                strokeWidth="2"
                stroke={(i + 2 * j) % 4 <= lights ? '#ffd585' : '#39546a'}
                d={`M3 ${5 + j * 7}h13`}
              />
            ))}
          </g>
        )
      )}
      <path stroke="#59cfc3" d="M0 64H400" />
      <path
        fill="#fff1c7"
        d="M94 14l15 1 10-7 4 1-6 7 10 2q6 3 0 4l-31-4-5-6z"
      />
    </svg>
  );
}
