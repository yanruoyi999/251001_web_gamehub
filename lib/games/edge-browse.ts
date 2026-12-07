import type { SearchResult } from '@/services/search.service';

export const EDGE_BROWSE_ENABLED = process.env.NEXT_PUBLIC_LUMA_EDGE_BROWSE === '1';

export const EMPTY_SEARCH_RESULTS: SearchResult = {
  games: [],
  total: 0,
  page: 1,
  limit: 12,
  source: 'empty',
};
