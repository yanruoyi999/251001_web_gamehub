import { getLocalizedPath, type Locale } from '@/i18n/config';
import legacyGuideRedirects from './legacy-guide-redirects.json';

// A saved game keeps its original slug even when its public page has moved.
export function getGameDestination(locale: Locale, slug: string) {
  if (Object.hasOwn(legacyGuideRedirects, slug)) {
    const guide = legacyGuideRedirects[slug as keyof typeof legacyGuideRedirects];
    return { href: getLocalizedPath(locale, `/guides/${guide}`), isGuide: true };
  }

  return { href: getLocalizedPath(locale, `/games/${slug}`), isGuide: false };
}
