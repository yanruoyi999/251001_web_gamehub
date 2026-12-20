"use client";

import { DAILY_RECOMMENDATION_POOL } from '@/lib/retention/daily-recommendation';
import { matchingGames } from './playable-picks';
import { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getLocalizedPath } from '@/i18n/config';
import { getGameDestination } from '@/lib/games/game-destination';
import { useTranslations } from 'use-intl/react';
import clsx from 'clsx';
import { trackEvent } from '@/lib/gtag';

interface SearchInputProps {
  locale: string;
  className?: string;
  variant?: 'default' | 'header';
}

interface SuggestionItem {
  id: number | string;
  title: string;
  titleEn?: string | null;
  slug?: string | null;
}

interface SearchApiItem {
  id?: unknown;
  gameId?: unknown;
  objectID?: unknown;
  title?: unknown;
  name?: unknown;
  titleEn?: unknown;
  title_en?: unknown;
  name_en?: unknown;
  slug?: unknown;
  slugified?: unknown;
}

function toOptionalString(value: unknown): string | null {
  return typeof value === 'string' && value.trim() ? value : null;
}

export function SearchInput({
  locale,
  className,
  variant = 'default',
}: SearchInputProps) {
  const router = useRouter();
  const t = useTranslations('nav');

  // Keep the controlled input read-only until hydration can handle keystrokes.
  const [interactive, setInteractive] = useState(false);
  useEffect(() => { setInteractive(true); }, []);
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<SuggestionItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const blurTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  const trimmedQuery = query.trim();

  useEffect(() => {
    if (trimmedQuery.length < 2) {
      setSuggestions([]);
      setLoading(false);
      setOpen(false);
      abortRef.current?.abort();
      return;
    }

    setOpen(true);

    const controller = new AbortController();
    abortRef.current?.abort();
    abortRef.current = controller;

    const local: SuggestionItem[] = matchingGames(trimmedQuery).slice(0, 5).map(([slug, titleEn, title]) => ({ id: slug, slug, titleEn, title }));
    const exact = DAILY_RECOMMENDATION_POOL.find(({ title }) =>
      [title.en, title.zh].some(name => name.toLowerCase() === trimmedQuery.toLowerCase())
    );
    if (exact && !local.some(item => item.slug === exact.slug)) {
      local.unshift({ id: exact.gameId || exact.slug, slug: exact.slug, title: exact.title.zh, titleEn: exact.title.en });
      local.splice(5);
    }
    setSuggestions(local);
    setLoading(local.length === 0);
    const timer = setTimeout(async () => {
      try {
        const response = await fetch(`/api/search?query=${encodeURIComponent(trimmedQuery)}&limit=5`, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(`Search request failed with status ${response.status}`);
        }

        const data = await response.json() as { games?: unknown };
        const rawGames = Array.isArray(data.games) ? data.games : [];
        const matches = rawGames
          .map((rawItem): SuggestionItem | null => {
            const item = rawItem as SearchApiItem;
            const id = Number(item.id ?? item.gameId ?? item.objectID);
            const title = toOptionalString(item.title ?? item.name);
            if (!Number.isInteger(id) || !title) return null;

            return {
              id,
              title,
              titleEn: toOptionalString(item.titleEn ?? item.title_en ?? item.name_en),
              slug: toOptionalString(item.slug ?? item.slugified),
            };
          })
          .filter((item): item is SuggestionItem => item !== null);

        if (!controller.signal.aborted) setSuggestions([...local, ...matches.filter(item => !local.some(game => game.slug === item.slug))].slice(0, 5));
      } catch (error) {
        if (controller.signal.aborted) return;
        console.error('搜索建议获取失败', error);
        setSuggestions(local);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }, 200);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [trimmedQuery]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      if (blurTimeout.current) {
        clearTimeout(blurTimeout.current);
      }
    };
  }, []);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextQuery = trimmedQuery;
    if (!nextQuery) return;
    setOpen(false);
    trackEvent('search_submit', {
      query: nextQuery,
      locale,
      suggestion_count: suggestions.length,
    });
    router.push(`${getLocalizedPath(locale, '/search')}?q=${encodeURIComponent(nextQuery)}`);
  };

  const handleSelect = useCallback(
    (item: SuggestionItem) => {
      const currentQuery = trimmedQuery;
      setOpen(false);
      setQuery('');
      const target = item.slug ?? String(item.id);
      trackEvent('search_suggestion_click', {
        query: currentQuery || undefined,
        locale,
        suggestion_id: item.id,
        suggestion_slug: item.slug ?? undefined,
      });
      router.push(getGameDestination(locale, target).href);
    },
    [locale, router, trimmedQuery],
  );

  const suggestionList = useMemo(() => {
    if (!open) return null;

    if (loading) {
      return (
        <li className="px-3 py-2 text-sm text-muted-foreground">
          {t('searchLoading')}
        </li>
      );
    }

    if (suggestions.length === 0) {
      return (
        <li className="px-3 py-2 text-sm text-muted-foreground">
          {t('searchNoResult')}
        </li>
      );
    }

    return suggestions.map((item) => (
      <li key={item.id}>
        <button
          type="button"
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => handleSelect(item)}
          className="flex w-full items-start gap-2 px-3 py-2 text-left text-sm text-popover-foreground hover:bg-accent"
        >
          <span className="line-clamp-1 font-medium text-popover-foreground">
            {locale === 'en' ? item.titleEn ?? item.title : item.title}
          </span>
        </button>
      </li>
    ));
  }, [open, loading, suggestions, locale, t, handleSelect]);

  return (
    <div className={clsx('relative', className)} data-site-search={variant}>
      <form onSubmit={handleSubmit}>
        <input
          type="search"
          readOnly={!interactive}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onFocus={() => {
            if (suggestions.length > 0 || loading) {
              setOpen(true);
            }
          }}
          onBlur={() => {
            blurTimeout.current = setTimeout(() => setOpen(false), 120);
          }}
          onKeyDown={() => {
            if (blurTimeout.current) {
              clearTimeout(blurTimeout.current);
              blurTimeout.current = null;
            }
          }}
          placeholder={t('searchPlaceholder')}
          className={clsx(
            'w-full rounded-md border px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-2',
            variant === 'header'
              ? 'border-white/15 bg-white/10 text-white placeholder:text-white/55 focus:border-emerald-300 focus:ring-emerald-300/30'
              : 'border-input bg-background text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-ring',
          )}
        />
      </form>
      {open ? (
        <ul
          className={clsx(
            'absolute left-0 right-0 top-full z-30 mt-2 rounded-md border border-border bg-popover text-popover-foreground shadow-lg',
            'max-h-72 overflow-y-auto',
          )}
        >
          {suggestionList}
        </ul>
      ) : null}
    </div>
  );
}
