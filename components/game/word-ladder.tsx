'use client';

import {
  useRef,
  useState,
  useEffect,
  useCallback,
  type FormEvent,
} from 'react';
import { Button } from '@/components/ui/button';
import type { Locale } from '@/i18n/config';
import { trackInteraction } from '@/lib/analytics/events';
import {
  checkMove,
  ladders,
  nextHint,
  shortestRoute,
  dailyRound,
  sharedRound,
} from '@/lib/games/word-ladder';

const copy = {
  en: {
    daily: 'Daily puzzle',
    utc: 'Same puzzle worldwide · resets at 00:00 UTC',
    practice: 'Practice',
    challenge: 'Friend challenge',
    pick: 'Choose puzzle',
    review: 'Review shortest path',
    shortest: 'One shortest route in our word list',
    perfect: 'Shortest route!',
    extra: 'Extra moves',
    share: 'Challenge a friend',
    copied: 'Challenge copied!',
    manual: 'Copy this challenge',
    invite: 'Can you beat my Word Ladder score?',
    shareDone: 'Challenge shared',
    hints: 'Hints used',
    puzzle: 'Puzzle',
    target: 'Target',
    word: 'Next four-letter word',
    submit: 'Add word',
    hint: 'Hint',
    undo: 'Undo',
    reset: 'Restart',
    next: 'Next puzzle',
    moves: 'Moves',
    letters: 'Change exactly one letter and keep all four positions.',
    unknown: 'That word is outside this practice word list.',
    repeat: 'You already used that word. Try a different step or undo.',
    noHint: 'This route is blocked. Undo a step to try another route.',
    hintPrefix: 'Try changing to',
    solved: 'Ladder completed!',
    puzzleLabel: 'Word Ladder puzzle',
  },
  zh: {
    daily: '每日一题',
    utc: '全球同题 · 北京时间每天 08:00 更新',
    practice: '自由练习',
    challenge: '好友挑战',
    pick: '选题',
    review: '复盘最短路径',
    shortest: '本词表中的一条最短路径',
    perfect: '已达最短步数！',
    extra: '多走步数',
    share: '挑战好友',
    copied: '已复制挑战！',
    manual: '复制这段挑战',
    invite: '我的英文单词字梯成绩，你能用更少步数通关吗？',
    shareDone: '已分享挑战',
    hints: '提示次数',
    puzzle: '挑战',
    target: '目标词',
    word: '下一个四字母英文单词',
    submit: '加入单词',
    hint: '提示',
    undo: '撤销',
    reset: '重开此题',
    next: '下一题',
    moves: '步数',
    letters: '只替换一个字母，其余三个字母的位置保持不动。',
    unknown: '这个词不在本游戏的练习词表里。',
    repeat: '已经用过这个词。试另一条路径，或撤销一步。',
    noHint: '这条路径走不通，可以撤销一步再试。',
    hintPrefix: '可以先改成',
    solved: '字梯完成！',
    puzzleLabel: '英文单词字梯游戏',
  },
} as const;

export function WordLadder({ locale }: { locale: Locale }) {
  const text = copy[locale];
  const [round, setRound] = useState(0);
  const [path, setPath] = useState<string[]>([ladders[0].path[0]]);
  const [input, setInput] = useState('');
  const [message, setMessage] = useState('');
  const [mode, setMode] = useState<'daily' | 'practice' | 'challenge'>(
    'practice'
  );
  const [day, setDay] = useState('');
  const [review, setReview] = useState<string[] | null>(null);
  const [manual, setManual] = useState('');
  const hints = useRef(0);
  const attempt = useRef(0);
  const sending = useRef(false);
  const started = useRef(false);
  const hasStarted = useRef(false);
  const completed = useRef(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const target = ladders[round].path.at(-1)!;
  const solved = path.at(-1) === target;

  const meta = { locale, puzzle: round + 1, mode };
  const restart = useCallback((index: number, kind: typeof mode) => {
    attempt.current++;
    setMode(kind);
    setManual('');
    setReview(null);
    hints.current = 0;
    started.current = false;
    completed.current = false;
    setRound(index);
    setPath([ladders[index].path[0]]);
    setInput('');
    setMessage('');
  }, []);

  useEffect(() => {
    const openChallenge = () => {
      const index = sharedRound(window.location.hash);
      if (index !== null) {
        restart(index, 'challenge');
        trackInteraction('word_ladder_challenge_open', {
          locale,
          puzzle: index + 1,
        });
      }
    };
    openChallenge();
    window.addEventListener('hashchange', openChallenge);
    return () => window.removeEventListener('hashchange', openChallenge);
  }, [restart, locale]);

  function choose(index: number, kind: 'daily' | 'practice', date = '') {
    if (sharedRound(window.location.hash) !== null)
      window.history.replaceState(
        window.history.state,
        '',
        window.location.pathname + window.location.search
      );
    restart(index, kind);
    setDay(date);
    trackInteraction(
      kind === 'daily' ? 'word_ladder_daily' : 'word_ladder_select',
      { locale, puzzle: index + 1, mode: kind }
    );
  }

  async function share() {
    if (sending.current) return;
    sending.current = true;
    const id = attempt.current;
    const url =
      window.location.origin +
      window.location.pathname +
      '#ladder-' +
      (round + 1);
    const body = [
      text.invite,
      text.puzzle + ' ' + (round + 1),
      text.moves + ' ' + (path.length - 1),
      text.hints + ' ' + hints.current,
    ].join(' · ');
    const payload = body + ' ' + url;
    trackInteraction('word_ladder_share_click', meta);
    try {
      if (navigator.share) {
        await navigator.share({ text: body, url });
        if (id === attempt.current) setMessage(text.shareDone);
        trackInteraction('word_ladder_shared', { ...meta, method: 'native' });
      } else {
        await navigator.clipboard.writeText(payload);
        if (id === attempt.current) setMessage(text.copied);
        trackInteraction('word_ladder_shared', { ...meta, method: 'copy' });
      }
    } catch (error) {
      if (
        id === attempt.current &&
        !(error instanceof Error && error.name === 'AbortError')
      ) {
        setManual(payload);
        trackInteraction('word_ladder_share_fallback', meta);
      }
    } finally {
      sending.current = false;
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (solved) return;
    const word = input.trim().toLowerCase();
    const verdict = checkMove(path, word);
    if (verdict !== 'valid') {
      setMessage(text[verdict]);
      return;
    }
    if (!started.current) {
      started.current = true;
      trackInteraction('word_ladder_started', meta);
      if (hasStarted.current) trackInteraction('word_ladder_replay', meta);
      hasStarted.current = true;
    }
    setPath([...path, word]);
    setInput('');
    setMessage(word === target ? text.solved : '');
    if (word === target) {
      if (!completed.current) {
        completed.current = true;
        trackInteraction('word_ladder_completed', {
          ...meta,
          move_count: path.length,
          hint_count: hints.current,
          minimum_moves: shortestRoute([path[0]], target)!.length - 1,
        });
      }
    } else {
      inputRef.current?.focus();
    }
  }

  return (
    <section
      aria-label={text.puzzleLabel}
      data-clarity-mask="true"
      className="space-y-5 rounded-xl border border-border bg-card p-4 text-card-foreground sm:p-6"
    >
      <div className="flex flex-wrap items-center gap-3 rounded-lg bg-muted p-3">
        <Button
          type="button"
          aria-pressed={mode === 'daily'}
          onClick={() => {
            const now = new Date();
            if (mode !== 'daily' || day !== now.toISOString().slice(0, 10))
              choose(dailyRound(now), 'daily', now.toISOString().slice(0, 10));
          }}
        >
          {text.daily}
        </Button>
        <label className="text-sm">
          {text.pick}{' '}
          <select
            aria-label={text.pick}
            className="rounded border bg-background p-2"
            value={round}
            onChange={e => choose(Number(e.target.value), 'practice')}
          >
            {ladders.map(({ path: steps }, i) => (
              <option key={i} value={i}>
                {i + 1} · {steps[0].toUpperCase()} →{' '}
                {steps.at(-1)!.toUpperCase()}
              </option>
            ))}
          </select>
        </label>
        <p className="basis-full text-xs text-muted-foreground">{text.utc}</p>
      </div>
      <p className="text-sm font-semibold text-primary">
        {text[mode]} {mode === 'daily' && day}
      </p>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          {text.puzzle} {round + 1}/{ladders.length}
        </p>
        <p>
          {text.target}{' '}
          <strong className="ml-2 font-mono text-lg uppercase tracking-wider">
            {target}
          </strong>
        </p>
      </div>
      <ol className="flex flex-wrap gap-2">
        {path.map(word => (
          <li
            key={word}
            className="rounded border border-border bg-muted px-3 py-2 font-mono uppercase tracking-wide"
          >
            {word}
          </li>
        ))}
      </ol>
      <p className="text-sm text-muted-foreground">
        {text.moves} {path.length - 1}
      </p>
      <form onSubmit={submit} className="flex flex-wrap items-end gap-2">
        <label className="min-w-0 flex-1 basis-36 text-sm font-medium">
          {text.word}
          <input
            ref={inputRef}
            name="word"
            value={input}
            onChange={event => setInput(event.target.value)}
            maxLength={4}
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            disabled={solved}
            className="mt-1 block min-h-11 w-full rounded-md border border-input bg-background px-3 font-mono text-base uppercase text-foreground"
          />
        </label>
        <Button
          className="min-h-11"
          type="submit"
          disabled={solved || input.trim().length !== 4}
        >
          {text.submit}
        </Button>
      </form>
      <p role="status" className="min-h-5 text-sm font-medium">
        {message}
      </p>
      <div className="flex flex-wrap gap-2">
        <Button
          className="min-h-11"
          type="button"
          variant="outline"
          disabled={solved}
          onClick={() => {
            hints.current++;
            trackInteraction('word_ladder_hint', meta);
            const hint = nextHint(path, target);
            setMessage(
              hint ? `${text.hintPrefix} ${hint.toUpperCase()}` : text.noHint
            );
          }}
        >
          {text.hint}
        </Button>
        <Button
          className="min-h-11"
          type="button"
          variant="outline"
          disabled={path.length < 2}
          onClick={() => {
            setReview(null);
            setManual('');
            attempt.current++;
            setPath(path.slice(0, -1));
            setInput('');
            setMessage('');
          }}
        >
          {text.undo}
        </Button>
        <Button
          className="min-h-11"
          type="button"
          variant="outline"
          onClick={() => restart(round, mode)}
        >
          {text.reset}
        </Button>
        <Button
          className="min-h-11"
          type="button"
          onClick={() => choose((round + 1) % ladders.length, 'practice')}
        >
          {text.next}
        </Button>
      </div>
      {solved && (
        <div className="space-y-3 rounded-lg border border-primary/30 bg-primary/5 p-4">
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => void share()}>{text.share}</Button>
            <Button
              variant="outline"
              aria-expanded={!!review}
              onClick={() => {
                if (!review) trackInteraction('word_ladder_review', meta);
                setReview(review ? null : shortestRoute([path[0]], target));
              }}
            >
              {text.review}
            </Button>
          </div>
          {manual && (
            <label className="block text-sm">
              {text.manual}
              <textarea
                className="w-full rounded bg-background p-2"
                readOnly
                onFocus={e => e.target.select()}
                value={manual}
              />
            </label>
          )}
          {review && (
            <div className="space-y-2">
              <strong>
                {path.length === review.length
                  ? text.perfect
                  : text.extra + ' ' + (path.length - review.length)}
              </strong>
              <p>
                {text.shortest} · {review.length - 1} {text.moves}
              </p>
              <ol className="flex flex-wrap gap-2">
                {review.map((w, i) => (
                  <li
                    key={w}
                    className="rounded border bg-background p-2 font-mono uppercase tracking-widest"
                  >
                    {[...w].map((c, j) =>
                      i && review[i - 1][j] !== c ? (
                        <mark
                          key={j}
                          className="bg-amber-200 font-bold text-black underline"
                        >
                          {c}
                        </mark>
                      ) : (
                        c
                      )
                    )}
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
