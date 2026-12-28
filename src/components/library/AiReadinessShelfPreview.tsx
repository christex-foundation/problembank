'use client';

import { useState } from 'react';
import { aiReadinessReport, type PillarId } from '@/data/reports/ai-readiness-diagnostic';
import '@/app/library/ai-readiness-diagnostic/readiness.css';

export function AiReadinessShelfPreview() {
  const pillars = aiReadinessReport.framework.pillars;
  const [activeId, setActiveId] = useState<PillarId>(pillars[2]?.id ?? pillars[0].id);
  const active = pillars.find((pillar) => pillar.id === activeId) ?? pillars[0];

  return (
    <div
      className="ready-shell"
      style={{ width: '100%', background: 'transparent' }}
      onPointerLeave={(event) => {
        if (event.pointerType === 'mouse') setActiveId(pillars[2]?.id ?? pillars[0].id);
      }}
    >
      <p className="ready-label" style={{ color: '#0e6ba8' }}>
        4Cs+R · World Bank 2026
      </p>
      <div className="ready-pillars" style={{ marginTop: 12 }}>
        {pillars
          .filter((pillar) => pillar.id !== 'responsible')
          .map((pillar) => (
            <button
              key={pillar.id}
              type="button"
              className="ready-pillar"
              data-active={pillar.id === activeId}
              data-dim={activeId !== 'responsible' && pillar.id !== activeId}
              onPointerEnter={(event) => {
                if (event.pointerType === 'mouse') setActiveId(pillar.id);
              }}
              onFocus={() => setActiveId(pillar.id)}
              onClick={() => setActiveId(pillar.id)}
            >
              <span className="ready-label">{pillar.code}</span>
              <strong style={{ fontSize: '1.05rem' }}>{pillar.headline}</strong>
              <span style={{ display: 'block', marginTop: 6, fontSize: '0.8rem' }}>{pillar.name}</span>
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
