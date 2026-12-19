'use client';
import { useEffect, useState } from 'react';
import {
  palette,
  differences,
  points,
  type Shade,
} from '@/lib/games/color-matching-game';
import { trackInteraction } from '@/lib/analytics/events';
import type { Locale } from '@/i18n/config';
const css = ([h, s, l]: Shade) => 'hsl(' + h + ' ' + s + '% ' + l + '%)';
const initial: Shade = [180, 60, 50];
const action =
  'rounded-full bg-emerald-800 text-white px-6 py-3 font-bold hover:bg-emerald-900';
export function ColorMatchingGame({ locale }: { locale: Locale }) {
  const t = (en: string, zh: string) => (locale === 'en' ? en : zh);
  const [practice, setPractice] = useState(false);
  const [day, setDay] = useState('');
  const [stage, setStage] = useState<
    'ready' | 'look' | 'mix' | 'review' | 'done'
  >('ready');
  const [answers, setAnswers] = useState<Shade[]>([]);
  const [guess, setGuess] = useState<Shade>(initial);
  const [share, setShare] = useState('');
  const colors = palette(day);
  const n = answers.length;
  const total = answers.reduce((sum, a, i) => sum + points(colors[i], a), 0);
  const labels = [
    t('Hue', '色相'),
    t('Saturation', '饱和度'),
    t('Lightness', '亮度'),
  ];
  useEffect(() => {
    if (stage !== 'look') return;
    const id = setTimeout(() => setStage('mix'), 3000);
    return () => clearTimeout(id);
  }, [stage]);
  function start() {
    const today = new Date().toISOString().slice(0, 10);
    let replay = day === today;
    try {
      replay ||= localStorage.getItem('luma-color-day') === today;
      localStorage.setItem('luma-color-day', today);
    } catch {
      /* Session state still distinguishes replays on this page. */
    }
    setPractice(replay);
    setDay(today);
    setGuess(initial);
    setAnswers([]);
    setShare('');
    setStage('look');
    trackInteraction('color_match_start', { locale, replay });
  }
  function submit() {
    if (stage !== 'mix') return;
    const score = points(colors[n], guess);
    setAnswers([...answers, guess]);
    setStage(n === 4 ? 'done' : 'review');
    trackInteraction('color_match_round', { locale, round: n + 1, score });
    if (n === 4)
      trackInteraction('color_match_complete', {
        locale,
        practice,
        score: total + score,
      });
  }
  async function copy() {
    const msg =
      (practice ? t('Practice · ', '练习 · ') : '') +
      t('Color memory', '记忆配色') +
      ' · ' +
      day +
      ' UTC · ' +
      total +
      '/500 ' +
      t('Can you beat me?', '你能超过我吗？') +
      ' ' +
      location.origin +
      location.pathname;
    try {
      await navigator.clipboard.writeText(msg);
      setShare(t('Challenge copied', '挑战已复制'));
      trackInteraction('color_match_share_copy', { locale });
    } catch {
      setShare(msg);
    }
  }
  return (
    <section
      className="mx-auto max-w-xl rounded-3xl border bg-white p-5 text-slate-900 shadow-sm"
      aria-label={t('Color memory', '记忆配色')}
    >
      <div className="flex justify-between font-bold">
        <span>
          {stage === 'ready' ? t('Daily palette', '每日调色板') : day + ' UTC'}
        </span>
        <span>
          {practice && t('Practice · ', '练习 · ')}
          {total} / 500
        </span>
      </div>
      <h2 aria-live="polite" className="py-3 text-xl font-bold">
        {stage === 'ready'
          ? t('Can you remember five colors?', '你能记住五种颜色吗？')
          : stage === 'done'
            ? t('Your palette', '你的调色板')
            : stage === 'review'
              ? t('Round score', '本轮得分') +
                ' · ' +
                points(colors[n - 1], answers[n - 1]) +
                '/100'
              : n +
                1 +
                '/5 · ' +
                (stage === 'look'
                  ? t('Remember this color · 3s', '记住这个颜色 · 3秒')
                  : t('Mix it from memory', '凭记忆调色'))}
      </h2>
      {stage === 'ready' && (
        <>
          <div className="flex h-32 overflow-hidden rounded-2xl">
            {['#243f52', '#5aa8a1', '#f8cd72', '#ed8565', '#b74b69'].map(
              (c, i) => (
                <div
                  key={c}
                  className="flex flex-1 items-end justify-center pb-3"
                  style={{ background: c }}
                >
                  <span className="rounded-full bg-white px-2">{i + 1}</span>
                </div>
              )
            )}
          </div>
          <p className="py-4">
            {t(
              'Look for three seconds. Then adjust three sliders at your own pace.',
              '每轮看色三秒，再慢慢调节三个滑杆，没有答题时限。'
            )}
          </p>
          <button className={action} onClick={start}>
            {t('Start round 1', '开始第一轮')}
          </button>
        </>
      )}
      {(stage === 'look' || stage === 'mix') && (
        <div
          className="h-40 rounded-2xl"
          style={{ background: css(stage === 'look' ? colors[n] : guess) }}
        />
      )}
      {stage === 'mix' && (
        <>
          {labels.map((l, i) => (
            <label key={l} className="block mt-2">
              {l} · {guess[i]}
              {i ? '%' : '°'}
              <input
                aria-label={l}
                type="range"
                min="0"
                max={i ? 100 : 359}
                className="block w-full h-10 accent-emerald-800"
                value={guess[i]}
                onChange={e => {
                  const a: Shade = [...guess];
                  a[i] = Number(e.target.value);
                  setGuess(a);
                }}
              />
            </label>
          ))}
          <button className={action} onClick={submit}>
            {t('Check my match', '查看匹配度')}
          </button>
        </>
      )}
      {(stage === 'done' || stage === 'review') && (
        <>
          <p>
            {t(
              'Left: target · Right: yours. Adjust yours by',
              '左为目标，右为你的颜色。下列数字是需要调整的量'
            )}
          </p>
          {answers.map((a, i) =>
            stage === 'review' && i !== n - 1 ? null : (
              <div key={i} className="my-4">
                <div className="flex h-20 overflow-hidden rounded-xl">
                  <div
                    className="flex-1"
                    style={{ background: css(colors[i]) }}
                  />
                  <div className="flex-1" style={{ background: css(a) }} />
                </div>
                <div className="mt-1 text-sm">
                  <b>
                    #{i + 1} · {points(colors[i], a)}/100
                  </b>{' '}
                  {differences(colors[i], a)
                    .map(
                      (v, j) =>
                        labels[j] +
                        ' ' +
                        (v > 0 ? '+' : '') +
                        v +
                        (j ? '%' : '°')
                    )
                    .join(' · ')}
                </div>
              </div>
            )
          )}
          {stage === 'review' ? (
            <button
              className={action}
              onClick={() => {
                setGuess(initial);
                setStage('look');
              }}
            >
              {t('Next color', '下一个颜色')}
            </button>
          ) : (
            <>
              <div className="flex flex-wrap gap-3">
                <button className={action} onClick={copy}>
                  {t('Copy challenge', '复制挑战')}
                </button>
                <button className="p-3 underline" onClick={start}>
                  {t('Play again', '再玩一次')}
                </button>
              </div>
              <p role="status" className="break-all">
                {share}
              </p>
            </>
          )}
        </>
      )}
    </section>
  );
}
