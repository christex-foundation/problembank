'use client';

import { useMemo } from 'react';
import { StippleCanvas } from './StippleCanvas';
import { mapDots } from './stipple';

export function RoadmapScene() {
  const dots = useMemo(() => (width: number, height: number) => mapDots(width, height, 2200), []);
  return (
    <>
      <StippleCanvas dots={dots} label="Stippled Sierra Leone beside the sequenced roadmap." />
      <p className="ready-pic-label">Short, medium, and long-term actions</p>
    </>
  );
}
