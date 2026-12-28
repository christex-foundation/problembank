'use client';

import { useEffect, useRef, useState } from 'react';
import {
  blockchainReadinessReport as r,
  type GapStatus,
} from '@/data/reports/blockchain-readiness';
import s from './brief.module.css';

const navSections = [
  ['executive-summary', '01', 'Executive summary'],
  ['digital-foundations', '02', 'Digital foundations'],
  ['national-strategy', '03', 'National strategy'],
  ['legal-regulatory', '04', 'Legal & regulatory'],
  ['institutions', '05', 'Institutions'],
  ['delivery-enablers', '06', 'Delivery enablers'],
  ['blockchain-history', '07', 'History'],
  ['critical-gaps', '08', 'Critical gaps'],
  ['priority-use-cases', '09', 'Priority use cases'],
  ['immediate-actions', '10', 'Immediate actions'],
  ['references', '11', 'References'],
  ['glossary', '12', 'Glossary'],
] as const;

function openArchive(id: string) {
  if (id !== 'references' && id !== 'glossary') return;
  const section = document.getElementById(id);
  if (section instanceof HTMLDetailsElement) section.open = true;
}

export function ReportIndex() {
  const menu = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const dismiss = (event: Event) => {
      if (menu.current && event.target instanceof Node && !menu.current.contains(event.target)) {
        menu.current.open = false;
      }
    };
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('focusin', dismiss);
    const reveal = () => openArchive(window.location.hash.slice(1));
    reveal();
    window.addEventListener('hashchange', reveal);
    return () => {
      window.removeEventListener('hashchange', reveal);
      document.removeEventListener('pointerdown', dismiss);
      document.removeEventListener('focusin', dismiss);
    };
  }, []);

  return (
    <details ref={menu} className={s.contents} onKeyDown={(event) => {
      if (event.key === 'Escape') {
        event.currentTarget.open = false;
        event.currentTarget.querySelector('summary')?.focus();
      }
    }}>
      <summary>Contents</summary>
      <nav id="index" className={s.indexNav} aria-label="Report sections">
        <div className={s.indexNavInner}>
          {navSections.map(([id, num, label]) => (
            <a key={id} href={`#${id}`} onClick={(event) => {
              openArchive(id);
              event.currentTarget.closest('details')?.removeAttribute('open');
            }}>
              <span>{num}</span>
              {label}
            </a>
          ))}
        </div>
      </nav>
    </details>
  );
}

/* ─── Section 02 · Interactive Digital Progress Comparison (2018 vs 2025–26) ─── */

type PeriodKey = 'current' | 'baseline';

export function ProgressCompare() {
  const [period, setPeriod] = useState<PeriodKey>('current');
  const pctRows = r.digitalFoundations.progress.filter(
    (row) => typeof row.currentPct === 'number' && typeof row.baselinePct === 'number',
  );
  const milestoneRows = r.digitalFoundations.progress.filter(
    (row) => typeof row.currentPct !== 'number',
  );

  return (
    <figure className={s.progressPanel}>
      <figcaption className={s.panelEyebrow}>Digital progress</figcaption>
      <div className={s.progressHead}>
        <div>
          <p className={s.panelLead}>
            {period === 'current'
              ? 'The assessment estimates internet penetration at 21% for 2025–26, up from 13% in 2018.'
              : '2018 baseline indicators before the NIDS, NDDS, and National Payment Switch rollout.'}
          </p>
        </div>
        <div className={s.segmented} role="group" aria-label="Select baseline or current period">
          <button
            type="button"
            aria-pressed={period === 'baseline'}
            onClick={() => setPeriod('baseline')}
          >
            2018 Baseline
          </button>
          <button
            type="button"
            aria-pressed={period === 'current'}
            onClick={() => setPeriod('current')}
          >
            2025–26 Current
          </button>
        </div>
      </div>

      <div className={s.barList} aria-live="polite">
        {pctRows.map((row) => {
          const pct = period === 'current' ? row.currentPct! : row.baselinePct!;
          const display = period === 'current' ? row.current2025_26 : row.baseline2018;
          const compareNote =
            period === 'current'
              ? `Up from ${row.baseline2018} in 2018`
              : `2025–26: ${row.current2025_26}`;
          return (
            <div key={row.indicator} className={s.barRow}>
              <div className={s.barMeta}>
                <span className={s.barName}>{row.indicator}</span>
                <span className={s.barVal}>
                  <strong>{display}</strong>
                  <span className={s.barDelta}>{compareNote}</span>
                </span>
              </div>
              <div className={s.barTrack}>
                <div
                  className={s.barFill}
                  style={{ transform: `scaleX(${pct / 100})` }}
                />
                {row.targetPct && (
                  <span
                    className={s.targetTick}
                    style={{ left: `${row.targetPct}%` }}
                  >
                    <span>Target · {row.target}</span>
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <dl className={s.milestoneGrid}>
        {milestoneRows.map((row) => (
          <div key={row.indicator} className={s.milestoneCard}>
            <dt>{row.indicator}</dt>
            <dd className={s.milestoneValue}>
              {period === 'current' ? row.current2025_26 : row.baseline2018}
            </dd>
            <dd className={s.milestoneMeta}>
              {period === 'current'
                ? `2018: ${row.baseline2018}`
                : `2025–26: ${row.current2025_26}`}
              {row.target !== '—' ? ` · Target: ${row.target}` : ''}
            </dd>
          </div>
        ))}
      </dl>

      <p className={s.panelSources}>
        <span>Sources · p. 5</span> {r.digitalFoundations.progressSources}
      </p>
    </figure>
  );
}

/* ─── Section 08 · Interactive Policy Gap Explorer (Zero Scroll-Hijack) ─── */

type GapFilter = 'ALL' | GapStatus;

export function GapExplorer() {
  const [filter, setFilter] = useState<GapFilter>('ALL');
  const [activeNum, setActiveNum] = useState<string | null>(null);

  const allGaps = r.criticalGaps.gaps;
  const missingCount = allGaps.filter((g) => g.status === 'MISSING').length;
  const partialCount = allGaps.filter((g) => g.status === 'PARTIAL').length;
  const visibleGaps =
    filter === 'ALL' ? allGaps : allGaps.filter((g) => g.status === filter);

  function focusGap(num: string) {
    setActiveNum(num);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.getElementById(`gap-${num}`)?.scrollIntoView({
      behavior: reduced ? 'instant' : 'smooth',
      block: 'nearest',
    });
  }

  return (
    <div id="chapter-8" className={s.gapExplorer}>
      <div className={s.gapToolbar}>
        <div className={s.filterGroup} role="group" aria-label="Filter policy gaps by status">
          {(
            [
              ['ALL', 'All', allGaps.length],
              ['MISSING', 'Missing', missingCount],
              ['PARTIAL', 'Partial', partialCount],
            ] as const
          ).map(([key, label, count]) => (
            <button
              key={key}
              type="button"
              aria-pressed={filter === key}
              onClick={() => {
                setFilter(key);
                setActiveNum(null);
              }}
            >
              {key !== 'ALL' && (
                <i
                  aria-hidden="true"
                  className={s.swatch}
                  data-status={key}
                />
              )}
              {label} · {count}
            </button>
          ))}
        </div>

        <div className={s.statusStrip} role="group" aria-label="Jump to policy gap">
          {allGaps.map((gap) => {
            const matches = filter === 'ALL' || gap.status === filter;
            return (
              <button
                key={gap.num}
                type="button"
                className={s.stripCell}
                data-status={gap.status}
                disabled={!matches}
                aria-pressed={activeNum === gap.num}
                aria-label={`Gap ${gap.num}: ${gap.title} (${gap.status === 'MISSING' ? 'Missing' : 'Partial'})`}
                title={`${gap.num} · ${gap.title} (${gap.status})`}
                onClick={() => focusGap(gap.num)}
              >
                {gap.num}
              </button>
            );
          })}
        </div>
      </div>

      <ol className={s.gapList} aria-live="polite">
        {visibleGaps.map((gap) => (
          <li
            key={gap.num}
            id={`gap-${gap.num}`}
            className={s.gapRow}
            data-status={gap.status}
            data-active={activeNum === gap.num || undefined}
          >
            <div className={s.gapIdentity}>
              <span className={s.gapNum}>{gap.num}</span>
              <div>
                {gap.group && <span className={s.gapGroup}>{gap.group}</span>}
                <h3>{gap.title}</h3>
              </div>
            </div>
            <p className={s.gapConsequence}>{gap.consequence}</p>
            <div className={s.gapBadgeWrap}>
              <span className={s.statusBadge} data-status={gap.status}>
                {gap.status}
              </span>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

/* ─── Section 10 · Action 08 Illustrative Pre-Pilot Readiness Check ─── */

export function PilotChecklist() {
  const cases = r.priorityUseCases.cases;
  const criteria = r.immediateActions.prePilotCriteria;
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [checks, setChecks] = useState<Record<string, number[]>>({});

  const activeCase = cases[selectedIndex];
  const checked = checks[activeCase.id] ?? [];
  const remaining = criteria.filter((_, idx) => !checked.includes(idx));

  function setChecked(next: number[]) {
    setChecks((prev) => ({ ...prev, [activeCase.id]: next }));
  }

  function toggleCriterion(idx: number) {
    setChecked(checked.includes(idx) ? checked.filter((item) => item !== idx) : [...checked, idx]);
  }

  return (
    <div id="pilot" className={s.pilotBox}>
      <div className={s.pilotHeader}>
        <span className={s.panelEyebrow}>Action 08 · Pre-pilot readiness check (illustrative)</span>
        <p className={s.panelLead}>
          Select a near-term priority area and mark the six entry and exit conditions required by
          Action 08 before a pilot begins.
        </p>
      </div>

      <div className={s.pilotTabs} role="group" aria-label="Priority use case">
        {cases.map((useCase, idx) => (
          <button
            key={useCase.id}
            type="button"
            aria-pressed={selectedIndex === idx}
            onClick={() => setSelectedIndex(idx)}
          >
            {useCase.area}
          </button>
        ))}
      </div>

      <div className={s.pilotGrid}>
        <div className={s.pilotSummary}>
          <div className={s.dial}>
            <svg viewBox="0 0 120 120" aria-hidden="true">
              <circle cx="60" cy="60" r="52" />
              <circle
                cx="60"
                cy="60"
                r="52"
                pathLength="6"
                strokeDasharray="6"
                strokeDashoffset={6 - checked.length}
              />
            </svg>
            <span>{checked.length} / 6</span>
          </div>
          <output className={s.pilotVerdict}>
            {remaining.length === 0 ? 'All six criteria checked' : 'Pre-pilot requirements incomplete'}
          </output>
          <p className={s.pilotHint}>
            {remaining.length === 0
              ? 'Review the supporting evidence with the responsible authorities.'
              : `Next unchecked requirement: ${remaining[0]}.`}
          </p>
          <div className={s.pilotBlockers}>
            <span>Main blockers for {activeCase.area}</span>
            <p>{activeCase.mainBlockers}</p>
          </div>
        </div>

        <fieldset className={s.pilotFieldset}>
          <legend>Required pre-pilot conditions (Action 08)</legend>
          {criteria.map((label, idx) => (
            <label key={label} className={s.checkRow}>
              <input
                type="checkbox"
                checked={checked.includes(idx)}
                onChange={() => toggleCriterion(idx)}
              />
              <span>{label}</span>
            </label>
          ))}
          <button
            type="button"
            className={s.resetBtn}
            disabled={checked.length === 0}
            onClick={() => setChecked([])}
          >
            Reset this checklist
          </button>
        </fieldset>
      </div>

      <p className={s.pilotDisclaimer}>
        Illustrative exercise based on Section 10 (Action 08). Responses stay local in your browser
        and are not saved. Completing this checklist does not constitute regulatory or NDDC
        approval.
      </p>
    </div>
  );
}

const laws = [...r.legalRegulatory.enactedLegislation].sort((a, b) => a.year.localeCompare(b.year));
const years = [...new Set(laws.flatMap((law) => law.year.split('/')))].sort();

export function Legislation() {
  const [year, setYear] = useState('');
  const filtered = year ? laws.filter((law) => law.year.split('/').includes(year)) : laws;

  return (
    <div>
      <div className={s.years} role="group" aria-label="Filter legislation by year">
        {['', ...years].map((value) => (
          <button key={value} type="button" aria-pressed={value === year} onClick={() => setYear(value)}>
            {value || 'All years'}
          </button>
        ))}
      </div>
      <table className={s.table}>
        <thead>
          <tr>
            <th>Legislation</th>
            <th>Year</th>
            <th>Key provisions</th>
            <th>Implementing body</th>
          </tr>
        </thead>
        <tbody>
          {filtered.map((law) => (
            <tr key={law.legislation}>
              <th scope="row">{law.legislation}</th>
              <td data-label="Year" className={s.yearCol}>
                {law.year}
              </td>
              <td data-label="Key provisions">{law.keyProvisions}</td>
              <td data-label="Implementing body" className={s.bodyCol}>
                {r.institutions.list.some((inst) => inst.acronym === law.implementingBody) ? (
                  <a href={`#institution-${law.implementingBody}`}>{law.implementingBody} ↓</a>
                ) : law.implementingBody}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
