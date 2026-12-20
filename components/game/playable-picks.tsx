import Link from 'next/link';
import { getLocalizedPath, type Locale } from '@/i18n/config';

const games = [
  ['spend-bill-gates-money', 'Spend Bill Gates Money', '花光比尔·盖茨的钱', 'bill gates spending 比尔盖茨'],
  ['daily-solitaire', 'Daily Solitaire', '每日纸牌接龙', 'klondike solitaire 经典纸牌'],
  ['word-ladder', 'Word Ladder', '单词阶梯', '英语 变词'],
  ['country-shape-quiz', 'Country Shape Quiz', '国家轮廓测验', 'geography 地理'],
  ['split-mosaic','Split Mosaic','切片拼图','cut flip tile puzzle 切块 拼图'],
  ['color-mixing-game', 'Color Mixing Game', '颜色混合游戏', 'paint drops 滴色 调色'],
  ['color-matching-game', 'Color Matching Game', '颜色匹配游戏', 'hue memory 调色'],
  ['arrow-puzzle', 'Arrow Puzzle', '箭头谜题', 'arrows logic 逻辑'],
  ['connect-the-dots', 'Connect the Dots', '数字连线', 'dot to dot 连点'],
  ['mahjong-connect', 'Mahjong Connect', '麻将连连看', 'tiles'],
  ['gaming-era-quiz', 'Gaming Era Quiz', '游戏年代测验', 'trivia'],
  ['draw-a-perfect-circle', 'Draw a Perfect Circle', '画一个完美圆形', 'drawing 画圆'],
  ['stacker-game', 'Stacker Game', '堆塔', 'stacking'],
  ['chinese-checkers', 'Chinese Checkers', '中国跳棋', 'halma'],
  ['two-player-games', 'Two Player Games', '同屏双人游戏', '2 player'],
] as const;

export function matchingGames(query: string) {
  const terms = query.normalize('NFKC').toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  return terms.length ? games.filter(game => {
    const text = game.join(' ').toLowerCase();
    return terms.every(term => text.includes(term));
  }) : [];
}

export function PlayablePicks({locale, picks}: { locale: Locale; picks: ReturnType<typeof matchingGames> }) {
  if (!picks.length) return null;
  return (
    <section className="mb-6" data-playable-picks>
      <h2 className="mb-2 text-lg font-bold">{locale === 'zh' ? '本站直接玩' : 'Play here'}</h2>
      <div className="flex flex-wrap gap-2">
        {picks.map(([slug, en, zh]) => (
          <Link key={slug} href={getLocalizedPath(locale, '/games/' + slug)} prefetch={false}
            className="inline-flex min-h-11 items-center rounded-xl bg-emerald-800 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-900 focus-visible:ring-2">
            {locale === 'zh' ? zh : en} →
          </Link>
        ))}
      </div>
    </section>
  );
}

export const featuredPicks = games.slice(0, 9);
