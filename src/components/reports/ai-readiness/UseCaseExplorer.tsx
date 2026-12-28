'use client';

import { useState } from 'react';
import type { PillarId, ReadinessLevel, UseCase } from '@/data/reports/ai-readiness-diagnostic';

const PILLAR_LABEL: Record<PillarId, string> = {
  responsible: 'Responsible AI',
  context: 'Context',
  connectivity: 'Connectivity',
  compute: 'Compute',
  competency: 'Competency',
};

const LEVEL_WIDTH: Record<ReadinessLevel, string> = {
  Low: '28%',
  'Low/Med': '46%',
  Med: '68%',
  High: '92%',
};

const PILLARS = Object.keys(PILLAR_LABEL) as PillarId[];

export function UseCaseExplorer({ cases }: { cases: readonly UseCase[] }) {
  const [activeId, setActiveId] = useState(cases[0]?.id ?? '');
  const active = cases.find((item) => item.id === activeId) ?? cases[0];

  return (
    <div>
      <div className="ready-usecase-grid">
        {cases.map((item, index) => (
          <button
            key={item.id}
            type="button"
            className="ready-ticket"
            data-active={item.id === active.id}
            onPointerEnter={(event) => {
              if (event.pointerType === 'mouse') setActiveId(item.id);
            }}
            onFocus={() => setActiveId(item.id)}
            onClick={() => setActiveId(item.id)}
          >
            <span className="ready-label">Job {String(index + 1).padStart(2, '0')} · {item.sector}</span>
            <strong>{item.title}</strong>
            <span>{item.basedOn}</span>
            <span className="ready-spectrum-mini" aria-hidden="true">
              {PILLARS.map((pillar) => (
                <i
                  key={pillar}
                  data-level={item.requirements[pillar]}
                  title={`${PILLAR_LABEL[pillar]}: ${item.requirements[pillar]}`}
                />
              ))}
            </span>
          </button>
        ))}
      </div>
      {active && (
        <div className="ready-log ready-req-board" aria-live="polite">
          <p className="ready-label">Readiness requirements · Table 2.3</p>
          <h3>{active.title}</h3>
          <p>{active.summary}</p>
          <div className="ready-req-list">
            {PILLARS.map((pillar) => (
              <div
                key={pillar}
                className="ready-req"
                data-hot={active.requirements[pillar] === 'High' || active.requirements[pillar] === 'Med'}
              >
                <span>{PILLAR_LABEL[pillar]}</span>
                <span className="ready-meter" data-tone={active.requirements[pillar] === 'High' ? 'gap' : 'cover'}>
                  <span style={{ width: LEVEL_WIDTH[active.requirements[pillar]] }} />
                </span>
                <strong>{active.requirements[pillar]}</strong>
              </div>
            ))}
          </div>
          <p>{active.lesson}</p>
        </div>
      )}
    </div>
  );
}
