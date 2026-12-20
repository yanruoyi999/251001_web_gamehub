'use client';
import { useState, useEffect } from 'react';
import { trackInteraction } from '@/lib/analytics/events';
import { assemble, puzzles } from '@/lib/games/split-mosaic';
const tiles = {
  A: ['◆', '#0f766e'],
  B: ['●', '#c2410c'],
  C: ['▲', '#6d28d9'],
  D: ['✦', '#1d4ed8'],
};
function Panel({ rows, cut }: { rows: string[]; cut?: number }) {
  return (
    <div className="mx-auto my-2 max-w-sm">
      {rows.map((row, i) => (
        <div className="flex gap-1 mb-1" key={i}>
          {[...row].map((cell, j) => {
            const [symbol, color] = tiles[cell as keyof typeof tiles];
            return (
              <span
                key={j}
                className="flex aspect-square flex-1 items-center justify-center rounded-lg text-xl font-black text-white shadow-inner"
                style={{ background: color, marginLeft: j === cut ? 12 : 0 }}
              >
                {symbol}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
}
export function SplitMosaic({ locale }: { locale: 'en' | 'zh' }) {
  const [level, setLevel] = useState(0),
    [cut, setCut] = useState(0),
    [bits, setBits] = useState(0),
    [hint, setHint] = useState(false),
    [copy, setCopy] = useState('');
  const t = (a: string, b: string) => (locale === 'en' ? a : b);
  useEffect(() => {
    const n = Number(location.hash.slice(1));
    if (Number.isInteger(n) && n >= 1 && n <= puzzles.length) setLevel(n - 1);
  }, []);
  const { grid, target } = puzzles[level],
    result = cut ? assemble(grid, cut, bits) : grid;
  const match = (a: string[]) => a.join() === target.join();
  const won = match(result);
  const action = (a: string) =>
    trackInteraction('mosaic_' + a, {
      locale,
      round: level + 1,
      hint_used: Number(hint),
    });
  function reset(n: number) {
    setBits(0);
    setCut(0);
    setCopy('');
    setHint(false);
    setLevel(n);
    history.replaceState(history.state, '', '#' + (n + 1));
  }
  const style =
    'min-h-11 rounded-xl border border-slate-400 px-3 py-2 font-semibold aria-pressed:bg-teal-800 aria-pressed:text-white disabled:opacity-50';
  return (
    <div
      className="rounded-3xl bg-amber-50 p-4 text-slate-900 text-center"
      data-mosaic
    >
      <div className="flex justify-between gap-2 items-center">
        <select
          className="p-2 rounded-lg bg-white"
          aria-label={t('Puzzle', '选题')}
          value={level}
          onChange={e => reset(+e.target.value)}
        >
          {puzzles.map((_, i) => (
            <option key={i} value={i}>
              {t('Puzzle', '题目')} {i + 1} / 24
            </option>
          ))}
        </select>
        <button
          className={style}
          onClick={() => {
            action('retry');
            reset(level);
          }}
        >
          {t('Reset', '重置')}
        </button>
      </div>
      <div className="grid sm:grid-cols-2 gap-4 my-4">
        <div>
          {t('Target', '目标')}
          <Panel rows={target} />
        </div>
        <div>
          {t('Your mosaic', '你的拼图')}
          <Panel
            rows={result}
            cut={cut ? (bits & 4 ? grid[0].length - cut : cut) : undefined}
          />
        </div>
      </div>
      <p>
        {t('Cut the original after column', '按原图选择切口，切在第几列后？')}
      </p>
      <div className="my-3 flex justify-center gap-1 flex-wrap">
        {[...grid[0].slice(1)].map((_, i) => (
          <button
            key={i}
            className={style + ' min-w-11'}
            disabled={won}
            aria-pressed={cut === i + 1}
            onClick={() => {
              action(cut ? 'recut' : 'start');
              setBits(0);
              setCut(i + 1);
            }}
          >
            {i + 1}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-2 justify-center">
        {[
          t('Turn left 180°', '左片转180°'),
          t('Turn right 180°', '右片转180°'),
          t('Swap', '对调'),
        ].map((label, i) => (
          <button
            key={i}
            disabled={!cut || won}
            className={style}
            aria-pressed={Boolean(
              bits & (1 << (i < 2 && bits & 4 ? 1 - i : i))
            )}
            onClick={() => {
              const next = bits ^ (1 << (i < 2 && bits & 4 ? 1 - i : i));
              setBits(next);
              if (match(assemble(grid, cut, next))) action('complete');
            }}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="mt-4" role="status">
        {won ? (
          <button
            className="rounded-xl bg-teal-800 px-5 py-3 font-bold text-white"
            onClick={() => reset((level + 1) % 24)}
          >
            {level === 23
              ? t('Solved! Back to 1', '成功！回到首题')
              : t('Solved! Next puzzle', '成功！下一题')}
          </button>
        ) : hint ? (
          t('Try cutting after column ', '试试切在这一列后面 ') +
          [...grid[0]].findIndex(
            (_, j) =>
              j > 0 &&
              Array.from({ length: 8 }, (_, k) =>
                match(assemble(grid, j, k))
              ).some(Boolean)
          )
        ) : (
          <button
            className={style}
            onClick={() => {
              action('hint');
              setHint(true);
            }}
          >
            {t('Reveal the cut', '提示切口')}
          </button>
        )}
      </div>
      <button
        className="mt-3 min-h-11 underline"
        onClick={async () => {
          const link = location.origin + location.pathname + '#' + (level + 1);
          try {
            await navigator.clipboard.writeText(link);
            setCopy(t('Copied', '已复制'));
            action('share_copy');
          } catch {
            setCopy(link);
          }
        }}
      >
        {t('Copy puzzle link', '复制同题链接')}
      </button>
      <div className="break-all" role="status">
        {copy}
      </div>
    </div>
  );
}
