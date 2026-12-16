'use client';

import { matchingGames, PlayablePicks } from './playable-picks';
import Link from 'next/link';
import { useTranslations } from 'use-intl/react';

import { EditorialCardImage } from '@/components/game/editorial-cover';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { getLocalizedPath, type Locale } from '@/i18n/config';
import { getGameDestination } from '@/lib/games/game-destination';
import { getGameCover } from '@/lib/games/cover-art';
import type { SearchResult } from '@/services/search.service';

interface SearchResultsProps {
  locale: Locale;
  trimmedQuery: string;
  result: SearchResult;
  state?: 'loading' | 'error';
  edgeBrowse?: boolean;
}

export function SearchResults({ locale, trimmedQuery, result, state, edgeBrowse }: SearchResultsProps) {
  const t = useTranslations('Search');
  const listed = new Set(result.matchedSlugs ?? result.games.map(game => game.slug));
  const picks = matchingGames(trimmedQuery).filter(([slug]) => !listed.has(slug));
  const totalPages = Math.max(1, Math.ceil(result.total / result.limit));
  const formatNumber = (value: number) => Number(value ?? 0).toLocaleString(locale);

  const buildPageHref = (targetPage: number) => {
    const paramsEntries: [string, string | undefined][] = [
      ['q', trimmedQuery || undefined],
      ['page', targetPage > 1 ? String(targetPage) : undefined],
    ];

    const queryString = paramsEntries
      .filter(([, value]) => value)
      .map(([key, value]) => `${key}=${encodeURIComponent(value as string)}`)
      .join('&');

    return `${getLocalizedPath(locale, '/search')}${queryString ? `?${queryString}` : ''}`;
  };

  return (
    <div data-edge-browse={edgeBrowse ? 'search' : undefined} className="mx-auto w-full max-w-6xl px-6 py-12">
      <header className="mb-10 space-y-3">
        <h1 className="text-3xl font-bold text-gray-900">{t('title')}</h1>
        <p className="text-gray-600">{t('subtitle')}</p>
        <p className="text-sm text-gray-500">
          {state ? null : trimmedQuery
            ? t('summary.withQuery', {
                query: trimmedQuery,
                total: formatNumber(result.total + picks.length),
              })
            : t('summary.empty')}
        </p>
      </header>

      {result.page <= 1 && <PlayablePicks locale={locale} picks={picks} />}
      {state ? (
        <p role="status" className="rounded-lg border border-gray-300 bg-white px-6 py-8 text-gray-600">
          {state === 'loading' ? t('loading') : t('loadError')}
        </p>
      ) : !trimmedQuery ? (
        <div className="rounded-lg border border-dashed border-gray-300 bg-white px-6 py-12 text-center text-gray-500">
          {t('emptyPrompt')}
        </div>
      ) : result.page > totalPages ? (
        <p role="status">
          {locale === 'zh' ? '已超出搜索结果。' : 'No more results. '}
          <Link href={buildPageHref(1)} className="underline">{locale === 'zh' ? '返回第一页' : 'Back to first page'}</Link>
        </p>
      ) : result.total === 0 ? picks.length ? null : (
        <div className="rounded-lg border border-dashed border-gray-300 bg-white px-6 py-12 text-center text-gray-500">
          {t('emptyResult', { query: trimmedQuery })}
        </div>
      ) : (
        <>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {result.games.map(game => {
              const displayTitle = locale === 'en' ? game.titleEn ?? game.title : game.title;
              const { href: gameHref, isGuide } = getGameDestination(locale, game.slug ?? String(game.id));
              const cover = getGameCover(game.slug);

              return (
                <Card key={game.id} className="flex h-full flex-col justify-between">
                  {cover ? <EditorialCardImage src={cover} /> : null}
                  <CardHeader>
                    <CardTitle className="text-lg font-semibold text-gray-900">
                      <Link href={gameHref} className="hover:text-indigo-600">
                        {displayTitle}
                      </Link>
                    </CardTitle>
                    <CardDescription className="text-sm text-gray-500">
                      {t('published', {
                        date: game.publishedAt
                          ? new Date(game.publishedAt).toLocaleDateString(locale)
                          : '—',
                      })}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm text-gray-600">
                    <Link
                      href={gameHref}
                      className="inline-flex text-sm font-medium text-indigo-600 hover:text-indigo-500"
                    >
                      {isGuide ? (locale === 'zh' ? '查看攻略' : 'Read the guide') : t('viewDetails')}
                    </Link>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {totalPages > 1 ? (
            <nav className="mt-8 flex items-center justify-center gap-4 text-sm">
              {result.page > 1 ? (
                <Link
                  href={buildPageHref(result.page - 1)}
                  className="rounded-md border border-gray-300 px-3 py-1.5 font-medium text-gray-700 transition hover:bg-gray-50"
                >
                  ← {t('pagination.prev')}
                </Link>
              ) : (
                <span className="rounded-md border border-gray-200 px-3 py-1.5 text-gray-400">←</span>
              )}
              <span className="rounded-md border border-gray-200 px-3 py-1.5 text-gray-600">
                {t('pagination.label', {
                  current: formatNumber(result.page),
                  total: formatNumber(totalPages),
                })}
              </span>
              {result.page < totalPages ? (
                <Link
                  href={buildPageHref(result.page + 1)}
                  className="rounded-md border border-gray-300 px-3 py-1.5 font-medium text-gray-700 transition hover:bg-gray-50"
                >
                  {t('pagination.next')} →
                </Link>
              ) : (
                <span className="rounded-md border border-gray-200 px-3 py-1.5 text-gray-400">→</span>
              )}
            </nav>
          ) : null}
        </>
      )}
    </div>
  );
}
