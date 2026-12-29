'use client';

import { useMemo } from 'react';
import { type HorizonId } from '@/data/reports/ai-readiness-diagnostic';
import { roadmapPlace } from './lineart';
import { MorphCanvas } from './MorphCanvas';
import { StippleCanvas } from './StippleCanvas';

export function RoadmapScene({
  horizon = 'short',
  morph = true,
}: {
  horizon?: HorizonId;
  morph?: boolean;
}) {
  const dots = useMemo(
    () => (width: number, height: number) => roadmapPlace(width, height, horizon),
    [horizon],
  );
  return (
    <>
      {morph ? (
        <MorphCanvas
          dots={dots}
          sceneKey={horizon}
          label={`The same stippled place growing through ${horizon}-term work.`}
        />
      ) : (
        <StippleCanvas
          dots={dots}
          label={`The same stippled place growing through ${horizon}-term work.`}
        />
      )}
      <p className="ready-pic-label">
        {horizon === 'short' ? 'Quick wins' : horizon === 'medium' ? 'Medium-term capacity' : 'Long-term capacity'}
      </p>
    </>
  );
}
