'use client';

import React, { useRef } from 'react';
import type { Locale } from '@/i18n/config';
import { trackInteraction } from '@/lib/analytics/events';

const pairs = [
  ['paper clip', '回形针'],
  ['clipboard', '写字夹板'],
  ['board game', '桌游'],
  ['game show', '电视竞赛节目'],
  ['showroom', '展厅'],
  ['room key', '房间钥匙'],
  ['key ring', '钥匙圈'],
] as const;

export function EightWordExample({ locale }: { locale: Locale }) {
  const zh = locale === 'zh';
  const reported = useRef(false);
  return (
    <section
      aria-labelledby="eight-word-example"
      className="mb-6 max-w-5xl rounded-xl border border-border bg-secondary/40 p-4 sm:p-5"
    >
      <h2 id="eight-word-example" className="text-xl font-bold">
        {zh ? '八词接龙示例：补出中间一词' : '8-word chain example with answer'}
      </h2>
      <p className="mt-2 text-sm">
        {zh
          ? '哪个四字母单词既能接在 GAME 后，又能放在 ROOM 前？'
          : 'Which four-letter word fits after GAME and before ROOM?'}
      </p>
      <p lang="en" className="my-3 font-mono font-semibold leading-8">
        PAPER → CLIP → BOARD → GAME → ____ → ROOM → KEY → RING
      </p>
      <details
        onToggle={event => {
          if (!event.currentTarget.open || reported.current) return;
          reported.current = true;
          trackInteraction(
            'word_chain_example_reveal',
            { locale, word_count: 8 },
            { waitForInitialization: true }
          );
        }}
      >
        <summary className="min-h-11 cursor-pointer py-2 font-semibold text-primary focus-visible:outline focus-visible:outline-2">
          {zh ? '看答案和七组搭配' : 'Reveal the answer and all 7 links'}
        </summary>
        <p className="my-2">
          <strong lang="en">SHOW</strong>
          {zh
            ? ' 和前面的 game 组成 game show（电视竞赛节目），和后面的 room 连写成 showroom（展厅）。'
            : ' makes game show with the word before it and showroom with the word after it. One is a TV competition, the other a space to display products.'}
        </p>
        <p lang="en" className="mb-3 font-semibold">
          Paper → Clip → Board → Game → Show → Room → Key → Ring
        </p>
        <ol className="flex flex-wrap gap-2 text-sm">
          {pairs.map(([phrase, translation], index) => (
            <li
              key={phrase}
              className="rounded border border-border bg-background px-2 py-1"
            >
              {index + 1}. <span lang="en">{phrase}</span>
              {zh ? ' · ' + translation : ''}
            </li>
          ))}
        </ol>
      </details>
    </section>
  );
}
