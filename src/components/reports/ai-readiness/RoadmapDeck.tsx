'use client';

import { useMemo, useState } from 'react';
import type { HorizonId } from '@/data/reports/ai-readiness-diagnostic';
import { aiReadinessReport } from '@/data/reports/ai-readiness-diagnostic';
import { FindingDeck } from './FindingDeck';

const HORIZONS: Array<{ id: HorizonId; label: string }> = [
  { id: 'short', label: 'Short' },
  { id: 'medium', label: 'Medium' },
  { id: 'long', label: 'Long' },
];

export function RoadmapDeck() {
  const [horizon, setHorizon] = useState<HorizonId>('short');
  const [objective, setObjective] = useState<1 | 2 | 3 | 4>(1);
  const cards = useMemo(
    () =>
      aiReadinessReport.recommendations
        .filter((item) => item.horizon === horizon && item.objective === objective)
        .map((item) => ({
          id: item.id,
          kicker: `Finding · ${item.area}`,
          statement: item.text,
          note: `Objective ${item.objective} · ${horizon}-term action from Table A.`,
        })),
    [horizon, objective],
  );

  return (
    <div className="ready-roadmap">
      <div className="ready-tabs" role="tablist" aria-label="Recommendation horizon">
        {HORIZONS.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={item.id === horizon}
            className={item.id === horizon ? 'is-on' : undefined}
            onClick={() => setHorizon(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div className="ready-tabs" role="tablist" aria-label="Recommendation objective">
        {aiReadinessReport.objectives.map((item) => (
          <button
            key={item.num}
            type="button"
            role="tab"
            aria-selected={item.num === objective}
            className={item.num === objective ? 'is-on' : undefined}
            onClick={() => setObjective(item.num)}
          >
            {item.num}. {item.title}
          </button>
        ))}
      </div>
      {cards.length > 0 ? (
        <FindingDeck cards={cards} label="Roadmap actions" />
      ) : (
        <p>No actions in this horizon for the selected objective.</p>
      )}
    </div>
  );
}
