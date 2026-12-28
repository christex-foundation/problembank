'use client';

import { useRef } from 'react';
import type { Pathway } from '@/data/reports/ai-readiness-diagnostic';
import { useAnchoredScrollIndex } from '@/components/reports/gig-economy/useAnchoredScrollIndex';
import { usePrefersReducedMotion } from './usePrefersReducedMotion';

export function PathwayScene({ pathways }: { pathways: readonly Pathway[] }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();
  const [activeIdx, selectIndex] = useAnchoredScrollIndex({
    trackRef,
    count: pathways.length,
    reduced,
  });
  const active = pathways[activeIdx] ?? pathways[0];

  return (
    <div ref={trackRef} className="ready-path-track">
      <div className="ready-path-pin">
        <p className="ready-label">Figure 2.1 · Adopt, Adapt, Advance</p>
        <div className="ready-path-steps" role="tablist" aria-label="AI engagement pathways">
          {pathways.map((pathway, index) => (
            <button
              key={pathway.id}
              type="button"
              role="tab"
              aria-selected={index === activeIdx}
              className="ready-path-card"
              data-active={index === activeIdx}
              onClick={() => selectIndex(index)}
            >
              <span className="ready-label">{pathway.step} · {pathway.cost}</span>
              <strong style={{ display: 'block', fontFamily: 'var(--display)', fontSize: '1.8rem', marginTop: 8 }}>
                {pathway.name}
              </strong>
              <span>{pathway.verb}</span>
            </button>
          ))}
        </div>
        <div className="ready-panel" aria-live="polite">
          <p className="ready-label">{active.skills}</p>
          <ul>
            {active.needs.map((need) => (
              <li key={need}>{need}</li>
            ))}
          </ul>
          <p style={{ marginTop: 14 }}>{active.sierraLeone}</p>
        </div>
        <p className="ready-caption">
          Scroll to move along the 3A continuum, or choose a pathway. Reduced motion shows the three stages without the pinned runway.
        </p>
      </div>
    </div>
  );
}
