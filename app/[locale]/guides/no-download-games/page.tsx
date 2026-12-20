import type { Metadata } from 'next';
import Link from 'next/link';
import { EditorialCover } from '@/components/game/editorial-cover';
import { getLocalizedPath, type Locale } from '@/i18n/config';
import { getGuideCover } from '@/lib/games/cover-art';
import { buildLanguageAlternates, buildAbsoluteUrl } from '@/lib/seo';

const PATH = '/guides/no-download-games';
const cover = getGuideCover('no-download-games');
const coverUrl = cover ? buildAbsoluteUrl(cover) : undefined;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: localeParam } = await params;
  const locale = (localeParam as Locale) ?? 'zh';
  const isZh = locale === 'zh';
  const title = isZh ? '无需下载的在线小游戏 | Luma Game Hub' : 'No Download Games | Luma Game Hub';
  const description = isZh
    ? '了解如何选择无需安装、无需注册、能直接在浏览器中打开的在线小游戏。'
    : 'Learn how to choose no-download games that open directly in the browser without installs, accounts, or app-store friction.';

  return {
    title,
    description,
    alternates: {
      canonical: getLocalizedPath(locale, PATH),
      languages: buildLanguageAlternates(PATH),
    },
    openGraph: { title, description, url: getLocalizedPath(locale, PATH), type: 'article', images: coverUrl },
    twitter: { card: 'summary_large_image', title, description, images: coverUrl },
  };
}

export default async function NoDownloadGamesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: localeParam } = await params;
  const locale = (localeParam as Locale) ?? 'zh';
  const isZh = locale === 'zh';
  const checklist = isZh
    ? ['直接在浏览器打开，不要求安装 App。', '不要求创建账号才能试玩。', '页面在点击游玩前说明设备与控制方式。', '遇到跳转、遮挡或失效时应该重新复查。']
    : ['Open directly in the browser with no app install.', 'Do not require an account before a first test round.', 'Explain device and control expectations before play starts.', 'Recheck pages when redirects, overlays, or broken embeds appear.'];

  return (
    <article className="mx-auto max-w-3xl px-6 py-12">
      <Link href={getLocalizedPath(locale, '/guides')} className="text-primary hover:underline">
        {isZh ? '返回专题合集' : 'Back to guides'}
      </Link>
      <h1 className="mt-8 text-4xl font-bold">
        {isZh ? '无需下载的在线小游戏' : 'No Download Games'}
      </h1>
      <p className="mt-5 text-lg leading-8 text-muted-foreground">
        {isZh
          ? '无需下载游戏的核心价值是低门槛：玩家可以先试玩，再决定是否继续。好的浏览器游戏应该减少安装、注册和复杂教程带来的摩擦。'
          : 'The value of no-download games is low friction: players can test a game before committing. Good browser games reduce install prompts, sign-in walls, and long tutorials.'}
      </p>
      <div className="my-6 grid gap-3 sm:grid-cols-3">
        <Link href={getLocalizedPath(locale, '/games/daily-solitaire')} className="rounded-xl border p-4 hover:border-primary">
          <strong className="text-primary">{isZh ? '触屏接龙' : 'Touchscreen'} →</strong>
          <p className="mt-2 text-sm leading-6">{isZh ? '选翻一张，先点牌，再点目标牌堆。若挡住了有用的牌，撤销后换一条路线。' : 'Choose Draw 1. Select a card, then its destination. If a move covers a useful card, use Undo to test another route.'}</p>
        </Link>
        <Link href={getLocalizedPath(locale, '/games/country-shape-quiz')} className="rounded-xl border p-4 hover:border-primary">
          <strong className="text-primary">{isZh ? '小屏猜地图' : 'Small screen'} →</strong>
          <p className="mt-2 text-sm leading-6">{isZh ? '先找长海岸线或狭窄的地峡。猜完再对照轮廓，不需要定位或地图应用。' : 'Look for a long coast or a narrow neck first. Compare the silhouette with the answer after your guess. You do not need GPS or a map app.'}</p>
        </Link>
        <Link href={getLocalizedPath(locale, '/games/two-player-games')} className="rounded-xl border p-4 hover:border-primary">
          <strong className="text-primary">{isZh ? '共用一把键盘' : 'Sharing one keyboard'} →</strong>
          <p className="mt-2 text-sm leading-6">{isZh ? '两人并排坐，开局前都试一下各自的按键。如果同时按时失灵，先松开其他键再试。' : 'Sit side by side and check both sets of keys before starting. If a key stops responding when both players press together, release the other keys and try again.'}</p>
        </Link>
      </div>
      {cover ? <EditorialCover src={cover} locale={locale} guide /> : null}
      <section className="mt-10 rounded-xl border bg-background p-6">
        <h2 className="text-2xl font-semibold">{isZh ? '检查清单' : 'Checklist'}</h2>
        <ul className="mt-4 list-disc space-y-3 pl-5 text-muted-foreground">
          {checklist.map((item) => <li key={item}>{item}</li>)}
        </ul>
      </section>
      <section className="mt-10 space-y-4">
        <h2 className="text-2xl font-semibold">{isZh ? '为什么这对玩家重要？' : 'Why this matters'}</h2>
        <p className="leading-7 text-muted-foreground">
          {isZh
            ? '短时间休息、通勤和临时等待场景不适合复杂安装流程。浏览器游戏可以让玩家快速确认操作方式、画面是否适配，以及是否值得继续投入时间。'
            : 'Short breaks, commutes, and waiting time do not fit complicated install flows. Browser games let players quickly test controls, layout, and whether a title deserves more time.'}
        </p>
      </section>
      <Link className="mt-6 inline-block underline" href={getLocalizedPath(locale,'/guides/blokia-designer-freelance')}>{isZh?'Blokia Designer 首单攻略':'Blokia Designer first commission guide'}</Link>
      <footer className="mt-10 flex flex-wrap gap-3">
        <Link href={getLocalizedPath(locale, '/games')} className="rounded-lg bg-primary px-6 py-3 font-semibold text-primary-foreground hover:bg-primary/90">
          {isZh ? '浏览全部游戏' : 'Browse all games'}
        </Link>
        <Link href={getLocalizedPath(locale, '/guides/quick-play-guide')} className="rounded-lg border px-6 py-3 font-medium text-primary hover:bg-primary/10">
          {isZh ? '查看快速游玩指南' : 'Read quick play guide'}
        </Link>
        <Link href={getLocalizedPath(locale, '/guides/browser-games-for-low-end-pc')} className="rounded-lg border px-6 py-3 font-medium text-primary hover:bg-primary/10">
          {isZh ? '低配置电脑游戏指南' : 'Low-end PC browser games'}
        </Link>
        <Link href={getLocalizedPath(locale, '/guides/keyboard-only-browser-games')} className="rounded-lg border px-6 py-3 font-medium text-primary hover:bg-primary/10">
          {isZh ? '只用键盘玩的小游戏' : 'Keyboard-only browser games'}
        </Link>
      </footer>
    </article>
  );
}
