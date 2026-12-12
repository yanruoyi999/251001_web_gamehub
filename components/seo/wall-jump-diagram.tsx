import type { Locale } from '@/i18n/config';

export function WallJumpDiagram({ locale }: { locale: Locale }) {
  const zh = locale === 'zh';
  const labels = zh
    ? ['向墙起跳', '贴墙按空格', '转向落地']
    : ['Jump toward wall', 'Space at contact', 'Steer to ledge'];

  return (
    <figure className="my-5 max-w-2xl overflow-hidden rounded-xl border border-primary/25 bg-[#10223c] p-3 text-white sm:p-5">
      <svg viewBox="0 0 480 154" className="block w-full" aria-hidden="true">
        <defs>
          <pattern id="tower-grid" width="16" height="16" patternUnits="userSpaceOnUse">
            <path d="M16 0H0V16" fill="none" stroke="#cce5ff" strokeOpacity=".1" />
          </pattern>
        </defs>
        <rect width="480" height="154" fill="url(#tower-grid)" />
        {[0, 1, 2].map(stage => (
          <g key={stage} transform={`translate(${stage * 160},0)`}>
            <path d="M9 135H75V146H9zM9 65H61V75H9zM136 12H148V146H136z" fill="#7199ba" />
            <path d="M9 135H75M9 65H61" stroke="#cce5ff" strokeWidth="3" />
            <path d="M136 12V146" stroke={stage === 1 ? '#ffcf69' : '#cce5ff'} strokeWidth="3" />
            {stage === 0 ? (
              <g stroke="#6ce6ca" strokeWidth="3" fill="none">
                <path d="M63 119Q86 65 119 80" strokeDasharray="5 4" />
                <path d="M111 69L122 81L107 85" />
              </g>
            ) : stage === 1 ? (
              <g stroke="#ffcf69" strokeWidth="3">
                <path d="M120 60L114 46M109 68L96 61M107 81L91 82M118 99L111 111" />
              </g>
            ) : (
              <g stroke="#6ce6ca" strokeWidth="3" fill="none">
                <path d="M125 81Q92 3 48 36" strokeDasharray="5 4" />
                <path d="M50 23L46 38L61 38" />
              </g>
            )}
            <rect x={[43, 116, 27][stage]} y={[115, 71, 45][stage]} width="18" height="18" rx="3" fill={stage === 1 ? '#ffcf69' : '#6ce6ca'} />
          </g>
        ))}
      </svg>
      <figcaption>
        <ol className="grid grid-cols-3 gap-2 text-center text-xs font-semibold leading-snug sm:text-sm">
          {labels.map((label, index) => (
            <li key={label}>
              <span className="mr-1 text-[#ffcf69]">{index + 1}.</span>{label}
            </li>
          ))}
        </ol>
        <p className="mt-3 border-t border-white/20 pt-2 text-center text-xs text-[#d2dfeb]">
          {zh ? '示意图。贴住右墙时按空格，借力跳回左上方的平台。' : 'Example path. Press Space against the right wall to reach the upper left ledge.'}
        </p>
      </figcaption>
    </figure>
  );
}
