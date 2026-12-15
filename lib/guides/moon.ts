import { bilingualReference } from './bilingual-reference';

export const moonGuide = {
  ...bilingualReference({
    slug: 'moon-sweepers-upgrades',
    keywords: [
      'moon sweepers upgrades',
      'moon sweepers game',
      'dust per minute',
      'moon sweepers co-op upgrade order',
    ],
    related: [
      'silent-hill-townfall-aux-valve-puzzle',
      'minecraft-throwing-disc',
    ],
    title: [
      'Moon Sweepers Upgrades: Solo & Co-op Payback Calculator',
      'Moon Sweepers 升级攻略与单人、联机回本计算器',
    ],
    heading: [
      'Which Moon Sweepers upgrade pays off first?',
      'Moon Sweepers 先升哪一项回本快？',
    ],
    summary: [
      'Compare two dust runs, measure earnings per minute and check whether an upgrade pays for itself before your next break. Includes solo and team examples.',
      '输入两次清扫的收入与耗时，比较每分钟收益。用单人和组队算例判断升级需要多久回本。',
    ],
    introduction: [
      'Start the clock at the sell point. Sweep, carry, sell and stop at that same point. Include every walk and wait. Use the increase in your balance before buying anything else.',
      '从出售点开始计时，清扫、搬运、出售，再回到同一位置停表。把走路和等待都算进去。购买下一件物品前，记下余额增量。',
    ],
    sections: [
      [
        ['Spot the delay first', '先找最耗时的环节'],
        [
          'If the container fills before you finish a strip, try capacity. If you spend most of a trip waiting at the deposit point, compare Rapid Transfer. A faster deposit saves little on a route dominated by walking. Time three similar runs and enter the combined earnings and seconds for each setup.',
          '扫完一排前容器就满了，先比较容量。大半时间都耗在交付点，就比较快速交付。若大部分时间在赶路，加快交付的收益可能很小。每套配置各跑三次相近路线，分别填入累计收入和总秒数。',
        ],
      ],
      [
        ['Solo example · 20 minutes', '单人算例 · 20 分钟'],
        [
          'Suppose one loop earns 100 in 60 seconds. A larger load earns 150 in 75 seconds. Your rate rises from 100 to 120 per minute. A 400 purchase takes 20 minutes to cover. With only ten minutes left, the extra income covers half the price.',
          '假设原来 60 秒赚 100，扩容后 75 秒赚 150。每分钟从 100 增至 120。花 400 升级需要 20 分钟回本。若只剩 10 分钟，增收只能抵一半成本。',
        ],
      ],
      [
        ['Co-op example · count each sale once', '联机算例 · 每笔收入只算一次'],
        [
          'Keep the same crew and timer. A team that earns 300 in two minutes and then 360 in two minutes gains 30 per minute. A combined spend of 450 pays back in 15 minutes. Use elapsed seconds, even if several people work in parallel. Repeat if the crew changes.',
          '保持队伍人数和计时方式不变。全队两分钟从 300 提高到 360，每分钟多赚 30。合计投入 450，需要 15 分钟回本。多人同时劳动也只算实际经过的秒数。换队友后重新测量。',
        ],
      ],
    ],
    questions: [
      [
        [
          'When should I test the Dust Compactor?',
          '什么时候该测试粉尘压缩机？',
        ],
        [
          'Watch how often you stop because a container fills up. If you frequently switch brushes, an improvement that affects several tools may save more trips than increasing capacity for just one brush. Test each tool on the same type of ground. If you empty it long before it fills, extra capacity will have little effect on that route.',
          '留意因装满而停工的次数。经常更换刷具时，通用容量提升可能比只升级一把刷子更省往返。用相似地形比较。如果容器没满就经常清空，加容量对这条路线帮助很小。',
        ],
      ],
      [
        ['How do I account for a long walk?', '路途很长时怎样计算？'],
        [
          'Imagine spending 30 seconds walking, 20 sweeping and 10 unloading. Cutting the unloading time in half saves five seconds across a full minute. The new rate for the same load is 60 divided by 55 times the old rate, roughly a nine percent gain. Test a shorter route first. You may find the same saving for free.',
          '假设走路 30 秒，清扫 20 秒，卸货 10 秒。卸货时间减半，整趟只省 5 秒。运量不变时，新收益率是原来的 60/55，约提高 9%。先试更短的路线，可能不用花钱就能达到相同效果。',
        ],
      ],
      [
        [
          'Which rate should I use if the team splits up?',
          '分头行动该填哪组数据？',
        ],
        [
          'Choose one clock and one shared start signal. Add up the distinct sales made by all teammates during that window. If everyone can see the same shared balance, take one reading for the group. Multiplying that reading by the number of players would overstate the benefit. Keep one-time rewards out of both measurements and write down the route so another team can repeat it.',
          '统一起点和计时，把同一时间内每个人完成的交易相加。如果队员看到的是同一个共享余额，只取一次差值。乘上人数会夸大收益。两次测量都排除一次性奖励，并记下路线方便复测。',
        ],
      ],
      [
        ['What if my new run is slower?', '新的一趟更慢怎么办？'],
        [
          'A heavier load can still win. Compare income per minute. If it stays flat or drops, the purchase cannot pay back from that change alone.',
          '载量增加可能抵消单趟耗时。若每分钟收入不变或下降，单靠这次变化无法回本。',
        ],
      ],
      [
        ['Can I compare two purchases?', '怎样比较两个备选升级？'],
        [
          'Keep the baseline fixed and enter each option separately. A short payback favors a short session. For a longer session compare extra earnings over your remaining minutes minus the cost. All example numbers are hypothetical.',
          '固定升级前的数据，分别输入两种方案。短局优先看回本时间，长局可用每分钟增收乘剩余分钟再减成本。示例均为假设数据。',
        ],
      ],
    ],
    sources: [
      [
        'https://store.steampowered.com/app/5335510/Moon_Sweepers/',
        ['Moon Sweepers on Steam', 'Steam 游戏介绍'],
        ['Check the game and co-op features.', '核对游戏及联机功能。'],
      ],
      [
        'https://www.destructoid.com/all-upgrades-in-moon-sweepers-and-how-they-work/',
        ['Destructoid upgrade guide', 'Destructoid 升级说明'],
        [
          'Check tool capacities and transfer effects.',
          '核对工具容量和交付效果。',
        ],
      ],
    ],
  }),
  updatedAt: '2026-12-15',
};
