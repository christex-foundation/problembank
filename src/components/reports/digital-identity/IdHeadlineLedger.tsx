'use client';

import { useEffect, useRef, useState } from 'react';
import './IdHeadlineLedger.css';
import type { IdHeadlineStat } from '@/data/reports/digital-identity';

export function IdHeadlineLedger({ items }: { items: readonly IdHeadlineStat[] }) {
  const ref = useRef<HTMLDListElement>(null);
  const [elapsed, setElapsed] = useState(1200);

  useEffect(() => {
    const element = ref.current;
    if (!element || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let frame = 0;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      const start = performance.now();
      function tick(now: number) {
        setElapsed(now - start);
        if (now - start < 1200) frame = requestAnimationFrame(tick);
      }
      frame = requestAnimationFrame(tick);
    });
    setElapsed(0);
    observer.observe(element);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <dl className="figures" ref={ref}>
      {items.map(({ code, stat, unit, key, note }, i) => {
        const progress = 1 - (1 - Math.max(0, Math.min(1, (elapsed - i * 110) / 840))) ** 3;
        const value = parseInt(stat, 10) * progress;
        return (
          <div key={code}>
            <dt>{key}</dt>
            <dd className="figure-value">
              <span className="sr-only">{stat}</span>
              <span aria-hidden="true">{Math.round(value)}<small>{unit}</small></span>
              <svg viewBox="0 0 60 60" aria-hidden="true">
                {unit === '%' ? (
                  <>
                    <circle cx="30" cy="30" r="25" strokeOpacity=".15" />
                    <circle cx="30" cy="30" r="25" transform="rotate(-90 30 30)" pathLength="100" strokeDasharray={value + ' 100'} />
                  </>
                ) : i === 2 ? (
                  <>
                    <rect x="5" y="7" width="32" height="39" rx="3" />
                    <rect x={5 + progress * 16} y={7 + progress * 8} width="32" height="39" rx="3" fill="var(--background)" />
                    <path d="M28 26h18m-18 8h12" opacity={progress} />
                  </>
                ) : (
                  <g transform={'translate(0 ' + (1 - progress) * 14 + ')'} opacity={progress}>
                    <rect x="3" y="12" width="54" height="36" rx="4" />
                    <circle cx="18" cy="26" r="5" /><path d="M10 40q8-13 16 0M32 25h18M32 33h12" />
                  </g>
                )}
              </svg>
            </dd>
            <dd>{note}</dd>
          </div>
        );
      })}
    </dl>
  );
}
