'use client';

import { trackInteraction } from '@/lib/analytics/events';
import { getGuideIntentProperties } from '@/lib/guide-intent';

export function TowerWallHint({ locale }: { locale: string }) {
  return (
    <details
      className="mt-3 rounded-lg border border-border px-4 text-sm"
      onToggle={event => {
        if (!event.currentTarget.open) return;
        const props = getGuideIntentProperties('big-tower-tiny-square-walkthrough', 'wall_hint', locale);
        if (props) trackInteraction('guide_topic_open', props, { waitForInitialization: true });
      }}
    >
      <summary data-guide-intent-action="wall_hint" className="cursor-pointer py-3 font-bold focus-visible:ring-2">
        {locale === 'zh' ? '碰墙后还是滑下来？' : 'Still sliding down the wall?'}
      </summary>
      <p className="pb-3 leading-6">
        {locale === 'zh'
          ? '先在存档点旁找一面安全的墙。朝墙起跳后松开空格，等方块贴墙再按一次。看到方块弹开后，用 A 或 D 对准落点。'
          : 'Practice beside a checkpoint. Jump toward a safe wall and release Space. Press Space again just as the square touches the wall. Once it kicks away, steer toward the landing with A or D.'}
      </p>
    </details>
  );
}
