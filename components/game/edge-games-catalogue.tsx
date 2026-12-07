'use client';

import { GamesCatalogue, type GamesCatalogueProps } from '@/components/game/games-catalogue';
import { useBrowseParams } from '@/components/game/use-browse-params';
import { useBrowseResults } from '@/components/game/use-browse-results';
import { gamesPageRequest, parseGamesPageFilters } from '@/lib/games/games-page-filters';

export function EdgeGamesCatalogue(props: GamesCatalogueProps) {
  const params = useBrowseParams();
  const filters = parseGamesPageFilters(params, props.catalogueUi.showCommunityMetrics);
  const response = useBrowseResults<GamesCatalogueProps['list']>(gamesPageRequest(filters));
  const state = response.state === 'loading' || response.state === 'error' ? response.state : undefined;

  return (
    <GamesCatalogue {...props} filters={filters} list={response.value ?? props.list} state={state} edgeBrowse />
  );
}
