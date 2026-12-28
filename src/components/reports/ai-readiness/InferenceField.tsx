'use client';

import { useState } from 'react';
import type { Pillar, PillarId } from '@/data/reports/ai-readiness-diagnostic';

const ORDER: PillarId[] = ['context', 'connectivity', 'compute', 'competency'];
const TOKEN_COUNT = 96;

export function InferenceField({ pillars }: { pillars: readonly Pillar[] }) {
  const [activeId, setActiveId] = useState<PillarId>('connectivity');
  const active = pillars.find((pillar) => pillar.id === activeId) ?? pillars[0];
  const fourCs = ORDER.map((id) => pillars.find((pillar) => pillar.id === id)).filter(
    (pillar): pillar is Pillar => Boolean(pillar),
  );
  const responsible = pillars.find((pillar) => pillar.id === 'responsible');
  const activeIndex = Math.max(0, ORDER.indexOf(activeId === 'responsible' ? 'connectivity' : activeId));

  const activate = (id: PillarId) => setActiveId(id);

  return (
    <div className="ready-infer">
      <div className="ready-field">
        <div className="ready-token-grid" aria-hidden="true">
          {Array.from({ length: TOKEN_COUNT }, (_, index) => {
            const column = index % 16;
            const band = Math.floor(column / 4);
            const lit = activeId === 'responsible' ? index % 5 === 0 : band === activeIndex;
            return <span key={index} className="ready-token-dot" data-on={lit ? 'true' : undefined} />;
          })}
        </div>
        <div className="ready-infer-stage">
          <button
            type="button"
            className="ready-use-cases-bar"
            onClick={() => activate('connectivity')}
          >
            <span className="ready-label">Output</span>
            <strong>AI use cases</strong>
          </button>
          <div className="ready-infer-traces" aria-hidden="true">
            {fourCs.map((pillar, index) => (
              <span key={pillar.id} className="ready-infer-trace" data-active={activeId === pillar.id || (activeId === 'responsible' && index === 1)} />
            ))}
          </div>
          <div className="ready-infer-nodes" role="group" aria-label="4Cs pillars">
            {fourCs.map((pillar) => {
              const selected = activeId === pillar.id;
              return (
                <button
                  key={pillar.id}
                  type="button"
                  className="ready-infer-node"
                  data-active={selected}
                  aria-pressed={selected}
                  aria-label={`${pillar.name}: ${pillar.headline}`}
                  onPointerEnter={(event) => {
                    if (event.pointerType === 'mouse') activate(pillar.id);
                  }}
                  onFocus={() => activate(pillar.id)}
                  onClick={() => activate(pillar.id)}
                >
                  <span className="ready-label">{pillar.code}</span>
                  <strong>{pillar.headline}</strong>
                  <span>{pillar.name}</span>
                </button>
              );
            })}
          </div>
          {responsible && (
            <button
              type="button"
              className="ready-gov-bar"
              data-active={activeId === 'responsible'}
              aria-pressed={activeId === 'responsible'}
              aria-label="Responsible AI"
              onPointerEnter={(event) => {
                if (event.pointerType === 'mouse') activate('responsible');
              }}
              onFocus={() => activate('responsible')}
              onClick={() => activate('responsible')}
            >
              <span className="ready-label">Base layer · {responsible.code}</span>
              <strong>Responsible AI · drafted, not yet enacted</strong>
            </button>
          )}
        </div>
      </div>
      <aside className="ready-panel ready-readout" aria-live="polite">
        <div>
          <p className="ready-label">{active.code} · {active.name}</p>
          <strong>{active.headline}</strong>
          <p style={{ marginTop: 8 }}>{active.headlineNote}</p>
        </div>
        <p>{active.finding}</p>
      </aside>
    </div>
  );
}
