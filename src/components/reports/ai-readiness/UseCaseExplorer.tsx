'use client';

import { useState } from 'react';
import type { PillarId, UseCase } from '@/data/reports/ai-readiness-diagnostic';

const PILLAR_LABEL: Record<PillarId, string> = {
  responsible: 'Responsible AI',
  context: 'Context',
  connectivity: 'Connectivity',
  compute: 'Compute',
  competency: 'Competency',
};

export function UseCaseExplorer({ cases }: { cases: readonly UseCase[] }) {
  const [activeId, setActiveId] = useState(cases[0]?.id ?? '');
  const active = cases.find((item) => item.id === activeId) ?? cases[0];

  return (
    <div>
      <div className="ready-usecase-grid">
        {cases.map((item) => (
          <button
            key={item.id}
            type="button"
            className="ready-path-card"
            data-active={item.id === active.id}
            onClick={() => setActiveId(item.id)}
          >
            <span className="ready-label">{item.sector}</span>
            <strong style={{ display: 'block', marginTop: 8 }}>{item.title}</strong>
            <span>{item.basedOn}</span>
          </button>
        ))}
      </div>
      {active && (
        <div className="ready-panel" style={{ marginTop: 16 }} aria-live="polite">
          <p className="ready-label">Readiness requirements · Table 2.3</p>
          <h3 style={{ margin: '8px 0 12px' }}>{active.title}</h3>
          <p>{active.summary}</p>
          <div style={{ marginTop: 16 }}>
            {(Object.keys(PILLAR_LABEL) as PillarId[]).map((pillar) => (
              <div key={pillar} className="ready-req">
                <span>{PILLAR_LABEL[pillar]}</span>
                <strong>{active.requirements[pillar]}</strong>
              </div>
            ))}
          </div>
          <p style={{ marginTop: 16 }}>{active.lesson}</p>
        </div>
      )}
    </div>
  );
}
