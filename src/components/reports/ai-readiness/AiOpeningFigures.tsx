'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { aiReadinessReport } from '@/data/reports/ai-readiness-diagnostic';
import styles from './AiReadiness.module.css';

const TARGETS = [
  { value: 82, format: (progress: number) => `≈${Math.round(82 * progress)}%`, bar: '82%' },
  { value: 25.1, format: (progress: number) => `${(25.1 * progress).toFixed(1)}%`, bar: '25.1%' },
  { value: 3.29, format: (progress: number) => `${(3.29 * progress).toFixed(2)}M`, bar: '100%' },
] as const;

/**
 * Animated headline figures for the centred opening.
 * The three numbers are separate indicators with different sources and
 * population bases; they are deliberately not combined into a score.
 */
export function AiOpeningFigures() {
  const ref = useRef<HTMLElement>(null);
  const [elapsed, setElapsed] = useState(1200);
  const [entered, setEntered] = useState(true);

  useEffect(() => {
    const element = ref.current;
    if (!element || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    setElapsed(0);
    setEntered(false);
    let frame = 0;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      setEntered(true);
      const start = performance.now();
      function tick(now: number) {
        setElapsed(now - start);
        if (now - start < 1150) frame = requestAnimationFrame(tick);
      }
      frame = requestAnimationFrame(tick);
    });
    observer.observe(element);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  const [coverage, internetUse, offlineAdults] = aiReadinessReport.headline;
  const figures = [
    { stat: coverage.stat, key: coverage.key, label: `${coverage.key} (2024)`, source: 'ITU via World Bank Data360 · % of population' },
    { stat: internetUse.stat, key: internetUse.key, label: `${internetUse.key} (2024)`, source: 'ITU via World Bank WDI · % of population' },
    { stat: offlineAdults.stat, key: offlineAdults.key, label: 'Adults offline inside coverage', source: 'World Bank staff calcs, Global Findex 2025 · adult base' },
  ];

  return (
    <figure ref={ref} className={styles.openingFigures} aria-label="4G coverage approximately 82 percent and internet use 25.1 percent are separate 2024 indicators. 3.29 million adults live within coverage but do not use the internet, based on Global Findex 2025.">
      <div className={styles.openingFigureGrid} data-entered={entered}>
        {figures.map((figure, index) => {
          const progress = 1 - (1 - Math.max(0, Math.min(1, (elapsed - index * 110) / 840))) ** 3;
          const target = TARGETS[index];
          return (
            <div className={styles.openingFigure} key={figure.key}>
              <strong className={styles.openingFigureValue} data-animate-value data-entered={entered}>
                <span className="sr-only">{figure.stat}</span>
                <span aria-hidden="true">{target.format(progress)}</span>
              </strong>
              <span className={styles.openingFigureLabel}>{figure.label}</span>
              <span className={styles.openingFigureBar} aria-hidden="true"><i style={{ '--target': target.bar } as CSSProperties} /></span>
              <p>{figure.source}</p>
            </div>
          );
        })}
      </div>
      <figcaption>
        Separate indicators, not one tracked group: coverage and internet use are 2024 population
        shares, while 3.29 million is an adult-level estimate from a different source (Global Findex
        2025) and population base. Another 210,000 adults live outside network coverage.
        Source: World Bank 2026, Table 1.1 and PDF p. 59 (printed p. 41), footnote 12.
      </figcaption>
    </figure>
  );
}
