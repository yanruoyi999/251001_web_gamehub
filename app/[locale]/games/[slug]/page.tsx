import { getGameCover } from '@/lib/games/cover-art';
import { EditorialCover } from '@/components/game/editorial-cover';
import Link from 'next/link';
import Image from 'next/image';
import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import { cache } from 'react';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { FavoriteToggleButton } from '@/components/game/favorite-toggle';
import { GamePlayerFacade } from '@/components/game/game-player-facade';
import { Snake3DDiscoveryLink } from '@/components/game/snake-3d-discovery-link';
import { DailyRecommendation } from '@/components/retention/daily-recommendation';
import { getShanghaiDateKey } from '@/lib/retention/daily-recommendation';
import { GameService, RatingService } from '@/services';
import { getMockGameBySlug, mockGames } from '@/lib/mock-games';
import type { GameDetail } from '@/services/game.service';
import type {
  EmbedPermissionStatus,
  GameSourceType,
  MockGame,
} from '@/lib/mock-games';
import { getGameEditorialContent } from '@/lib/games/editorial-content';
import legacyGuideRedirects from '@/lib/games/legacy-guide-redirects.json';
import { getRelatedGames } from '@/lib/games/related-games';
import {
  canRenderGameIframe,
  getGameRedirectTarget,
  getLegacyGameDisposition,
  normalizeGameSlug,
  getGameQualityTier,
  shouldNoIndexGame,
  shouldPromoteGameInCollections,
} from '@/lib/games/quality-policy';
import {
  DEFAULT_OPEN_GRAPH_IMAGES,
  DEFAULT_TWITTER_IMAGES,
  buildAbsoluteUrl,
  buildContextualMetaDescription,
} from '@/lib/seo';
import { getLocalizedPath, locales, type Locale } from '@/i18n/config';
import { serializeJsonLd } from '@/lib/utils/json-ld';
import {
  getCatalogueUiCapabilities,
  shouldUseCatalogueDatabase,
} from '@/lib/games/catalog-mode';
import {
  getDatabaseConnectionMetadata,
  shouldSkipSupabaseDirectInServerless,
} from '@/lib/db/connection-policy';

type RatingDistribution = Awaited<
  ReturnType<typeof RatingService.getRatingDistribution>
>;
type RatingsResult = Awaited<ReturnType<typeof RatingService.listGameRatings>>;

type GameSourceDisclosure = {
  sourceType?: GameSourceType | null;
  sourceHost?: string | null;
  sourcePageUrl?: string | null;
  embedHost?: string | null;
  developerVerified?: boolean | null;
  embedPermissionStatus?: EmbedPermissionStatus | null;
};

type GamePageDetail = Omit<GameDetail, 'publishedAt'> & {
  publishedAt: Date | null;
};

const GAME_DETAIL_LOAD_TIMEOUT_MS = 1500;
const RATING_LOAD_TIMEOUT_MS = 1500;

function withTimeout<T>(
  promise: Promise<T>,
  timeoutMs: number,
  label: string
): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;

  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      reject(new Error(`${label} timed out after ${timeoutMs}ms`));
    }, timeoutMs);
  });

  return Promise.race([promise, timeout]).finally(() => {
    if (timer) clearTimeout(timer);
  });
}

function buildGameDetailFromMock(mock: MockGame): GamePageDetail {
  const mockRecordTimestamp = new Date('2024-01-01T00:00:00.000Z');
  const instructionsZh = mock.instructions.zh.join('\n');
  const instructionsEn = mock.instructions.en.join('\n');
  const promoted = shouldPromoteGameInCollections(mock);
  return {
    id: mock.id,
    slug: mock.slug,
    title: mock.title,
    titleEn: mock.titleEn,
    description: mock.description,
    descriptionEn: mock.descriptionEn,
    instructions: instructionsZh.length > 0 ? instructionsZh : null,
    instructionsEn: instructionsEn.length > 0 ? instructionsEn : null,
    thumbnailUrl: mock.thumbnailUrl,
    iframeUrl: mock.iframeUrl,
    featured: promoted && mock.featured,
    isNew: promoted && mock.isNew,
    isHot: promoted && mock.isHot,
    status: 'active',
    developerName: mock.developerName,
    developerUrl: mock.developerUrl,
    sourceUrl: mock.sourceUrl,
    sourceType: mock.sourceType,
    sourceHost: mock.sourceHost,
    sourcePageUrl: mock.sourcePageUrl,
    embedHost: mock.embedHost,
    developerVerified: mock.developerVerified,
    embedPermissionStatus: mock.embedPermissionStatus,
    publishedAt: null,
    createdAt: mockRecordTimestamp,
    updatedAt: mockRecordTimestamp,
    stats: null,
    categories: mock.categories.map(category => ({
      ...category,
      description: category.description ?? null,
      descriptionEn: category.descriptionEn ?? null,
      iconUrl: category.iconUrl ?? null,
      createdAt: new Date(category.createdAt),
      updatedAt: new Date(category.updatedAt),
    })),
    tags: mock.tags.map(tag => ({
      ...tag,
      createdAt: new Date(tag.createdAt),
      updatedAt: new Date(tag.updatedAt),
    })),
    screenshots: mock.screenshots.map((shot, index) => ({
      id: mock.id * 100 + index,
      gameId: mock.id,
      url: shot.url,
      publicId: null,
      order: shot.order,
      createdAt: mockRecordTimestamp,
    })),
  } as GamePageDetail & GameSourceDisclosure;
}

interface GamePageProps {
  params: Promise<{ locale: string; slug: string }>;
}

export const revalidate = 3600;

function pickLocalizedText(primary?: string | null, fallback?: string | null) {
  return primary?.trim() || fallback?.trim() || '';
}

function resolveMetadataImageUrl(thumbnailUrl?: string | null) {
  if (!thumbnailUrl) return undefined;
  if (thumbnailUrl.startsWith('data:')) return undefined;
  return /^https?:\/\//i.test(thumbnailUrl)
    ? thumbnailUrl
    : buildAbsoluteUrl(thumbnailUrl);
}

function canUseNextImage(src?: string | null) {
  return Boolean(
    src && (src.startsWith('/') || src.startsWith('https://res.cloudinary.com'))
  );
}

function resolveGameTitle(game: GamePageDetail, locale: string) {
  return locale === 'en'
    ? pickLocalizedText(game.titleEn, game.title)
    : pickLocalizedText(game.title, game.titleEn);
}

function resolveGameDescription(game: GamePageDetail, locale: string) {
  return locale === 'en'
    ? pickLocalizedText(game.descriptionEn, game.description)
    : pickLocalizedText(game.description, game.descriptionEn);
}

const resolveGameDetailBySlug = cache(async function resolveGameDetailBySlug(
  slug: string,
  useCache = true
): Promise<{ game: GamePageDetail; isMockGame: boolean } | null> {
  let dbGame: GameDetail | null = null;
  const connection = getDatabaseConnectionMetadata();
  const canUseDatabase =
    shouldUseCatalogueDatabase(connection) &&
    !(
      process.env.GAME_DETAIL_ALLOW_SUPABASE_DIRECT_IN_SERVERLESS !== 'true' &&
      shouldSkipSupabaseDirectInServerless(connection)
    );

  if (canUseDatabase) {
    try {
      dbGame = await withTimeout(
        GameService.getGameBySlug(slug, useCache),
        GAME_DETAIL_LOAD_TIMEOUT_MS,
        'Game detail database load'
      );
    } catch (error) {
      console.warn(
        'Failed to fetch game from database, falling back to mock data:',
        error
      );
    }
  }

  if (dbGame) {
    return dbGame.status === 'active'
      ? { game: dbGame, isMockGame: false }
      : null;
  }

  const mockGame = getMockGameBySlug(slug);
  if (!mockGame) {
    return null;
  }

  const game = buildGameDetailFromMock(mockGame);
  return game.status === 'active' ? { game, isMockGame: true } : null;
});

export async function generateMetadata({
  params,
}: GamePageProps): Promise<Metadata> {
  const { locale, slug: requestedSlug } = await params;
  const slug = normalizeGameSlug(requestedSlug);
  const legacy = getLegacyGameDisposition(slug);
  if (legacy === 'editorial') {
    const content = getGameEditorialContent(slug, locale);
    if (!content) return {};
    const pathname = `/games/${slug}`;
    const cover = getGameCover(slug);
    const coverUrl = cover ? buildAbsoluteUrl(cover) : undefined;
    return {
      title: content.title,
      description: content.summary,
      alternates: {
        canonical: getLocalizedPath(locale, pathname),
        languages: { 'zh-CN': pathname, 'en-US': getLocalizedPath('en', pathname) },
      },
      openGraph: {
        title: content.title,
        description: content.summary,
        images: coverUrl ? [coverUrl] : DEFAULT_OPEN_GRAPH_IMAGES,
      },
      twitter: { card: 'summary_large_image', images: coverUrl ? [coverUrl] : DEFAULT_TWITTER_IMAGES },
    };
  }
  if (legacy) return { robots: { index: false, follow: true } };
  const resolved = await resolveGameDetailBySlug(slug, true);

  if (!resolved) {
    return {
      title: locale === 'zh' ? '游戏未找到' : 'Game Not Found',
    };
  }

  const { game } = resolved;
  const title = resolveGameTitle(game, locale);
  const editorialContent = getGameEditorialContent(game.slug, locale);
  const description =
    editorialContent?.metaDescription ?? resolveGameDescription(game, locale);
  const seoDescription = buildContextualMetaDescription({
    description,
    fallback:
      locale === 'zh'
        ? `在线游玩 ${title}，无需下载或安装，浏览器直接打开。`
        : `Play ${title} online in your browser with no download or installation required.`,
    context:
      locale === 'zh'
        ? '页面提供操作方法、核心玩法提示、键盘或触屏设备支持、加载与安全说明，以及同类型浏览器游戏和实用攻略推荐。'
        : 'The page includes controls, practical tips, keyboard or touch device notes, loading and safe-play guidance, plus related browser games and useful guides.',
    locale: locale === 'en' ? 'en' : 'zh',
  });
  const metadataTitle =
    editorialContent?.metaTitle ??
    (locale === 'zh'
      ? `${title} - 免费在线小游戏`
      : `${title} - Free Browser Game`);
  const canonical = getLocalizedPath(locale, `/games/${game.slug}`);
  const sourceDisclosure = game as GamePageDetail & GameSourceDisclosure;
  const sourcePolicy = {
    slug: game.slug,
    embedPermissionStatus: sourceDisclosure.embedPermissionStatus,
    iframeUrl: game.iframeUrl,
    sourcePageUrl: sourceDisclosure.sourcePageUrl ?? game.sourceUrl,
  };
  const noIndex = shouldNoIndexGame(sourcePolicy);
  const taxonomyKeywords = [
    ...game.categories.map(category =>
      locale === 'en'
        ? pickLocalizedText(category.nameEn, category.name)
        : pickLocalizedText(category.name, category.nameEn)
    ),
    ...game.tags.map(tag =>
      locale === 'en'
        ? pickLocalizedText(tag.nameEn, tag.name)
        : pickLocalizedText(tag.name, tag.nameEn)
    ),
  ].filter(Boolean);
  const metadataImageUrl = resolveMetadataImageUrl(game.thumbnailUrl);
  const image = metadataImageUrl
    ? [
        {
          url: metadataImageUrl,
          alt: title,
        },
      ]
    : undefined;

  return {
    title: metadataTitle,
    description: seoDescription,
    keywords:
      locale === 'zh'
        ? [
            title,
            '免费在线游戏',
            '浏览器游戏',
            '无需下载小游戏',
            ...taxonomyKeywords,
          ]
        : [
            title,
            'free online game',
            'browser game',
            'no download game',
            ...taxonomyKeywords,
          ],
    alternates: {
      canonical,
      languages: Object.fromEntries(
        locales.map(loc => [
          loc === 'zh' ? 'zh-CN' : 'en-US',
          getLocalizedPath(loc, `/games/${game.slug}`),
        ])
      ),
    },
    robots: noIndex
      ? {
          index: false,
          follow: true,
        }
      : undefined,
    openGraph: {
      title: metadataTitle,
      description: seoDescription,
      url: canonical,
      type: 'website',
      images: image ?? DEFAULT_OPEN_GRAPH_IMAGES,
    },
    twitter: {
      card: 'summary_large_image',
      title: metadataTitle,
      description: seoDescription,
      images: image?.map(item => item.url) ?? DEFAULT_TWITTER_IMAGES,
    },
  };
}

export default async function GamePage({ params }: GamePageProps) {
  const { locale, slug: requestedSlug } = await params;
  const slug = normalizeGameSlug(requestedSlug);
  const legacy = getLegacyGameDisposition(slug);
  if (legacy === 'retired') notFound();
  if (legacy === 'redirect') {
    const target = legacyGuideRedirects[slug as keyof typeof legacyGuideRedirects];
    if (!target) notFound();
    permanentRedirect(getLocalizedPath(locale, `/guides/${target}`));
  }
  if (legacy === 'editorial') {
    const content = getGameEditorialContent(slug, locale);
    if (!content) notFound();
    const isZh = locale === 'zh';
    const cover = getGameCover(slug);
    return (
      <article className="mx-auto max-w-3xl space-y-7 px-4 py-10" data-legacy-game-guide data-pvuv-public-path={getLocalizedPath(locale, `/games/${slug}`)}>
        <Link href={getLocalizedPath(locale, '/guides')} className="text-primary underline">
          {isZh ? '浏览攻略' : 'Browse guides'}
        </Link>
        <header>
          <h1 className="text-3xl font-bold">{content.title}</h1>
          <p className="mt-3 leading-relaxed">{content.summary}</p>
          <p className="mt-3 text-sm text-muted-foreground">
            {isZh ? '这里提供原创操作和过关建议。站内试玩已停用。' : 'Read our controls and gameplay tips. In-page play is unavailable.'}
          </p>
          {slug === 'google-snake' ? (
            <a href="https://www.google.com/fbx?fbx=snake_arcade" className="mt-3 inline-block text-primary underline" rel="noopener noreferrer" target="_blank">
              {isZh ? '前往 Google 玩标准版 Snake' : 'Play standard Snake on Google'}
            </a>
          ) : null}
        </header>
        {cover ? <EditorialCover src={cover} locale={locale} /> : null}
        {content.overview.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
        <section className="space-y-3">
          <h2 className="text-xl font-semibold">{isZh ? '操作' : 'Controls'}</h2>
          <dl className="space-y-2">
            {content.controls.map(control => (
              <div key={control.label}>
                <dt className="font-medium">{control.label}</dt>
                <dd>{control.value}</dd>
              </div>
            ))}
          </dl>
        </section>
        <section className="space-y-3">
          <h2 className="text-xl font-semibold">{isZh ? '过关技巧' : 'Gameplay tips'}</h2>
          <ul className="list-disc space-y-2 pl-5">
            {[...content.howToPlay, ...content.tips].map((tip, index) => <li key={index}>{tip}</li>)}
          </ul>
        </section>
        <ul className="space-y-2">
          {content.relatedGuides.map(guide => (
            <li key={guide.slug}>
              <Link href={getLocalizedPath(locale, `/guides/${guide.slug}`)} className="text-primary underline">
                {guide.title}
              </Link>
            </li>
          ))}
        </ul>
      </article>
    );
  }
  const recommendationDateKey = getShanghaiDateKey();
  const redirectTarget = getGameRedirectTarget(slug);

  if (redirectTarget) {
    permanentRedirect(getLocalizedPath(locale, `/games/${redirectTarget}`));
  }

  const resolved = await resolveGameDetailBySlug(slug, true);
  if (!resolved) {
    notFound();
  }
  const { game, isMockGame } = resolved;
  const catalogueUi = getCatalogueUiCapabilities();

  let ratingDistribution: RatingDistribution;
  let ratingsResult: RatingsResult;
  let isFavorite = false;

  if (isMockGame || !catalogueUi.showReviews) {
    ratingDistribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 } as RatingDistribution;
    ratingsResult = {
      ratings: [],
      total: 0,
      page: 1,
      limit: 3,
      totalPages: 0,
    } as RatingsResult;
  } else {
    try {
      const [distribution, result] = await withTimeout(
        Promise.all([
          RatingService.getRatingDistribution(game.id),
          RatingService.listGameRatings(game.id, { limit: 3 }),
        ]),
        RATING_LOAD_TIMEOUT_MS,
        'Ratings load'
      );

      ratingDistribution = distribution;
      ratingsResult = result;
    } catch (error) {
      console.warn('Failed to load ratings/favorites, using defaults:', error);
      ratingDistribution = {
        1: 0,
        2: 0,
        3: 0,
        4: 0,
        5: 0,
      } as RatingDistribution;
      ratingsResult = {
        ratings: [],
        total: 0,
        page: 1,
        limit: 3,
        totalPages: 0,
      } as RatingsResult;
      isFavorite = false;
    }
  }

  const localeTag = locale === 'zh' ? 'zh-CN' : 'en-US';
  const numberFormatter = new Intl.NumberFormat(localeTag);
  const dateFormatter = new Intl.DateTimeFormat(localeTag, {
    dateStyle: 'medium',
  });

  const formatNumber = (value: number) => numberFormatter.format(value ?? 0);
  const formatDate = (value?: Date | string | null) => {
    if (!value) return locale === 'zh' ? '未设置' : 'Not set';
    const date = value instanceof Date ? value : new Date(value);
    if (Number.isNaN(date.getTime())) {
      return locale === 'zh' ? '未设置' : 'Not set';
    }
    return dateFormatter.format(date);
  };

  const pickLocalized = pickLocalizedText;

  const title = resolveGameTitle(game, locale);
  const editorialContent = getGameEditorialContent(game.slug, locale);
  const description =
    editorialContent?.summary ?? resolveGameDescription(game, locale);

  const instructions =
    locale === 'en'
      ? pickLocalized(game.instructionsEn, game.instructions)
      : pickLocalized(game.instructions, game.instructionsEn);

  const instructionItems = instructions
    ? instructions
        .split(/\r?\n/)
        .map(item => item.trim())
        .filter(Boolean)
    : [];
  const sidebarTipItems =
    editorialContent && editorialContent.tips.length > 0
      ? editorialContent.tips
      : instructionItems;

  const stats = game.stats;
  const averageRating = Number(stats?.averageRating ?? 0);
  const averageRatingDisplay =
    averageRating > 0 ? averageRating.toFixed(1) : '—';
  const roundedRating = Math.round(Math.min(Math.max(averageRating, 0), 5));
  const starDisplay =
    roundedRating > 0
      ? '⭐'.repeat(roundedRating) + '☆'.repeat(5 - roundedRating)
      : '☆☆☆☆☆';
  const ratingCount = stats?.ratingCount ?? ratingsResult.total ?? 0;
  const playCount = stats?.playCount ?? 0;
  const publishedLabel = formatDate(game.publishedAt);
  const resolveLabel = (name?: string | null, nameEn?: string | null) =>
    locale === 'en' ? pickLocalized(nameEn, name) : pickLocalized(name, nameEn);
  const categoryEntries = game.categories
    .map(category => ({
      slug: category.slug,
      label: resolveLabel(category.name, category.nameEn),
    }))
    .filter(category => Boolean(category.label));
  const tagEntries = game.tags
    .map(tag => ({
      slug: tag.slug,
      label: resolveLabel(tag.name, tag.nameEn),
    }))
    .filter(tag => Boolean(tag.label));
  const relatedGames = getRelatedGames(game, mockGames, 3);
  const categoryLabels = categoryEntries.map(category => category.label);
  const tagLabels = tagEntries.map(tag => tag.label);
  const pageUrl = buildAbsoluteUrl(
    getLocalizedPath(locale, `/games/${game.slug}`)
  );
  const publishedIso = (() => {
    if (!game.publishedAt) return undefined;
    const value =
      game.publishedAt instanceof Date
        ? game.publishedAt
        : new Date(game.publishedAt);
    return Number.isNaN(value.getTime()) ? undefined : value.toISOString();
  })();

  const videoGameSchema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'VideoGame',
    name: title,
    url: pageUrl,
    inLanguage: localeTag,
    description,
    image: game.thumbnailUrl,
    applicationCategory: 'GameApplication',
    operatingSystem: 'Web Browser',
    playMode: 'SinglePlayer',
    genre:
      game.categories && game.categories.length > 0
        ? game.categories.map(
            category =>
              resolveLabel(category.name, category.nameEn) || 'Browser Game'
          )
        : ['Browser Game'],
    offers: {
      '@type': 'Offer',
      price: 0,
      priceCurrency: 'USD',
      availability: 'https://schema.org/InStock',
    },
    publisher: {
      '@type': 'Organization',
      name: 'Luma Game Hub',
    },
  };

  if (publishedIso) {
    videoGameSchema.datePublished = publishedIso;
  }

  if (tagLabels.length > 0) {
    videoGameSchema.keywords = tagLabels.join(', ');
  }

  if (catalogueUi.showCommunityMetrics && playCount) {
    videoGameSchema.interactionStatistic = {
      '@type': 'InteractionCounter',
      interactionType: { '@type': 'PlayAction' },
      userInteractionCount: Number(playCount),
    };
  }

  if (
    catalogueUi.showCommunityMetrics &&
    averageRating > 0 &&
    ratingCount > 0
  ) {
    videoGameSchema.aggregateRating = {
      '@type': 'AggregateRating',
      ratingValue: averageRating.toFixed(1),
      ratingCount,
    };
  }

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: locale === 'zh' ? '首页' : 'Home',
        item: buildAbsoluteUrl(getLocalizedPath(locale)),
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: locale === 'zh' ? '全部游戏' : 'All Games',
        item: buildAbsoluteUrl(getLocalizedPath(locale, '/games')),
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: title,
        item: pageUrl,
      },
    ],
  };
  const structuredData = [videoGameSchema, breadcrumbSchema];

  if (editorialContent?.faqs.length) {
    structuredData.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: editorialContent.faqs.map(faq => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.answer,
        },
      })),
    });
  }

  const distributionByStars: Record<1 | 2 | 3 | 4 | 5, number> = {
    1:
      ratingDistribution['1'] ??
      (ratingDistribution as Record<number, number>)[1] ??
      0,
    2:
      ratingDistribution['2'] ??
      (ratingDistribution as Record<number, number>)[2] ??
      0,
    3:
      ratingDistribution['3'] ??
      (ratingDistribution as Record<number, number>)[3] ??
      0,
    4:
      ratingDistribution['4'] ??
      (ratingDistribution as Record<number, number>)[4] ??
      0,
    5:
      ratingDistribution['5'] ??
      (ratingDistribution as Record<number, number>)[5] ??
      0,
  };

  const totalDistributionCount =
    distributionByStars[1] +
    distributionByStars[2] +
    distributionByStars[3] +
    distributionByStars[4] +
    distributionByStars[5];

  const distributionEntries = [5, 4, 3, 2, 1].map(stars => {
    const count = distributionByStars[stars as 1 | 2 | 3 | 4 | 5] ?? 0;
    const percentage =
      totalDistributionCount > 0
        ? Math.round((count / totalDistributionCount) * 100)
        : 0;
    return { stars, count, percentage };
  });

  const recentRatings = ratingsResult.ratings;

  const favoriteLabels = {
    favorite: locale === 'zh' ? '收藏游戏' : 'Save game',
    unfavorite: locale === 'zh' ? '已收藏' : 'Saved',
  };

  const canFavorite = game.status === 'active';
  const favoriteFallbackKey = game.slug?.trim()
    ? `slug:${game.slug.trim().toLowerCase()}`
    : `id:${game.id}`;

  const statusChips = [
    locale === 'zh' ? '上线' : 'Active',
    ...(game.featured ? [locale === 'zh' ? '精选' : 'Featured'] : []),
    ...(game.isNew ? [locale === 'zh' ? '新品' : 'New'] : []),
    ...(game.isHot ? [locale === 'zh' ? '热门' : 'Hot'] : []),
  ];

  const sourceDisclosure = game as GamePageDetail & GameSourceDisclosure;
  const sourcePolicy = {
    slug: game.slug,
    embedPermissionStatus: sourceDisclosure.embedPermissionStatus,
    iframeUrl: game.iframeUrl,
    sourcePageUrl: sourceDisclosure.sourcePageUrl ?? game.sourceUrl,
  };
  const qualityTier = getGameQualityTier(sourcePolicy);
  const sourceType = sourceDisclosure.sourceType ?? 'unknown';
  const developerVerified = sourceDisclosure.developerVerified === true;
  const sourceHost =
    sourceDisclosure.sourceHost ?? sourceDisclosure.embedHost ?? null;
  const sourceLabel =
    sourceType === 'developer'
      ? locale === 'zh'
        ? '开发者来源'
        : 'Developer Source'
      : sourceType === 'distribution'
        ? locale === 'zh' ? '公开分发来源' : 'Public Distribution Source'
        : locale === 'zh' ? '来源信息' : 'Source Information';
  const canRenderIframe = canRenderGameIframe(sourcePolicy);

  return (
    <div className="w-full bg-[#f1f7e9] dark:bg-background" data-pvuv-public-path={getLocalizedPath(locale, `/games/${game.slug}`)}>
      <div className="mx-auto w-full max-w-[1480px] px-3 py-4 sm:px-4 md:px-6 md:py-6">
        {structuredData.map((schema, index) => (
          <script
            key={index}
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: serializeJsonLd(schema) }}
          />
        ))}
        {/* Breadcrumb */}
        <div className="mb-3 flex items-center gap-2 overflow-x-auto text-[11px] text-muted-foreground sm:text-xs">
          <Link href={getLocalizedPath(locale)} className="hover:text-primary">
            {locale === 'zh' ? '首页' : 'Home'}
          </Link>
          <span>/</span>
          <Link
            href={getLocalizedPath(locale, '/games')}
            className="hover:text-primary"
          >
            {locale === 'zh' ? '游戏' : 'Games'}
          </Link>
          <span>/</span>
          <span className="text-foreground">{title}</span>
        </div>

        {/* Game Header */}
        <div className="mb-4 flex flex-col gap-2 border-b border-[#cbdccf] pb-4 md:flex-row md:items-start md:justify-between dark:border-border">
          <div className="flex-1">
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-black tracking-tight text-[#152238] sm:text-3xl dark:text-foreground">
                {title}
              </h1>
              {game.isNew && (
                <span className="rounded-sm bg-green-500 px-2 py-0.5 text-[10px] font-bold text-white">
                  {locale === 'zh' ? '新品' : 'NEW'}
                </span>
              )}
              {game.isHot && (
                <span className="rounded-sm bg-red-500 px-2 py-0.5 text-[10px] font-bold text-white">
                  {locale === 'zh' ? '热门' : 'HOT'}
                </span>
              )}
            </div>
            <p className="mb-3 max-w-3xl text-sm leading-6 text-muted-foreground sm:text-base">
              {description}
            </p>

            {/* Quick Stats */}
            <div className="flex flex-wrap gap-4 text-xs sm:gap-6 sm:text-sm">
              {catalogueUi.showCommunityMetrics ? (
                <div className="flex items-center gap-2">
                  <span className="text-lg">⭐</span>
                  <div>
                    <div className="font-semibold text-foreground">
                      {averageRatingDisplay !== '—'
                        ? `${averageRatingDisplay}/5`
                        : '—'}
                    </div>
                    <div className="text-xs text-yellow-500">{starDisplay}</div>
                    <div className="text-muted-foreground">
                      {formatNumber(ratingCount)}{' '}
                      {locale === 'zh' ? '条评分' : 'ratings'}
                    </div>
                  </div>
                </div>
              ) : null}
              {catalogueUi.showCommunityMetrics ? (
                <div className="flex items-center gap-2">
                  <span className="text-lg">🎮</span>
                  <div>
                    <div className="font-semibold text-foreground">
                      {formatNumber(playCount)}
                    </div>
                    <div className="text-muted-foreground">
                      {locale === 'zh' ? '次游玩' : 'plays'}
                    </div>
                  </div>
                </div>
              ) : null}
              {catalogueUi.showPublishedDates && game.publishedAt ? (
                <div className="flex items-center gap-2">
                  <span className="text-lg">📅</span>
                  <div>
                    <div className="font-semibold text-foreground">
                      {publishedLabel}
                    </div>
                    <div className="text-muted-foreground">
                      {locale === 'zh' ? '发布时间' : 'Published'}
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
          </div>

        </div>

        {qualityTier === 'review' ? (
          <div className="mb-8 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
            <p className="font-semibold">
              {locale === 'zh'
                ? '当前页面不加载第三方播放器'
                : 'Third-party player is not loaded here'}
            </p>
            <p className="mt-1">
              {locale === 'zh'
                ? '本页保留玩法、设备和来源说明；如需游玩，请使用页面标注的公开来源。'
                : 'This page keeps the play, device, and source notes. Use the clearly labelled public source if you want to play.'}
            </p>
          </div>
        ) : null}

        <div className="grid gap-5 lg:grid-cols-3">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {/* Game Player */}
            <Card data-game-player-shell className="mb-4 overflow-hidden rounded-[8px] border border-primary/30 shadow-none">
              <CardContent className="p-0">
                {canRenderIframe ? (
                  <>
                    <div className="relative overflow-hidden bg-black">
                      <div className="aspect-video">
                        <GamePlayerFacade
                          iframeUrl={game.iframeUrl}
                          title={title}
                          thumbnailUrl={game.thumbnailUrl}
                          locale={locale}
                          gameSlug={game.slug}
                          source="game_detail"
                        />
                      </div>
                    </div>
                    <div data-game-action-bar className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-white px-3 py-2.5 dark:bg-card">
                      <p className="text-xs text-muted-foreground">
                        <span className="mr-1.5">💡</span>
                        {locale === 'zh'
                          ? '游戏内可全屏；控制方式见下方。'
                          : 'Use in-game fullscreen; controls are listed below.'}
                      </p>
                      <div className="flex items-center gap-2">
                        {canFavorite ? (
                          <FavoriteToggleButton
                            gameId={game.id}
                            initialFavorite={isFavorite}
                            labels={favoriteLabels}
                            fallbackKey={favoriteFallbackKey}
                            gameSlug={game.slug}
                            surface="game_detail"
                            storageMode={catalogueUi.favoriteStorage}
                            compact
                          />
                        ) : null}
                        <a
                          href="#game-controls"
                          className="inline-flex min-h-9 items-center rounded-md border border-border px-2.5 text-xs font-semibold text-foreground transition hover:border-primary hover:text-primary"
                        >
                          {locale === 'zh' ? '查看控制' : 'View controls'}
                        </a>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="space-y-3 bg-amber-50 p-6 text-sm text-amber-900">
                    <p className="font-semibold">
                      {locale === 'zh'
                        ? '播放器暂不展示'
                        : 'Playable iframe withheld'}
                    </p>
                    <p>
                      {locale === 'zh'
                        ? '本页暂不加载第三方播放器。请先查看来源说明，再决定是否打开公开游戏页面。'
                        : 'The third-party player is not loaded here. Check the source notes before opening the public game page.'}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            <div className="mb-8 lg:hidden">
              <DailyRecommendation
                dateKey={recommendationDateKey}
                locale={locale as Locale}
                surface="game_detail"
                excludeSlug={game.slug}
                placement="mobile"
              />
            </div>

            {editorialContent ? (
              <section className="mb-6 border-t border-[#cbdccf] pt-5 dark:border-border">
                <div className="pb-3">
                  <h2 className="text-xl font-black text-foreground sm:text-2xl">
                    {editorialContent.title}
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground sm:text-base">
                    {editorialContent.summary}
                  </p>
                </div>
                <div className="space-y-7 text-sm leading-7 text-foreground/90">
                  <section id="game-controls" className="scroll-mt-24 space-y-3">
                    <h2 className="text-xl font-semibold text-foreground">
                      {locale === 'zh'
                        ? '这款游戏适合怎么玩'
                        : 'What to focus on while playing'}
                    </h2>
                    {editorialContent.overview.map(paragraph => (
                      <p key={paragraph}>{paragraph}</p>
                    ))}
                  </section>

                  <section className="space-y-3">
                    <h2 className="text-xl font-semibold text-foreground">
                      {locale === 'zh'
                        ? 'How to play / 玩法步骤'
                        : 'How to play'}
                    </h2>
                    <ol className="space-y-2">
                      {editorialContent.howToPlay.map((step, index) => (
                        <li key={step} className="flex gap-3">
                          <span className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                            {index + 1}
                          </span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ol>
                  </section>

                  <section className="space-y-3">
                    <h2 className="text-xl font-semibold text-foreground">
                      {locale === 'zh' ? 'Controls / 操作' : 'Controls'}
                    </h2>
                    <div className="grid gap-3 sm:grid-cols-2">
                      {editorialContent.controls.map(control => (
                        <div
                          key={control.label}
                          className="rounded-[6px] border border-border bg-muted/40 p-3"
                        >
                          <p className="font-semibold text-foreground">
                            {control.label}
                          </p>
                          <p className="mt-1 text-muted-foreground">
                            {control.value}
                          </p>
                        </div>
                      ))}
                    </div>
                  </section>

                  <section className="space-y-3">
                    <h2 className="text-xl font-semibold text-foreground">
                      {locale === 'zh' ? '实用技巧' : 'Practical tips'}
                    </h2>
                    <ul className="grid gap-2">
                      {editorialContent.tips.map(tip => (
                        <li key={tip} className="flex gap-2">
                          <span className="text-primary">✓</span>
                          <span>{tip}</span>
                        </li>
                      ))}
                    </ul>
                  </section>

                  <section className="space-y-3">
                    <h2 className="text-xl font-semibold text-foreground">
                      FAQ
                    </h2>
                    <dl className="space-y-4">
                      {editorialContent.faqs.map(faq => (
                        <div key={faq.question}>
                          <dt className="font-semibold text-foreground">
                            {faq.question}
                          </dt>
                          <dd className="mt-1 text-muted-foreground">
                            {faq.answer}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </section>

                  {editorialContent.relatedGuides.length > 0 ? (
                    <section className="space-y-3">
                      <h2 className="text-xl font-semibold text-foreground">
                        {locale === 'zh' ? '相关攻略' : 'Related guides'}
                      </h2>
                      <div className="grid gap-3 sm:grid-cols-2">
                        {editorialContent.relatedGuides.map(guide => (
                          <Link
                            key={guide.slug}
                            href={getLocalizedPath(
                              locale,
                              `/guides/${guide.slug}`
                            )}
                            className="rounded-lg border border-border p-4 transition hover:border-primary/50 hover:bg-muted/40"
                          >
                            <span className="font-semibold text-foreground">
                              {guide.title}
                            </span>
                            <span className="mt-1 block text-sm text-muted-foreground">
                              {guide.description}
                            </span>
                          </Link>
                        ))}
                      </div>
                    </section>
                  ) : null}
                </div>
              </section>
            ) : null}

            {catalogueUi.showReviews ? (
              <Card className="mb-8">
                <CardHeader>
                  <CardTitle>
                    {locale === 'zh' ? '玩家评价' : 'Player Reviews'}
                  </CardTitle>
                  <CardDescription>
                    {formatNumber(ratingCount)}{' '}
                    {locale === 'zh' ? '条评价' : 'reviews'}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Rating Distribution */}
                  <div className="rounded-lg bg-muted p-6">
                    <div className="mb-4 text-center">
                      <div className="text-5xl font-bold text-foreground">
                        {averageRatingDisplay}
                      </div>
                      <div className="text-yellow-500">{starDisplay}</div>
                      <div className="text-sm text-muted-foreground">
                        {locale === 'zh' ? '基于' : 'Based on'}{' '}
                        {formatNumber(ratingCount)}{' '}
                        {locale === 'zh' ? '条评价' : 'reviews'}
                      </div>
                    </div>
                    <div className="space-y-2">
                      {distributionEntries.map(
                        ({ stars, count, percentage }) => (
                          <div
                            key={stars}
                            className="flex items-center gap-2 text-sm"
                          >
                            <span className="w-8">{stars}★</span>
                            <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                              <div
                                className="h-full bg-gradient-to-r from-yellow-400 to-orange-500"
                                style={{ width: `${percentage}%` }}
                              ></div>
                            </div>
                            <span className="w-24 text-right text-muted-foreground">
                              {percentage}% · {formatNumber(count)}
                            </span>
                          </div>
                        )
                      )}
                    </div>
                  </div>

                  {/* Recent Reviews */}
                  <div className="space-y-4">
                    {recentRatings.length > 0 ? (
                      recentRatings.map(rating => {
                        const displayName =
                          locale === 'zh' ? '匿名玩家' : 'Anonymous player';
                        const displayDate = formatDate(rating.createdAt);
                        const comment =
                          rating.comment?.trim() ||
                          (locale === 'zh'
                            ? '该玩家暂未留下评论。'
                            : 'No comment provided.');

                        return (
                          <div
                            key={rating.id}
                            className="rounded-lg border border-border p-4"
                          >
                            <div className="mb-2 flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
                                  {displayName[0]}
                                </div>
                                <div>
                                  <div className="font-medium text-foreground">
                                    {displayName}
                                  </div>
                                  <div className="text-xs text-muted-foreground">
                                    {displayDate}
                                  </div>
                                </div>
                              </div>
                              <div className="text-yellow-500">
                                {'⭐'.repeat(rating.rating)}
                              </div>
                            </div>
                            <p className="text-sm text-foreground/90 whitespace-pre-wrap">
                              {comment}
                            </p>
                          </div>
                        );
                      })
                    ) : (
                      <p className="rounded-lg border border-dashed border-border bg-card p-4 text-sm text-muted-foreground">
                        {locale === 'zh'
                          ? '暂时还没有玩家评价，欢迎成为第一位分享体验的玩家。'
                          : 'No reviews yet. Be the first to share your experience.'}
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            ) : null}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <div className="hidden lg:block">
              <DailyRecommendation
                dateKey={recommendationDateKey}
                locale={locale as Locale}
                surface="game_detail"
                excludeSlug={game.slug}
                placement="desktop"
              />
            </div>

            {/* Game Info */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">
                  {locale === 'zh' ? '游戏信息' : 'Game Info'}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-sm">
                <div>
                  <div className="mb-1 font-medium text-foreground">
                    {locale === 'zh' ? '分类' : 'Categories'}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {categoryEntries.length > 0 ? (
                      categoryEntries.map(category => (
                        <Link
                          key={category.slug}
                          href={getLocalizedPath(
                            locale,
                            `/games/category/${category.slug}`
                          )}
                          className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground"
                        >
                          {category.label}
                        </Link>
                      ))
                    ) : (
                      <span className="rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
                        {locale === 'zh' ? '未分类' : 'Uncategorized'}
                      </span>
                    )}
                  </div>
                </div>
                <div>
                  <div className="mb-1 font-medium text-foreground">
                    {locale === 'zh' ? '标签' : 'Tags'}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {tagEntries.length > 0 ? (
                      tagEntries.map(tag => (
                        <Link
                          key={tag.slug}
                          href={getLocalizedPath(
                            locale,
                            `/games/tag/${tag.slug}`
                          )}
                          className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground"
                        >
                          {tag.label}
                        </Link>
                      ))
                    ) : (
                      <span className="rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
                        {locale === 'zh' ? '暂无标签' : 'No tags'}
                      </span>
                    )}
                  </div>
                </div>
                <div>
                  <div className="mb-1 font-medium text-foreground">
                    {locale === 'zh' ? '状态' : 'Status'}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {statusChips.map(chip => (
                      <span
                        key={chip}
                        className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-700"
                      >
                        {chip}
                      </span>
                    ))}
                  </div>
                </div>
                {catalogueUi.showPublishedDates && game.publishedAt ? (
                  <div>
                    <div className="mb-1 font-medium text-foreground">
                      {locale === 'zh' ? '发布时间' : 'Published'}
                    </div>
                    <div className="text-muted-foreground">
                      {publishedLabel}
                    </div>
                  </div>
                ) : null}
                {game.developerName && (
                  <div className="rounded-lg border border-primary/20 bg-secondary p-3">
                    <div className="mb-1 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-primary">
                      <span>👨‍💻</span>
                      {developerVerified
                        ? locale === 'zh'
                          ? '官方开发者'
                          : 'Official Developer'
                        : locale === 'zh'
                          ? '来源方'
                          : 'Listed Source'}
                    </div>
                    {game.developerUrl ? (
                      <a
                        href={game.developerUrl}
                        target="_blank"
                        rel="noopener"
                        className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:text-primary/80"
                        title={
                          developerVerified
                            ? locale === 'zh'
                              ? '访问开发者官网'
                              : 'Visit developer website'
                            : locale === 'zh'
                              ? '访问来源页面'
                              : 'Visit source page'
                        }
                      >
                        <span>{game.developerName}</span>
                        <span className="text-xs">↗</span>
                      </a>
                    ) : (
                      <div className="text-sm font-medium text-foreground">
                        {game.developerName}
                      </div>
                    )}
                    <p className="mt-1 text-xs text-muted-foreground">
                      {developerVerified
                        ? locale === 'zh'
                          ? '已验证的游戏开发商'
                          : 'Verified game developer'
                        : locale === 'zh'
                          ? '这是公开来源或分发页面信息，不代表 Luma 已验证其为原始开发者。'
                          : 'This is public source or distribution-page information, not a verified original developer claim.'}
                    </p>
                  </div>
                )}
                {game.sourceUrl && sourceDisclosure.embedPermissionStatus === 'verified' && (
                  <div className="rounded-lg border border-green-200 bg-green-50/70 p-3 dark:border-green-800 dark:bg-green-950/30">
                    <div className="mb-1 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-green-700 dark:text-green-300">
                      <span>🔗</span>
                      {sourceLabel}
                    </div>
                    <a
                      href={game.sourceUrl}
                      target="_blank"
                      rel="noopener"
                      className="inline-flex items-center gap-2 rounded-md bg-green-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-green-700"
                      title={
                        locale === 'zh'
                          ? '打开公开来源页面'
                          : 'Open public source page'
                      }
                    >
                      <span>
                        {locale === 'zh' ? '打开来源页面' : 'Open Source Page'}
                      </span>
                      <span>↗</span>
                    </a>
                    <p className="mt-2 text-xs text-green-950/75 dark:text-green-100/75">
                      {sourceHost
                        ? locale === 'zh'
                          ? `来源主机：${sourceHost}。此链接不代表官方授权声明。`
                          : `Source host: ${sourceHost}. This link is not an official authorization claim.`
                        : locale === 'zh'
                          ? '此链接指向公开来源页面，不代表官方授权声明。'
                          : 'This link points to a public source page, not an official authorization claim.'}
                    </p>
                  </div>
                )}
                {canRenderIframe ? (
                  <div>
                    <div className="mb-1 font-medium text-foreground">
                      {locale === 'zh' ? '游戏地址' : 'Game URL'}
                    </div>
                    <a
                      href={game.iframeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="break-all text-xs font-medium text-primary hover:text-primary/80"
                    >
                      {game.iframeUrl}
                    </a>
                  </div>
                ) : null}
              </CardContent>
            </Card>

            {/* Game Tips */}
            <Card className="border-2 border-yellow-200 bg-yellow-50 text-yellow-950 dark:border-yellow-800 dark:bg-yellow-950/30 dark:text-yellow-50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg text-yellow-950 dark:text-yellow-50">
                  <span>💡</span>
                  {locale === 'zh' ? '游戏提示' : 'Game Tips'}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {sidebarTipItems.length > 0 ? (
                  <ul className="space-y-2 text-sm text-yellow-950/90 dark:text-yellow-50/90">
                    {sidebarTipItems.map((item, index) => (
                      <li key={index} className="flex gap-2">
                        <span>✓</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-yellow-950/90 dark:text-yellow-50/90">
                    {locale === 'zh'
                      ? '暂无具体指引，直接开始体验游戏吧！'
                      : 'No specific tips yet—jump in and explore!'}
                  </p>
                )}
              </CardContent>
            </Card>

            {game.slug === 'google-snake' ? (
              <Card
                data-snake-3d-discovery
                className="border-primary/30 bg-primary/5"
              >
                <CardHeader>
                  <CardTitle className="text-lg">
                    {locale === 'zh'
                      ? '想试试 3D 贪吃蛇？'
                      : 'Try an original 3D snake challenge'}
                  </CardTitle>
                  <CardDescription>
                    {locale === 'zh'
                      ? '从 Google Snake 详情页进入 Luma 的原创 3D 每日挑战；不替代标准 Snake，也不改变本页的 Mod 指南。'
                      : "Open Luma's original 3D daily challenge from this Google Snake page. It is a separate experiment, not a replacement for standard Snake or the Mods guide."}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Snake3DDiscoveryLink
                    href={getLocalizedPath(locale, `/games/snake-3d`)}
                    locale={locale}
                    page={getLocalizedPath(locale, `/games/${game.slug}`)}
                  >
                    {locale === 'zh'
                      ? '试玩 Luma Snake 3D'
                      : 'Play Luma Snake 3D'}
                  </Snake3DDiscoveryLink>
                </CardContent>
              </Card>
            ) : null}

            {/* Similar Games */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">
                  {locale === 'zh' ? '相似游戏' : 'Similar Games'}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {relatedGames.length > 0 ? (
                  relatedGames.map(relatedGame => {
                    const relatedTitle =
                      locale === 'zh'
                        ? pickLocalized(relatedGame.title, relatedGame.titleEn)
                        : pickLocalized(relatedGame.titleEn, relatedGame.title);
                    const relatedDescription =
                      locale === 'zh'
                        ? pickLocalized(
                            relatedGame.description,
                            relatedGame.descriptionEn
                          )
                        : pickLocalized(
                            relatedGame.descriptionEn,
                            relatedGame.description
                          );

                    return (
                      <Link
                        key={relatedGame.slug}
                        href={getLocalizedPath(
                          locale,
                          `/games/${relatedGame.slug}`
                        )}
                        className="block"
                      >
                        <div className="group rounded-lg border border-border p-3 transition-all hover:border-primary/50 hover:shadow-md">
                          <div className="flex gap-3">
                            <div className="relative h-16 w-20 flex-shrink-0 overflow-hidden rounded-md bg-muted">
                              {canUseNextImage(relatedGame.thumbnailUrl) ? (
                                <Image
                                  src={relatedGame.thumbnailUrl}
                                  unoptimized={relatedGame.thumbnailUrl.startsWith('/game-covers/')}
                                  alt={relatedTitle}
                                  fill
                                  sizes="80px"
                                  className="object-cover"
                                />
                              ) : (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                  src={relatedGame.thumbnailUrl}
                                  alt={relatedTitle}
                                  loading="lazy"
                                  className="h-full w-full object-cover"
                                />
                              )}
                            </div>
                            <div className="min-w-0">
                              <div className="line-clamp-1 font-medium text-foreground group-hover:text-primary">
                                {relatedTitle}
                              </div>
                              <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                                {relatedDescription}
                              </p>
                            </div>
                          </div>
                        </div>
                      </Link>
                    );
                  })
                ) : (
                  <div className="space-y-3">
                    <p className="text-sm text-muted-foreground">
                      {locale === 'zh'
                        ? '暂时没有足够接近的推荐，可以继续浏览相关分类和标签。'
                        : 'No close matches yet. Continue with the related categories and tags below.'}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {[...categoryEntries, ...tagEntries]
                        .slice(0, 6)
                        .map(entry => (
                          <Link
                            key={`${entry.slug}-${entry.label}`}
                            href={
                              categoryEntries.some(
                                category => category.slug === entry.slug
                              )
                                ? getLocalizedPath(
                                    locale,
                                    `/games/category/${entry.slug}`
                                  )
                                : getLocalizedPath(
                                    locale,
                                    `/games/tag/${entry.slug}`
                                  )
                            }
                            className="rounded-full border border-border px-3 py-1 text-xs font-medium text-muted-foreground hover:border-primary/60 hover:text-primary"
                          >
                            {entry.label}
                          </Link>
                        ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
