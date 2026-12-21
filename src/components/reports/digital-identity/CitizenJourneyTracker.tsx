'use client';

import { useState } from 'react';
import type { JourneyStep } from '@/data/reports/digital-identity';

const routes = [
  { label: 'National ID', stops: ['Proof of identity', 'Application', 'Free number', 'Photo and fingerprints', 'Phone check', 'Ready notice', 'Collection'] },
  { label: 'Birth certificate', stops: ['Birth or lost record', 'Application', 'Fee if applicable', 'Certificate'] },
];

export function CitizenJourneyTracker({ birthJourney, nidJourney }: {
  birthJourney: readonly JourneyStep[];
  nidJourney: readonly JourneyStep[];
}) {
  const [route, setRoute] = useState(0);
  const [stop, setStop] = useState(0);
  const steps = route === 0 ? nidJourney : birthJourney;
  const current = steps[stop];
  return (
    <figure className="journey">
      <figcaption>Choose a route, then follow the stops for documents, costs and waiting times.</figcaption>
      <div className="stages" role="group" aria-label="Registration route">
        {routes.map(({ label }, i) => (
          <button key={label} aria-pressed={route === i} onClick={() => { setRoute(i); setStop(0); }}>{label}</button>
        ))}
      </div>
      <div className="rail-map">
        <ol>
          {steps.map(({ step }, i) => (
            <li key={step} data-extra={route === 0 && i > 2}>
              <button aria-pressed={i === stop} onClick={() => setStop(i)}>
                <span>{routes[route].stops[i]}</span>
              </button>
              {route === 0 && i === 2 && <span className="rail-branch">Finish with a receipt</span>}
              {route === 0 && i === 3 && <small>Optional card · 145 nLe</small>}
            </li>
          ))}
        </ol>
        <div className="stop-info" aria-live="polite">
          <span className="annotation">Stop {stop + 1} of {steps.length}</span>
          <h3>{current.title}</h3>
          <p>{current.detail}</p>
          <dl>
            <div><dt>Time</dt><dd>{current.wait}</dd></div>
            {current.cost && <div><dt>Cost</dt><dd>{current.cost}</dd></div>}
          </dl>
          {current.friction && <p>{current.friction}</p>}
          <button onClick={() => setStop((stop + 1) % steps.length)}>
            {stop === steps.length - 1 ? 'Start again' : 'Next · ' + routes[route].stops[stop + 1]} →
          </button>
        </div>
      </div>
    </figure>
  );
}
