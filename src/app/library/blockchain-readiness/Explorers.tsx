'use client';

import { useState } from 'react';
import { blockchainReadinessReport as r } from '@/data/reports/blockchain-readiness';
import s from './explorers.module.css';

const { progress, progressSources } = r.digitalFoundations;

export function ProgressCompare() {
  const [current, setCurrent] = useState(true);
  return (
    <figure className={s.progress}>
      <div className={s.period} role="group" aria-label="Digital progress by period">
        {[false, true].map(value => (
          <button key={String(value)} aria-pressed={value === current} onClick={() => setCurrent(value)}>
            {value ? '2025–26' : '2018'}
          </button>
        ))}
      </div>
      <div className={s.gauges} aria-live="polite">
        {progress.map(row => {
          const value = current ? row.currentPct : row.baselinePct;
          if (value === undefined) return null;
          return (
            <div key={row.indicator}>
              <div className={s.gauge}>
                <svg viewBox="0 0 220 126" fill="none" aria-hidden="true">
                  {Array.from({length: 100}, (_, i) => (
                    <path key={i} d="M110 7v25" strokeWidth="2.15"
                      transform={`rotate(${-89.1 + i * 1.8} 110 110)`}
                      stroke={i < value ? 'var(--red-ink)' : 'var(--line)'}
                      style={{ transitionDelay: `${i * 4}ms` }}/>
                  ))}
                  {row.targetPct && <path d="M110 1v38" stroke="currentColor" strokeWidth="2"
                    transform={`rotate(${row.targetPct * 1.8 - 90} 110 110)`}/>}
                </svg>
                <strong>{row.indicator === 'Internet penetration' && '~'}{value}%</strong>
              </div>
              {row.indicator}
              {row.targetPct && <p>Target: {row.target}</p>}
            </div>
          );
        })}
      </div>
      <details className={s.notes}>
        <summary>All five indicators and sources</summary>
        <dl>{progress.map(row => (
          <div key={row.indicator}>
            <dt>{row.indicator}</dt>
            <dd>2018: {row.baseline2018}</dd>
            <dd>2025–26: {row.current2025_26}</dd>
            {row.target !== '—' && <dd>Target: {row.target}</dd>}
          </div>
        ))}</dl>
        <p>{progressSources} (Report p. 5)</p>
      </details>
    </figure>
  );
}
