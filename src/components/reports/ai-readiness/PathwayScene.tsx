'use client';

import { useEffect, useRef, useState } from 'react';
import type { Pathway } from '@/data/reports/ai-readiness-diagnostic';
import { useAnchoredScrollIndex } from '@/components/reports/gig-economy/useAnchoredScrollIndex';
import { usePrefersReducedMotion } from './usePrefersReducedMotion';

export function PathwayScene({ pathways }: { pathways: readonly Pathway[] }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();
  const [pinned, setPinned] = useState(false);
  useEffect(() => {
    const media = window.matchMedia('(min-width: 800px)');
    const sync = () => setPinned(media.matches);
    sync();
    media.addEventListener('change', sync);
    return () => media.removeEventListener('change', sync);
  }, []);
  const [activeIdx, selectIndex] = useAnchoredScrollIndex({
    trackRef,
    count: pathways.length,
    reduced: reduced || !pinned,
  });
  const active = pathways[activeIdx] ?? pathways[0];
  const progress = ((activeIdx + 0.5) / Math.max(1, pathways.length)) * 100;

  return (
    <div ref={trackRef} className="ready-path-track">
      <div className="ready-path-pin">
        <p className="ready-label">Figure 2.1 · Adopt, Adapt, Advance</p>
        <div className="ready-pipeline" aria-hidden="true">
          <span className="ready-pipeline-rail" />
          <span className="ready-pipeline-token" style={{ left: `${progress}%` }} />
        </div>
        <div className="ready-path-steps" role="tablist" aria-label="AI engagement pathways">
          {pathways.map((pathway, index) => (
            <button
              key={pathway.id}
              type="button"
              role="tab"
              aria-selected={index === activeIdx}
              className="ready-station"
              data-active={index === activeIdx}
              data-passed={index < activeIdx}
              onClick={() => selectIndex(index)}
            >
              <span className="ready-station-node" aria-hidden="true" />
              <span className="ready-label">{pathway.step} · {pathway.cost}</span>
              <strong>{pathway.name}</strong>
              <span>{pathway.verb}</span>
            </button>
          ))}
        </div>
        <div className="ready-log" aria-live="polite">
          <p className="ready-label">{active.skills}</p>
          <ul className="ready-need-list">
            {active.needs.map((need) => (
              <li key={need}>{need}</li>
            ))}
          </ul>
          <p>{active.sierraLeone}</p>
        </div>
        <p className="ready-caption">
          Scroll to move along the 3A continuum, or choose a pathway. Reduced motion shows the three stages without the pinned runway.
        </p>
      </div>
    </div>
  );
}
