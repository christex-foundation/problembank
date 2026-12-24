'use client';

import { createContext, useContext, useEffect, useRef, useState } from 'react';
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
  const [playing, play] = useState(false);
  const [visible, setVisible] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const motion = () => play(!reduced.matches);
    motion();
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.intersectionRatio >= 0.6),
      { threshold: [0.6] },
    );
    observer.observe(panel.current!);
    reduced.addEventListener('change', motion);
    return () => {
      observer.disconnect();
      reduced.removeEventListener('change', motion);
    };
  }, []);
  useEffect(() => {
    if (!playing || !visible) return;
    const timer = setInterval(() => {
      if (!document.hidden) select((i) => (i + 1) % report.gaps.length);
    }, 8500);
    return () => clearInterval(timer);
  }, [playing, visible]);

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
              play(false);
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
            onClick={() => {
              play(false);
              select(i);
            }}
          >
            {String(i + 1).padStart(2, '0')}
          </button>
        ))}
      </div>
      <div className={s.tour}>
        <button
          onClick={() => {
            setFilter('All');
            play(!playing);
          }}
        >
          {playing ? 'Pause tour' : 'Play all gaps'}
        </button>
        <details
          onToggle={(e) => {
            if (e.currentTarget.open) play(false);
          }}
        >
          <summary>See all gap names</summary>
          {indices.map((i) => (
            <button
              key={i}
              onClick={() => {
                play(false);
                setFilter('All');
                select(i);
                const list = panel.current?.previousElementSibling?.querySelector('details');
                if (list) list.open = false;
              }}
            >
              {i + 1}. {report.gaps[i][0]}
            </button>
          ))}
        </details>
      </div>
      <div ref={panel} aria-live={playing ? 'off' : 'polite'} onFocus={() => play(false)}>
        <div key={name} className={s.finding}>
          <small>
            {selected + 1} / 12 · {status === 'MISSING' ? 'Missing framework' : 'Partial framework'}
          </small>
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
  const journeys = [
    [
      'A resident',
      'Presents a credential',
      'Service provider',
      'Can a person prove their identity once and reuse that proof?',
    ],
    [
      'Wallet holder',
      'Sends a payment',
      'Recipient',
      'Can someone transfer money across providers and recover a loss?',
    ],
    [
      'Treasury',
      'Records a transfer',
      'Ministry and auditor',
      'Can everyone verify the same disbursement?',
    ],
    [
      'Sender abroad',
      'Settles a transfer',
      'Family at home',
      'Can a family receive more of what was sent?',
    ],
  ];
  return (
    <ol className={s.journeys}>
      {report.cases.map(([area, name, benefit, blockers], i) => (
        <li key={area}>
          <small>{topics[i]}</small>
          <h3>{journeys[i][3]}</h3>
          <div className={s.flow}>
            {journeys[i].slice(0, 3).map((step) => (
              <span key={step}>{step}</span>
            ))}
          </div>
          <p>
            {i === 0
              ? 'A portable credential could let several providers verify the same proof of identity without each keeping a separate identity record.'
              : benefit}
          </p>
          <details>
            <summary>Requirements for {name.toLowerCase()}</summary>
            <p>{blockers}</p>
            <a href="#pilot" onClick={() => selectPilot(i)}>
              Review this pilot ↓
            </a>
          </details>
        </li>
      ))}
    </ol>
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
          <div
            className={s.dial}
            style={{
              background: 'conic-gradient(#ff6868 ' + checks.length * 60 + 'deg,#524c46 0deg)',
            }}
          >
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
          <button onClick={() => setChecks([])}>Reset review</button>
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
      <label htmlFor="terms">Glossary</label>
      <input
        id="terms"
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
    const actions = stops.map((_, i) => document.getElementById('action-' + (i + 1))!);
    function track() {
      const next = actions.findIndex((el) => el.getBoundingClientRect().top > innerHeight * 0.52);
      set(next < 0 ? stops.length - 1 : Math.max(0, next - 1));
    }
    track();
    window.addEventListener('scroll', track, { passive: true });
    window.addEventListener('resize', track);
    return () => {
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
