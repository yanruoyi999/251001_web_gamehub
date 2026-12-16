import type { Metadata } from 'next';
import Link from 'next/link';
import { EditorialCover } from '@/components/game/editorial-cover';
import { GuideIntentLink } from '@/components/seo/guide-intent-link';
import { getLocalizedPath, type Locale } from '@/i18n/config';
import { getGuideCover } from '@/lib/games/cover-art';
import { buildLanguageAlternates, buildAbsoluteUrl } from '@/lib/seo';

const PATH = '/guides/quick-play-guide';
const cover = getGuideCover('quick-play-guide');
const coverUrl = cover ? buildAbsoluteUrl(cover) : undefined;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: localeParam } = await params;
  const locale = (localeParam as Locale) ?? 'zh';
  const isZh = locale === 'zh';
  const title = isZh ? '快速游玩指南 | Luma Game Hub' : 'Quick Play Guide | Luma Game Hub';
  const description = isZh
    ? '选择启动快、规则清楚、容易暂停的在线小游戏，适合通勤、学习间隙和等待时间。'
    : 'Choose online games that start quickly, explain themselves clearly, and are easy to pause for commutes, study breaks, and waiting time.';

  return {
    title,
    description,
    alternates: {
      canonical: getLocalizedPath(locale, PATH),
      languages: buildLanguageAlternates(PATH),
    },
    openGraph: {
      title,
      description,
      url: getLocalizedPath(locale, PATH),
      type: 'article',
      images: coverUrl,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: coverUrl,
    },
  };
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: localeParam } = await params;
  const locale = (localeParam as Locale) ?? 'zh';
  const isZh = locale === 'zh';
  return (
    <article className="mx-auto max-w-3xl px-6 py-12">
      <Link href={getLocalizedPath(locale, '/guides')} className="text-primary hover:underline">
        {isZh ? '返回专题合集' : 'Back to guides'}
      </Link>
      <h1 className="mt-8 text-4xl font-bold">
        {isZh ? '快速游玩指南' : 'Quick Play Guide'}
      </h1>
      <p className="mt-5 text-lg leading-8 text-muted-foreground">
        {isZh
          ? '这个页面帮助玩家选择启动快、规则清楚、容易暂停的在线小游戏。它适合通勤、学习间隙和等待时间。'
          : 'This page helps players choose online games that start quickly, explain themselves clearly, and are easy to pause. It is useful for commutes, study breaks, and waiting time.'}
      </p>
      <div className="my-6 grid gap-3 sm:grid-cols-3">
        <Link href={getLocalizedPath(locale, '/games/draw-a-perfect-circle')} className="rounded-xl border p-4 hover:border-primary">
          <strong className="text-primary">{isZh ? '单手玩' : 'One free hand'} →</strong>
          <p className="mt-2 text-sm leading-6">{isZh ? '用手指从边缘附近起笔，保持手腕稳定画一圈。换到对侧起笔，再比较两次得分。无需键盘。' : 'Trace one circle with your finger. Start near the edge, keep your wrist steady and try again from the opposite side. No keyboard needed.'}</p>
        </Link>
        <Link href={getLocalizedPath(locale, '/games/stacker-game')} className="rounded-xl border p-4 hover:border-primary">
          <strong className="text-primary">{isZh ? '只有一分钟' : 'A one-minute break'} →</strong>
          <p className="mt-2 text-sm leading-6">{isZh ? '选 60 秒冲刺。头两块先求对齐，塔身变窄后放慢速度，瞄准中心再落块。' : 'Pick the 60-second Sprint. Drop the first two blocks for accuracy. Once the stack narrows, slow down and aim for the center.'}</p>
        </Link>
        <Link href={getLocalizedPath(locale, '/games/word-ladder')} className="rounded-xl border p-4 hover:border-primary">
          <strong className="text-primary">{isZh ? '随时可能被打断' : 'A break with interruptions'} →</strong>
          <p className="mt-2 text-sm leading-6">{isZh ? '每次只改一个字母。从 COLD → CORD → CARD 开始，想想再走哪两步到 WARM。要中断时记下最后一个词。' : 'Change one letter per move. Try COLD → CORD → CARD before finding the last two steps to WARM. Note your last word if you need to stop.'}</p>
        </Link>
      </div>
      {cover ? <EditorialCover src={cover} locale={locale} /> : null}
      <section className="mt-10 space-y-6">
        <h2 className="text-2xl font-semibold">{isZh ? '选择标准' : 'Selection checklist'}</h2>
        <ul className="list-disc space-y-3 pl-5 text-muted-foreground">
          <li>{isZh ? '单局最好能在几分钟内完成或暂停。' : 'A round should be easy to finish or pause within a few minutes.'}</li>
          <li>{isZh ? '操作方式要清楚，不需要长教程。' : 'Controls should be clear without a long tutorial.'}</li>
          <li>{isZh ? '移动端支持要真实说明。' : 'Mobile support should be stated honestly.'}</li>
          <li>{isZh ? '页面应在点击游玩前给出足够背景。' : 'The page should give enough context before play starts.'}</li>
        </ul>
      </section>
      <p className="mt-8">
        <GuideIntentLink guideSlug="quick-play-guide" action="open_gaming_era_quiz" locale={locale}
          href={getLocalizedPath(locale, '/games/gaming-era-quiz')} clientNavigation
          className="font-semibold text-primary underline underline-offset-4">
          {isZh ? '五道题测测你的游戏年代偏好' : 'Find your gaming era in five questions'}
        </GuideIntentLink>
      </p>
      <footer className="mt-10 flex flex-wrap gap-3">
        <Link href={getLocalizedPath(locale, '/games')} className="rounded-lg bg-primary px-6 py-3 font-semibold text-primary-foreground hover:bg-primary/90">
          {isZh ? '浏览全部游戏' : 'Browse all games'}
        </Link>
        <Link href={getLocalizedPath(locale, '/guides/browser-games-for-low-end-pc')} className="rounded-lg border px-6 py-3 font-medium text-primary hover:bg-primary/10">
          {isZh ? '低配置电脑怎么选游戏' : 'Games for low-end PCs'}
        </Link>
        <Link href={getLocalizedPath(locale, '/guides/keyboard-only-browser-games')} className="rounded-lg border px-6 py-3 font-medium text-primary hover:bg-primary/10">
          {isZh ? '只用键盘玩的小游戏' : 'Keyboard-only browser games'}
        </Link>
      </footer>
    </article>
  );
}
