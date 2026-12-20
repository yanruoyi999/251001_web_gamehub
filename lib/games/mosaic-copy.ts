export function mosaicCopy(en: boolean) {
  const t = (a: string, b: string) => (en ? a : b);
  return {
    metaTitle: t(
      'Split Mosaic – 24 Cut and Flip Puzzles | Luma',
      '切片拼图｜24 道切割翻转挑战 | Luma'
    ),
    metaDescription: t(
      'Cut a patterned tile panel once, turn the pieces and swap them to match the target. Play 24 original puzzles and send a friend the same unsolved board.',
      '找准切口，旋转或对调两片地砖，拼出目标图案。24 道原创拼图，能给朋友发送未解的同一道题。'
    ),
    keywords: en
      ? ['cut and flip puzzle', 'tile puzzle', 'split mosaic']
      : ['切块拼图', '旋转拼图'],
    eyebrow: t('One cut • 24 patterns', '一刀 · 24 种花纹'),
    title: t('Split Mosaic', '切片拼图'),
    intro: t(
      'Make your panel match the target. Pick a seam between columns, then turn either piece or swap their places.',
      '在两列之间切一刀，旋转任意一片或交换两片的位置，让你的拼图与目标一致。'
    ),
    originalNote: t(
      'An original Luma puzzle. Symbols move with their tiles. You can tell every tile apart without color.',
      'Luma 原创题。符号跟着地砖一起移动，不用辨色也能解题。'
    ),
    sections: [
      {
        title: t('Read a turn', '转动时看哪里'),
        body: t(
          'A half turn sends the top left tile of a piece to its bottom right. A one-column strip only reverses its vertical order.',
          '半圈旋转会把一片的左上角移到右下角。如果只切下一列，转动就只会颠倒它的上下顺序。'
        ),
      },
      {
        title: t('Try puzzle 1', '第一题示范'),
        body: t(
          'Only the first column differs. Cut after column 1 and turn the left strip. The circle moves down and the diamond moves up.',
          '对照两块图案，只有第一列不同。在第 1 列后切开，转动左片。圆形移到下方，菱形移到上方。'
        ),
      },
      {
        title: t('Look for a whole edge', '先找一条完整的边'),
        body: t(
          'If the right edge of the original appears intact in the middle of the target, try swapping. A new cut always starts from the original panel.',
          '如果原图最右一列完整出现在目标中间，试试对调。重新选择切口会从原图开始。'
        ),
      },
    ],
    faqTitle: t('Playing another round', '再来一局'),
    faqs: [
      {
        question: t('Does a hint solve it?', '提示会揭晓答案吗？'),
        answer: t(
          'It gives the seam only. Decide which piece to turn and whether to swap.',
          '只提示切口。哪片要转、是否对调，还得你来判断。'
        ),
      },
      {
        question: t('What does a friend see?', '朋友打开会看到什么？'),
        answer: t(
          'The link selects the same puzzle with no moves made. It does not include your guesses or a score.',
          '链接指向同一题的初始状态，不附带你的操作或成绩。'
        ),
      },
    ],
    relatedTitle: t('Play another pattern game', '更多图案挑战'),
    related: [
      {
        href: '/games/color-mixing-game',
        title: t('Color Mixing Game', '滴色配方挑战'),
        description: t(
          'Mix drops to match a swatch.',
          '用几滴颜色调出目标色。'
        ),
      },
    ],
    home: t('Home', '首页'),
    games: t('Games', '游戏'),
    backToGames: t('Browse games', '浏览游戏'),
  };
}
