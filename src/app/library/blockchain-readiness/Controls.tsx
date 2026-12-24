'use client';

import { useEffect, useState } from 'react';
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
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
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
      <a href="#chapter-10">Actions</a>
      <a href="#opening" aria-label="Back to top">
        ↑
      </a>
    </nav>
  );
}

export function Gaps() {
  const [filter, setFilter] = useState('All');
  const rows = report.gaps.filter((row) => filter === 'All' || row[2] === filter.toUpperCase());
  return (
    <>
      <div className={s.buttons} role="group" aria-label="Framework status">
        {['All', 'Missing', 'Partial'].map((label) => (
          <button key={label} aria-pressed={filter === label} onClick={() => setFilter(label)}>
            {label} ·{' '}
            {report.gaps.filter((row) => label === 'All' || row[2] === label.toUpperCase()).length}
          </button>
        ))}
      </div>
      <div aria-live="polite">
        {rows.map(([name, reason, status]) => (
          <div key={name} className={s.gap}>
            <span className={s.tag} data-status={status}>
              {status}
            </span>
            <h3>{name}</h3>
            <p>{reason}</p>
          </div>
        ))}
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
  const [selected, select] = useState(0);
  const [checks, setChecks] = useState<number[]>([]);
  const pending = criteria.filter((_, i) => !checks.includes(i));
  return (
    <div className={s.pilot}>
      <span className={s.label}>Pre-pilot review · Illustration based on actions 01–08</span>
      <h3>What would it take to start?</h3>
      <div className={s.buttons} role="group" aria-label="Pilot focus">
        {['Identity', 'Wallets', 'Public payments', 'Remittances'].map((name, i) => (
          <button
            key={name}
            aria-pressed={selected === i}
            onClick={() => {
              if (i !== selected) {
                select(i);
                setChecks([]);
              }
            }}
          >
            {name}
          </button>
        ))}
      </div>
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
    </div>
  );
}

export function Glossary() {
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
      <dl aria-live="polite">
        {matches.map(([term, meaning]) => (
          <div key={term}>
            <dt>{term}</dt>
            <dd>{meaning}</dd>
          </div>
        ))}
      </dl>
      {!matches.length && (
        <p>
          No matching terms. <button onClick={() => setQuery('')}>Clear search</button>
        </p>
      )}
    </>
  );
}
