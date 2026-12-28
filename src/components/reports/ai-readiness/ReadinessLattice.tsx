'use client';

import { useState } from 'react';
import type { Pillar, PillarId } from '@/data/reports/ai-readiness-diagnostic';

export function ReadinessLattice({ pillars }: { pillars: readonly Pillar[] }) {
  const [activeId, setActiveId] = useState<PillarId>('connectivity');
  const active = pillars.find((pillar) => pillar.id === activeId) ?? pillars[0];
  const fourCs = pillars.filter((pillar) => pillar.id !== 'responsible');
  const responsible = pillars.find((pillar) => pillar.id === 'responsible');

  return (
    <div className="ready-lattice">
      <div className="ready-stack" role="group" aria-label="4Cs+R framework">
        <button
          type="button"
          className="ready-use-cases-bar"
          onClick={() => setActiveId('connectivity')}
        >
          <span className="ready-label">AI use cases</span>
          <strong style={{ display: 'block', fontFamily: 'var(--display)', fontSize: '1.15rem' }}>
            High-impact applications for local needs
          </strong>
        </button>
        <div className="ready-pillars">
          {fourCs.map((pillar) => {
            const selected = pillar.id === activeId;
            return (
              <button
                key={pillar.id}
                type="button"
                className="ready-pillar"
                data-active={selected}
                data-dim={activeId !== 'responsible' && !selected}
                aria-pressed={selected}
                onPointerEnter={(event) => {
                  if (event.pointerType === 'mouse') setActiveId(pillar.id);
                }}
                onFocus={() => setActiveId(pillar.id)}
                onClick={() => setActiveId(pillar.id)}
              >
                <span className="ready-label">{pillar.code}</span>
                <strong>{pillar.name}</strong>
                <span style={{ display: 'block', marginTop: 8, fontSize: '0.88rem', lineHeight: 1.35 }}>
                  {pillar.summary}
                </span>
              </button>
            );
          })}
        </div>
        {responsible && (
          <button
            type="button"
            className="ready-gov-bar"
            data-active={activeId === 'responsible'}
            data-dim={activeId !== 'responsible'}
            aria-pressed={activeId === 'responsible'}
            onPointerEnter={(event) => {
              if (event.pointerType === 'mouse') setActiveId('responsible');
            }}
            onFocus={() => setActiveId('responsible')}
            onClick={() => setActiveId('responsible')}
          >
            <span className="ready-label">Responsible AI</span>
            <strong style={{ display: 'block', fontFamily: 'var(--display)', fontSize: '1.15rem' }}>
              Coordination and responsible AI governance
            </strong>
          </button>
        )}
      </div>
      <aside className="ready-panel ready-readout" aria-live="polite">
        <div>
          <p className="ready-label">{active.code} · {active.name}</p>
          <strong>{active.headline}</strong>
          <p style={{ marginTop: 8 }}>{active.headlineNote}</p>
        </div>
        <p style={{ marginTop: 18 }}>{active.finding}</p>
      </aside>
    </div>
  );
}
