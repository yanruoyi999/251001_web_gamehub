import type { Metadata } from 'next';
import { getLocalizedPath, locales } from '@/i18n/config';
import { DEFAULT_OPEN_GRAPH_IMAGES, DEFAULT_TWITTER_IMAGES } from '@/lib/seo';
import { searchFallbackGames } from '@/lib/games/fallback-search';
import { SearchService } from '@/services';
import { SearchResults } from '@/components/game/search-results';
import { EdgeSearchResults } from '@/components/game/edge-search-results';
import { EDGE_BROWSE_ENABLED, EMPTY_SEARCH_RESULTS } from '@/lib/games/edge-browse';

export const dynamic = 'force-dynamic';

interface SearchPageProps {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ q?: string; page?: string }>;
}

export async function generateMetadata({ params }: Pick<SearchPageProps, 'params'>): Promise<Metadata> {
  const { locale: localeParam } = await params;
  const locale = localeParam === 'zh' ? 'zh' : 'en';
  const isZh = locale === 'zh';
  const canonical = getLocalizedPath(locale, '/search');

  return {
    title: isZh ? '站内搜索' : 'Search Luma Game Hub',
    description: isZh
      ? '搜索 Luma Game Hub 的浏览器游戏和实用攻略。搜索结果页不作为独立索引页面。'
      : 'Search Luma Game Hub for browser games and practical guides. Search result pages are not standalone index targets.',
    alternates: {
      canonical,
      languages: {
        ...Object.fromEntries(
          locales.map((loc) => [
            loc === 'zh' ? 'zh-CN' : 'en-US',
            getLocalizedPath(loc, '/search'),
          ]),
        ),
        'x-default': '/en/search',
      },
    },
    robots: {
      index: false,
      follow: true,
    },
    openGraph: {
      title: isZh ? '站内搜索' : 'Search Luma Game Hub',
      description: isZh
        ? '搜索 Luma Game Hub 的浏览器游戏和实用攻略。'
        : 'Search Luma Game Hub for browser games and practical guides.',
      url: canonical,
      type: 'website',
      images: DEFAULT_OPEN_GRAPH_IMAGES,
    },
    twitter: {
      card: 'summary_large_image',
      title: isZh ? '站内搜索' : 'Search Luma Game Hub',
      description: isZh
        ? '搜索 Luma Game Hub 的浏览器游戏和实用攻略。'
        : 'Search Luma Game Hub for browser games and practical guides.',
      images: DEFAULT_TWITTER_IMAGES,
    },
  };
}

async function safeSearchGames(query: string, page: number) {
  try {
    return await SearchService.searchGames({ query, page, limit: 12 });
  } catch (error) {
    console.warn('[search-page-fallback]', {
      query,
      page,
      message: error instanceof Error ? error.message : 'Unknown error',
    });

    return {
      ...searchFallbackGames({ query, page, limit: 12 }),
      degraded: true,
    };
  }
}

export default async function SearchPage({ params, searchParams }: SearchPageProps) {
  const { locale: localeParam } = await params;
  const locale = localeParam === 'zh' ? 'zh' : 'en';
  if (EDGE_BROWSE_ENABLED) return <EdgeSearchResults locale={locale} />;

  const resolvedSearchParams = await searchParams;

  const query = typeof resolvedSearchParams.q === 'string' ? resolvedSearchParams.q : '';
  const pageParam = resolvedSearchParams.page ? Number(resolvedSearchParams.page) : undefined;

  const trimmedQuery = query.trim();
  const page = pageParam && Number.isInteger(pageParam) && pageParam > 0 ? pageParam : 1;

  const result = trimmedQuery
    ? await safeSearchGames(trimmedQuery, page)
    : EMPTY_SEARCH_RESULTS;

  return <SearchResults locale={locale} trimmedQuery={trimmedQuery} result={result} />;
}
