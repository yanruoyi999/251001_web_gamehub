import { NextRequest, NextResponse } from 'next/server';
import { searchFallbackGames } from '@/lib/games/fallback-search';
import { parseSearchRequest } from '@/lib/games/catalogue-request';
import { SearchService } from '@/services';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const { query, page, limit } = parseSearchRequest(searchParams);

  if (!query) {
    return NextResponse.json({ error: 'q (query) is required' }, { status: 400 });
  }

  try {
    const result = await SearchService.searchGames({
      query,
      page,
      limit,
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error('Search failed:', error);
    const fallback = searchFallbackGames({ query, page, limit });

    return NextResponse.json({
      ...fallback,
      degraded: true,
    });
  }
}

export const dynamic = 'force-dynamic';
