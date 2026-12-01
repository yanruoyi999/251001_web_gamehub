import { EditorialCardImage } from '@/components/game/editorial-cover';
import { getGuideCover } from '@/lib/games/cover-art';
import type { Metadata } from 'next';
import Link from 'next/link';
import { getLocalizedPath, locales, type Locale } from '@/i18n/config';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { GuideIntentLink } from '@/components/seo/guide-intent-link';
import { THROWING_DISC_GUIDE } from '@/lib/minecraft-throwing-disc-guide-content';
import { OKISHIMA_1336_GUIDE } from '@/lib/okishima-1336-guide-content';
import { PUSOY_DOS_GUIDE } from '@/lib/pusoy-dos-guide-content';
import { SCOPA_GUIDE } from '@/lib/scopa-guide-content';
import { getSeoLandingPages } from '@/lib/seo-landing-content';
import { DEFAULT_OPEN_GRAPH_IMAGES, DEFAULT_TWITTER_IMAGES } from '@/lib/seo';

export const dynamic = 'force-static';
export const revalidate = 86400;

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: localeParam } = await params;
  const locale = (localeParam as Locale) ?? 'zh';
  const heading = locale === 'zh' ? '游戏主题攻略与精选合集' : 'Game Guides & Curated Collections';
  const description =
    locale === 'zh'
      ? '发现 Luma Game Hub 精选的主题攻略页面：移动端体验、短时游玩以及不同类型的浏览器游戏。'
      : 'Explore Luma Game Hub’s curated guides for mobile play, short sessions, and different browser-game styles.';

  const basePath = getLocalizedPath(locale, '/guides');

  return {
    title: locale === 'zh' ? '游戏攻略与主题合集' : 'Game Guides and Collections',
    description,
    keywords:
      locale === 'zh'
        ? ['游戏攻略', '浏览器小游戏', 'iPhone 游戏推荐', '打发时间的小游戏']
        : ['game guides', 'browser games', 'best free iphone games', 'games to play when bored'],
    alternates: {
      canonical: basePath,
      languages: Object.fromEntries(
        locales.map((loc) => [
          loc === 'zh' ? 'zh-CN' : 'en-US',
          getLocalizedPath(loc, '/guides'),
        ]),
      ),
    },
    openGraph: {
      title: heading,
      description,
      url: basePath,
      type: 'website',
      images: DEFAULT_OPEN_GRAPH_IMAGES,
    },
    twitter: {
      card: 'summary_large_image',
      title: heading,
      description,
      images: DEFAULT_TWITTER_IMAGES,
    },
  };
}

interface GuidesPageProps {
  params: Promise<{ locale: string }>;
}

export default async function GuidesPage({ params }: GuidesPageProps) {
  const { locale: localeParam } = await params;
  const locale = (localeParam as Locale) ?? 'zh';
  const pages = getSeoLandingPages().filter((page) => page.indexable !== false);
  const heading = locale === 'zh' ? '专题合集' : 'Curated Guides';
  const intro =
    locale === 'zh'
      ? '从低干扰玩法到移动端体验，我们按不同场景整理并复核浏览器游戏。选择一个主题，查看适配说明后开始游玩。'
      : 'From lower-interruption picks to mobile browser games, these guides organize games by real play scenarios. Check the device notes, choose a theme, and start playing.';
  const pilotLinkClass = 'inline-flex min-h-11 items-center text-sm font-semibold text-primary underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';
  const extraGuides = [
    {
      slug: 'keyboard-only-browser-games',
      title: locale === 'zh' ? '只用键盘玩的浏览器小游戏' : 'Keyboard-Only Browser Games',
      summary:
        locale === 'zh'
          ? '按方向键、WASD、单键和多人同键盘选择无需鼠标、免下载的浏览器游戏，并解决按键无响应问题。'
          : 'Choose no-mouse browser games by arrow keys, WASD, one-button play, or shared-keyboard multiplayer and fix common focus problems.',
    },
    {
      slug: 'quick-play-guide',
      title: locale === 'zh' ? '快速游玩指南' : 'Quick Play Guide',
      summary:
        locale === 'zh'
          ? '面向短时间休息、通勤和等待场景，整理启动快、规则清楚、容易暂停的在线小游戏选择标准。'
          : 'A practical guide for choosing quick online games that start fast, explain themselves clearly, and are easy to pause.',
    },
    {
      slug: 'no-download-games',
      title: locale === 'zh' ? '无需下载的在线小游戏' : 'No Download Games',
      summary:
        locale === 'zh'
          ? '了解无需安装、无需注册、可直接打开的浏览器小游戏如何降低试玩门槛。'
          : 'Learn how no-download browser games reduce install, sign-in, and app-store friction before a first test round.',
    },
  ];

  return (
    <div className="mx-auto w-full max-w-5xl px-6 py-12">
      <header className="mb-10 text-center">
        <h1 className="text-4xl font-bold text-foreground">{heading}</h1>
        <p className="mt-4 text-base text-muted-foreground">{intro}</p>
      </header>

      <ul className="mb-5 flex flex-wrap gap-x-6">
        <li>
          <a className={pilotLinkClass} data-guide-intent-action="open_from_guides"
            href={getLocalizedPath(locale, '/guides/' + PUSOY_DOS_GUIDE.slug)}>
            {PUSOY_DOS_GUIDE.locales[locale].heading}
          </a>
        </li>
        {([
          { guide: THROWING_DISC_GUIDE, eventName: 'guide_intent_click' },
          { guide: OKISHIMA_1336_GUIDE, eventName: 'okishima_guide_open' },
          { guide: SCOPA_GUIDE, eventName: 'guide_intent_click' },
        ] as const).map(({ guide, eventName }) => (
          <li key={guide.slug}>
            <GuideIntentLink
              guideSlug={guide.slug}
              locale={locale}
              action="open_from_guides"
              eventName={eventName}
              clientNavigation={guide.slug === SCOPA_GUIDE.slug}
              href={getLocalizedPath(locale, '/guides/' + guide.slug)}
              className={pilotLinkClass}
            >
              {guide.locales[locale].heading}
            </GuideIntentLink>
          </li>
        ))}
      </ul>

      <div className="grid gap-6 md:grid-cols-2">
        {extraGuides.map((guide) => {
          const cover = getGuideCover(guide.slug);
          const href = getLocalizedPath(locale, `/guides/${guide.slug}`);
          return (
            <Card key={guide.slug} className="flex h-full flex-col justify-between border-primary/30">
              {cover ? <EditorialCardImage src={cover} /> : null}
              <CardHeader>
                <CardTitle className="text-2xl font-semibold text-foreground">
                  {guide.title}
                </CardTitle>
              </CardHeader>
              <CardContent className="flex flex-1 flex-col justify-between gap-6 text-sm text-muted-foreground">
                <p>{guide.summary}</p>
                <div className="mt-auto">
                  <Link href={href} className="inline-flex items-center text-primary transition hover:text-primary/80" prefetch>
                    {locale === 'zh' ? '阅读完整指南' : 'Read the full guide'} →
                  </Link>
                </div>
              </CardContent>
            </Card>
          );
        })}
        {pages.map((page) => {
          const content = page.locales[locale] ?? page.locales.zh;
          const href = getLocalizedPath(locale, `/guides/${page.slug}`);
          const EntryLink = page.documentNavigation ? 'a' : Link;
          const summary = content.overview[0] ?? '';
          const cover = getGuideCover(page.slug);

          return (
            <Card key={page.slug} className="flex h-full flex-col justify-between">
              {cover ? <EditorialCardImage src={cover} /> : null}
              <CardHeader>
                <CardTitle className="text-2xl font-semibold text-foreground">
                  {content.heading}
                </CardTitle>
              </CardHeader>
              <CardContent className="flex flex-1 flex-col justify-between gap-6 text-sm text-muted-foreground">
                <p>{summary}</p>
                <div className="mt-auto">
                  <EntryLink
                    href={href}
                    className="inline-flex items-center text-primary transition hover:text-primary/80"
                    {...(page.documentNavigation ? {} : { prefetch: true })}
                  >
                    {locale === 'zh' ? '阅读完整攻略' : 'Read the full guide'} →
                  </EntryLink>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <footer className="mt-12 flex flex-wrap justify-center gap-4 text-sm">
        <Link href={getLocalizedPath(locale, '/games')} className="text-primary hover:underline">
          {locale === 'zh' ? '浏览全部游戏' : 'Browse all games'}
        </Link>
        <Link href={getLocalizedPath(locale, '/search')} className="text-primary hover:underline">
          {locale === 'zh' ? '搜索游戏' : 'Search games'}
        </Link>
      </footer>
    </div>
  );
}
