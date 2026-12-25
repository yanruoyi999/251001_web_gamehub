import { ElevatorPractice } from '@/components/seo/elevator-practice';
import { MoonCycle } from '@/components/game/moon-cycle';
import { BRAINROT_REFLEX_PATH } from '@/lib/games/brainrot-reflex-seo';
import { getGameDestination } from '@/lib/games/game-destination';
import { getGuideCover } from '@/lib/games/cover-art';
import { EditorialCardImage, EditorialCover } from '@/components/game/editorial-cover';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getLocalizedPath, locales, type Locale } from '@/i18n/config';
import { Button } from '@/components/ui/button';
import { GamePlayerFacade } from '@/components/game/game-player-facade';
import { GuideIntentLink } from '@/components/seo/guide-intent-link';
import { cn } from '@/lib/utils/cn';
import { PortalRoute } from '@/components/seo/portal-route';
import { TowerWallHint } from '@/components/seo/tower-wall-hint';
import { WallJumpDiagram } from '@/components/seo/wall-jump-diagram';
import { GuideQuickPicks } from '@/components/seo/guide-quick-picks';
import { ThreePlayerCardGameLinks } from '@/components/seo/three-player-card-game-links';
import { getGuidePublicationDates } from '@/lib/guide-publication-dates';
import { DominoesTraining } from '@/components/game/dominoes-training';
import { TownfallAuxPractice } from '@/components/seo/townfall-aux-practice';
import { StuttgarterPractice } from '@/components/seo/stuttgarter-practice';
import { EightWordExample } from '@/components/seo/word-chain-example';
import { WordChainExamples } from '@/components/seo/word-chain-examples';
import { CribbageScoringChart } from '@/components/seo/cribbage-scoring-chart';
import { CribbagePrintButton } from '@/components/seo/cribbage-print-button';
import { FarkleRollChecker } from '@/components/seo/farkle-roll-checker';
import { CrazyEightsQuickRules } from '@/components/seo/crazy-eights-quick-rules';
import { FiveHundredScoring } from '@/components/seo/five-hundred-scoring';
import { ThreeHandedEuchre } from '@/components/seo/three-handed-euchre';
import { BidEuchrePractice } from '@/components/seo/bid-euchre-practice';
import { NineCardGolfPractice } from '@/components/seo/nine-card-golf-practice';
import { PusoyDosPractice } from '@/components/seo/pusoy-dos-practice';
import { ScopaPractice } from '@/components/seo/scopa-practice';
import { PokemonGoQuestPlanner } from '@/components/seo/pokemon-go-quest-planner';
import { DUOLINGO_POKEMON_GO_GUIDE } from '@/lib/duolingo-pokemon-go-guide-content';
import { CategoriesTopics } from '@/components/game/categories-topics';
import {
  getSeoLandingPage,
  getSeoLandingPages,
  type SeoLandingPage,
} from '@/lib/seo-landing-content';
import { mockGames } from '@/lib/mock-games';
import { getGuidePresentation } from '@/lib/guide-presentation';
import {
  buildLanguageAlternates,
  DEFAULT_OPEN_GRAPH_IMAGES,
  DEFAULT_TWITTER_IMAGES,
  buildAbsoluteUrl,
  buildContextualMetaDescription,
  getSiteBaseUrl,
} from '@/lib/seo';
import { serializeJsonLd } from '@/lib/utils/json-ld';

export const dynamic = 'force-static';
export const revalidate = 86400;

export function generateStaticParams() {
  const pages = getSeoLandingPages();
  return locales.flatMap(locale =>
    pages.map(page => ({
      locale,
      slug: page.slug,
    }))
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale: localeParam, slug } = await params;
  const page = getSeoLandingPage(slug);

  if (!page) {
    return {};
  }

  const locale = (localeParam as Locale) ?? 'zh';
  const content = page.locales[locale] ?? page.locales.zh;
  const publicationDates = getGuidePublicationDates(page);
  const basePath = getLocalizedPath(locale, `/guides/${page.slug}`);
  const cover = getGuideCover(page.slug);
  const coverUrl = cover ? buildAbsoluteUrl(cover) : undefined;
  const description = buildContextualMetaDescription({
    description: content.metaDescription,
    fallback: content.subheading,
    context:
      locale === 'zh'
        ? '本页包含可执行的玩法或选择建议、常见问题、相关游戏与专题内链，并明确标注来源、安全边界和设备适配信息。'
        : 'This guide includes actionable play or selection advice, FAQs, related games and internal guides, plus source, safety, and device-context notes.',
    locale,
  });

  return {
    title: content.metaTitle,
    description,
    keywords: page.keywords,
    alternates: {
      canonical: basePath,
      languages: buildLanguageAlternates(`/guides/${page.slug}`),
    },
    openGraph: {
      title: content.metaTitle,
      description,
      url: basePath,
      type: 'article',
      publishedTime: publicationDates.datePublished,
      modifiedTime: publicationDates.dateModified,
      tags: page.keywords,
      images: coverUrl ? [coverUrl] : DEFAULT_OPEN_GRAPH_IMAGES,
    },
    twitter: {
      card: 'summary_large_image',
      title: content.metaTitle,
      description,
      images: coverUrl ? [coverUrl] : DEFAULT_TWITTER_IMAGES,
    },
    ...(page.indexable === false
      ? { robots: { index: page.indexable, follow: true } }
      : {}),
  };
}

interface GuidePageProps {
  params: Promise<{ locale: string; slug: string }>;
}

const gameIndex = new Map(mockGames.map(game => [game.slug, game]));
const outlineQuiz = {
  path: '/games/country-shape-quiz',
  action: 'play_country_shape',
  en: 'Play Country Shape Quiz — guess the country from its outline',
  zh: '看轮廓猜国家，试试你能认出几个',
};
const playableGuides = new Map([
  ['games-to-play-when-bored', outlineQuiz],
  ['best-browser-games-5-minute-break', outlineQuiz],
  ['brainrot-games', {
    path: BRAINROT_REFLEX_PATH,
    action: 'play_brainrot_reflex',
    en: 'Play Luma’s 20-second reflex challenge',
    zh: '玩一局 Luma 原创的 20 秒反应挑战',
  }],
]);

const publisherPlayLinks: Record<string, { url: string; title: string; action?: 'standard_snake' | 'publisher_play' }> = {
  '0h-h1-binary-puzzle-guide': { url: 'https://0hh1.com/', title: '0h h1', action: 'publisher_play' },
  'google-snake-mods': { url: 'https://www.google.com/fbx?fbx=snake_arcade', title: 'Google', action: 'standard_snake' },
  'drive-mad-walkthrough': { url: 'https://play.fancade.com/5F084A0BCE06B710', title: 'Fancade', action: 'publisher_play' },
  'drive-mad-level-tips': { url: 'https://play.fancade.com/5F084A0BCE06B710', title: 'Fancade', action: 'publisher_play' },
  'apple-knight-mini-dungeons-guide': { url: 'https://poki.com/en/g/apple-knight-mini-dungeons', title: 'Poki', action: 'publisher_play' },
  'big-tower-tiny-square-walkthrough': { url: 'https://evilobjective.itch.io/bigtowertinysquarefree', title: 'EvilObjective', action: 'publisher_play' },
  'tunnel-rush-unblocked': { url: 'https://poki.com/en/g/tunnel-rush', title: 'Poki' },
};

function getRelatedPages(current: SeoLandingPage, locale: Locale) {
  return current.relatedSlugs
    .map(slug => getSeoLandingPage(slug))
    .filter((page): page is SeoLandingPage => Boolean(page))
    .map(page => ({
      slug: page.slug,
      documentNavigation: page.documentNavigation,
      heading: page.locales[locale]?.heading ?? page.locales.zh.heading,
    }));
}

export default async function GuidePage({ params }: GuidePageProps) {
  const { locale: localeParam, slug } = await params;
  const locale = (localeParam as Locale) ?? 'zh';
  const page = getSeoLandingPage(slug);

  if (!page) {
    notFound();
  }
  const publisherPlay = publisherPlayLinks[page.slug];
  const cover = getGuideCover(page.slug);
  const iphoneGuide = page.slug === 'best-free-iphone-games';
  const gameplayGuideHeading = locale === 'zh' ? '玩法攻略' : 'Gameplay guides';

  const siteBaseUrl = getSiteBaseUrl();
  const content = page.locales[locale] ?? page.locales.zh;
  const publicationDates = getGuidePublicationDates(page);
  const pageUrl = buildAbsoluteUrl(
    getLocalizedPath(locale, `/guides/${page.slug}`)
  );
  const jsonLdArticle = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: content.heading,
    description: content.metaDescription,
    mainEntityOfPage: pageUrl,
    inLanguage: locale === 'zh' ? 'zh-CN' : 'en-US',
    author: {
      '@type': 'Organization',
      name: 'Luma Game Hub Editorial',
    },
    publisher: {
      '@type': 'Organization',
      name: 'Luma Game Hub',
      url: siteBaseUrl,
      logo: {
        '@type': 'ImageObject',
        url: buildAbsoluteUrl('/og-gamehub.svg'),
      },
    },
    datePublished: publicationDates.datePublished,
    dateModified: publicationDates.dateModified,
    ...(cover ? { image: [buildAbsoluteUrl(cover)] } : {}),
    articleSection: 'Browser Games',
    keywords: page.keywords.join(', '),
    citation: [content.quickAnswerLink, ...(content.externalLinks ?? [])]
      .filter((link): link is NonNullable<typeof link> => Boolean(link))
      .map(link => link.href),
  };
  const jsonLdFaq = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: content.faqs.map(faq => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
  const breadcrumbLabels =
    locale === 'zh'
      ? ['首页', '专题合集', content.heading]
      : ['Home', 'Guides', content.heading];
  const jsonLdBreadcrumb = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: breadcrumbLabels[0],
        item: buildAbsoluteUrl(getLocalizedPath(locale)),
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: breadcrumbLabels[1],
        item: buildAbsoluteUrl(getLocalizedPath(locale, '/guides')),
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: breadcrumbLabels[2],
        item: pageUrl,
      },
    ],
  };
  const structuredData = [jsonLdArticle, jsonLdFaq, jsonLdBreadcrumb];
  const playable = playableGuides.get(page.slug);
  const relatedPages = getRelatedPages(page, locale);
  const isCribbageGuide = page.slug === 'cribbage-scoring-chart';
  const isCrazyEights = page.slug === 'crazy-eights-rules';
  const isSnakeGuide = ['google-snake-mods', 'google-snake-level-editor'].includes(page.slug);
  const counterpartSlug = page.slug === 'google-snake-mods' ? 'google-snake-level-editor' : 'google-snake-mods';
  const earlyRelatedPage = isSnakeGuide ? relatedPages.find(related => related.slug === counterpartSlug) : undefined;
  const remainingRelatedPages = relatedPages.filter(related => related.slug !== earlyRelatedPage?.slug);
  const embedGameThumbnail =
    page.embedGame?.thumbnailUrl ??
    (page.embedGame?.playSlug
      ? gameIndex.get(page.embedGame.playSlug)?.thumbnailUrl
      : undefined);
  const { quickAnswer, detailSections } = getGuidePresentation(content);
  const quickAnswerBullets = quickAnswer.bullets?.slice(0, 3) ?? [];
  const formattedUpdatedAt = new Intl.DateTimeFormat(
    locale === 'zh' ? 'zh-CN' : 'en-US',
    {
      dateStyle: 'medium',
      timeZone: 'UTC',
    }
  ).format(new Date(page.updatedAt));

  // Promote setup without changing the reading order of the guide itself.
  const topicLinks = page.slug === 'google-snake-mods'
    ? [...detailSections].sort((a, b) => Number(b.jump?.action === 'jump_loader') - Number(a.jump?.action === 'jump_loader'))
    : detailSections;
  const relatedSnakeGuide = earlyRelatedPage ? (
    <nav data-snake-next-step aria-label={locale === 'zh' ? '相关 Snake 指南' : 'Related Snake guides'} className="mt-3">
      <GuideIntentLink
        guideSlug={page.slug}
        action={page.slug === 'google-snake-mods' ? 'related_editor' : 'related_mods'}
        locale={locale}
        href={getLocalizedPath(locale, `/guides/${earlyRelatedPage.slug}`)}
        className="inline-flex min-h-11 items-center font-semibold text-primary underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        {page.slug === 'google-snake-mods'
          ? (locale === 'zh' ? '自定义棋盘：Level Editor 指南 →' : 'Custom boards: Level Editor guide →')
          : (locale === 'zh' ? '返回 Google Snake Mods 选择指南 →' : 'Choose a route: Google Snake Mods guide →')}
      </GuideIntentLink>
    </nav>
  ) : null;

  const entries = content.externalLinks?.filter(link => link.entryAction) ?? [];
  const quickLinks = entries.length ? entries : content.quickAnswerLink ? [content.quickAnswerLink] : [];
  const primarySourceLink = quickLinks.map(link => (
          <GuideIntentLink
            guideSlug={page.slug}
            locale={locale}
            key={link.href}
            waitForInitialization={Boolean(link.entryAction)}
            action={link.entryAction ?? (page.slug === 'google-snake-mods' ? 'mod_web' : 'source_status')}
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 flex max-w-xl items-center justify-between gap-4 rounded-md border border-primary/30 bg-background px-3 py-2.5 text-left transition hover:border-primary hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <span>
              <span className="block font-semibold text-primary">
                {link.label}
              </span>
              <span className="mt-1 block text-sm text-muted-foreground">
                {link.description}
              </span>
            </span>
            <span aria-hidden className="text-primary">
              ↗
            </span>
          </GuideIntentLink>
  ));

  return (
    <article
      className="mx-auto w-full max-w-7xl bg-[#f1f7e9] px-3 py-5 sm:px-4 md:px-6 md:py-7 dark:bg-background"
      data-pvuv-public-path={getLocalizedPath(locale, `/guides/${page.slug}`)}
      data-printable-guide={page.printablePath || isCrazyEights ? 'true' : undefined}
      data-cribbage-guide={isCribbageGuide ? 'true' : undefined}
      data-crazy-eights-guide={isCrazyEights ? 'true' : undefined}
    >
      {structuredData.map((schema, index) => (
        <script
          key={index}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(schema) }}
        />
      ))}
      <nav
        aria-label={locale === 'zh' ? '攻略路径' : 'Guide breadcrumb'}
        className="mb-4 flex flex-wrap items-center gap-2 text-xs text-muted-foreground"
        data-print-hide
      >
        {page.homepageFeatured ? (
          <>
            <a href={getLocalizedPath(locale)} className="hover:text-primary">
              {breadcrumbLabels[0]}
            </a>
            <span aria-hidden="true">/</span>
          </>
        ) : null}
        <Link
          href={getLocalizedPath(locale, '/guides')}
          className="hover:text-primary"
        >
          {locale === 'zh' ? '← 返回专题合集' : '← Back to guides'}
        </Link>
      </nav>

      <header className="mb-5 max-w-5xl border-b border-[#cbdccf] pb-4 dark:border-border">
        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-primary">
          {locale === 'zh' ? 'Luma 游戏指南' : 'Luma Game Guide'}
        </p>
        <h1 className="mt-1 max-w-5xl text-2xl font-black tracking-tight text-[#152238] sm:text-3xl md:text-4xl dark:text-foreground">
          {content.heading}
        </h1>
        <p className="mt-2 max-w-4xl text-sm leading-6 text-muted-foreground sm:text-base">
          {content.subheading}
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted-foreground sm:text-xs">
          <span>
            {locale === 'zh'
              ? '作者：Luma Game Hub 编辑团队'
              : 'By Luma Game Hub Editorial'}
          </span>
          <span aria-hidden="true">•</span>
          <time dateTime={page.updatedAt}>
            {locale === 'zh'
              ? `更新于 ${formattedUpdatedAt}`
              : `Updated ${formattedUpdatedAt}`}
          </time>
          <span aria-hidden="true">•</span>
          <span>
            {content.quickPicks?.length
              ? (locale === 'zh' ? '核查环境见入口详情；非物理真机测试' : 'Check details below; not physical-device testing')
              : page.documentationCheckedAt
              ? (locale === 'zh' ? `项目文档核对：${page.documentationCheckedAt}（非运行验证）` : `Project documentation checked: ${page.documentationCheckedAt} (not a runtime test)`)
              : (locale === 'zh' ? '已对照来源核验' : 'Verified against source')}
          </span>
        </div>
      </header>

      {page.slug === 'moon-sweepers-upgrades' && <MoonCycle locale={locale} />}
      {isCrazyEights ? <CrazyEightsQuickRules locale={locale} /> : null}
      {page.slug === '500-card-game-rules' ? <FiveHundredScoring locale={locale} /> : null}
      {page.slug === 'three-handed-euchre' ? <ThreeHandedEuchre locale={locale} /> : null}
      {page.slug === 'bid-euchre-rules' ? <BidEuchrePractice locale={locale} /> : null}
      {page.slug === '9-card-golf-rules' ? <NineCardGolfPractice locale={locale} /> : null}
      {page.slug === 'pusoy-dos-rules' ? <PusoyDosPractice locale={locale} /> : null}
      {page.slug === 'scopa-card-game-rules' ? <ScopaPractice locale={locale} /> : null}

      {page.printablePath ? (
        <div className="mb-5 flex flex-wrap gap-2" data-print-hide>
          <a
            href={page.printablePath}
            download
            className="inline-flex min-h-10 items-center rounded-md bg-primary px-3 py-2 text-xs font-bold text-primary-foreground transition hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:text-sm"
          >
            {locale === 'zh'
              ? '下载一页打印规则 PDF'
              : 'Download one-page printable PDF'}
          </a>
          <a
            href="#guide-details"
            className="inline-flex min-h-10 items-center rounded-md border border-border bg-background px-3 py-2 text-xs font-bold text-foreground transition hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:text-sm"
          >
            {locale === 'zh' ? '查看完整规则' : 'Read the full rules'}
          </a>
        </div>
      ) : null}

      {isCribbageGuide && locale === 'en' ? (
        <p className="mb-3 text-sm leading-6" data-print-hide>
          <a className="font-semibold text-primary underline underline-offset-2" href="#cribbage-four-kind">
            Four of a kind scores 12 points
          </a>
          {' '}because four cards of the same rank form six pairs worth 2 points each.
        </p>
      ) : null}
      {isCribbageGuide ? <CribbagePrintButton locale={locale} /> : null}

      <section className="mb-7 max-w-5xl border-y border-primary/25 bg-primary/5 px-3 py-4 sm:px-5">
        <p className="text-xs font-semibold uppercase tracking-wide text-primary">
          {locale === 'zh' ? '快速答案' : 'Quick answer'}
        </p>
        <h2 className="mt-1 text-lg font-black text-foreground sm:text-xl">
          {quickAnswer.title}
        </h2>
        <p className="mt-2 text-sm leading-6 text-foreground/90 sm:text-base">
          {quickAnswer.body}
        </p>
        {playable ? (
          <GuideIntentLink
            guideSlug={page.slug}
            locale={locale}
            href={getLocalizedPath(locale, playable.path)}
            action={playable.action}
            clientNavigation
            className="mt-3 inline-flex min-h-11 items-center font-semibold text-primary underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            {playable[locale]} →
          </GuideIntentLink>
        ) : null}
        {content.quickPicks?.length ? <GuideQuickPicks guideSlug={page.slug} locale={locale} picks={content.quickPicks} /> : null}
        {isSnakeGuide ? primarySourceLink : null}
        {page.slug !== 'google-snake-mods' ? relatedSnakeGuide : null}
        {detailSections.some(section => section.jump) ? (
          <nav data-guide-jumps data-instant-scroll aria-label={locale === 'zh' ? '直达章节' : 'Jump to a topic'} className="mt-3 flex flex-wrap gap-2">
            {topicLinks.map(({ jump }) => jump ? (
              <GuideIntentLink
                key={jump.action}
                guideSlug={page.slug}
                eventName="guide_topic_open"
                action={jump.action}
                locale={locale}
                href={'#' + jump.action}
                waitForInitialization
                className="inline-flex min-h-11 items-center rounded-full border border-current px-3 text-sm font-semibold hover:underline focus-visible:ring-2"
              >
                {jump.label}
              </GuideIntentLink>
            ) : null)}
          </nav>
        ) : null}
        {page.slug === 'google-snake-mods' ? relatedSnakeGuide : null}
        {page.slug === 'big-tower-tiny-square-walkthrough' ? (
          <>
            <WallJumpDiagram locale={locale} />
            <TowerWallHint locale={locale} />
          </>
        ) : null}
        {quickAnswerBullets.length > 0 ? (
          <ul className="mt-4 grid gap-2 text-sm text-foreground/80 md:grid-cols-3">
            {quickAnswerBullets.map(item => (
              <li
                key={item}
                className="border-l-2 border-primary/30 px-3 py-2 text-xs sm:text-sm"
              >
                {item}
              </li>
            ))}
          </ul>
        ) : null}
        {!isSnakeGuide ? primarySourceLink : null}
        {page.retiredMirrorPlayer ? (
          <p className="mt-4 text-sm text-muted-foreground" data-legacy-player-removed>
            {locale === 'zh' ? '站内试玩已停用，操作与攻略仍可阅读。' : 'In-page play is unavailable. The controls and walkthrough are below.'}
          </p>
        ) : null}
        {publisherPlay ? (
          <GuideIntentLink
            guideSlug={page.slug}
            locale={locale}
            action={publisherPlay.action ?? 'source_status'}
            href={publisherPlay.url}
            waitForInitialization={page.slug === 'big-tower-tiny-square-walkthrough'}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-block text-sm font-medium text-primary underline underline-offset-4"
          >
            {page.slug === 'google-snake-mods'
              ? (locale === 'zh' ? '前往 Google 玩标准版 Snake（无模组）' : 'Play standard Snake on Google (no mods)')
              : (locale === 'zh' ? `前往 ${publisherPlay.title} 游玩` : `Play on ${publisherPlay.title}`)}
          </GuideIntentLink>
        ) : null}
        <div className="mt-5 flex flex-wrap gap-2 text-sm font-medium">
          <GuideIntentLink
            guideSlug={page.slug} locale={locale} action="read_guide"
            eventName={page.slug === 'big-tower-tiny-square-walkthrough' ? 'guide_topic_open' : 'guide_intent_click'}
            href="#guide-details"
            className="inline-flex min-h-11 items-center rounded-md bg-primary px-4 py-2 text-primary-foreground shadow-sm transition hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            {locale === 'zh' ? '继续看指南' : 'Read the guide'}
          </GuideIntentLink>
          {page.embedGame ? (
            <GuideIntentLink
              guideSlug={page.slug} locale={locale} action="standard_snake"
              href="#play"
              className="inline-flex min-h-11 items-center rounded-md border border-primary/30 bg-background px-4 py-2 text-primary transition hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              {page.embedGame.playLabel?.[locale] ??
                (locale === 'zh' ? '先试玩游戏' : 'Play first')}
            </GuideIntentLink>
          ) : null}
          {page.interactiveWidget === 'categories-topics' ? (
            <a href="#topic-picker" className="inline-flex min-h-11 items-center rounded-md border border-primary/30 px-4 py-2 text-primary focus-visible:ring-2 focus-visible:ring-primary">
              {locale === 'zh' ? '开始抽题' : 'Build a round'}
            </a>
          ) : page.interactiveWidget === 'word-chain-examples' ? (
            <GuideIntentLink guideSlug={page.slug} locale={locale} action="practice_entry" href="#word-chain-practice" className="inline-flex min-h-11 items-center rounded-md border border-primary/30 px-4 py-2 text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
              {locale === 'zh' ? '开始八题练习' : 'Try the eight puzzles'}
            </GuideIntentLink>
          ) : content.recommendations.length > 0 ? (
          <GuideIntentLink
              guideSlug={page.slug} locale={locale} action="recommendations"
            href="#recommendations"
            className="inline-flex min-h-11 items-center rounded-md border border-border bg-background px-4 py-2 text-foreground transition hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            {iphoneGuide ? gameplayGuideHeading : (locale === 'zh' ? '看相似游戏' : 'See similar games')}
          </GuideIntentLink>
          ) : null}
        </div>
      </section>

      {page.slug === DUOLINGO_POKEMON_GO_GUIDE.slug ? <PokemonGoQuestPlanner locale={locale} /> : null}
      {isCribbageGuide ? <CribbageScoringChart locale={locale} /> : null}
      {page.slug === 'farkle-scoring' ? <FarkleRollChecker locale={locale} /> : null}

      {page.slug === 'silent-hill-townfall-aux-valve-puzzle' ? <TownfallAuxPractice key={locale} locale={locale} /> : null}
      {page.slug === 'stuttgarter-meaning' ? <StuttgarterPractice key={locale} locale={locale} /> : null}
      {page.slug === 'the-last-elevator-guide' && <ElevatorPractice locale={locale} />}
      {page.interactiveWidget === 'dominoes-training' ? (
        <DominoesTraining locale={locale} />
      ) : page.interactiveWidget === 'categories-topics' ? (
        <CategoriesTopics locale={locale} />
      ) : page.interactiveWidget === 'word-chain-examples' ? (
        <>
          <EightWordExample locale={locale} />
          <WordChainExamples locale={locale} />
          <p className="mb-8">
            <Link className="font-medium text-primary underline underline-offset-4" href={getLocalizedPath(locale, '/games/word-ladder')}>
              {locale === 'zh' ? '玩英文单词字梯：每步改一个字母' : 'Play Word Ladder: change one letter at a time'}
            </Link>
          </p>
        </>
      ) : null}

      {page.embedGame ? (
        <section
          id="play"
          tabIndex={-1}
          className="mb-10 max-w-4xl scroll-mt-24 focus:outline-none"
        >
          <div className="overflow-hidden rounded-xl border border-border bg-black shadow-sm">
            <div className="aspect-video">
              <GamePlayerFacade
                iframeUrl={page.embedGame.iframeUrl}
                title={page.embedGame.title}
                thumbnailUrl={embedGameThumbnail ?? null}
                locale={locale}
                gameSlug={page.embedGame.playSlug ?? page.slug}
                source="guide_embed"
                playLabel={page.embedGame.playLabel?.[locale]}
                fallbackHref={
                  page.embedGame.playSlug
                    ? getLocalizedPath(
                        locale,
                        `/games/${page.embedGame.playSlug}`
                      )
                    : undefined
                }
              />
            </div>
          </div>
          {page.embedGame.playSlug ? (
            <p className="mt-3 text-center text-sm text-muted-foreground">
              <Link
                href={getLocalizedPath(
                  locale,
                  `/games/${page.embedGame.playSlug}`
                )}
                className="font-medium text-primary transition hover:text-primary/80"
              >
                {locale === 'zh'
                  ? `打开 ${page.embedGame.title} 全屏游戏页 →`
                  : `Open the full ${page.embedGame.title} game page →`}
              </Link>
            </p>
          ) : null}
        </section>
      ) : null}

      {cover ? <EditorialCover src={cover} locale={locale} guide /> : null}

      <section className="max-w-3xl space-y-4 text-base leading-relaxed text-foreground/90">
        {content.overview.map((paragraph, index) => (
          <p key={index}>{paragraph}</p>
        ))}
      </section>

      {page.video ? (
        <section className="mx-auto mt-12 max-w-3xl" data-print-hide>
          <header className="mb-4">
            <h2 className="text-2xl font-semibold text-foreground">
              {locale === 'zh' ? '官方玩法视频' : 'Official play video'}
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              {locale === 'zh'
                ? '看 Playworks 的示范时，注意球离手后拍了几下，以及接球前双手的位置。'
                : 'In the Playworks demonstration, count the claps after release and watch where the hands meet the ball.'}
            </p>
          </header>
          <a
            href={page.video.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex text-sm font-medium text-primary transition hover:text-primary/80"
          >
            {locale === 'zh'
              ? '在 YouTube 观看示范 ↗'
              : 'Watch the demonstration on YouTube ↗'}
          </a>
        </section>
      ) : null}

      {content.screenshots?.length ? (
        <section aria-labelledby="verified-game-views" className="mt-12">
          <header className="mx-auto max-w-3xl text-center">
            <h2
              id="verified-game-views"
              className="text-2xl font-semibold text-foreground"
            >
              {locale === 'zh' ? '实测画面' : 'Verified game views'}
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              {locale === 'zh'
                ? '以下画面来自创作者官方 itch.io 页面中的 HTML5 版本，采集于 2026 年 7 月 21 日。'
                : 'These views come from the HTML5 build on the creator’s official itch.io page, captured July 21, 2026.'}
            </p>
          </header>
          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {content.screenshots.map(screenshot => (
              <figure
                key={screenshot.url}
                className="overflow-hidden rounded-md border border-border bg-card shadow-sm"
              >
                <Image
                  src={screenshot.url}
                  alt={screenshot.alt}
                  width={960}
                  height={960}
                  sizes="(min-width: 768px) 33vw, 100vw"
                  className="aspect-square w-full bg-black object-contain"
                />
                <figcaption className="space-y-2 p-4 text-sm text-muted-foreground">
                  <p>{screenshot.caption}</p>
                  <a
                    href={screenshot.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex font-medium text-primary transition hover:text-primary/80"
                  >
                    {locale === 'zh'
                      ? '核对官方来源 ↗'
                      : 'Verify official source ↗'}
                  </a>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      ) : null}

      <section
        id="guide-details"
        tabIndex={-1}
        className="mt-10 max-w-5xl scroll-mt-24 border-t border-[#cbdccf] focus:outline-none dark:border-border"
      >
        {detailSections.map(section => (
          <div
            key={section.title}
            id={section.jump?.action}
            tabIndex={section.jump ? -1 : undefined}
            className={cn("border-b border-[#cbdccf] py-5 dark:border-border", section.jump && "scroll-mt-24 focus-visible:ring-2")}
          >
            <h2 className="text-xl font-black text-foreground sm:text-2xl">
              {section.title}
            </h2>
            <p className="mt-2 text-sm leading-6 text-foreground/90 sm:text-base">
              {section.body}
            </p>
            {page.slug === 'krillion' && section === detailSections[0] && (
              <aside className="mt-4 rounded-xl border border-primary/30 bg-primary/5 p-4">
                <p className="font-semibold">
                  {locale === 'zh'
                    ? '太阳系里，哪颗行星的直径小于地球，且绕太阳一周用时不到 700 个地球日？'
                    : 'Which planet in our solar system has a smaller diameter than Earth and orbits the Sun in under 700 Earth days?'}
                </p>
                <p className="mt-1 text-sm leading-6">
                  {locale === 'zh'
                    ? '想好答案，再用英文作答并选出理由。Prove Your Guess 是我们的独立练习站，采用原创题和自定分值，不影响 Krillion 官方成绩。'
                    : 'Think of an answer, then type it and pick the proof. Our independent practice site, Prove Your Guess, uses original puzzles and its own points. Your Krillion score stays unchanged.'}
                </p>
                <GuideIntentLink
                  guideSlug={page.slug}
                  locale={locale}
                  action="prove_practice"
                  waitForInitialization
                  href="https://proveyourguess.com/krillion-practice?utm_source=lumagamehub.com&utm_medium=referral&utm_campaign=krillion_warmup"
                  target="_blank"
                  rel="noopener"
                  className="mt-2 inline-flex min-h-11 items-center text-sm font-semibold text-primary underline underline-offset-4"
                >
                  {locale === 'zh' ? '去 Prove Your Guess 做两道独立原创题（非官方，英文，新窗口）' : 'Try two original puzzles at Prove Your Guess — unofficial practice (opens in a new tab)'}
                </GuideIntentLink>
              </aside>
            )}
            {section.jump?.action === 'jump_level46' && <PortalRoute locale={locale} />}
            {section.bullets ? (
              <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-muted-foreground">
                {section.bullets.map((item, bulletIndex) => (
                  <li key={bulletIndex}>{item}</li>
                ))}
              </ul>
            ) : null}
          </div>
        ))}
      </section>

      {content.recommendations.length > 0 ? (
      <section
        id="recommendations"
        tabIndex={-1}
        className="mt-16 scroll-mt-24 focus:outline-none"
      >
        <header className="mb-4 border-b border-[#cbdccf] pb-3 dark:border-border">
          <h2 className="text-xl font-black text-foreground sm:text-2xl">
            {iphoneGuide ? gameplayGuideHeading : (locale === 'zh' ? '精选推荐' : 'Featured Picks')}
          </h2>
          <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
            {iphoneGuide
              ? (locale === 'zh' ? '以下四个入口提供操作说明与玩法提示。' : 'Read controls and strategy tips for these four games.')
              : locale === 'zh'
              ? '查看相关游戏的操作、攻略与游玩方式。'
              : 'Find controls, guides, and play options for related games.'}
          </p>
        </header>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {content.recommendations.map(item => {
            const game = gameIndex.get(item.slug);
            const gameTitle =
              locale === 'zh'
                ? (game?.title ?? item.slug)
                : (game?.titleEn ?? game?.title ?? item.slug);
            const gameDescription =
              locale === 'zh'
                ? (game?.description ?? '')
                : (game?.descriptionEn ?? game?.description ?? '');

            const { href, isGuide } = getGameDestination(locale, item.slug);
            const showGuideLabel = iphoneGuide || isGuide;
            const guideLabel = locale === 'zh'
              ? `看玩法攻略：${gameTitle}`
              : `Read the gameplay guide for ${gameTitle}`;
            return (
              <article
                key={item.slug}
                className="group flex h-full flex-col justify-between overflow-hidden rounded-[8px] border border-[#cbdccf] bg-white transition hover:-translate-y-0.5 hover:border-primary/50 dark:border-border dark:bg-card"
              >
                {game?.thumbnailUrl.startsWith('/game-covers/') ? (
                  <EditorialCardImage src={game.thumbnailUrl} />
                ) : game?.thumbnailUrl.startsWith('/game-screenshots/') ? (
                  <Link
                    href={href}
                    aria-label={showGuideLabel ? guideLabel : (locale === 'zh' ? `打开${gameTitle}` : `Open ${gameTitle}`)}
                    className="group block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset"
                  >
                    <div className="relative aspect-[4/3] overflow-hidden border-b border-border bg-muted">
                      <Image
                        src={game.thumbnailUrl}
                        alt={`${gameTitle} gameplay screenshot`}
                        fill
                        sizes="(min-width: 768px) 50vw, 100vw"
                        className="object-cover transition duration-300 group-hover:scale-[1.03]"
                      />
                    </div>
                  </Link>
                ) : null}
                <div className="p-3">
                  <h3 className="text-base font-black text-foreground">
                    {gameTitle}
                  </h3>
                  {iphoneGuide || gameDescription ? (
                    <p className="mt-1 line-clamp-2 text-xs leading-5 text-muted-foreground">
                      {iphoneGuide ? item.pitch : gameDescription}
                    </p>
                  ) : null}
                  {!iphoneGuide && <p className="sr-only">{item.pitch}</p>}
                  <div className="mt-2">
                    <Link
                      href={href}
                      className="inline-flex items-center text-primary transition hover:text-primary/80"
                    >
                      {showGuideLabel ? guideLabel : locale === 'zh'
                        ? `查看 ${gameTitle} 游戏详情`
                        : `See ${gameTitle} browser game details`}{' '}
                      →
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
      ) : null}

      <section className="mt-14 border-t border-border bg-secondary/60 px-5 py-7 sm:px-7">
        <h2 className="text-2xl font-semibold text-foreground">
          {locale === 'zh' ? '常见问题' : 'Frequently Asked Questions'}
        </h2>
        <dl className="mt-6 space-y-6">
          {content.faqs.map((faq, index) => (
            <div
              key={index}
              className="border-b border-border bg-card/60 p-4 last:border-b-0"
            >
              <dt className="text-base font-semibold text-foreground">
                {faq.question}
              </dt>
              <dd className="mt-2 text-sm text-foreground/90">{faq.answer}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="mt-12 text-center">
          <Button
            asChild
            size="lg"
            className="bg-primary text-primary-foreground shadow-md transition hover:bg-primary/90"
          >
            {page.slug === 'word-chain-game-examples' || page.slug === 'three-player-spades' ? (
              <GuideIntentLink guideSlug={page.slug} locale={locale} action="browse_games" href={getLocalizedPath(locale, '/games')}>
                {content.ctaLabel}
              </GuideIntentLink>
            ) : (
              <Link href={getLocalizedPath(locale, '/games')}>
                {page.retiredMirrorPlayer ? (locale === 'zh' ? '浏览游戏和攻略' : 'Browse games and guides') : content.ctaLabel}
              </Link>
            )}
          </Button>
          {page.retiredMirrorPlayer ? null : (
            <p className="mt-3 text-sm text-muted-foreground">{content.ctaDescription}</p>
          )}
      </section>

      <ThreePlayerCardGameLinks slug={page.slug} locale={locale} />

      {remainingRelatedPages.length > 0 || (isCrazyEights && locale === 'en') ? (
        <section className="mt-16 border-t border-border pt-10">
          <h2 className="text-2xl font-semibold text-foreground">
            {locale === 'zh' ? '相关主题' : 'Related Guides'}
          </h2>
          <ul className="mt-4 space-y-3 text-sm">
            {remainingRelatedPages.map(related => {
              const isEuchreBoorayLink = page.slug === 'euchre-strategy' && related.slug === 'booray-card-game-rules';
              const isBidEuchreLink = page.slug === 'euchre-strategy' && related.slug === 'bid-euchre-rules';
              const action = isEuchreBoorayLink ? 'open_booray_rules'
                : isBidEuchreLink ? 'open_bid_euchre_rules'
                : isCrazyEights ? 'read_related_guide'
                : related.slug === 'crazy-eights-rules' ? 'open_crazy_eights_rules'
                : undefined;
              const label = isEuchreBoorayLink
                ? (locale === 'zh' ? 'Booray 规则：换牌、压主与赢墩' : 'Booray rules: drawing, overtrumping and winning tricks')
                : isBidEuchreLink
                  ? (locale === 'zh' ? '双副牌 Bid Euchre：竞叫规则和计分练习' : 'Double-deck Bid Euchre rules and scoring practice')
                  : related.heading;

              const RelatedLink = related.documentNavigation ? 'a' : Link;
              return <li key={related.slug}>
                {action ? (
                  <GuideIntentLink
                    guideSlug={page.slug}
                    action={action}
                    locale={locale}
                    href={getLocalizedPath(locale, `/guides/${related.slug}`)}
                    className="inline-flex items-center text-primary transition hover:text-primary/80"
                  >
                    {label} →
                  </GuideIntentLink>
                ) : (
                  <RelatedLink
                    href={getLocalizedPath(locale, `/guides/${related.slug}`)}
                    className="inline-flex items-center text-primary transition hover:text-primary/80"
                    {...(related.documentNavigation ? {} : { prefetch: true })}
                  >
                    {label} →
                  </RelatedLink>
                )}
              </li>;
            })}
            {isCrazyEights && locale === 'en' ? (
              <li>
                <GuideIntentLink
                  guideSlug={page.slug}
                  action="open_pitty_pat"
                  locale={locale}
                  href="/en/games/pitty-pat"
                  waitForInitialization
                  className="inline-flex items-center text-primary transition hover:text-primary/80"
                >
                  Play Pitty Pat →
                </GuideIntentLink>
              </li>
            ) : null}
          </ul>
        </section>
      ) : null}

      {content.externalLinks?.length ? (
        <section className="mt-12 border-t border-border pt-10">
          <h2 className="text-2xl font-semibold text-foreground">
            {locale === 'zh' ? '官方与参考链接' : 'Official & Reference Links'}
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            {locale === 'zh'
              ? '这些外部链接用于核对游戏来源和创作者信息，不代表 Luma 与相关站点存在商业合作。'
              : 'Use these external links to verify the game source and creator context; they do not imply a commercial partnership with Luma.'}
          </p>
          <ul className="mt-4 grid gap-3 text-sm md:grid-cols-3">
            {content.externalLinks.map(link => {
              const anchor = {
                href: link.href,
                target: '_blank',
                rel: 'noopener noreferrer',
                className: 'font-medium text-primary transition hover:text-primary/80',
              };
              const label = `${link.label} →`;
              const isPublisherPlay = publisherPlay?.action === 'publisher_play' && link.href === publisherPlay.url;

              return (
                <li key={link.href} className="rounded-md border border-border bg-card p-4">
                  {isPublisherPlay || link.entryAction ? (
                    <GuideIntentLink guideSlug={page.slug} locale={locale} action={link.entryAction ?? 'publisher_play'} waitForInitialization={Boolean(link.entryAction)} {...anchor}>
                      {label}
                    </GuideIntentLink>
                  ) : <a {...anchor}>{label}</a>}
                  <p className="mt-2 text-muted-foreground">{link.description}</p>
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}
    </article>
  );
}
