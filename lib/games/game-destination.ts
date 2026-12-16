import { getLocalizedPath } from '@/i18n/config';
import { CORE_INDEXABLE_GAME_SLUGS } from './guide-slugs';
import legacyGuideRedirects from './legacy-guide-redirects.json';

const guides = new Set<string>([...CORE_INDEXABLE_GAME_SLUGS, 'monster-survivors', 'solitaire']);

// A saved game keeps its original slug even when its public page has moved.
export function getGameDestination(locale: string, slug: string) {
  if (Object.hasOwn(legacyGuideRedirects, slug)) {
    const guide = legacyGuideRedirects[slug as keyof typeof legacyGuideRedirects];
    return { href: getLocalizedPath(locale, `/guides/${guide}`), isGuide: true };
  }

  return { href: getLocalizedPath(locale, `/games/${slug}`), isGuide: guides.has(slug) };
}
