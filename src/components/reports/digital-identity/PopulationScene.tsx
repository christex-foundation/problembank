'use client';

import { useEffect, useRef, useState } from 'react';
import { useAnchoredScrollIndex } from '../gig-economy/useAnchoredScrollIndex';

const stages = [
  ['Population', '8.79 million', 'Each figure represents one per cent of the population. The authors used the UN’s 2023 estimate of 8,791,092 people as their starting point.', 100],
  ['ID numbers', '73%', 'In 2024, the national register listed 6,423,448 numbers issued to citizens. The authors counted valid numbers after removing duplicates. About 73 people in every 100 had a number.', 73],
  ['New cards', '5%', 'The NCRA recorded 455,591 new national ID cards. That works out to about five people in every 100. Earlier cards lost their validity in January 2023. A person could keep their number without paying for a new card.', 5],
  ['Other estimate', '95%', 'The government estimated 95% enrolment in 2025 using its 2021 midterm census. This measures numbers, not cards. The two enrolment estimates use different population figures, so the gap cannot tell us how many people signed up in a year.', 95],
] as const;

export function PopulationScene() {
  const trackRef = useRef<HTMLDivElement>(null);
  const [manual, setManual] = useState(false);
  useEffect(() => {
    const query = matchMedia('(prefers-reduced-motion: reduce), (max-height: 700px), (max-width: 640px)');
    const update = () => setManual(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  const [index, select] = useAnchoredScrollIndex({ trackRef, count: stages.length, reduced: manual });
  const [label, figure, text, count] = stages[index];
  return (
    <div ref={trackRef} className="population">
      <figure className="population-stage">
        <div className="stages" role="group" aria-label="Choose a population estimate">
          {stages.map(([name], i) => (
            <button key={name} aria-pressed={i === index} onClick={() => select(i)}>{name}</button>
          ))}
        </div>
        <svg viewBox="0 0 320 360" aria-hidden="true" data-stage={index}>
          {Array.from({ length: 100 }, (_, i) => (
            <g key={i} transform={'translate(' + (16 + i % 10 * 32) + ' ' + (4 + Math.floor(i / 10) * 36) + ')'}
              className={i < count ? 'lit' : ''} style={{ transitionDelay: i * 3 + 'ms' }}>
              <circle cy="4" r="4" />
              <path d="M-8 19v-5q0-4 5-4h6q5 0 5 4v5H5v10H1V19h-2v10h-4V19Z" />
            </g>
          ))}
        </svg>
        <figcaption aria-live="polite">
          <span className="annotation">{label} · {index + 1} / 4</span>
          <span className="big-number">{figure}</span>
          <p>{text}</p>
          <button onClick={() => select((index + 1) % stages.length)}>
            {index === 3 ? 'Start again' : 'Next · ' + stages[index + 1][0]} →
          </button>
        </figcaption>
      </figure>
    </div>
  );
}
