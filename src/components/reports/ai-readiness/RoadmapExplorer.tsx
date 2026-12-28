'use client';

import { useMemo, useState } from 'react';
import type { HorizonId, Recommendation } from '@/data/reports/ai-readiness-diagnostic';

const HORIZONS: Array<{ id: HorizonId | 'all'; label: string }> = [
  { id: 'all', label: 'All horizons' },
  { id: 'short', label: 'Quick wins / short term' },
  { id: 'medium', label: 'Medium term' },
  { id: 'long', label: 'Long term' },
];

export function RoadmapExplorer({
  items,
  objectives,
}: {
  items: readonly Recommendation[];
  objectives: ReadonlyArray<{ num: 1 | 2 | 3 | 4; title: string }>;
}) {
  const [objective, setObjective] = useState<1 | 2 | 3 | 4 | 'all'>('all');
  const [horizon, setHorizon] = useState<HorizonId | 'all'>('all');

  const visible = useMemo(
    () =>
      items.filter(
        (item) =>
          (objective === 'all' || item.objective === objective) &&
          (horizon === 'all' || item.horizon === horizon),
      ),
    [horizon, items, objective],
  );

  return (
    <div>
      <div className="ready-chip-row" role="group" aria-label="Filter recommendations by objective">
        <button type="button" className="ready-chip" aria-pressed={objective === 'all'} onClick={() => setObjective('all')}>
          All objectives
        </button>
        {objectives.map((item) => (
          <button
            key={item.num}
            type="button"
            className="ready-chip"
            aria-pressed={objective === item.num}
            onClick={() => setObjective(item.num)}
          >
            Objective {item.num}
          </button>
        ))}
      </div>
      <div className="ready-chip-row" role="group" aria-label="Filter recommendations by horizon">
        {HORIZONS.map((item) => (
          <button
            key={item.id}
            type="button"
            className="ready-chip"
            aria-pressed={horizon === item.id}
            onClick={() => setHorizon(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>
      <p className="ready-caption" aria-live="polite">
        {visible.length} recommendation{visible.length === 1 ? '' : 's'}
        {objective !== 'all' ? ` · ${objectives.find((item) => item.num === objective)?.title}` : ''}
      </p>
      <ol className="ready-recs">
        {visible.map((item) => (
          <li key={item.id} className="ready-rec">
            <span className="ready-label">
              Objective {item.objective} · {item.area} · {item.horizon === 'short' ? 'Quick wins / short term' : item.horizon === 'medium' ? 'Medium term' : 'Long term'}
            </span>
            <span>{item.text}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
