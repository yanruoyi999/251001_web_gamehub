import legacyGuideRedirects from './legacy-guide-redirects.json';
import { G_SWITCH_COVERS, SNAKE_COVERS } from './gameplay-cover-paths';
import { GUIDE_COVER_SLUGS } from './guide-cover-slugs';

const COVER_PATH_OVERRIDES = new Map(Object.entries({ ...SNAKE_COVERS, ...G_SWITCH_COVERS }));

const GAME_COVER_SLUGS = new Set([
  'arrow-puzzle',
  'adam-and-eve-4',
  'adam-and-eve-5-part-1',
  'adam-and-eve-5-part-2',
  'adam-and-eve-6',
  'adam-and-eve-7',
  'adam-and-eve-go',
  'adam-and-eve-go-2',
  'adam-and-eve-go-3',
  'adam-and-eve-go-xmas',
  'adam-and-eve-night',
  'adam-and-eve-sleepwalker',
  'adam-and-eve-snow',
  'apple-knight',
  'apple-knight-mini-dungeons',
  'asmr-games',
  'beat-line',
  'big-tower-tiny-square',
  'big-tower-tiny-square-2',
  'blockman-climb',
  'blumgi-ball',
  'blumgi-bloom',
  'blumgi-rocket',
  'castle-pals',
  'catch-the-candy',
  'cats-love-cake',
  'cats-love-cake-2',
  'chinese-checkers',
  'city-bike-stunt',
  'connect-the-dots',
  'country-shape-quiz',
  'split-mosaic',
  'color-mixing-game',
  'color-matching-game',
  'cover-orange',
  'cover-orange-journey',
  'cow-bay',
  'crazy-kick',
  'dadish',
  'dadish-2',
  'dadish-3',
  'daily-solitaire',
  'draw-a-perfect-circle',
  'drive-mad',
  'duo-vikings',
  'duo-vikings-2',
  'fireboy-watergirl-6',
  'g-switch-2',
  'g-switch-3',
  'gaming-era-quiz',
  'google-snake',
  'mahjong-connect',
  'monkey-mart',
  'monster-survivors',
  'monster-tracks',
  'ovo',
  'rolling-ball',
  'sorting-games',
  'stacker-game',
  'steal-a-brainrot-unblocked',
  'string-theory-2-remastered',
  'tunnel-rush',
  'two-player-games',
  'word-ladder',
]);

const GUIDE_COVERS = new Map<string, string>([
  ...Object.entries(legacyGuideRedirects)
    .filter(([game]) => GAME_COVER_SLUGS.has(game))
    .map(([game, guide]) => [guide, game] as const),
  ['drive-mad-level-tips', 'drive-mad'],
  ['tunnel-rush-unblocked', 'tunnel-rush'],
  ['g-switch-3', 'g-switch-3'],
  ['google-snake-mods', 'google-snake-mods'],
  ['google-snake-level-editor', 'google-snake-level-editor'],
  ['ovo-walkthrough', 'ovo'],
  ['quick-play-guide', 'quick-play-guide'],
  ...Object.entries(GUIDE_COVER_SLUGS),
]);

function getCoverPath(slug: string) {
  return COVER_PATH_OVERRIDES.get(slug) ?? '/game-covers/' + slug + '.webp';
}

export function getGameCover(slug: string) {
  return GAME_COVER_SLUGS.has(slug) ? getCoverPath(slug) : undefined;
}

export function getGuideCover(slug: string) {
  const coverSlug = GUIDE_COVERS.get(slug);
  return coverSlug ? getCoverPath(coverSlug) : undefined;
}
