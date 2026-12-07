export const standbyHost = 'luma-free-standby-20261207.yanruoyi999.workers.dev';
export const hybridHost = 'luma-hybrid-standby-20261207.yanruoyi999.workers.dev';
export const snapshot = '/_standby-snapshot/';
export const assetDirectories = [
  '_next/static', 'game-covers', 'game-screenshots', 'games-runtime',
  'guide-screenshots', 'images', 'og', 'printables',
];
export const rootAssets = [
  'favicon.ico', 'favicon.png', 'favicon.svg', 'og-gamehub.svg',
  'icon-192x192.png', 'icon-512x512.png',
];

export function publicAsset(pathname) {
  // Accept only canonical, same-origin static asset paths from the build.
  if (!/^\/[a-z0-9_./%~-]+$/i.test(pathname)
      || /(^|\/)[.]{1,2}(\/|$)|%2f|%2e|%5c/i.test(pathname)) return false;
  return rootAssets.includes(pathname.slice(1)) ||
    assetDirectories.some(directory => pathname.startsWith('/' + directory + '/'));
}
