'use client';

import { useEffect, useState } from 'react';
import { aiReadinessReport } from '@/data/reports/ai-readiness-diagnostic';

/**
 * Desktop shelf preview for the AI Readiness Diagnostic.
 * Animated coverage/use comparison: two separate 2024 population indicators
 * plus the distinct Findex adult usage-gap estimate, with sources and bases.
 */
export function AiShelfPreview() {
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setEntered(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  const [coverage, internetUse, offlineAdults] = aiReadinessReport.headline;

  return (
    <div className="w-full max-w-[440px] cursor-default select-none">
      <div className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.2em] text-[#8C4A21]">
        Coverage is not use &middot; World Bank 2026
      </div>

      <div className="mt-5 space-y-4">
        {[
          { stat: coverage, pct: 82, color: '#156144' },
          { stat: internetUse, pct: 25.1, color: '#8C4A21' },
        ].map(({ stat, pct, color }) => (
          <div key={stat.key}>
            <div className="flex items-baseline justify-between gap-3">
              <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-foreground/70">
                {stat.key} <span className="text-muted">(2024)</span>
              </span>
              <span
                className="font-mono text-[17px] font-bold tabular-nums"
                style={{ color }}
              >
                {stat.stat}
              </span>
            </div>
            <div className="mt-2 h-2.5 bg-foreground/[0.08] overflow-hidden">
              <div
                className="h-full origin-left transition-[width] duration-[900ms] ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none"
                style={{ width: entered ? `${pct}%` : '0%', backgroundColor: color }}
              />
            </div>
          </div>
        ))}
      </div>

      <div className="mt-5 pt-3.5 border-t border-foreground/12 flex items-baseline gap-2.5">
        <span className="font-mono text-[22px] font-bold tabular-nums text-foreground">
          {offlineAdults.stat}
        </span>
        <span className="font-serif text-[12px] leading-snug text-foreground/75">
          adults live inside 4G coverage but do not use the internet
        </span>
      </div>
      <p className="mt-3 font-mono text-[9px] leading-[1.5] tracking-[0.04em] text-muted">
        Separate indicators, not the same people: 4G &amp; internet use (ITU, 2024, % of
        population); {offlineAdults.stat} adults (World Bank staff calcs, Global Findex 2025,
        adult population base).
      </p>
    </div>
  );
}
