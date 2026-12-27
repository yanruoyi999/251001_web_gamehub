'use client';
import { useRef, useState } from 'react';
import { ArrowUp, Image as Picture } from 'lucide-react';
import type { Locale } from '@/i18n/config';
import { boards, blocker } from '@/lib/games/arrow-puzzle';
import { trackInteraction } from '@/lib/analytics/events';

const postcards = {
  en: [
    'Dusk Lake',
    'Beacon Bay',
    'First Flight',
    'Desert Bloom',
    'Northern Lights',
    'Lift-off',
  ],
  zh: [
    '暮色山湖',
    '灯塔海湾',
    '热气球之旅',
    '沙漠花开',
    '极光小屋',
    '飞向星空',
  ],
};

export function ArrowPuzzle({ locale }: { locale: Locale }) {
  const zh = locale === 'zh';
  const [level, setLevel] = useState(0);
  const [board, setBoard] = useState(boards[0]);
  const [mark, setMark] = useState<number[]>([]);
  const [message, setMessage] = useState('');
  const [reveal, setReveal] = useState(true);
  const revealed = useRef(false);
  const picture = postcards[zh ? 'zh' : 'en'][level];
  const started = useRef(false),
    helped = useRef(false),
    errors = useRef(0);
  const n = Math.sqrt(board.length);
  const count = board.replaceAll('.', '').length;
  const coord = (p: number) =>
    String.fromCharCode(65 + (p % n)) + (Math.floor(p / n) + 1);
  function record(name: string, extra: Record<string, string | number> = {}) {
    trackInteraction(
      name,
      {
        locale,
        level: level + 1,
        art_mode: reveal ? 'reveal' : 'classic',
        ...extra,
      },
      { waitForInitialization: true }
    );
  }
  function start() {
    if (!started.current) {
      started.current = true;
      record('arrow_puzzle_start');
    }
  }
  function change(i: number) {
    if (i === level) record('arrow_puzzle_reset');
    else {
      revealed.current = false;
      started.current = false;
      helped.current = false;
      errors.current = 0;
    }
    setLevel(i);
    setBoard(boards[i]);
    setMark([]);
    setMessage('');
  }
  function tap(p: number) {
    start();
    const hit = blocker(board, p);
    if (hit !== -1) {
      errors.current++;
      if (errors.current === 1)
        record('arrow_puzzle_blocked', { cell: coord(p), blocker: coord(hit) });
      setMark([p, hit]);
      setMessage(
        zh
          ? coord(p) + ' 被 ' + coord(hit) + ' 挡住。先检查橙色箭头的前方。'
          : coord(hit) + ' blocks ' + coord(p) + '. Trace the amber arrow next.'
      );
      return;
    }
    setMark([]);
    if (reveal && !revealed.current) {
      revealed.current = true;
      record('arrow_puzzle_reveal');
    }
    setBoard(board.slice(0, p) + '.' + board.slice(p + 1));
    setMessage(zh ? coord(p) + ' 已移出' : coord(p) + ' cleared');
    if (count === 1)
      record('arrow_puzzle_complete', {
        hint_used: Number(helped.current),
        blocked_moves: errors.current,
        art_seen: Number(revealed.current),
      });
  }
  function hint() {
    start();
    const p = [...board].findIndex(
      (c, i) => c !== '.' && blocker(board, i) === -1
    );
    if (p < 0) return;
    if (!helped.current) record('arrow_puzzle_hint');
    helped.current = true;
    setMark([p]);
    setMessage(
      zh
        ? coord(p) + ' 前方一直到边界都是空的。'
        : coord(p) + ' has a clear path to the edge.'
    );
  }
  const btn =
    'min-h-11 rounded-xl border border-border px-4 font-semibold hover:bg-secondary';
  return (
    <section
      aria-label={zh ? '箭头棋盘' : 'Arrow puzzle board'}
      className="mx-auto max-w-md rounded-3xl border border-border bg-card p-3 shadow-sm sm:p-5"
    >
      <div className="flex items-center justify-between font-bold">
        <span>
          {zh ? '关卡' : 'Level'} {level + 1} / {boards.length}
        </span>
        <button
          type="button"
          aria-pressed={reveal}
          onClick={() => {
            record('arrow_puzzle_art_toggle', { enabled: Number(!reveal) });
            setReveal(!reveal);
          }}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-border px-2 text-xs aria-pressed:bg-teal-100 aria-pressed:text-teal-950"
        >
          <Picture size={16} aria-hidden="true" />
          {zh ? '揭画' : 'Reveal art'}
          <span aria-hidden="true">
            {zh ? (reveal ? '开' : '关') : reveal ? 'On' : 'Off'}
          </span>
        </button>
        <span className="text-sm text-muted-foreground">
          {count}
          {zh ? ' 枚剩余' : ' left'}
        </span>
      </div>
      <p role="status" className="my-2 min-h-12 text-sm leading-6">
        {!count
          ? zh
            ? '本关完成！'
            : 'Board cleared!'
          : message ||
            (level === 0
              ? zh
                ? '试点左上角 A1。跨过空格后，谁挡住了它？'
                : 'Try A1 at top left. What blocks it beyond the gap?'
              : zh
                ? '独立挑战：找一枚前方无障碍的箭头。'
                : 'Solo challenge: find a clear path to the edge.')}
      </p>
      {(count > 0 || reveal) && (
        <div className="rounded-2xl bg-slate-950 p-2">
          <div
            className="relative isolate grid aspect-square overflow-hidden rounded-xl"
            style={{
              gridTemplateColumns: 'repeat(' + n + ',minmax(0,1fr))',
              gridTemplateRows: 'repeat(' + n + ',minmax(0,1fr))',
            }}
          >
            {reveal && (
              <div
                aria-hidden={count > 0}
                role={count ? undefined : 'img'}
                aria-label={count ? undefined : picture}
                className="pointer-events-none absolute inset-0 -z-10 bg-cover"
                style={{
                  backgroundImage:
                    'url(/images/arrow-art/' + (level + 1) + '.svg)',
                }}
              />
            )}
            {[...board].map((c, i) =>
              c === '.' ? (
                <span
                  key={i}
                  aria-hidden="true"
                  className={
                    reveal ? 'aspect-square' : 'm-0.5 rounded-lg bg-slate-900'
                  }
                />
              ) : (
                <button
                  key={i}
                  type="button"
                  aria-label={
                    coord(i) +
                    ' ' +
                    (zh
                      ? ['上', '右', '下', '左']
                      : ['up', 'right', 'down', 'left'])['↑→↓←'.indexOf(c)]
                  }
                  onClick={() => tap(i)}
                  className={
                    'relative m-0.5 grid place-items-center rounded-lg text-slate-950 transition-colors focus-visible:ring-2 focus-visible:ring-white ' +
                    (mark[1] === i
                      ? 'bg-amber-300'
                      : mark[0] === i
                        ? 'bg-teal-300'
                        : 'bg-slate-100 hover:bg-teal-100')
                  }
                >
                  <span className="absolute left-0.5 top-0 text-[9px] font-semibold">
                    {coord(i)}
                  </span>
                  <ArrowUp
                    aria-hidden="true"
                    className="mt-1 h-1/2 w-1/2"
                    strokeWidth={3}
                    style={{
                      transform: 'rotate(' + 90 * '↑→↓←'.indexOf(c) + 'deg)',
                    }}
                  />
                </button>
              )
            )}
          </div>
        </div>
      )}
      {!count && (
        <div className="mt-2 rounded-2xl bg-slate-950 px-3 py-3 text-center text-white">
          {reveal && <p className="mb-1 font-bold text-teal-200">{picture}</p>}
          <p className="mb-3 text-sm">
            {helped.current
              ? zh
                ? '使用过提示'
                : 'Solved with a hint'
              : zh
                ? '未使用提示'
                : 'Solved without hints'}
          </p>
          <button
            type="button"
            className="min-h-12 rounded-xl bg-teal-300 px-5 font-bold text-slate-950"
            onClick={() => {
              record(
                level === boards.length - 1
                  ? 'arrow_puzzle_replay'
                  : 'arrow_puzzle_next'
              );
              change((level + 1) % boards.length);
            }}
          >
            {level === boards.length - 1
              ? zh
                ? '从头再玩'
                : 'Play again'
              : zh
                ? '下一关'
                : 'Next level'}
          </button>
        </div>
      )}
      <div className="mt-3 flex justify-between gap-2">
        <button type="button" className={btn} onClick={() => change(level)}>
          {zh ? '重置棋盘' : 'Reset board'}
        </button>
        {count > 0 && (
          <button type="button" className={btn} onClick={hint}>
            {zh ? '提示' : 'Hint'}
          </button>
        )}
      </div>
    </section>
  );
}
