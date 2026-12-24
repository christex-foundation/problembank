'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import report from '@/data/reports/blockchain-readiness.json';
import s from './brief.module.css';

export function Contents({ titles }: { titles: string[] }) {
  const [current, setCurrent] = useState(0);
  useEffect(() => {
    const chapters = Array.from(document.querySelectorAll('section[id^="chapter-"]'));
    function update() {
      setCurrent(
        chapters.filter((el) => el.getBoundingClientRect().top < window.innerHeight * 0.4).length,
      );
    }
    function reveal() {
      const target = document.getElementById(location.hash.slice(1));
      if (target instanceof HTMLDetailsElement) target.open = true;
    }
    reveal();
    window.addEventListener('hashchange', reveal);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => {
      window.removeEventListener('hashchange', reveal);
      window.removeEventListener('scroll', update);
    };
  }, []);
  return (
    <nav className={s.nav} aria-label="Report contents">
      <select
        aria-label="Jump to section"
        value={current}
        onChange={(e) => {
          const id = e.target.value === '0' ? 'opening' : 'chapter-' + e.target.value;
          window.location.hash = id;
          document.getElementById(id)?.focus({ preventScroll: true });
        }}
      >
        <option value="0">Contents</option>
        {titles.map((title, i) => (
          <option key={title} value={i + 1}>
            {String(i + 1).padStart(2, '0')} · {title}
          </option>
        ))}
      </select>
      <a href="#chapter-8">Gaps</a>
      <a href="#chapter-6">Actions</a>
      <a href="#opening" aria-label="Back to top">
        ↑
      </a>
    </nav>
  );
}

export function Progress() {
  const [period, setPeriod] = useState(2);
  return (
    <figure className={s.chart}>
      <figcaption>Access across Sierra Leone</figcaption>
      <div role="group" aria-label="Comparison period" className={s.buttons}>
        {['2018', '2025–26'].map((label, i) => (
          <button key={label} aria-pressed={period === i + 1} onClick={() => setPeriod(i + 1)}>
            {label}
          </button>
        ))}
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
  const [selected, select] = useState(5);
  const indices = report.gaps.map((_, i) => i);
  const matching = (label: string) =>
    indices.filter((i) => label === 'All' || report.gaps[i][2] === label.toUpperCase());
  const [name, reason, status] = report.gaps[selected];
  const action = related[selected];
  return (
    <>
      <h3>12 policy gaps</h3>
      <div className={s.buttons} role="group" aria-label="Framework status">
        {['All', 'Missing', 'Partial'].map((label) => (
          <button
            key={label}
            aria-pressed={filter === label}
            onClick={() => {
              setFilter(label);
              select(matching(label)[0]);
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
            onClick={() => select(i)}
          >
            {String(i + 1).padStart(2, '0')}
          </button>
        ))}
      </div>
      <label className={s.choose}>
        Choose a policy gap
        <select value={selected} onChange={(e) => select(Number(e.target.value))}>
          {matching(filter).map((i) => (
            <option key={i} value={i}>
              {i + 1}. {report.gaps[i][0]}
            </option>
          ))}
        </select>
      </label>
      <div aria-live="polite">
        <div key={name} className={s.finding}>
          <small>{status === 'MISSING' ? 'Missing framework' : 'Partial framework'}</small>
          <h4>{name}</h4>
          <p>{reason}</p>
          <a href={'#action-' + action}>
            Related action 0{action} · {report.actions[action - 1][0]} ↓
          </a>
        </div>
      </div>
    </>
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
  const [selected, set] = useState(0);
  const [area, name, benefit, blockers] = report.cases[selected];
  return (
    <>
      <div className={s.buttons} role="group" aria-label="Use cases">
        {topics.map((label, i) => (
          <button
            aria-label={'Explore ' + label}
            key={label}
            aria-pressed={i === selected}
            onClick={() => set(i)}
          >
            {label}
          </button>
        ))}
      </div>
      <div aria-live="polite">
        <div className={s.finding} key={area}>
          <small>{area}</small>
          <h4>{name}</h4>
          <p>{benefit}</p>
          <p>What stands in the way? {blockers}</p>
          <a href="#pilot" onClick={() => selectPilot(selected)}>
            Review this pilot ↓
          </a>
        </div>
      </div>
    </>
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
      <span className={s.label}>Pre-pilot review · Actions 01–08</span>
      <h3>What would it take to start?</h3>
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
        <div aria-live="polite">
          <h4>{report.cases[selected][1]}</h4>
          <p>{report.cases[selected][3]}</p>
          <p>Related actions</p>
          {paths[selected].map((i) => (
            <a key={i} href={'#action-' + i}>
              0{i} · {report.actions[i - 1][0]}
            </a>
          ))}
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
          <progress
            aria-label="Conditions documented"
            max={criteria.length}
            value={checks.length}
          />
          <output>
            {pending.length
              ? pending.length + ' outstanding · Do not begin'
              : 'All six recorded · Review success, failure and shutdown conditions before deciding.'}
          </output>
          <button onClick={() => setChecks([])}>Reset review</button>
        </fieldset>
      </div>
      <small>
        Switching use cases clears the checklist. This exercise does not grant approval or save
        responses.
      </small>
    </>
  );
}

export function Glossary() {
  const [expanded, expand] = useState(false);
  const [query, setQuery] = useState('');
  const matches = report.glossary.filter((row) =>
    row.join(' ').toLowerCase().includes(query.trim().toLowerCase()),
  );
  return (
    <>
      <input
        type="search"
        className={s.search}
        aria-label="Search terms and definitions"
        placeholder="Search terms and definitions"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <button
        aria-expanded={expanded || !!query.trim()}
        onClick={() => {
          expand(!expanded && !query.trim());
          setQuery('');
        }}
      >
        {expanded || query.trim() ? 'Collapse glossary' : 'Browse all terms'}
      </button>
      {(expanded || query.trim()) && (
        <dl aria-live="polite">
          {matches.map(([term, meaning]) => (
            <div key={term}>
              <dt>{term}</dt>
              <dd>{meaning}</dd>
            </div>
          ))}
        </dl>
      )}
      {!matches.length && (
        <p>
          No matching terms. <button onClick={() => setQuery('')}>Clear search</button>
        </p>
      )}
    </>
  );
}
