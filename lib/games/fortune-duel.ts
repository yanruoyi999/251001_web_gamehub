import { PRODUCTS } from './spend-bill-gates-money';

// Bit positions are part of the invitation format. Freeze the order for v1.
export const deck = [
  'golden-toilet',
  'supercar-collection',
  'private-jet',
  'luxury-mansion',
  'private-island',
  'super-yacht',
  'personal-chefs',
].map(id => PRODUCTS.find(p => p.id === id)!);
export const caps = [530_000_000, 475_000_000, 401_000_000];
export function score(mask: number) {
  const picks = deck.filter((_, i) => mask & (1 << i));
  return { count: picks.length, spent: picks.reduce((s, p) => s + p.price, 0) };
}
export function invitation(hash: string) {
  if (!/^#duel=1[012]-[1-9]\d{0,2}$/.test(hash)) return null;
  const level = Number(hash[7]);
  const mask = Number(hash.slice(9));
  const { count, spent } = score(mask);
  return mask < 2 ** deck.length && count === 3 && spent <= caps[level]
    ? { level, spent }
    : null;
}
