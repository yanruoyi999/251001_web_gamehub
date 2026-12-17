'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useTranslations } from 'use-intl/react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { FavoriteToggleButton } from '@/components/game/favorite-toggle';
import { CollapsibleGameFilters } from '@/components/game/collapsible-game-filters';
import { EditorialCardImage } from '@/components/game/editorial-cover';
import { PortalRail } from '@/components/layout/PortalRail';
import { getLocalizedPath, type Locale } from '@/i18n/config';
import { PlayablePicks, matchingGames, featuredPicks } from './playable-picks';
import { getGameDestination } from '@/lib/games/game-destination';
import { getGameCover } from '@/lib/games/cover-art';
import { GAME_SORT_OPTIONS, type GamesPageFilters } from '@/lib/games/games-page-filters';
import type { getCatalogueUiCapabilities } from '@/lib/games/catalog-mode';
import type { CategoryService, GameService, TagService } from '@/services';

const GOVERNED_ORIGINAL_EXPERIMENTS = [
  {
    slug: 'draw-a-perfect-circle',
    title: 'Draw a Perfect Circle',
    titleZh: '画一个完美圆形',
    description: 'Draw with mouse, pen, or touch and inspect each score component.',
    descriptionZh: '用鼠标、手写笔或触控绘图，并查看每个评分分量。',
  },
  {
    slug: 'chinese-checkers',
    title: 'Chinese Checkers',
    titleZh: '中国跳棋',
    description: 'Play the two-side 121-hole board locally or against deterministic AI.',
    descriptionZh: '在 121 孔双人棋盘上本地对弈或挑战确定性 AI。',
  },
  {
    slug: 'stacker-game',
    title: 'Stacker Game',
    titleZh: 'Stacker 堆塔',
    description: 'Drop, trim, and combo blocks in Classic or 60-second Sprint.',
    descriptionZh: '在经典或 60 秒冲刺中落块、裁切并累积连击。',
  },
  {
    slug: 'two-player-games',
    title: 'Three Same-Screen Games',
    titleZh: '三款同屏双人游戏',
    description: 'Share one device for reaction, strategy, and cooperation.',
    descriptionZh: '两个人共用一台设备挑战反应、策略与合作。',
  },
] as const;

function canUseNextImage(src?: string | null) {
  return Boolean(
    src && (src.startsWith('/') || src.startsWith('https://res.cloudinary.com'))
  );
}

export interface GamesCatalogueProps {
  locale: Locale;
  filters: GamesPageFilters;
  list: Awaited<ReturnType<typeof GameService.listGames>>;
  categoryOptions: Awaited<ReturnType<typeof CategoryService.listAll>>;
  tagOptions: Awaited<ReturnType<typeof TagService.listAll>>;
  catalogueUi: ReturnType<typeof getCatalogueUiCapabilities>;
  state?: 'loading' | 'error';
  edgeBrowse?: boolean;
}

export function GamesCatalogue({
  locale, filters, list, categoryOptions, tagOptions, catalogueUi, state, edgeBrowse,
}: GamesCatalogueProps) {
  const t = useTranslations('Games');
  const { categoryId, tagId, search, showNew, showHot, showFeatured, sortBy, sortOrder } = filters;
  const { games, total, totalPages, page: currentPage } = list;

  const localPicks = hasFiltersForPicks() ? [] : search.trim() ? matchingGames(search) : featuredPicks;
  function hasFiltersForPicks() {
    return currentPage > 1 || categoryId || tagId || showNew || showHot || showFeatured || sortBy;
  }

  const baseParams = new URLSearchParams();
  if (search.trim()) baseParams.set('search', search.trim());
  if (categoryId) baseParams.set('categoryId', String(categoryId));
  if (tagId) baseParams.set('tagId', String(tagId));
  if (showNew) baseParams.set('isNew', '1');
  if (showHot) baseParams.set('isHot', '1');
  if (showFeatured) baseParams.set('featured', '1');
  if (sortBy) {
    baseParams.set('sortBy', sortBy);
    baseParams.set('sortOrder', sortOrder);
  }

  const buildQuery = (overrides: Record<string, string | null | undefined>) => {
    const params = new URLSearchParams(baseParams.toString());
    for (const [key, value] of Object.entries(overrides)) {
      if (!value) {
        params.delete(key);
      } else {
        params.set(key, value);
      }
    }
    const queryString = params.toString();
    return queryString ? `?${queryString}` : '';
  };

  const gamesPath = getLocalizedPath(locale, '/games');
  const prevPageHref =
    currentPage > 1
      ? `${gamesPath}${buildQuery({ page: String(currentPage - 1) })}`
      : null;
  const nextPageHref =
    currentPage < totalPages
      ? `${gamesPath}${buildQuery({ page: String(currentPage + 1) })}`
      : null;

  const formatNumber = (value: number) =>
    Number(value ?? 0).toLocaleString(locale);

  const resolveLabel = (
    name: string | null | undefined,
    nameEn?: string | null
  ) => {
    if (locale === 'en') {
      return nameEn?.trim() || name?.trim() || '';
    }
    return name?.trim() || nameEn?.trim() || '';
  };

  const favoriteLabels = {
    favorite: t('actions.favorite'),
    unfavorite: t('actions.unfavorite'),
  };
  const lumaOriginalCopy =
    locale === 'zh'
      ? {
          badge: 'Luma 原创互动游戏',
          title: '花光比尔·盖茨的钱',
          description:
            '拿到固定的1000亿美元，购买私人飞机、球队、医院和太空计划，看看你会成为哪种亿万富翁。',
          action: '开始花钱',
        }
      : {
          badge: 'Luma Original',
          title: 'Spend Bill Gates Money',
          description:
            'Start with a fixed $100 billion, buy jets, teams, hospitals, and a space program, then discover your billionaire identity.',
          action: 'Start spending',
        };
  const hasAdvancedFilters = Boolean(
    categoryId || tagId || showNew || showHot || showFeatured || sortBy
  );

  return (
    <div data-edge-browse={edgeBrowse ? 'games' : undefined} className="min-h-full bg-[#f7f8f6] px-3 py-3 sm:px-4 md:px-6 md:py-5 dark:bg-background">
      <div className="mx-auto grid w-full max-w-[1480px] md:grid-cols-[52px_minmax(0,1fr)] md:gap-4">
      <PortalRail locale={locale} active="games" />
      <div className="min-w-0">
      <header className="mb-3 flex flex-col gap-1 border-b border-[#dce4df] pb-3 md:flex-row md:items-end md:justify-between dark:border-border">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-emerald-800 dark:text-emerald-400">
            {locale === 'zh' ? '打开、选择、开始' : 'Open, choose, play'}
          </p>
          <h1 className="mt-0.5 text-xl font-black tracking-tight text-[#152238] sm:text-2xl dark:text-foreground">
            {t('title')}
          </h1>
          <p className="mt-0.5 max-w-2xl text-xs leading-5 text-[#61766a] sm:text-sm dark:text-muted-foreground">
            {t('desc')}
          </p>
        </div>
        <Link prefetch={false}
          href={getLocalizedPath(locale)}
          className="inline-flex min-h-9 items-center text-sm font-bold text-emerald-800 hover:text-emerald-950 dark:text-emerald-400"
        >
          {t('backToHome')}
        </Link>
      </header>

      <section className="mb-2 border-b border-[#dce4df] py-2.5 dark:border-border">
        <CardHeader className="flex items-baseline justify-between gap-3 p-0 pb-2">
          <h2 className="text-base font-black text-foreground sm:text-lg">
            {t('filters.title')}
          </h2>
          <CardDescription className="text-xs text-[#53645a] dark:text-muted-foreground">
            {!state && (total > 0 || !localPicks.length) ? t('resultSummary', { value: formatNumber(total) }) : null}
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <form key={baseParams.toString()} className="space-y-3 md:grid md:grid-cols-[minmax(0,1fr)_auto] md:items-end md:gap-3 md:space-y-0" method="get">
            <div>
              <label className="flex flex-col gap-2 text-sm font-medium text-foreground">
                <span>{t('filters.searchPlaceholder')}</span>
                <input
                  type="search"
                  name="search"
                  defaultValue={search}
                  placeholder={t('filters.searchPlaceholder')}
                  className="min-h-10 w-full rounded-md border border-[#cfdad4] bg-white px-3 py-2 text-sm text-foreground shadow-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring dark:border-input dark:bg-background"
                />
              </label>
            </div>

            <CollapsibleGameFilters
              defaultOpen={hasAdvancedFilters}
              showLabel={locale === 'zh' ? '更多筛选' : 'More filters'}
              hideLabel={locale === 'zh' ? '收起筛选' : 'Hide filters'}
            >
              <div>
                <label className="flex flex-col gap-2 text-sm font-medium text-foreground">
                  <span>{t('filters.categoryLabel')}</span>
                  <select
                    name="categoryId"
                    defaultValue={categoryId ? String(categoryId) : ''}
                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground shadow-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring"
                  >
                    <option value="">{t('filters.categoryAll')}</option>
                    {categoryOptions.map(category => (
                      <option key={category.id} value={category.id}>
                        {resolveLabel(category.name, category.nameEn)}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div>
                <label className="flex flex-col gap-2 text-sm font-medium text-foreground">
                  <span>{t('filters.tagLabel')}</span>
                  <select
                    name="tagId"
                    defaultValue={tagId ? String(tagId) : ''}
                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground shadow-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring"
                  >
                    <option value="">{t('filters.tagAll')}</option>
                    {tagOptions.map(tag => (
                      <option key={tag.id} value={tag.id}>
                        {resolveLabel(tag.name, tag.nameEn)}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              {catalogueUi.showCommunityMetrics ? (
                <div>
                  <label className="flex flex-col gap-2 text-sm font-medium text-foreground">
                    <span>{t('filters.sortLabel')}</span>
                    <div className="flex gap-2">
                      <select
                        name="sortBy"
                        defaultValue={sortBy ?? 'publishedAt'}
                        className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground shadow-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring"
                      >
                        {GAME_SORT_OPTIONS.map(option => {
                          const optionKey = `filters.sort.${option}` as const;
                          return (
                            <option key={option} value={option}>
                              {t(optionKey)}
                            </option>
                          );
                        })}
                      </select>
                      <select
                        name="sortOrder"
                        defaultValue={sortOrder}
                        className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground shadow-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring"
                      >
                        <option value="desc">
                          {t('filters.sortOrderDesc')}
                        </option>
                        <option value="asc">{t('filters.sortOrderAsc')}</option>
                      </select>
                    </div>
                  </label>
                </div>
              ) : null}

              <div className="flex flex-wrap gap-4 md:col-span-2 lg:col-span-3">
                <label className="inline-flex items-center gap-2 text-sm text-foreground">
                  <input
                    type="checkbox"
                    name="isNew"
                    value="1"
                    defaultChecked={showNew}
                    className="h-4 w-4 rounded border-input text-primary focus:ring-ring"
                  />
                  {t('filters.onlyNew')}
                </label>
                <label className="inline-flex items-center gap-2 text-sm text-foreground">
                  <input
                    type="checkbox"
                    name="isHot"
                    value="1"
                    defaultChecked={showHot}
                    className="h-4 w-4 rounded border-input text-primary focus:ring-ring"
                  />
                  {t('filters.onlyHot')}
                </label>
                <label className="inline-flex items-center gap-2 text-sm text-foreground">
                  <input
                    type="checkbox"
                    name="featured"
                    value="1"
                    defaultChecked={showFeatured}
                    className="h-4 w-4 rounded border-input text-primary focus:ring-ring"
                  />
                  {t('filters.onlyFeatured')}
                </label>
              </div>
            </CollapsibleGameFilters>

            <div className="flex gap-2 md:col-start-2">
              <Button type="submit" className="min-h-10 rounded-md bg-emerald-700 px-4 text-sm font-bold hover:bg-emerald-800">
                {t('filters.submit')}
              </Button>
              <Link prefetch={false}
                href={gamesPath}
                className="inline-flex min-h-10 items-center rounded-md border border-[#cfdad4] bg-white px-4 py-2 text-sm font-bold text-emerald-800 shadow-sm transition hover:bg-[#edf3ef] dark:border-input dark:bg-background dark:text-foreground"
              >
                {t('filters.reset')}
              </Link>
            </div>
          </form>
        </CardContent>
      </section>

      <nav
        aria-label={locale === 'zh' ? '游戏分类快捷入口' : 'Game category shortcuts'}
        className="mb-4 flex gap-2 overflow-x-auto border-b border-[#dce4df] pb-3"
      >
        {[
          ...categoryOptions.slice(0, 7).map(category => ({
            href: `${gamesPath}?categoryId=${category.id}`,
            label: resolveLabel(category.name, category.nameEn),
          })),
          {
            href: `${gamesPath}?isNew=1`,
            label: locale === 'zh' ? '新游戏' : 'New',
          },
          {
            href: `${gamesPath}?isHot=1`,
            label: locale === 'zh' ? '热门' : 'Hot',
          },
        ].map(item => (
          <Link prefetch={false}
            key={item.href}
            href={item.href}
            className="inline-flex min-h-9 shrink-0 items-center rounded-full border border-[#d5e0da] bg-white px-3 text-xs font-bold text-[#30483a] transition hover:border-emerald-700/50 hover:bg-[#edf3ef] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:border-border dark:bg-card dark:text-foreground"
          >
            {item.label}
          </Link>
        ))}
      </nav>

      <PlayablePicks locale={locale} picks={localPicks} />
      {!search.trim() && !hasAdvancedFilters && currentPage === 1 && <section className="mb-5 border-b border-[#dce4df] pb-5 dark:border-border" aria-labelledby="governed-original-experiments">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-cyan-700 dark:text-cyan-300">
              {locale === 'zh' ? 'Luma 原创实验室' : 'Luma original labs'}
            </p>
            <h2 id="governed-original-experiments" className="mt-1 text-base font-black text-foreground sm:text-lg">
              {locale === 'zh' ? '再试四款小游戏' : 'Four more games to try'}
            </h2>
          </div>
          <p className="max-w-xl text-xs leading-5 text-muted-foreground">
            {locale === 'zh' ? '一个人可以画圆或堆塔，两个人可以共用一块键盘对战。' : 'Draw a circle or stack blocks solo, or share a keyboard with a friend.'}
          </p>
        </div>
        <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {GOVERNED_ORIGINAL_EXPERIMENTS.map((experiment) => {
            const cover = getGameCover(experiment.slug);
            return (
              <Link prefetch={false}
                key={experiment.slug}
                href={getLocalizedPath(locale, `/games/${experiment.slug}`)}
                className="overflow-hidden rounded-lg border border-cyan-900/15 bg-cyan-50/70 transition hover:border-cyan-700/40 hover:bg-cyan-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-600 dark:border-cyan-200/15 dark:bg-cyan-950/20"
              >
                {cover ? <EditorialCardImage src={cover} /> : null}
                <span className="block p-3">
                  <span className="block text-sm font-black text-foreground">
                    {locale === 'zh' ? experiment.titleZh : experiment.title}
                  </span>
                  <span className="mt-1 block text-xs leading-5 text-muted-foreground">
                    {locale === 'zh' ? experiment.descriptionZh : experiment.description}
                  </span>
                </span>
              </Link>
            );
          })}
        </div>
      </section>}

      {games.length > 0 && <h2 className="mb-3 text-lg font-bold">{games.every(game => getGameDestination(locale, game.slug).isGuide) ? (locale === 'zh' ? '玩法攻略' : 'Game guides') : (locale === 'zh' ? '游戏与攻略' : 'Games and guides')}</h2>}
      {state ? (
        <p role="status" className="rounded-lg border border-border bg-card px-6 py-8 text-muted-foreground">
          {state === 'loading' ? t('loading') : t('loadError')}
        </p>
      ) : games.length === 0 ? localPicks.length ? null : (
        <div className="rounded-lg border border-dashed border-border bg-card px-6 py-12 text-center text-muted-foreground">
          {t('empty')}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-7">
          {games.map(game => {
            const { href, isGuide } = getGameDestination(locale, game.slug);
            const displayTitle =
              locale === 'en' ? (game.titleEn ?? game.title) : game.title;
            const statusLabel = isGuide ? (locale === 'zh' ? '查看攻略' : 'Read guide') : t(`status.${game.status ?? 'active'}`);
            const publishedLabel =
              catalogueUi.showPublishedDates && game.publishedAt
                ? t('published', {
                    value: new Date(game.publishedAt).toLocaleDateString(
                      locale
                    ),
                  })
                : null;
            const thumbnailUrl = game.thumbnailUrl;

            return (
              <Card
                key={game.id}
                className="group flex h-full flex-col justify-between overflow-hidden rounded-md border-[#dce4df] bg-white transition hover:-translate-y-0.5 hover:border-emerald-700/60 hover:shadow-[0_8px_20px_-16px_rgba(16,58,38,0.65)] dark:border-border dark:bg-card"
              >
                <a
                  href={href}
                  className="relative block aspect-[4/3] overflow-hidden bg-[#102033]"
                  aria-label={displayTitle}
                >
                  {thumbnailUrl ? (
                    canUseNextImage(thumbnailUrl) ? (
                      <Image
                        src={thumbnailUrl}
                        alt={displayTitle}
                        fill
                        unoptimized={thumbnailUrl.startsWith('/game-covers/')}
                        sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                        className="object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={thumbnailUrl}
                        alt={displayTitle}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    )
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-slate-900 px-4 text-center text-lg font-semibold text-primary">
                      {displayTitle}
                    </div>
                  )}
                </a>
                <CardHeader className="p-2 sm:p-2.5">
                  {(game.featured || game.isHot || game.isNew) && (
                    <div className="mb-2 flex flex-wrap gap-2">
                      {game.featured ? (
                        <span className="inline-flex items-center rounded-sm bg-amber-100 px-1.5 py-1 text-[9px] font-bold uppercase tracking-wide text-amber-800">
                          {t('badges.featured')}
                        </span>
                      ) : null}
                      {game.isHot ? (
                        <span className="inline-flex items-center rounded-sm bg-rose-100 px-1.5 py-1 text-[9px] font-bold uppercase tracking-wide text-rose-800">
                          {t('badges.hot')}
                        </span>
                      ) : null}
                      {game.isNew ? (
                        <span className="inline-flex items-center rounded-sm bg-emerald-100 px-1.5 py-1 text-[9px] font-bold uppercase tracking-wide text-emerald-800">
                          {t('badges.new')}
                        </span>
                      ) : null}
                    </div>
                  )}
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle className="line-clamp-1 text-xs font-black leading-4 text-foreground sm:text-sm">
                      <a
                        href={href}
                        className="hover:text-primary"
                      >
                        {displayTitle}
                      </a>
                    </CardTitle>
                    <div className="flex-shrink-0">
                      <FavoriteToggleButton
                        gameId={game.id}
                        initialFavorite={Boolean(game.isFavorite)}
                        labels={favoriteLabels}
                        fallbackKey={
                          game.slug
                            ? `slug:${game.slug.toLowerCase()}`
                            : `id:${game.id}`
                        }
                        gameSlug={game.slug}
                        surface="game_list"
                        storageMode={catalogueUi.favoriteStorage}
                        compact
                      />
                    </div>
                  </div>
                  {publishedLabel ? (
                    <CardDescription className="hidden text-xs text-muted-foreground sm:block">
                      {publishedLabel}
                    </CardDescription>
                  ) : null}
                </CardHeader>
                <CardContent className="flex items-center justify-between gap-2 p-2 pt-0 text-[10px] text-muted-foreground sm:p-2.5 sm:pt-0 sm:text-[11px]">
                  <p className="truncate">{statusLabel}</p>
                  {catalogueUi.showCommunityMetrics ? (
                    <>
                      <p>
                        {t('playCount', {
                          value: Number(game.playCount ?? 0).toLocaleString(
                            locale
                          ),
                        })}
                      </p>
                      <p>
                        {t('rating', {
                          value: Number(game.averageRating ?? 0).toFixed(2),
                        })}
                      </p>
                    </>
                  ) : null}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <Card className="mt-6 overflow-hidden rounded-[8px] border-primary/30 bg-slate-950 text-white shadow-none">
        <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-4">
          <div className="max-w-3xl">
            <span className="inline-flex rounded-md border border-amber-300/40 bg-amber-300/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-amber-200">
              {lumaOriginalCopy.badge}
            </span>
            <h2 className="mt-1 text-lg font-black sm:text-xl">
              {lumaOriginalCopy.title}
            </h2>
            <p className="mt-1 text-xs leading-5 text-slate-300 sm:text-sm">
              {lumaOriginalCopy.description}
            </p>
          </div>
          <Link prefetch={false}
            href={getLocalizedPath(locale, '/games/spend-bill-gates-money')}
            className="inline-flex min-h-10 flex-shrink-0 items-center justify-center rounded-md bg-amber-300 px-3 py-2 text-xs font-black text-slate-950 transition hover:bg-amber-200 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-100 sm:text-sm"
          >
            {lumaOriginalCopy.action} →
          </Link>
        </CardContent>
      </Card>

      {!state && totalPages > 1 ? (
        <nav className="mt-8 flex items-center justify-center gap-4 text-sm">
          {prevPageHref ? (
            <Link prefetch={false}
              href={prevPageHref}
              className="rounded-md border border-input px-3 py-1.5 font-medium text-foreground transition hover:bg-accent"
            >
              ← {t('pagination.prev')}
            </Link>
          ) : (
            <span className="rounded-md border border-border px-3 py-1.5 text-muted-foreground/60">
              ←
            </span>
          )}
            <span className="rounded-md border border-border px-3 py-1.5 text-[#53645a] dark:text-muted-foreground">
            {t('pagination.pageLabel', {
              current: formatNumber(currentPage),
              total: formatNumber(totalPages),
            })}
          </span>
          {nextPageHref ? (
            <Link prefetch={false}
              href={nextPageHref}
              className="rounded-md border border-input px-3 py-1.5 font-medium text-foreground transition hover:bg-accent"
            >
              {t('pagination.next')} →
            </Link>
          ) : (
            <span className="rounded-md border border-border px-3 py-1.5 text-muted-foreground/60">
              →
            </span>
          )}
        </nav>
      ) : null}
      </div>
      </div>
    </div>
  );
}
