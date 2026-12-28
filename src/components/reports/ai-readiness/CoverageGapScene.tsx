'use client';

import { useRef } from 'react';
import { useAnchoredScrollIndex } from '@/components/reports/gig-economy/useAnchoredScrollIndex';
import { usePrefersReducedMotion } from './usePrefersReducedMotion';

const STAGES = [
  {
    id: 'cover',
    label: '4G coverage',
    value: '82%',
    width: 82,
    tone: 'cover' as const,
    body: '4G coverage reaches approximately 82 percent of Sierra Leone’s population. Roughly 18 percent, disproportionately in rural and remote areas, remains outside coverage.',
  },
  {
    id: 'use',
    label: 'Internet use',
    value: '25%',
    width: 25,
    tone: 'gap' as const,
    body: 'Only 25 percent of individuals used the internet in 2024. Figure 5.1 reports 25.1 percent. Coverage alone does not translate into use.',
  },
  {
    id: 'adults',
    label: 'Covered but offline',
    value: '3.29 million',
    width: null,
    tone: 'gap' as const,
    body: 'An estimated 210,000 adults remain outside network coverage, while approximately 3.29 million adults live within covered areas but do not use the internet. These adult figures use a different source from the 4G coverage rate.',
  },
  {
    id: 'power',
    label: 'Electricity',
    value: '36%',
    width: 36,
    tone: 'gap' as const,
    body: 'Only 36 percent of the population has access to electricity. Reliable power underpins devices, towers, and the data centers AI access depends on.',
  },
] as const;

export function CoverageGapScene() {
  const trackRef = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();
  const [activeIdx, selectIndex] = useAnchoredScrollIndex({
    trackRef,
    count: STAGES.length,
    reduced,
  });
  const stage = STAGES[activeIdx] ?? STAGES[0];

  return (
    <div ref={trackRef} className="ready-gap-track">
      <div className="ready-gap-pin">
        <p className="ready-label">The usage gap</p>
        <div className="ready-chip-row" role="tablist" aria-label="Connectivity stages">
          {STAGES.map((item, index) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              className="ready-chip"
              aria-pressed={index === activeIdx}
              aria-selected={index === activeIdx}
              onClick={() => selectIndex(index)}
            >
              {item.label}
            </button>
          ))}
        </div>
        <div className="ready-panel">
          <p className="ready-label">{stage.label}</p>
          <p style={{ fontFamily: 'var(--display)', fontSize: 'clamp(2.6rem, 8vw, 5rem)', lineHeight: 0.95, letterSpacing: '-0.04em' }}>
            {stage.value}
          </p>
          {stage.width !== null && (
            <div className="ready-meter" data-tone={stage.tone} aria-hidden="true" style={{ marginTop: 18 }}>
              <span style={{ width: `${stage.width}%` }} />
            </div>
          )}
          <p style={{ marginTop: 16 }}>{stage.body}</p>
        </div>
      </div>
    </div>
  );
}
