import type { Metadata } from 'next';

import { CategoryService, GameService, TagService } from '@/services';
import { getLocalizedPath, locales, type Locale } from '@/i18n/config';
import { listFallbackGames } from '@/lib/games/fallback-list';
import {
  getCatalogueUiCapabilities,
  shouldUseCatalogueDatabase,
} from '@/lib/games/catalog-mode';
import { mockGames } from '@/lib/mock-games';
import { DEFAULT_OPEN_GRAPH_IMAGES, DEFAULT_TWITTER_IMAGES } from '@/lib/seo';
import {
  getDatabaseConnectionMetadata,
  shouldSkipSupabaseDirectInServerless,
} from '@/lib/db/connection-policy';

import { GamesCatalogue } from '@/components/game/games-catalogue';
import { EdgeGamesCatalogue } from '@/components/game/edge-games-catalogue';
import { EDGE_BROWSE_ENABLED } from '@/lib/games/edge-browse';
import { parseGamesPageFilters, type GamesPageFilters } from '@/lib/games/games-page-filters';

export const dynamic = 'force-dynamic';

const DB_LOAD_TIMEOUT_MS = 1500;
type CategoryOption = Awaited<
  ReturnType<typeof CategoryService.listAll>
>[number];
type TagOption = Awaited<ReturnType<typeof TagService.listAll>>[number];
type GameList = Awaited<ReturnType<typeof GameService.listGames>>;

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

function uniqueMockCategories(): CategoryOption[] {
  const byId = new Map<number, CategoryOption>();

  for (const game of mockGames) {
    for (const category of game.categories) {
      byId.set(category.id, {
        id: category.id,
        name: category.name,
        nameEn: category.nameEn,
        slug: category.slug,
      });
    }
  }

  return Array.from(byId.values()).sort((a, b) => a.name.localeCompare(b.name));
}

function uniqueMockTags(): TagOption[] {
  const byId = new Map<number, TagOption>();

  for (const game of mockGames) {
    for (const tag of game.tags) {
      byId.set(tag.id, {
        id: tag.id,
        name: tag.name,
        nameEn: tag.nameEn,
        slug: tag.slug,
      });
    }
  }

  return Array.from(byId.values()).sort((a, b) => a.name.localeCompare(b.name));
}

function buildFallbackGameList(options: {
  page?: number;
  limit: number;
  categoryId?: number;
  tagId?: number;
  search?: string;
  showNew: boolean;
  showHot: boolean;
  showFeatured: boolean;
  favoritesOnly: boolean;
  favoriteIds: number[];
  sortBy?: GamesPageFilters['sortBy'];
  sortOrder: 'asc' | 'desc';
}): {
  categoryOptions: CategoryOption[];
  tagOptions: TagOption[];
  list: GameList;
} {
  return {
    categoryOptions: uniqueMockCategories(),
    tagOptions: uniqueMockTags(),
    list: listFallbackGames({
      page: options.page,
      limit: options.limit,
      categoryId: options.categoryId,
      tagId: options.tagId,
      search: options.search,
      featured: options.showFeatured ? true : undefined,
      isNew: options.showNew ? true : undefined,
      isHot: options.showHot ? true : undefined,
      onlyFavorites: options.favoritesOnly,
      favoriteGameIds: options.favoriteIds,
      sortBy: options.sortBy,
      sortOrder: options.sortOrder,
    }),
  };
}

interface GamesPageProps {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{
    page?: string;
    categoryId?: string;
    tagId?: string;
    search?: string;
    isNew?: string;
    isHot?: string;
    featured?: string;
    sortBy?: string;
    sortOrder?: string;
  }>;
}

export function generateStaticParams() {
  return locales.map(locale => ({ locale }));
}

export async function generateMetadata({
  params,
}: GamesPageProps): Promise<Metadata> {
  const { locale: localeParam } = await params;
  const locale = localeParam === 'zh' ? 'zh' : 'en';
  const isZh = locale === 'zh';
  const canonical = getLocalizedPath(locale, '/games');

  return {
    title: isZh ? '免费在线小游戏大全' : 'Free Browser Games',
    description: isZh
      ? '浏览 Luma Game Hub 的免费浏览器小游戏，按分类、标签和热门程度筛选，无需下载即可开始。'
      : 'Browse free browser games on Luma Game Hub by category, tag, and popularity. Start playing without a download.',
    alternates: {
      canonical,
      languages: {
        ...Object.fromEntries(
          locales.map(loc => [
            loc === 'zh' ? 'zh-CN' : 'en-US',
            getLocalizedPath(loc, '/games'),
          ])
        ),
        'x-default': '/en/games',
      },
    },
    openGraph: {
      title: isZh ? '免费在线小游戏大全' : 'Free Browser Games',
      description: isZh
        ? '按分类、标签和热门程度浏览可直接打开的浏览器小游戏。'
        : 'Browse browser games by category, tag, and popularity.',
      url: canonical,
      type: 'website',
      images: DEFAULT_OPEN_GRAPH_IMAGES,
    },
    twitter: {
      card: 'summary_large_image',
      title: isZh ? '免费在线小游戏大全' : 'Free Browser Games',
      description: isZh
        ? '按分类、标签和热门程度浏览可直接打开的浏览器小游戏。'
        : 'Browse browser games by category, tag, and popularity.',
      images: DEFAULT_TWITTER_IMAGES,
    },
  };
}

export default async function GamesPage({
  params,
  searchParams,
}: GamesPageProps) {
  const { locale: localeParam } = await params;
  const locale = locales.includes(localeParam as Locale) ? (localeParam as Locale) : 'zh';
  const catalogueUi = getCatalogueUiCapabilities();
  const useEdgeBrowse = EDGE_BROWSE_ENABLED && catalogueUi.favoriteStorage === 'local';
  const resolvedSearchParams = useEdgeBrowse ? {} : await searchParams;
  const pageParams = new URLSearchParams();
  for (const [key, value] of Object.entries(resolvedSearchParams)) {
    if (typeof value === 'string') pageParams.set(key, value);
  }
  const filters = parseGamesPageFilters(pageParams, catalogueUi.showCommunityMetrics);
  const { page, categoryId, tagId, search, showNew, showHot, showFeatured, sortBy, sortOrder } = filters;
  const favoritesOnly = false;

  const favoriteIds: number[] = [];

  let categoryOptions: CategoryOption[];
  let tagOptions: TagOption[];
  let list: GameList;

  const fallbackOptions = {
    page,
    categoryId,
    tagId,
    limit: 12,
    search: search.trim() ? search : undefined,
    showNew,
    showHot,
    showFeatured,
    favoritesOnly,
    favoriteIds,
    sortBy,
    sortOrder,
  };
  const loadFallback = () => buildFallbackGameList(fallbackOptions);
  const connection = getDatabaseConnectionMetadata();
  const canUseDatabase =
    shouldUseCatalogueDatabase(connection) &&
    !(
      process.env.GAME_LIST_ALLOW_SUPABASE_DIRECT_IN_SERVERLESS !== 'true' &&
      shouldSkipSupabaseDirectInServerless(connection)
    );

  if (!canUseDatabase) {
    const fallback = loadFallback();
    categoryOptions = fallback.categoryOptions;
    tagOptions = fallback.tagOptions;
    list = fallback.list;
  } else {
    try {
      [categoryOptions, tagOptions, list] = await withTimeout(
        Promise.all([
          CategoryService.listAll(),
          TagService.listAll(),
          GameService.listGames({
            publicCatalogue: true,
            page,
            status: 'active',
            categoryId,
            tagId,
            limit: 12,
            search: search.trim() ? search : undefined,
            isNew: showNew ? true : undefined,
            isHot: showHot ? true : undefined,
            featured: showFeatured ? true : undefined,
            onlyFavorites: favoritesOnly,
            favoriteGameIds: favoriteIds,
            sortBy,
            sortOrder,
          }),
        ]),
        DB_LOAD_TIMEOUT_MS,
        'Games list database load'
      );
    } catch (error) {
      console.warn(
        'Failed to load games from database, using local fallback:',
        error
      );
      const fallback = loadFallback();
      categoryOptions = fallback.categoryOptions;
      tagOptions = fallback.tagOptions;
      list = fallback.list;
    }
  }

  const props = { locale, filters, list, categoryOptions, tagOptions, catalogueUi };
  return useEdgeBrowse ? <EdgeGamesCatalogue {...props} /> : <GamesCatalogue {...props} />;
}
