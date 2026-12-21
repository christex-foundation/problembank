'use client';

import { useState } from 'react';
import { ScrollGuide } from './ScrollGuide';
import type { JourneyStep } from '@/data/reports/digital-identity';

const routes = [
  { label: 'National ID', stops: ['Proof of identity', 'Application', 'Free number', 'Photo and fingerprints', 'Phone check', 'Ready notice', 'Collection'] },
  { label: 'Birth certificate', stops: ['Birth or lost record', 'Application', 'Fee if applicable', 'Certificate'] },
];

export function CitizenJourneyTracker({ birthJourney, nidJourney }: {
  birthJourney: readonly JourneyStep[];
  nidJourney: readonly JourneyStep[];
}) {
  const [index, select] = useState(0);
  const route = index < nidJourney.length ? 0 : 1;
  const stop = route ? index - nidJourney.length : index;
  const setStop = (position: number) => select(position + (route ? nidJourney.length : 0));
  const steps = route === 0 ? nidJourney : birthJourney;
  const current = steps[stop];
  return (
    <figure className="journey">
      <figcaption>Follow both routes or select a stop. For national ID, you can stop at the free receipt or pay 145 nLe for a card.</figcaption>
      <ScrollGuide count={nidJourney.length + birthJourney.length} onStep={select}>
        <div className="stages" role="group" aria-label="Registration route">
          {routes.map(({ label }, i) => (
            <button key={label} aria-pressed={route === i} onClick={() => select(i ? nidJourney.length : 0)}>{label}</button>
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
          <div className="stop-info">
            <span className="annotation">{routes[route].label} · Stop {stop + 1} of {steps.length}</span>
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
      </ScrollGuide>
    </figure>
  );
}
