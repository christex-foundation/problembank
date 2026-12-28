'use client';

import { useState } from 'react';
import { aiReadinessReport, type PillarId } from '@/data/reports/ai-readiness-diagnostic';
import { ReadinessCircuit } from '@/components/reports/ai-readiness/ReadinessCircuit';
import '@/app/library/ai-readiness-diagnostic/readiness.css';

export function AiReadinessShelfPreview() {
  const pillars = aiReadinessReport.framework.pillars;
  const [activeId, setActiveId] = useState<PillarId>('compute');
  const active = pillars.find((pillar) => pillar.id === activeId) ?? pillars[0];

  return (
    <div
      className="ready-shell ready-shelf"
      onPointerLeave={(event) => {
        if (event.pointerType === 'mouse') setActiveId('compute');
      }}
    >
      <p className="ready-label">Trace · 4Cs+R · World Bank 2026</p>
      <ReadinessCircuit
        pillars={pillars}
        activeId={activeId}
        onActivate={setActiveId}
        mode="stat"
      />
      <p className="ready-shelf-readout" aria-live="polite">
        <strong>{active.headline}</strong> — {active.headlineNote}
      </p>
    </div>
  );
}
