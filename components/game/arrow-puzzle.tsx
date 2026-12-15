'use client';
import { useRef, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import type { Locale } from '@/i18n/config';
import { boards, blocker } from '@/lib/games/arrow-puzzle';
import { trackInteraction } from '@/lib/analytics/events';

export function ArrowPuzzle({ locale }: { locale: Locale }) {
  const zh = locale === 'zh';
  const [level, setLevel] = useState(0);
  const [board, setBoard] = useState(boards[0]);
  const [mark, setMark] = useState<number[]>([]);
  const [message, setMessage] = useState('');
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
      { locale, level: level + 1, ...extra },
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
    setBoard(board.slice(0, p) + '.' + board.slice(p + 1));
    setMessage(zh ? coord(p) + ' 已移出' : coord(p) + ' cleared');
    if (count === 1)
      record('arrow_puzzle_complete', {
        hint_used: Number(helped.current),
        blocked_moves: errors.current,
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
      {count ? (
        <div
          className="grid gap-1 rounded-2xl bg-slate-950 p-2"
          style={{ gridTemplateColumns: 'repeat(' + n + ',minmax(0,1fr))' }}
        >
          {[...board].map((c, i) =>
            c === '.' ? (
              <span
                key={i}
                className="aspect-square self-center rounded-lg bg-slate-900"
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
                  'relative grid aspect-square w-full place-items-center rounded-lg text-slate-950 transition-colors focus-visible:ring-2 focus-visible:ring-white ' +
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
      ) : (
        <div className="rounded-2xl bg-slate-950 p-6 text-center text-white">
          <p className="mb-4">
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
            onClick={() => change((level + 1) % boards.length)}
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
