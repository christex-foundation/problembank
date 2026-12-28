'use client';

import type { Pillar, PillarId } from '@/data/reports/ai-readiness-diagnostic';

const ORDER: PillarId[] = ['context', 'connectivity', 'compute', 'competency'];

export function ReadinessCircuit({
  pillars,
  activeId,
  onActivate,
  mode,
}: {
  pillars: readonly Pillar[];
  activeId: PillarId;
  onActivate: (id: PillarId) => void;
  mode: 'stat' | 'summary';
}) {
  const fourCs = ORDER.map((id) => pillars.find((pillar) => pillar.id === id)).filter(
    (pillar): pillar is Pillar => Boolean(pillar),
  );
  const responsible = pillars.find((pillar) => pillar.id === 'responsible');
  const activeIndex = Math.max(0, ORDER.indexOf(activeId === 'responsible' ? 'connectivity' : activeId));

  return (
    <div className="ready-circuit" data-active={activeId}>
      <button
        type="button"
        className="ready-bus"
        data-kind="out"
        data-active={activeId !== 'responsible'}
        onClick={() => onActivate('connectivity')}
      >
        <span className="ready-label">Output register</span>
        <strong>AI use cases</strong>
      </button>

      <div className="ready-spine" aria-hidden="true">
        <span className="ready-spine-rail" />
        {fourCs.map((pillar, index) => (
          <span
            key={pillar.id}
            className="ready-drop"
            data-active={activeId === pillar.id || (activeId === 'responsible' && index === activeIndex)}
          />
        ))}
      </div>

      <div className="ready-registers" role="group" aria-label="4Cs pillars">
        {fourCs.map((pillar) => {
          const selected = activeId === pillar.id;
          return (
            <button
              key={pillar.id}
              type="button"
              className="ready-register"
              data-active={selected}
              aria-pressed={selected}
              aria-label={`${pillar.name}: ${pillar.headline}`}
              onPointerEnter={(event) => {
                if (event.pointerType === 'mouse') onActivate(pillar.id);
              }}
              onFocus={() => onActivate(pillar.id)}
              onClick={() => onActivate(pillar.id)}
            >
              <span className="ready-label">{pillar.code}</span>
              <strong>{mode === 'stat' ? pillar.headline : pillar.name}</strong>
              <span>{mode === 'stat' ? pillar.name : pillar.summary}</span>
            </button>
          );
        })}
      </div>

      <div className="ready-spine ready-spine-base" aria-hidden="true">
        <span className="ready-spine-rail" />
        {fourCs.map((pillar) => (
          <span
            key={pillar.id}
            className="ready-drop"
            data-active={activeId === 'responsible' || activeId === pillar.id}
          />
        ))}
      </div>

      {responsible && (
        <button
          type="button"
          className="ready-bus"
          data-kind="base"
          data-active={activeId === 'responsible'}
          aria-pressed={activeId === 'responsible'}
          aria-label="Responsible AI"
          onPointerEnter={(event) => {
            if (event.pointerType === 'mouse') onActivate('responsible');
          }}
          onFocus={() => onActivate('responsible')}
          onClick={() => onActivate('responsible')}
        >
          <span className="ready-label">Base layer · {responsible.code}</span>
          <strong>Responsible AI · drafted, not yet enacted</strong>
        </button>
      )}
    </div>
  );
}
