'use client';

import { useEffect, useRef, useState } from 'react';
import {
  blockchainReadinessReport as r,
  type GapStatus,
} from '@/data/reports/blockchain-readiness';
import { LuArrowLeft, LuArrowRight, LuX } from 'react-icons/lu';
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

type GapFilter = 'ALL' | GapStatus;

export function GapExplorer() {
  const [filter, setFilter] = useState<GapFilter>('ALL');
  const [position, setPosition] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const start = useRef<{ x: number; y: number } | null>(null);

  const allGaps = r.criticalGaps.gaps;
  const missingCount = allGaps.filter((g) => g.status === 'MISSING').length;
  const partialCount = allGaps.filter((g) => g.status === 'PARTIAL').length;
  const visibleGaps =
    filter === 'ALL' ? allGaps : allGaps.filter((g) => g.status === filter);

  const active = visibleGaps[position];

  function step(direction: number) {
    setPosition(index => (index + direction + visibleGaps.length) % visibleGaps.length);
    dialog.current?.scrollTo(0, 0);
  }

  const swipe = {
    onTouchStart(event: React.TouchEvent) {
      const touch = event.touches[0];
      start.current = event.touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : null;
    },
    onTouchEnd(event: React.TouchEvent) {
      if (!start.current) return;
      const touch = event.changedTouches[0];
      const dx = touch.clientX - start.current.x;
      const dy = touch.clientY - start.current.y;
      start.current = null;
      if (Math.abs(dx) < 42 || Math.abs(dx) <= Math.abs(dy)) return;
      if (!dialog.current?.open) dialog.current?.showModal();
      step(dx < 0 ? 1 : -1);
    },
  };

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
                setPosition(0);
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

        <ol className={s.statusStrip} {...swipe} aria-label="Open a policy gap">
          {visibleGaps.map((gap, i) => (
            <li key={gap.num} data-status={gap.status}>
              <button type="button" className={s.stripCell} data-status={gap.status}
                aria-haspopup="dialog" aria-label={`Gap ${gap.num}: ${gap.title} (${gap.status})`}
                title={gap.title} onClick={() => {
                  setPosition(i);
                  dialog.current?.showModal();
                }}>
                {gap.num}
              </button>
            </li>
          ))}
        </ol>
        <button className={s.readGap} onClick={() => dialog.current?.showModal()}>
          <span>{active.num} · {active.title}</span> <LuArrowRight aria-hidden="true" />
        </button>
      </div>
      <dialog ref={dialog} className={s.dialog} aria-labelledby="gap-heading" {...swipe}
        onClick={event => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
        onKeyDown={event => {
          if (event.key === 'ArrowLeft') step(-1);
          if (event.key === 'ArrowRight') step(1);
        }}>
        <div className={s.dialogBody}>
          <div className={s.dialogBar}>
            <span data-status={active.status}>Gap {active.num} · {active.status === 'PARTIAL' ? 'Partial' : 'Missing'}</span>
            <button aria-label="Close policy gap" onClick={() => dialog.current?.close()}><LuX /></button>
          </div>
          <div aria-live="polite">
            <div key={active.num}>
              <h3 id="gap-heading">{active.title}</h3>
              <p>{active.consequence}</p>
              {(active.num === '06' || active.num === '07') && (
                <details className={s.more}>
                  <summary>Why both laws matter</summary>
                  <p>{r.criticalGaps.criticalDependency}</p>
                </details>
              )}
            </div>
          </div>
          <div className={s.dialogBar}>
            <button aria-label="Previous gap" onClick={() => step(-1)}><LuArrowLeft /></button>
            {position + 1} / {visibleGaps.length}
            <button aria-label="Next gap" onClick={() => step(1)}><LuArrowRight /></button>
          </div>
        </div>
      </dialog>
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


  function setChecked(next: number[]) {
    setChecks((prev) => ({ ...prev, [activeCase.id]: next }));
  }

  function toggleCriterion(idx: number) {
    setChecked(checked.includes(idx) ? checked.filter((item) => item !== idx) : [...checked, idx]);
  }

  return (
    <div id="pilot" className={s.pilotBox}>
      <h3>Before a pilot starts</h3>
      <div className={s.pilotTabs} role="group" aria-label="Priority use case">
        {cases.map((useCase, idx) => (
          <button
            key={useCase.id}
            type="button"
            aria-pressed={selectedIndex === idx}
            onClick={() => setSelectedIndex(idx)}
          >
            <span aria-hidden="true">{['Identity', 'Wallets', 'Public payments', 'Remittances'][idx]}</span>
            <span className="sr-only">{useCase.area}</span>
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
            {checked.length === criteria.length ? 'All criteria checked' : `${criteria.length - checked.length} still to check`}
          </output>
          <details className={s.pilotBlockers}>
            <summary>Main blockers</summary>
            <p>{activeCase.mainBlockers}</p>
          </details>
        </div>

        <fieldset className={s.pilotFieldset}>
          <legend>Action 08 · Readiness checklist</legend>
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
        Illustrative only. Selections are temporary and do not constitute regulatory or NDDC approval.
      </p>
    </div>
  );
}
