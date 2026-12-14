import type { SeoLandingPage } from './seo-landing-content';

export const THREE_HANDED_EUCHRE: SeoLandingPage = {
  slug: 'three-handed-euchre',
  primaryKeyword: 'three handed euchre',
  keywords: [
    '3 player euchre rules',
    'cutthroat euchre',
    'how to play euchre with 3 players',
    '三人尤克牌',
  ],
  updatedAt: '2026-12-15T00:00:00+08:00',
  relatedSlugs: ['euchre-strategy', 'three-player-spades'],
  indexable: true,
  locales: {
    en: {
      metaTitle: 'Three-Handed Euchre Rules | No Dummy, Two Practice Hands',
      metaDescription:
        'Play Euchre with three people. Deal five cards each, call trump and try two hands covering the left bower and how both defenders score.',
      heading: 'Three-handed Euchre without a dummy',
      subheading:
        'Five cards each. One player calls trump and needs three tricks against the other two. Try a play, then score a hand.',
      overview: [
        'This Cutthroat table keeps three separate scores. You might help Mia stop Leo now and play against her on the next deal. First to 10 wins. Agree to share a tie if both defenders cross 10 together.',
        'Use the no-dummy deal below. If your group deals a fourth hand or lets someone pick five cards from ten, stop before dealing. That version gives the caller a different choice of cards.',
      ],
      sections: [
        {
          title: 'Deal 15 cards and turn one up',
          body: 'Keep 9, 10, J, Q, K and A in each suit. Starting on your left, deal clockwise in packets of two and three so each player has five. Turn up one of the nine remaining cards. Leave the other eight unseen.',
        },
        {
          title: 'Who gets the upcard?',
          body: 'Start left of the dealer. In round one, pass or accept the exposed suit. The first to accept becomes the maker. The dealer picks up the card and discards one face down, even if someone else called. With three passes, turn it down.',
          bullets: [
            'Round two starts on the same left. Call a different suit or pass. Nobody picks up a card this round.',
            'At this table the dealer must choose one of the other three suits if the other players pass again. Move the deal clockwise after scoring.',
          ],
        },
        {
          title: 'Read the jacks before you follow suit',
          body: 'With hearts trump, the order is J♥, J♦, A♥, K♥, Q♥, 10♥, 9♥. The same-color jack (left bower) belongs only to trump. Diamonds now run A, K, Q, 10, 9. Other plain suits run A, K, Q, J, 10, 9.',
          bullets: [
            'The player left of the dealer leads. Follow the effective suit if possible. Otherwise play any card. Highest trump wins, or highest card of the suit led if no trump appears. The winner leads next.',
            'Counterexample: holding J♦ and 9♦ when A♦ leads, you must play 9♦. Replace that nine with a club and you can trump with J♦ or throw off the club.',
          ],
        },
        {
          title: 'Score all five tricks',
          body: 'A maker taking three or four earns 1 point. A sweep earns 3 here. Defenders score nothing in either case. Hold the maker to two or fewer and each defender adds 2, even if only one took the tricks.',
          bullets: [
            'Check the last trick: at four wins the maker already has 1 point locked in. Winning the fifth changes the award to 3, not 1 plus 3.',
            'There is no extra lone-hand bonus. The maker already plays solo every time.',
          ],
        },
        {
          title: 'A full deal: take three, then lose two',
          body: 'Mia sits left of Leo the dealer. Ben sits between them clockwise. After all pass on a club, Mia calls hearts. Read each line in play order. Notice that the lead moves on trick five.',
          bullets: [
            '1 · Mia J♥, Ben K♥, Leo 9♥. The right bower wins.',
            '2 · Mia J♦, Ben 10♥, Leo Q♥. Both opponents must follow hearts. Mia takes her second.',
            '3 · Mia A♥, Ben 9♦, Leo A♦. The defenders have no trump left. Mia makes her point.',
            '4 · Mia 9♠, Ben K♠, Leo A♠. Leo wins and takes the lead.',
            '5 · Leo K♣, Mia 9♣, Ben A♣. Ben wins. The trick totals are 3, 1, 1 for Mia, Ben and Leo. Only Mia scores, adding 1.',
          ],
        },
      ],
      recommendations: [],
      faqs: [
        {
          question: 'Can I call the suit that everyone passed on?',
          answer:
            'No. If the dealer turns down a club, the second round offers hearts, diamonds or spades. The rejected card stays buried.',
        },
        {
          question: 'Does the player who orders up get the card?',
          answer:
            'Only when that player is the dealer. If Mia orders you up as dealer, you exchange a card and defend against Mia.',
        },
        {
          question: 'Can a defender with zero tricks score?',
          answer:
            'Yes. Count the two defenders together for this deal, then record the award separately on both score lines.',
        },
      ],
      externalLinks: [
        {
          href: 'https://euchre.cards/how-to-play-euchre-with-3-players/',
          label: 'Three-player rule reference',
          description:
            'Compare the no-dummy deal and alternative sweep scores before choosing your table rules.',
        },
      ],
      ctaLabel: 'Browse games',
      ctaDescription:
        'For another three-seat game, try the Spades guide below.',
    },
    zh: {
      metaTitle: '三人尤克牌规则与实战｜无明手版 Euchre',
      metaDescription:
        '三个人如何玩 Euchre？每人五张，叫主者一打二。用两道实战题练习左主杰克的跟牌规则和两名防守者如何独立记分。',
      heading: '三人尤克牌（Euchre）怎么玩',
      subheading:
        '不发第四手。每人五张，叫主的人单挑另外两人，拿下三墩就得分。先试出牌，再算一局。',
      overview: [
        '这套 Cutthroat 桌规用三个记分栏。你这局帮小米挡住阿乐，下局就可能和小米对阵。先到 10 分获胜，本桌约定两名防守者同时过线就并列获胜。',
        '有些玩法会多发一手牌，让人从十张里挑五张。本页不使用那套规则，发牌前先跟同桌说好。',
      ],
      sections: [
        {
          title: '发出十五张，翻开一张',
          body: '四种花色各取 9、10、J、Q、K、A，共 24 张。从庄家左手开始顺时针发，先每人两张，再每人三张。余下九张中翻开最上面一张，其余八张始终盖住。',
        },
        {
          title: '谁叫主，谁拿翻牌？',
          body: '第一轮从庄家左边开始，轮到你时可以过，也可以接受翻牌的花色为主。第一个接受的人负责一打二。无论谁叫主，都由庄家收下翻牌，再暗扣一张，手里仍是五张。',
          bullets: [
            '三人都过就盖回翻牌。第二轮还是从庄家左边开始，只能叫其他三种花色之一，或选择过。这轮没人拿翻牌。',
            '本桌采用庄家必叫。第二轮前两人都过，庄家必须从其余三种花色中挑一种。计分后顺时针轮庄。',
          ],
        },
        {
          title: '跟牌前，先把同色的 J 换到主牌里',
          body: '红桃为主时，从大到小是 J♥、J♦、A♥、K♥、Q♥、10♥、9♥。同为红色的 J♦ 就是左主杰克，它只算红桃。方块剩 A、K、Q、10、9。其余副牌依次为 A、K、Q、J、10、9。',
          bullets: [
            '庄家左手首攻。每人出一张合为一墩。有首攻花色就必须跟，没有才可任出。有主牌时最大主牌赢，否则首攻花色最大者赢。赢家领下一墩。',
            '对照一下，别人领 A♦，你有 J♦ 和 9♦ 时必须跟 9♦。把 9♦ 换成一张梅花，就可以出 J♦ 将吃，也可以垫梅花。',
          ],
        },
        {
          title: '打完五墩，分开记分',
          body: '叫主者拿三墩或四墩得 1 分，五墩全拿得 3 分，防守双方均不得分。叫主者只拿零到两墩，两位防守者各记 2 分，即便防守的墩全是一个人赢的。',
          bullets: [
            '连赢四墩后已稳得 1 分。第五墩也赢，总共记 3 分，不能再加前面的 1 分。',
            '叫主者本来就是单打，没有额外的单打奖励。',
          ],
        },
        {
          title: '完整复盘：先赢三墩，再输两墩',
          body: '阿乐坐庄，左手是小米，再顺时针是小本。三人都不要翻出的梅花，第二轮小米叫红桃。每行按出牌顺序读，注意第五墩换谁先出。',
          bullets: [
            '第一墩 · 小米 J♥、小本 K♥、阿乐 9♥。右主杰克最大，小米赢。',
            '第二墩 · 小米 J♦、小本 10♥、阿乐 Q♥。领出的其实是主牌，另外两家必须跟红桃。小米再赢。',
            '第三墩 · 小米 A♥、小本 9♦、阿乐 A♦。两位防守者都没主牌可跟，小米已拿到得分所需的三墩。',
            '第四墩 · 小米 9♠、小本 K♠、阿乐 A♠。阿乐赢，轮到他首攻。',
            '第五墩 · 阿乐 K♣、小米 9♣、小本 A♣。小本赢。小米、小本和阿乐各拿 3、1、1 墩，只有小米加 1 分。',
          ],
        },
      ],
      recommendations: [],
      faqs: [
        {
          question: '第一轮没人要的花色，第二轮可以重新叫吗？',
          answer:
            '不行。比如庄家盖回一张梅花，第二轮只能叫红桃、方块或黑桃。盖回的牌不再参与本局。',
        },
        {
          question: '我叫主就可以拿走翻牌吗？',
          answer:
            '只有你同时是庄家才行。比如你坐庄，小米接受了翻牌，你负责换牌，随后与另一位玩家一起防守小米。',
        },
        {
          question: '一墩都没赢的防守者也能得分吗？',
          answer:
            '可以。先看本局两人合力赢了几墩，再把应得分数分别写在两人的记分栏里。',
        },
      ],
      externalLinks: [
        {
          href: 'https://euchre.cards/how-to-play-euchre-with-3-players/',
          label: '英文三人桌规参考',
          description: '开局前可对照无第四手的发法和全胜计分选项。',
        },
      ],
      ctaLabel: '浏览游戏',
      ctaDescription: '如果还想玩三人牌局，可以继续看三人黑桃攻略。',
    },
  },
};
