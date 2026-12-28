'use client';

import { useState } from 'react';
import type { Pillar, PillarId } from '@/data/reports/ai-readiness-diagnostic';
import { ReadinessCircuit } from './ReadinessCircuit';

export function ReadinessLattice({ pillars }: { pillars: readonly Pillar[] }) {
  const [activeId, setActiveId] = useState<PillarId>('connectivity');
  const active = pillars.find((pillar) => pillar.id === activeId) ?? pillars[0];

  return (
    <div className="ready-infer">
      <ReadinessCircuit
        pillars={pillars}
        activeId={activeId}
        onActivate={setActiveId}
        mode="summary"
      />
      <aside className="ready-log" aria-live="polite">
        <p className="ready-label">Trace · {active.code} · {active.name}</p>
        <strong>{active.headline}</strong>
        <p className="ready-log-note">{active.headlineNote}</p>
        <p>{active.finding}</p>
      </aside>
    </div>
  );
}
