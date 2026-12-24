'use client';

import { useEffect, useRef, useState } from 'react';
import styles from './AiReadiness.module.css';

const THEMES = ['Rules', 'Records', 'Staff', 'Access'] as const;

export type Dependency = {
  theme: typeof THEMES[number];
  action: string;
  outcomes: readonly string[];
  result: string;
};

export function AiDependencyMap({ dependencies }: { dependencies: readonly Dependency[] }) {
  const figureRef = useRef<HTMLElement>(null);
  const [selected, setSelected] = useState<Dependency>(() => dependencies.find((item) => item.theme === THEMES[0])!);
  const [traceKey, setTraceKey] = useState(0);
  const [manual, setManual] = useState(false);
  const [guidedActive, setGuidedActive] = useState(false);

  // Replay the trace whenever the selected chain changes (scroll or keyboard).
  // Reduced motion suppresses the animation in CSS.
  useEffect(() => {
    setTraceKey((key) => key + 1);
  }, [selected]);

  // Demonstrate one dependency chain per theme automatically as readers scroll,
  // unless the reader has taken manual control.
  useEffect(() => {
    const figure = figureRef.current;
    if (!figure || manual) {
      setGuidedActive(false);
      return;
    }
    setGuidedActive(true);

    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = figure.getBoundingClientRect();
      const progress = Math.min(1, Math.max(0, (window.innerHeight * 0.75 - rect.top) / Math.max(1, rect.height)));
      const theme = THEMES[Math.min(THEMES.length - 1, Math.floor(progress * THEMES.length))];
      setSelected((previous) => previous.theme === theme ? previous : dependencies.find((item) => item.theme === theme) ?? previous);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      cancelAnimationFrame(frame);
    };
  }, [dependencies, manual]);

  const actions = dependencies.filter(({ theme }) => theme === selected.theme);
  const start = (actions.indexOf(selected) + 0.5) * 100 / actions.length;
  const routes = selected.outcomes.map((_, index) => {
    const end = (index + 0.5) * 100 / selected.outcomes.length;
    return `M0 ${start} C47 ${start} 53 ${end} 100 ${end}`;
  });

  function select(item: Dependency) {
    setManual(true);
    setSelected(item);
  }

  return (
    <figure ref={figureRef} className={styles.dependencyMap} aria-labelledby="dependency-map-caption">
      <figcaption id="dependency-map-caption">Dependency map</figcaption>
      <div className={styles.dependencyFilters} role="group" aria-label="Dependency theme">
        {THEMES.map((theme) => (
          <button key={theme} type="button" aria-pressed={theme === selected.theme}
            onClick={(event) => {
              if (theme !== selected.theme) select(dependencies.find((item) => item.theme === theme)!);
            }}>
            {theme}
          </button>
        ))}
        {manual && (
          <button type="button" className={styles.dependencyResume} onClick={() => setManual(false)}>
            Resume guided sequence
          </button>
        )}
      </div>

      <p className={styles.dependencyMode}>
        {guidedActive
          ? 'Follow one chain per theme as you scroll, or choose any prerequisite below.'
          : 'Manual selection — choose any theme and prerequisite.'}
      </p>

      <div className={styles.dependencyStage}>
        <p className={styles.dependencyActionLabel} id="dependency-action-label">Prerequisite</p>
        <div className={styles.dependencyActions} role="group" aria-labelledby="dependency-action-label">
          {actions.map((item) => (
            <button key={item.action} type="button" aria-pressed={item === selected}
              onClick={() => select(item)}>
              {item.action}
            </button>
          ))}
        </div>

        <div className={styles.dependencyRoutes} aria-hidden="true">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" focusable="false">
            {routes.map((route) => <path key={route} d={route} vectorEffect="non-scaling-stroke" />)}
            {traceKey > 0 && (
              <g key={traceKey} className={styles.dependencyTrace}>
                {routes.map((route) => <path key={route} d={route} vectorEffect="non-scaling-stroke" />)}
              </g>
            )}
          </svg>
        </div>

        <div className={styles.dependencyResult} aria-live="polite" aria-atomic="true">
          <p className={styles.dependencyOutcomeLabel}>What depends on it</p>
          <ul className={styles.dependencyOutcomes}>
            {selected.outcomes.map((outcome) => <li key={outcome}>{outcome}</li>)}
          </ul>
          <div className={styles.dependencyReason}>
            <strong>Why it matters</strong>
            <p>{selected.result}</p>
          </div>
        </div>
      </div>
    </figure>
  );
}
