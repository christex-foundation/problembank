'use client';

import { useState } from 'react';
import { blockchainReadinessReport } from '@/data/reports/blockchain-readiness';

/**
 * Interactive desktop shelf preview for the Sierra Leone Blockchain Readiness
 * & Policy Gap Assessment. Mirrors GigShelfPreview's focus-and-dim hover grammar:
 * hovering a bar highlights that exact policy gap in the footer without pretending
 * to navigate. Bar order and colours match Section 08 of the report.
 */
export function BlockchainShelfPreview() {
  const gaps = blockchainReadinessReport.criticalGaps.gaps;
  const missingCount = gaps.filter((g) => g.status === 'MISSING').length;
  const partialCount = gaps.filter((g) => g.status === 'PARTIAL').length;
  const [hoveredNum, setHoveredNum] = useState<string | null>(null);
  const activeGap = hoveredNum ? gaps.find((g) => g.num === hoveredNum) ?? null : null;

  return (
    <div
      className="cursor-default select-none"
      onPointerLeave={(e) => {
        if (e.pointerType === 'mouse') setHoveredNum(null);
      }}
    >
      <div className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.2em] text-[#a32424]">
        Framework status &middot; April 2026
      </div>
      <div className="mt-3 flex items-baseline justify-between gap-4">
        <span className="text-3xl font-bold tracking-[-0.03em] text-foreground num">
          12 policy gaps
        </span>
        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted num">
          {missingCount} missing &middot; {partialCount} partial
        </span>
      </div>

      <div
        className="mt-5 grid grid-cols-12 gap-1.5"
        role="img"
        aria-label="Twelve policy gaps in Sierra Leone: seven missing and five partial frameworks."
      >
        {gaps.map((gap) => {
          const isMissing = gap.status === 'MISSING';
          const isHovered = hoveredNum === gap.num;
          const isDimmed = hoveredNum !== null && !isHovered;
          const barColor = isMissing ? '#e33e3e' : '#b07d20';

          return (
            <div
              key={gap.num}
              onPointerEnter={(e) => {
                if (e.pointerType === 'mouse') setHoveredNum(gap.num);
              }}
              onPointerLeave={(e) => {
                if (e.pointerType === 'mouse') {
                  setHoveredNum((cur) => (cur === gap.num ? null : cur));
                }
              }}
              className="flex flex-col items-center gap-1.5 transition-[opacity,transform] duration-[180ms] ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none"
              style={{
                opacity: isDimmed ? 0.28 : 1,
                transform: isHovered ? 'translateY(-3px)' : 'translateY(0)',
              }}
            >
              <span
                className="w-full block"
                style={{
                  height: isMissing ? '56px' : '40px',
                  marginTop: isMissing ? '0px' : '16px',
                  backgroundColor: barColor,
                }}
              />
              <span className="font-mono text-[9px] text-muted num">{gap.num}</span>
            </div>
          );
        })}
      </div>

      <div className="mt-4 pt-3.5 border-t border-foreground/12 min-h-[2.25rem] flex flex-wrap items-center justify-between gap-2 font-mono text-[9.5px] uppercase tracking-[0.16em] text-muted tabular-nums">
        {activeGap ? (
          <span className="text-foreground/85 normal-case font-sans text-xs tracking-normal">
            <strong className="font-semibold">
              {activeGap.num} &middot; {activeGap.title}
            </strong>{' '}
            — {activeGap.status === 'MISSING' ? 'Missing' : 'Partial'}
          </span>
        ) : (
          <>
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block w-2 h-2 bg-[#e33e3e]" aria-hidden />
              {missingCount} missing
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block w-2 h-2 bg-[#b07d20]" aria-hidden />
              {partialCount} partial
            </span>
            <span className="text-foreground/75 font-semibold">4 use cases &middot; 8 actions</span>
          </>
        )}
      </div>
    </div>
  );
}
