import { bilingualReference } from './bilingual-reference';

export const elevatorGuide = {
  ...bilingualReference({
    slug: 'the-last-elevator-guide',
    keywords: [
      'The Last Elevator guide',
      'The Last Elevator when to close the door',
      'The Last Elevator mimics',
      'The Last Elevator passenger counter',
    ],
    related: [
      'silent-hill-townfall-aux-valve-puzzle',
      'best-browser-games-5-minute-break',
    ],
    title: [
      'The Last Elevator Guide: Door Timing & Mimics | Luma',
      'The Last Elevator 攻略｜识别伪装与关门时机',
    ],
    heading: [
      'The Last Elevator: when should you close the door?',
      'The Last Elevator 攻略：什么时候该关门？',
    ],
    summary: [
      'Watch the face, then the passenger count. Try four door decisions and see where you shut someone out or waited too long.',
      '先看脸，再看乘客计数。用四道情境题分辨自己是关早漏接，还是关晚放进了怪物。',
    ],
    introduction: [
      'In Hirako’s browser game, check the face even if you recognize the suit. If the face changes into rings, close immediately. For a human with a pursuer, close as soon as the count rises. Try these decisions without a timer before returning to the game.',
      '在 Hirako 的网页版里，认出西装也要再看脸。脸变成同心圆就立即关门。若真人背后有追兵，人数一增加就关。先做下面的不限时练习，再回原作试手。',
    ],
    sections: [
      [
        ['The briefcase test · 48F', '提包男子：按钮亮了，还要等吗？'],
        [
          'In one run we pressed Close as soon as it became available on 48. At the next stop the display still read 0/15. In another run we waited for 0 to turn to 1. Part of the passenger was still visible when we closed, yet the next stop showed 1/15. These were separate runs, not a controlled test. The button shows when you can act. The count shows when someone boards.',
          '一次在 48 楼，我们刚能按关门就按了，下一站仍是 0/15。另一次等到 0 变成 1，乘客还没完全消失就关门，下一站仍是 1/15。这是不同局的观察，不能保证每次相同。按钮亮起只说明可以操作，人数变化才说明乘客已经进来。',
        ],
      ],
      [
        ['Same suit, different face · 45F', '同样的西装，脸却变了'],
        [
          'In one run the face spiraled into rings. The door was still open when the figure reached us. The game ended on 45 with 1/15. In another run a woman’s mouth stretched almost to her chest. We closed while she was still in the corridor and reached 43. These were different encounters. A dark patch alone is inconclusive. Watch for features that change shape as the figure approaches.',
          '一局里，脸变成了螺旋状的圆环。对方贴到门口时门还开着，结算停在 45 楼，显示 1/15。另一局中，一位女子的嘴一直拉长，几乎垂到胸前。趁她还在走廊里关门，电梯到了 43 楼。这是两个不同遭遇。不要只凭一块暗影判断，重点看五官是否随着靠近而变形。',
        ],
      ],
      [
        ['Why we stopped memorizing floors', '为什么不能背楼层'],
        [
          'On one visit to 43 we could see the whole corridor and nobody was there. On another visit a figure with a vertical split down its face got inside and the run ended on that very floor. Use the number as a bookmark for your own run. At each stop scan the far end again before deciding that the corridor is clear.',
          '第一次到 43 楼时，整条走廊看得很清楚，确实没人。另一次同样到了 43 楼，一个脸上有竖向裂口的身影进了电梯，这局当场结束。楼层号方便记下自己在哪里失误。每次门打开都要重新看一眼远处，确认没有人再按关门。',
        ],
      ],
      [
        ['Look past the first passenger', '别只盯着第一个乘客'],
        [
          'Scan the far end while the passenger approaches. If something is chasing a human, the developer advises closing on the count change. A mimic coming alone gives you no human to wait for. If the hall is empty, close to continue. We did that on 43 and went on to 41. These floors describe our runs, not a fixed sequence.',
          '乘客靠近时，顺便看走廊深处。按开发者说明，真人被追时，人数一跳就关。单独出现的伪装者则不用等计数。确认走廊空了也要主动关门，我们在 43 楼这样做后到了 41 楼。楼层仅记录这几局的经历，不能按楼层背答案。',
        ],
      ],
    ],
    questions: [
      [
        ['Should I wait for the counter every time?', '每次都要等人数增加吗？'],
        [
          'Only wait for a human to board. If the only figure reveals itself as a monster, there is no passenger to count. Shut the doors before it gets close. If you see a person in front and a pursuer behind, keep the counter in view.',
          '只在等真人上来时看计数。唯一的来客已明显变形，就没有可等的乘客，趁它还没靠近就关门。前面是真人、后面有追兵时，记得把人数显示也留在视野里。',
        ],
      ],
      [
        [
          'Why did nothing happen when I pressed Close?',
          '按了关门没反应怎么办？',
        ],
        [
          'The control can be unavailable while the doors open. Watch for it to activate, then press Close or Space. On a phone, use the lower-right control.',
          '开门过程中按钮可能还没启用。等按钮可用再按关门或空格键，手机上点右下角。',
        ],
      ],
      [
        ['Does 1/15 mean one person is safe?', '显示 1/15 就算救出一人了吗？'],
        [
          'It counts passengers aboard. You still need to reach the first floor. The limit is 15. This drill checks decisions, not reaction speed or a perfect rescue.',
          '这是当前电梯内的人数，还要到达一楼。最多可带 15 人。练习只检查判断，不测反应速度，也不代表已验证全救路线。',
        ],
      ],
    ],
    sources: [
      [
        'https://tesaguridesu.com/games/fiftieth-floor/',
        [
          'Play The Last Elevator on Hirako’s site',
          '去 Hirako 官网玩 The Last Elevator',
        ],
        ['Original browser game with horror scenes.', '原作含恐怖场景。'],
        'publisher_play',
      ],
      [
        'https://tesaguridesu.com/guide/en/fiftieth-floor',
        ['Developer’s instructions', '开发者说明（英文）'],
        ['Check the chase rule and controls.', '查看追逐规则和操作说明。'],
        'source_status',
      ],
    ],
  }),
  updatedAt: '2026-12-24',
};
