'use client';

import { useEffect, useRef, useState } from 'react';
import { useAnchoredScrollIndex } from '@/components/reports/gig-economy/useAnchoredScrollIndex';
import { usePrefersReducedMotion } from './usePrefersReducedMotion';

const STAGES = [
  {
    id: 'cover',
    label: '4G coverage',
    value: '82%',
    lit: 82,
    tone: 'cover' as const,
    body: '4G coverage reaches approximately 82 percent of Sierra Leone’s population. Roughly 18 percent, disproportionately in rural and remote areas, remains outside coverage.',
  },
  {
    id: 'use',
    label: 'Internet use',
    value: '25%',
    lit: 25,
    tone: 'use' as const,
    body: 'Only 25 percent of individuals used the internet in 2024. Figure 5.1 reports 25.1 percent. Coverage alone does not translate into use.',
  },
  {
    id: 'power',
    label: 'Electricity',
    value: '36%',
    lit: 36,
    tone: 'power' as const,
    body: 'Only 36 percent of the population has access to electricity. Reliable power underpins devices, towers, and the data centers AI access depends on.',
  },
  {
    id: 'adults',
    label: 'Covered but offline',
    value: '3.29 million',
    lit: null,
    tone: 'use' as const,
    body: 'An estimated 210,000 adults remain outside network coverage, while approximately 3.29 million adults live within covered areas but do not use the internet. These adult figures use a different source from the 4G coverage rate.',
  },
] as const;

export function UsageField() {
  const trackRef = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();
  const [pinned, setPinned] = useState(false);
  useEffect(() => {
    const media = window.matchMedia('(min-width: 800px)');
    const sync = () => setPinned(media.matches);
    sync();
    media.addEventListener('change', sync);
    return () => media.removeEventListener('change', sync);
  }, []);
  const [activeIdx, selectIndex] = useAnchoredScrollIndex({
    trackRef,
    count: STAGES.length,
    reduced: reduced || !pinned,
  });
  const stage = STAGES[activeIdx] ?? STAGES[0];
  const showGap = stage.id === 'use' || stage.id === 'adults';

  return (
    <div ref={trackRef} className="ready-gap-track">
      <div className="ready-gap-pin">
        <div className="ready-tensor-head">
          <p className="ready-label">Population tensor · 100 people</p>
          <div className="ready-gap-compare" aria-hidden="true">
            <div>
              <span>4G coverage</span>
              <strong>82%</strong>
              <div className="ready-meter" data-tone="cover"><span style={{ width: '82%' }} /></div>
            </div>
            <div>
              <span>Internet use</span>
              <strong>25%</strong>
              <div className="ready-meter" data-tone="gap"><span style={{ width: '25%' }} /></div>
            </div>
          </div>
        </div>
        <div className="ready-chip-row" role="tablist" aria-label="Connectivity stages">
          {STAGES.map((item, index) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              className="ready-chip"
              aria-pressed={index === activeIdx}
              aria-selected={index === activeIdx}
              onClick={() => selectIndex(index)}
            >
              {item.label}
            </button>
          ))}
        </div>
        <div className="ready-split">
          <div className="ready-tensor">
            <div className="ready-scan" aria-hidden="true" />
            {stage.lit === null ? (
              <div className="ready-adults">
                <p className="ready-label">Adults, different source</p>
                <p className="ready-adults-value">{stage.value}</p>
                <p>live in covered areas and do not use the internet</p>
                <p className="ready-caption">210,000 adults remain outside network coverage.</p>
              </div>
            ) : (
              <div
                key={stage.id}
                className="ready-cells"
                role="img"
                aria-label={
                  showGap
                    ? '82 of 100 people have 4G coverage; 25 of 100 use the internet.'
                    : `${stage.lit} of 100 people marked for ${stage.label.toLowerCase()}.`
                }
              >
                {Array.from({ length: 100 }, (_, index) => {
                  const covered = index < 82;
                  const used = index < 25;
                  const powered = index < 36;
                  const on =
                    stage.id === 'cover'
                      ? covered
                        ? 'cover'
                        : undefined
                      : stage.id === 'power'
                        ? powered
                          ? 'power'
                          : undefined
                        : used
                          ? 'use'
                          : undefined;
                  return (
                    <span
                      key={index}
                      className="ready-cell"
                      style={{ ['--i' as string]: index }}
                      data-cover={showGap && covered ? 'true' : undefined}
                      data-on={on}
                    />
                  );
                })}
              </div>
            )}
          </div>
          <aside className="ready-log" aria-live="polite">
            <p className="ready-label">{stage.label}</p>
            <strong>{stage.value}</strong>
            {stage.lit !== null && (
              <div className="ready-meter" data-tone={stage.tone === 'use' ? 'gap' : stage.tone} aria-hidden="true">
                <span style={{ width: `${stage.lit}%` }} />
              </div>
            )}
            <p>{stage.body}</p>
          </aside>
        </div>
        <p className="ready-caption">
          Each cell is one percent of the population for the coverage, use, and electricity rates. On the internet-use layer, cyan outlines mark 4G coverage and oxblood cells mark use. Scroll to change the layer, or choose a stage.
        </p>
      </div>
    </div>
  );
}
