'use client';

import { createContext, useContext, useEffect, useRef, useState } from 'react';
import report from '@/data/reports/blockchain-readiness.json';
import s from './brief.module.css';

export function Progress() {
  const chart = useRef<HTMLElement>(null);
  const [period, setPeriod] = useState(1);
  useEffect(() => {
    const element = chart.current!;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    function sync() {
      const rect = element.getBoundingClientRect();
      setPeriod(reduced.matches || rect.top < innerHeight * 0.44 ? 2 : 1);
    }
    sync();
    window.addEventListener('scroll', sync, { passive: true });
    window.addEventListener('resize', sync);
    reduced.addEventListener('change', sync);
    return () => {
      window.removeEventListener('scroll', sync);
      window.removeEventListener('resize', sync);
      reduced.removeEventListener('change', sync);
    };
  }, []);
  return (
    <figure ref={chart} className={s.chart}>
      <figcaption>Access across Sierra Leone</figcaption>
      <div className={s.years}>
        <span aria-current={period === 1}>2018</span>
        <i />
        <span aria-current={period === 2}>2025–26</span>
      </div>
      <div aria-live="polite">
        {report.progress.slice(0, 2).map((row) => (
          <div key={row[0]} className={s.bar}>
            <span>{row[0]}</span>
            <span>{row[period].split(' ')[0]}</span>
            <div>
              <i style={{ width: row[period].replace('~', '').split(' ')[0] }} />
              {row[3] !== '—' && <small>50% target by 2030</small>}
            </div>
          </div>
        ))}
        {report.progress.slice(2).map((row) => (
          <p key={row[0]}>
            {row[0]} · {row[period]}
            {row[3] !== '—' && ' / target ' + row[3]}
          </p>
        ))}
      </div>
    </figure>
  );
}

const related = [3, 3, 6, 3, 3, 1, 2, 3, 6, 7, 4, 4];
export function Gaps() {
  const [filter, setFilter] = useState('All');
  const [selected, select] = useState(0);
  const reader = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = reader.current!;
    const cards = Array.from(root.querySelectorAll<HTMLElement>('article'));
    function sync() {
      const line = root.firstElementChild!.getBoundingClientRect().bottom + innerHeight * 0.17;
      const current =
        cards.filter((card) => card.getBoundingClientRect().top <= line).pop() ?? cards[0];
      select(Number(current.dataset.index));
    }
    sync();
    window.addEventListener('scroll', sync, { passive: true });
    window.addEventListener('resize', sync);
    return () => {
      window.removeEventListener('scroll', sync);
      window.removeEventListener('resize', sync);
    };
  }, [filter]);
  const indices = report.gaps.map((_, i) => i);
  const matching = (label: string) =>
    indices.filter((i) => label === 'All' || report.gaps[i][2] === label.toUpperCase());
  return (
    <div ref={reader} className={s.reader}>
      <div className={s.gapIndex}>
        <div className={s.buttons} role="group" aria-label="Framework status">
          {['All', 'Missing', 'Partial'].map((label) => (
            <button
              key={label}
              aria-pressed={filter === label}
              onClick={() => {
                setFilter(label);
                reader.current?.scrollIntoView({ block: 'start', behavior: 'instant' });
              }}
            >
              {label !== 'All' && <i aria-hidden="true" className={s.key} data-kind={label} />}
              {label} · {matching(label).length}
            </button>
          ))}
        </div>
        <div className={s.segments} role="group" aria-label="Explore policy gaps">
          {matching(filter).map((i) => (
            <button
              key={i}
              data-status={report.gaps[i][2]}
              aria-label={report.gaps[i][0] + ' · ' + report.gaps[i][2]}
              title={report.gaps[i][0]}
              aria-pressed={selected === i}
              onClick={() => {
                document
                  .getElementById('gap-' + i)
                  ?.scrollIntoView({ block: 'start', behavior: 'instant' });
              }}
            >
              {String(i + 1).padStart(2, '0')}
            </button>
          ))}
        </div>
      </div>
      {matching(filter).map((i) => {
        const [name, reason, status] = report.gaps[i];
        const action = related[i];
        return (
          <article
            id={'gap-' + i}
            key={name}
            data-index={i}
            aria-current={selected === i ? 'step' : undefined}
            className={s.finding}
          >
            <small>
              Gap {i + 1} of 12 · {status === 'MISSING' ? 'Missing framework' : 'Partial framework'}
            </small>
            <h3>{name}</h3>
            <p>{reason}</p>
            <a href={'#action-' + action}>
              Action 0{action} · {report.actions[action - 1][0]} ↓
            </a>
          </article>
        );
      })}
    </div>
  );
}

const topics = ['Identity', 'Wallets', 'Public payments', 'Remittances'];
const PilotContext = createContext<[number, (index: number) => void]>([0, () => {}]);
export function PilotProvider({ children }: { children: React.ReactNode }) {
  const state = useState(0);
  return <PilotContext.Provider value={state}>{children}</PilotContext.Provider>;
}

export function Cases() {
  const [, selectPilot] = useContext(PilotContext);
  return (
    <details>
      <summary>Requirements for the four proposals</summary>
      {report.cases.map(([area, , , blockers], i) => (
        <div key={area} className={s.caseRow}>
          <p>
            <strong>{topics[i]}.</strong> {blockers}
          </p>
          <a href="#pilot" onClick={() => selectPilot(i)}>
            Review {topics[i].toLowerCase()} ↓
          </a>
        </div>
      ))}
    </details>
  );
}

const criteria = [
  'Written go/no-go criteria',
  'Budget owner',
  'Legal basis',
  'Data-governance controls',
  'User safeguards',
  'Exit condition',
];
const paths = [
  [1, 2, 5, 8],
  [3, 5, 6, 8],
  [2, 6, 8],
  [3, 6, 8],
];
export function Pilot() {
  const [selected, select] = useContext(PilotContext);
  return (
    <div className={s.pilot}>
      <div className={s.buttons} role="group" aria-label="Pilot focus">
        {topics.map((name, i) => (
          <button key={name} aria-pressed={selected === i} onClick={() => select(i)}>
            {name}
          </button>
        ))}
      </div>
      <Checklist key={selected} selected={selected} />
    </div>
  );
}
function Checklist({ selected }: { selected: number }) {
  const [checks, setChecks] = useState<number[]>([]);

  const pending = criteria.filter((_, i) => !checks.includes(i));
  return (
    <>
      <div className={s.review}>
        <div className={s.decision}>
          <small>{topics[selected]} · Pilot decision</small>
          <div className={s.dial}>
            <svg viewBox="0 0 120 120" aria-hidden="true">
              <circle cx="60" cy="60" r="54" />
              <circle
                cx="60"
                cy="60"
                r="54"
                pathLength="6"
                strokeDasharray="6"
                strokeDashoffset={6 - checks.length}
              />
            </svg>
            <span>{checks.length} / 6</span>
          </div>
          <output>{pending.length ? 'Hold the pilot' : 'Ready for review'}</output>
          <p>
            {pending.length
              ? 'Still needed · ' + pending[0]
              : 'Confirm success, failure and shutdown conditions before deciding.'}
          </p>
        </div>
        <fieldset>
          <legend>Which conditions are documented?</legend>
          {criteria.map((name, i) => (
            <label key={name}>
              <input
                type="checkbox"
                checked={checks.includes(i)}
                onChange={(e) =>
                  setChecks(e.target.checked ? [...checks, i] : checks.filter((n) => n !== i))
                }
              />
              {name}
            </label>
          ))}
          <button disabled={!checks.length} onClick={() => setChecks([])}>
            Reset review
          </button>
        </fieldset>
      </div>
      <details>
        <summary>Policy requirements for {topics[selected].toLowerCase()}</summary>
        <p>{report.cases[selected][3]}</p>
        {paths[selected].map((i) => (
          <p key={i}>
            <a href={'#action-' + i}>{report.actions[i - 1][0]}</a>
          </p>
        ))}
      </details>
      <small>
        Changing proposals clears your answers. A completed checklist still requires formal review.
      </small>
    </>
  );
}

const stops = [
  [40, 40],
  [145, 40],
  [250, 40],
  [250, 150],
  [145, 150],
  [40, 150],
  [40, 260],
  [145, 260],
];
export function RouteMap() {
  const [active, set] = useState(0);
  useEffect(() => {
    function reveal() {
      const target = document.getElementById(location.hash.slice(1));
      if (target instanceof HTMLDetailsElement) target.open = true;
    }
    reveal();
    window.addEventListener('hashchange', reveal);
    const actions = stops.map((_, i) => document.getElementById('action-' + (i + 1))!);
    function track() {
      const next = actions.findIndex((el) => el.getBoundingClientRect().top > innerHeight * 0.52);
      set(next < 0 ? stops.length - 1 : Math.max(0, next - 1));
    }
    track();
    window.addEventListener('scroll', track, { passive: true });
    window.addEventListener('resize', track);
    return () => {
      window.removeEventListener('hashchange', reveal);
      window.removeEventListener('scroll', track);
      window.removeEventListener('resize', track);
    };
  }, []);
  return (
    <nav className={s.map} aria-label="Implementation roadmap">
      <small>Action 0{active + 1} / 08</small>
      <svg viewBox="0 0 290 300" aria-hidden="true">
        <path d="M40 40H250V150H40V260H145" stroke="#ffffff42" strokeWidth="3" fill="none" />
        <path
          d="M40 40H250V150H40V260H145"
          stroke="#ff6868"
          strokeWidth="4"
          fill="none"
          pathLength="7"
          strokeDasharray="7"
          strokeDashoffset={7 - active}
        />
      </svg>
      {stops.map(([x, y], i) => (
        <a
          key={i}
          aria-current={active === i ? 'step' : undefined}
          aria-label={report.actions[i][0]}
          href={'#action-' + (i + 1)}
          style={{ left: (x / 290) * 100 + '%', top: (y / 300) * 100 + '%' }}
        >
          0{i + 1}
        </a>
      ))}
    </nav>
  );
}
