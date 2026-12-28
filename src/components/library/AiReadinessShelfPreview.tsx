'use client';

import { useState } from 'react';
import { aiReadinessReport, type PillarId } from '@/data/reports/ai-readiness-diagnostic';
import '@/app/library/ai-readiness-diagnostic/readiness.css';

const ORDER: PillarId[] = ['context', 'connectivity', 'compute', 'competency'];

export function AiReadinessShelfPreview() {
  const pillars = aiReadinessReport.framework.pillars;
  const [activeId, setActiveId] = useState<PillarId>('compute');
  const active = pillars.find((pillar) => pillar.id === activeId) ?? pillars[0];
  const fourCs = ORDER.map((id) => pillars.find((pillar) => pillar.id === id)).filter(
    (pillar): pillar is (typeof pillars)[number] => Boolean(pillar),
  );

  return (
    <div
      className="ready-shell"
      style={{ width: '100%', background: 'transparent' }}
      onPointerLeave={(event) => {
        if (event.pointerType === 'mouse') setActiveId('compute');
      }}
    >
      <p className="ready-label" style={{ color: 'var(--ready-wb-navy)' }}>
        4Cs+R · World Bank 2026
      </p>
      <div className="ready-infer-nodes" style={{ marginTop: 12 }}>
        {fourCs.map((pillar) => (
          <button
            key={pillar.id}
            type="button"
            className="ready-infer-node"
            data-active={pillar.id === activeId}
            onPointerEnter={(event) => {
              if (event.pointerType === 'mouse') setActiveId(pillar.id);
            }}
            onFocus={() => setActiveId(pillar.id)}
            onClick={() => setActiveId(pillar.id)}
          >
            <span className="ready-label">{pillar.code}</span>
            <strong>{pillar.headline}</strong>
            <span>{pillar.name}</span>
          </button>
        ))}
      </div>
      <button
        type="button"
        className="ready-gov-bar"
        style={{ width: '100%', marginTop: 8 }}
        data-active={activeId === 'responsible'}
        onPointerEnter={(event) => {
          if (event.pointerType === 'mouse') setActiveId('responsible');
        }}
        onFocus={() => setActiveId('responsible')}
        onClick={() => setActiveId('responsible')}
      >
        Responsible AI · drafted, not yet enacted
      </button>
      <p style={{ marginTop: 12, fontSize: '0.92rem', lineHeight: 1.45 }} aria-live="polite">
        <strong>{active.headline}</strong> — {active.headlineNote}
      </p>
    </div>
  );
}
