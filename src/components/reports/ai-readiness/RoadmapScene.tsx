'use client';

import { useMemo } from 'react';
import { aiReadinessReport } from '@/data/reports/ai-readiness-diagnostic';
import { StippleCanvas } from './StippleCanvas';
import { roadmapScene } from './stipple';

const OBJECTIVES = [1, 2, 3, 4] as const;

export function RoadmapScene() {
  const counts = useMemo(
    () =>
      OBJECTIVES.map((objective) => {
        const rows = aiReadinessReport.recommendations.filter((item) => item.objective === objective);
        return {
          short: rows.filter((item) => item.horizon === 'short').length,
          medium: rows.filter((item) => item.horizon === 'medium').length,
          long: rows.filter((item) => item.horizon === 'long').length,
        };
      }),
    [],
  );
  const dots = useMemo(
    () => (width: number, height: number) => roadmapScene(width, height, counts),
    [counts],
  );
  return (
    <>
      <StippleCanvas
        dots={dots}
        label="Stippled sequence of short, medium, and long-term actions across the four roadmap objectives."
      />
      <div className="ready-roadmap-legend" aria-hidden="true">
        <span>Short</span>
        <span>Medium</span>
        <span>Long</span>
      </div>
      <ol className="ready-roadmap-objectives">
        <li>1 · Legal and institutional</li>
        <li>2 · Data systems</li>
        <li>3 · Infrastructure</li>
        <li>4 · Skills and ecosystem</li>
      </ol>
      <p className="ready-pic-label">Action counts from Table A, sequenced from short to long term</p>
    </>
  );
}
