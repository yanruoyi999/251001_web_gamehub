'use client';

import { SearchResults } from '@/components/game/search-results';
import { useBrowseParams } from '@/components/game/use-browse-params';
import { useBrowseResults } from '@/components/game/use-browse-results';
import type { Locale } from '@/i18n/config';
import { EMPTY_SEARCH_RESULTS } from '@/lib/games/edge-browse';
import { sanitizeSearchQuery } from '@/lib/utils/validation';
import type { SearchResult } from '@/services/search.service';

export function EdgeSearchResults({ locale }: { locale: Locale }) {
  const params = useBrowseParams();
  const query = (params.get('q') ?? '').trim();
  const cleanedQuery = sanitizeSearchQuery(query);
  const page = params.get('page') ?? '1';
  const endpoint = cleanedQuery
    ? '/api/search?' + new URLSearchParams({ q: cleanedQuery, page, limit: '12' })
    : null;
  const response = useBrowseResults<SearchResult>(endpoint);
  const state = response.state === 'loading' || response.state === 'error' ? response.state : undefined;

  return (
    <SearchResults locale={locale} trimmedQuery={query} result={response.value ?? EMPTY_SEARCH_RESULTS} state={state} edgeBrowse />
  );
}
