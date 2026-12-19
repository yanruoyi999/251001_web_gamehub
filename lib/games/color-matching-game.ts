export type Shade = [number, number, number];
export function palette(date: string): Shade[] {
  let seed = Number(date.replace(/-/g, '')) >>> 0;
  const next = (n: number) => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return Math.floor((seed / 4294967296) * n);
  };
  const base = next(360);
  return Array.from({ length: 5 }, (_, i) => [
    (base + 137 * i + next(28)) % 360,
    40 + next(53),
    30 + next(43),
  ]);
}
export function differences(a: Shade, b: Shade): Shade {
  return [((a[0] - b[0] + 540) % 360) - 180, a[1] - b[1], a[2] - b[2]];
}
export function points(target: Shade, guess: Shade) {
  const [h, s, l] = differences(target, guess).map(Math.abs);
  return Math.max(
    0,
    100 - Math.ceil((h / 3.6) * (target[1] / 100) + s / 5 + l * 0.6)
  );
}
