'use client';
import { useState, useRef } from 'react';
import type { Locale } from '@/i18n/config';
import { trackInteraction } from '@/lib/analytics/events';
import { blend, miss, paint, recipes } from '@/lib/games/color-mixing';
const css = (rgb: number[]) => 'rgb(' + rgb.join(',') + ')';
const btn =
  'rounded-xl border border-stone-400 px-4 py-3 font-bold disabled:opacity-40';
export function ColorMixingGame({ locale }: { locale: Locale }) {
  const en = locale === 'en',
    t = (a: string, b: string) => (en ? a : b);
  const [round, setRound] = useState(0),
    [drops, setDrops] = useState<number[]>([]),
    [tries, setTries] = useState(0),
    [share, setShare] = useState('');
  const started = useRef(false);
  const target = recipes[round],
    diff = miss(drops, target),
    full = drops.length === target.length,
    won = full && diff.every(x => x === 0),
    done = won && round === 2;
  const names = en
    ? ['Rose', 'Sun', 'Ocean', 'Cream']
    : ['玫红', '明黄', '海蓝', '奶白'];
  function log(action: string) {
    trackInteraction('color_mix_' + action, {
      locale,
      round: round + 1,
      retries: tries,
    });
  }
  function add(i: number) {
    if (full) return;
    if (!started.current) {
      started.current = true;
      log('start');
    }
    const next = [...drops, i];
    setDrops(next);
    if (next.length === target.length) {
      if (miss(next, target).every(x => x === 0)) {
        log('round');
        if (round === 2) log('complete');
      } else log('miss');
    }
  }
  function clear() {
    setTries(n => n + 1);
    setDrops([]);
    log('retry');
  }
  async function copy() {
    const text =
      t(
        'I solved all 3 paint recipes! Can you?',
        '三关配方全解开了！你也来试试？'
      ) +
      ' ' +
      location.origin +
      location.pathname;
    try {
      await navigator.clipboard.writeText(text);
      log('share_copy');
      setShare(t('Copied!', '已复制'));
    } catch {
      setShare(text);
    }
  }
  return (
    <section
      aria-label={t('Paint studio', '调色室')}
      className="mx-auto max-w-xl rounded-3xl border bg-[#fff9ed] p-4 text-stone-900 shadow-sm sm:p-6"
    >
      <div className="flex justify-between font-bold">
        <span>
          {t('Recipe', '配方')} {round + 1} / 3
        </span>
        <span>
          {drops.length} / {target.length} {t('drops', '滴')}
        </span>
      </div>
      <div className="my-4 grid grid-cols-2 gap-3">
        {[target, drops].map((a, i) => (
          <div key={i} className="rounded-2xl border bg-white p-2 text-center">
            <b>{i ? t('Your mix', '你的颜色') : t('Target', '目标色')}</b>
            <div
              className="my-2 h-24 rounded-[42%_58%_55%_45%] border shadow-inner"
              style={{ background: a.length ? css(blend(a)) : '#fafafa' }}
            />
            <span className="font-mono text-sm">
              {a.length ? blend(a).join(' · ') : '—'}
            </span>
          </div>
        ))}
      </div>
      <p aria-live="polite" className="min-h-12 text-center font-semibold">
        {won ? (
          done ? (
            t('All three solved!', '三关全解！')
          ) : (
            t('Exact match!', '完全一致！')
          )
        ) : drops.length ? (
          <>
            {full ? t('Try a swap. ', '换一滴试试。 ') : ''}
            {t('RGB needed', 'RGB 还差')}{' '}
            {diff.map(x => (x > 0 ? '+' + x : x)).join(' / ')}
          </>
        ) : (
          t(
            'Tap a color to add a drop. Use every slot.',
            '点击颜色加一滴，用满所有位置。'
          )
        )}
      </p>
      <div className="grid grid-cols-4 gap-2">
        {paint.map((rgb, i) => (
          <button
            type="button"
            disabled={full}
            key={i}
            className="rounded-xl border border-stone-300 bg-white py-2 text-sm font-bold enabled:hover:shadow-md disabled:opacity-60"
            onClick={() => add(i)}
          >
            <span
              className="mx-auto mb-1 block h-9 w-9 rotate-45 rounded-full rounded-tl-sm border"
              style={{ background: css(rgb) }}
            />
            {names[i]}
            <span className="block text-xs font-normal">{rgb.join(' ')}</span>
          </button>
        ))}
      </div>
      <p className="my-3 min-h-6 text-center text-sm">
        {drops.map(i => names[i]).join(' + ')}
      </p>
      <div className="flex flex-wrap justify-center gap-2">
        {!won ? (
          <>
            <button
              className={btn}
              disabled={!drops.length}
              onClick={() => {
                if (full) {
                  log('retry');
                  setTries(n => n + 1);
                }
                setDrops(drops.slice(0, -1));
              }}
            >
              {t('Undo', '撤销')}
            </button>
            <button className={btn} disabled={!drops.length} onClick={clear}>
              {t('Restart recipe', '重调本关')}
            </button>
          </>
        ) : (
          <>
            {done && (
              <button className={btn} onClick={copy}>
                {t('Copy challenge', '复制挑战')}
              </button>
            )}
            <button
              className={btn + ' bg-emerald-900 text-white'}
              onClick={() => {
                if (done) started.current = false;
                setRound(done ? 0 : round + 1);
                setDrops([]);
                setTries(0);
                setShare('');
              }}
            >
              {done ? t('Play again', '再来一局') : t('Next recipe', '下一关')}
            </button>
          </>
        )}
      </div>
      <p role="status" className="break-all text-center">
        {share}
      </p>
    </section>
  );
}
