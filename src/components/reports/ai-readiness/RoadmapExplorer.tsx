'use client';

import { useMemo, useState } from 'react';
import type { HorizonId, Recommendation } from '@/data/reports/ai-readiness-diagnostic';

const HORIZONS: Array<{ id: HorizonId | 'all'; label: string }> = [
  { id: 'short', label: 'Quick wins / short term' },
  { id: 'medium', label: 'Medium term' },
  { id: 'long', label: 'Long term' },
  { id: 'all', label: 'All horizons' },
];

export function RoadmapExplorer({
  items,
  objectives,
}: {
  items: readonly Recommendation[];
  objectives: ReadonlyArray<{ num: 1 | 2 | 3 | 4; title: string }>;
}) {
  const [objective, setObjective] = useState<1 | 2 | 3 | 4 | 'all'>('all');
  const [horizon, setHorizon] = useState<HorizonId | 'all'>('short');

  const visible = useMemo(
    () =>
      items.filter(
        (item) =>
          (objective === 'all' || item.objective === objective) &&
          (horizon === 'all' || item.horizon === horizon),
      ),
    [horizon, items, objective],
  );

  const horizonIndex = HORIZONS.findIndex((item) => item.id === horizon);

  return (
    <div className="ready-roadmap">
      <div className="ready-objectives" role="group" aria-label="Filter recommendations by objective">
        <button
          type="button"
          className="ready-objective"
          data-active={objective === 'all'}
          aria-pressed={objective === 'all'}
          onClick={() => setObjective('all')}
        >
          <span className="ready-label">All objectives</span>
          <strong>Four goals for the national AI strategy</strong>
        </button>
        {objectives.map((item) => (
          <button
            key={item.num}
            type="button"
            className="ready-objective"
            data-active={objective === item.num}
            aria-pressed={objective === item.num}
            onPointerEnter={(event) => {
              if (event.pointerType === 'mouse') setObjective(item.num);
            }}
            onFocus={() => setObjective(item.num)}
            onClick={() => setObjective(item.num)}
          >
            <span className="ready-label">Objective {item.num}</span>
            <strong>{item.title}</strong>
          </button>
        ))}
      </div>
      <div className="ready-horizon-rail" aria-hidden="true">
        <span style={{ width: `${((horizonIndex + 1) / HORIZONS.length) * 100}%` }} />
      </div>
      <div className="ready-horizon" role="group" aria-label="Filter recommendations by horizon">
        {HORIZONS.map((item, index) => (
          <button
            key={item.id}
            type="button"
            className="ready-horizon-step"
            data-active={horizon === item.id}
            aria-pressed={horizon === item.id}
            onClick={() => setHorizon(item.id)}
          >
            <span className="ready-station-node" aria-hidden="true" />
            <span className="ready-label">{item.id === 'all' ? 'All' : `0${index + 1}`}</span>
            <strong>{item.label}</strong>
          </button>
        ))}
      </div>
      <p className="ready-caption" aria-live="polite">
        {visible.length} recommendation{visible.length === 1 ? '' : 's'}
        {objective !== 'all' ? ` · ${objectives.find((item) => item.num === objective)?.title}` : ''}
        {horizon === 'short' ? ' · executive cut of quick wins' : ''}
      </p>
      <ol className="ready-recs">
        {visible.map((item, index) => (
          <li key={item.id} className="ready-rec">
            <span className="ready-rec-index">{String(index + 1).padStart(2, '0')}</span>
            <span>
              <span className="ready-label">
                Objective {item.objective} · {item.area} · {item.horizon === 'short' ? 'Quick wins / short term' : item.horizon === 'medium' ? 'Medium term' : 'Long term'}
              </span>
              <span>{item.text}</span>
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
