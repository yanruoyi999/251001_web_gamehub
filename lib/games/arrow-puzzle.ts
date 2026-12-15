export const boards = [
  '→.↓↑' + '↑.→↓' + '.→→↓' + '↑←.↓',
  '↑↓←←.↑..←.←.←←.→→→..↑↓↑←←',
  '↓←←.↓.↑↓→→↓←↓←←↓↓←←←←←←..',
  '↑←.←←←↑.←.←↑↑.←..←↑←←.←.↑↑.↓←↑↑←←...',
  '→.→↓↓↓.←.↓←↓↓↓←↓→↓.↓←↓.↓→→.↓→↓→.→↓→↓',
  '→.→.→↑→↑↓↑→↑→↑→↑.↑←↑←↑↑↑→→→↓→↓→↑→↓↑→',
];

export function blocker(board: string, p: number) {
  const n = Math.sqrt(board.length);
  const dir = '↑→↓←'.indexOf(board[p]);
  if (dir < 0) return -1;
  let x = p % n;
  let y = Math.floor(p / n);
  for (;;) {
    x += [0, 1, 0, -1][dir];
    y += [-1, 0, 1, 0][dir];
    if (x < 0 || x >= n || y < 0 || y >= n) return -1;
    if (board[y * n + x] !== '.') return y * n + x;
  }
}
