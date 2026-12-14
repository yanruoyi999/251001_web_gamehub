'use client';

import { useState, useRef } from 'react';
import type { Locale } from '@/i18n/config';
import { trackInteraction } from '@/lib/analytics/events';
import { getGuideIntentProperties } from '@/lib/guide-intent';

export function ThreeHandedEuchre({ locale }: { locale: Locale }) {
  const zh = locale === 'zh';
  const [step, setStep] = useState(0);
  const [answer, setAnswer] = useState<number | null>(null);
  const sent = useRef(new Set<string>());
  function record(key: string, action: string) {
    if (sent.current.has(key)) return;
    sent.current.add(key);
    const properties = getGuideIntentProperties(
      'three-handed-euchre',
      action,
      locale
    );
    if (properties) trackInteraction('guide_intent_click', properties);
  }
  const q =
    step === 0
      ? {
          title: zh
            ? '红桃为主，小米领出 10♥。你必须跟哪张？'
            : 'Hearts are trump. Mia leads 10♥. Which card must you play?',
          hand: zh ? '你还剩三张牌。' : 'These are your last three cards.',
          choices: ['A♦', 'J♦', 'K♠'],
          correct: 1,
          why: zh
            ? 'J♦ 是左主杰克，算红桃。它是你唯一的主牌，必须跟。只有 J♥ 能压过它。'
            : 'J♦ is the left bower. It counts as a heart, so it is your only legal play. Only J♥ can beat it.',
        }
      : {
          title: zh
            ? '阿乐叫主。打完五墩，谁加分？'
            : 'Leo called trump. After five tricks, who scores?',
          hand: zh
            ? '阿乐赢 2 墩 · 小米赢 3 墩 · 你赢 0 墩'
            : 'Leo took 2 · Mia took 3 · You took 0',
          choices: zh
            ? ['小米加 2 分', '阿乐加 1 分', '小米和你各加 2 分']
            : ['Mia +2 only', 'Leo +1', 'Mia and you +2 each'],
          correct: 2,
          why: zh
            ? '阿乐少于三墩。防守方合力阻止了他，你一墩没拿也加 2 分。例如原来阿乐 6、小米 4、你 7，现在是 6、6、9。'
            : 'Leo missed three. Both defenders earn 2 even though you took no tricks. Scores of 6, 4, 7 for Leo, Mia and you become 6, 6, 9.',
        };
  return (
    <section
      className="my-6 rounded-2xl border border-emerald-500/50 bg-emerald-950 p-5 text-white"
      aria-label={zh ? '实战练习' : 'Practice hands'}
    >
      <div aria-live="polite">
        <p className="text-sm text-emerald-200">
          {zh ? '实战' : 'Hand'} {step + 1} / 2
        </p>
        <h2 className="my-2 text-xl font-semibold">{q.title}</h2>
        <p>{q.hand}</p>
      </div>
      <div className="my-4 flex flex-wrap gap-3">
        {q.choices.map((choice, i) => (
          <button
            key={choice}
            type="button"
            aria-pressed={answer === i}
            className={
              'min-h-12 rounded-lg border-2 px-4 py-3 font-bold focus-visible:outline focus-visible:outline-amber-300 ' +
              (answer === i
                ? 'border-amber-300 bg-amber-100 '
                : 'border-white bg-white ') +
              (step === 0 && i !== 2
                ? 'text-red-800 text-2xl'
                : step === 0
                  ? 'text-black text-2xl'
                  : 'text-slate-900')
            }
            onClick={() => {
              setAnswer(i);
              record(
                String(step),
                (step === 0 ? 'first' : 'second') +
                  (i === q.correct ? '_correct' : '_incorrect')
              );
              if (step === 1) record('done', 'practice_complete');
            }}
          >
            {choice}
          </button>
        ))}
      </div>
      <p role="status">
        {answer !== null && (
          <>
            <strong>
              {answer === q.correct
                ? zh
                  ? '答对了。'
                  : 'Correct. '
                : zh
                  ? '再看一下。'
                  : 'Look again. '}
            </strong>
            {q.why}
          </>
        )}
      </p>
      {answer !== null && (
        <button
          className="mt-3 min-h-11 font-semibold underline"
          type="button"
          onClick={() => {
            setAnswer(null);
            setStep(1 - step);
          }}
        >
          {step === 0
            ? zh
              ? '下一手'
              : 'Next hand'
            : zh
              ? '再练一次'
              : 'Play again'}
        </button>
      )}
    </section>
  );
}
