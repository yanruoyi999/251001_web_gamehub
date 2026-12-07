import { NextRequest, NextResponse } from 'next/server';

import { getRequestedSavedGameSummaries } from '@/lib/retention/saved-games';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  return NextResponse.json(
    {
      games: getRequestedSavedGameSummaries(searchParams.get('slugs')),
      source: 'local',
    },
    {
      headers: {
        'Cache-Control': 'no-store',
      },
    }
  );
}

export const dynamic = 'force-dynamic';
