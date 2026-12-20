export const paint = [
  [228, 54, 94],
  [248, 195, 44],
  [34, 118, 208],
  [255, 250, 232],
];
export const recipes = [
  [0, 1, 1],
  [2, 3, 3, 0],
  [2, 1, 3, 1, 2],
];
export function blend(drops: number[]) {
  return paint[0].map((_, channel) =>
    drops.length
      ? Math.round(
          drops.reduce((total, i) => total + paint[i][channel], 0) /
            drops.length
        )
      : 0
  );
}
export function miss(drops: number[], target: number[]) {
  const rgb = blend(drops);
  return blend(target).map((c, i) => c - rgb[i]);
}
