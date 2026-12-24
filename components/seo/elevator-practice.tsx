'use client';

import { useState } from 'react';
import type { Locale } from '@/i18n/config';
import { trackInteraction } from '@/lib/analytics/events';

const stops = [
  {
    count: 0,
    close: false,
    en: [
      'Outside the doors',
      'A passenger approaches with a briefcase. Their face is unchanged. Nobody is chasing them. Close lights up.',
      'Wait for the passenger count to rise. Closing now leaves them outside.',
    ],
    zh: [
      '人还在门外',
      '提包的人走近，脸没有变，远处无人追赶。关门键已经亮了。',
      '等人数增加。现在关会把人留在门外。',
    ],
  },
  {
    count: 1,
    close: true,
    en: [
      'The familiar suit',
      'Another person carries the same briefcase. Their face starts turning into concentric rings.',
      'Close now. A familiar outfit can hide a mimic. Waiting for the count here risks letting it in.',
    ],
    zh: [
      '熟悉的西装',
      '又有人提着同款公文包，脸却变成一圈圈同心圆。',
      '立即关门。伪装者也会提包，这时等数字变化反而可能放它进来。',
    ],
  },
  {
    count: 1,
    close: true,
    en: [
      'A quiet stop',
      'The doors are fully open. You can see the entire corridor and it is empty.',
      'Close to move on. No passenger is coming to change the count.',
    ],
    zh: [
      '安静的一站',
      '门已完全打开，你看清了整条走廊，四下无人。',
      '关门继续下楼。空层没有乘客，等不到数字变化。',
    ],
  },
  {
    count: 2,
    close: true,
    en: [
      'A second shadow',
      'The count jumps from 1 to 2. The passenger is still partly visible and something is racing up behind them.',
      'Close on the tick. The passenger is aboard. Waiting for them to disappear gives the pursuer more time.',
    ],
    zh: [
      '第二道影子',
      '人数从 1 跳到 2。乘客还没完全消失，身后有东西正飞快追来。',
      '数字已变，马上关门。乘客已进来，再等就给了追兵机会。',
    ],
  },
];

export function ElevatorPractice({ locale }: { locale: Locale }) {
  const [answers, setAnswers] = useState<boolean[]>([]);
  const [step, setStep] = useState(0);
  const [retry, setRetry] = useState(false);
  const en = locale === 'en';
  const current = stops[step];
  const locked = answers.length > step;
  const correct = answers.filter((a, i) => a === stops[i].close).length;
  const base = {
    guide_slug: 'the-last-elevator-guide',
    locale,
    attempt: retry ? 'repeat' : 'first',
  };
  function answer(close: boolean) {
    if (locked || !current) return;
    setAnswers([...answers, close]);
    trackInteraction(
      'door_answer',
      {
        ...base,
        step: step + 1,
        choice: close ? 'close' : 'wait',
        result: close === current.close ? 'correct' : close ? 'early' : 'late',
      },
      { waitForInitialization: true }
    );
  }
  function advance() {
    if (!current) {
      setAnswers([]);
      setStep(0);
      setRetry(true);
      trackInteraction('door_retry', base, { waitForInitialization: true });
    } else if (locked) {
      setStep(step + 1);
      if (step + 1 === stops.length)
        trackInteraction(
          'door_review',
          { ...base, score: correct },
          { waitForInitialization: true }
        );
    }
  }
  const button =
    'min-h-12 flex-1 rounded-xl border border-amber-200 px-4 py-2 font-semibold focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-4 disabled:opacity-60';
  return (
    <section
      aria-live="polite"
      data-testid="elevator-practice"
      className="mx-auto my-8 max-w-2xl rounded-2xl bg-slate-950 p-5 text-slate-50 sm:p-8"
    >
      <div className="flex items-center justify-between font-mono text-amber-200">
        <span>
          {current
            ? (en ? 'STOP ' : '情境 ') + (step + 1) + ' / 4'
            : en
              ? 'REVIEW'
              : '复盘'}
        </span>
        <strong className="rounded-lg bg-black px-3 py-2 text-xl">
          {current ? current.count + ' / 15' : correct + ' / 4'}
        </strong>
      </div>
      <p className="mt-3 text-sm text-slate-300">
        {step === 3
          ? en
            ? 'Based on the developer’s chase rule'
            : '依据：开发者的追逐规则'
          : current
            ? en
              ? 'Adapted from a play session'
              : '依据：实玩情境改写'
            : en
              ? 'Practice results only'
              : '仅为练习结果'}
      </p>
      <h2 className="my-4 text-2xl font-bold">
        {current
          ? current[locale][0]
          : en
            ? 'Your door decisions'
            : '你的关门习惯'}
      </h2>
      {current ? (
        <>
          <p>{current[locale][1]}</p>
          <div className="my-5 flex gap-4">
            <button
              type="button"
              disabled={locked}
              className={button}
              onClick={() => answer(false)}
            >
              {en ? 'Wait' : '等一等'}
            </button>
            <button
              type="button"
              disabled={locked}
              className={button}
              onClick={() => answer(true)}
            >
              {en ? 'Close' : '关门'}
            </button>
          </div>
          {locked && (
            <p className="text-teal-200">
              {answers[step] === current.close
                ? en
                  ? 'Correct. '
                  : '答对了。'
                : en
                  ? 'Check the clue. '
                  : '再看线索。'}
              {current[locale][2]}
            </p>
          )}
        </>
      ) : (
        <ul className="space-y-3">
          {stops.map((s, i) => (
            <li key={i}>
              <b>
                {s[locale][0]} ·{' '}
                {answers[i] === s.close
                  ? en
                    ? 'Correct'
                    : '正确'
                  : answers[i]
                    ? en
                      ? 'Too early'
                      : '关早了'
                    : en
                      ? 'Waited too long'
                      : '等太久'}
              </b>
              <br />
              {s[locale][2]}
            </li>
          ))}
        </ul>
      )}
      {(!current || locked) && (
        <button
          type="button"
          className={button + ' mt-5 bg-amber-200 text-slate-950'}
          onClick={advance}
        >
          {!current
            ? en
              ? 'Retry'
              : '再练一次'
            : step === 3
              ? en
                ? 'Review'
                : '查看复盘'
              : en
                ? 'Next'
                : '下一题'}
        </button>
      )}
    </section>
  );
}
