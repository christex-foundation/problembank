'use client';

import { useEffect, useState } from 'react';
import {
  LuBuilding2, LuFingerprint, LuGlobe, LuLandmark, LuListChecks, LuNetwork,
  LuRadioTower, LuScale, LuScrollText, LuShieldCheck, LuUsers, LuWallet,
} from 'react-icons/lu';
import { blockchainReadinessReport as r } from '@/data/reports/blockchain-readiness';
import s from './explorers.module.css';

const { progress, progressSources } = r.digitalFoundations;

export function ProgressCompare() {
  const [current, setCurrent] = useState(true);
  return (
    <figure className={s.progress}>
      <div className={s.period} role="group" aria-label="Digital progress by period">
        {[false, true].map(value => (
          <button key={String(value)} aria-pressed={value === current} onClick={() => setCurrent(value)}>
            {value ? '2025–26' : '2018'}
          </button>
        ))}
      </div>
      <div className={s.gauges} aria-live="polite">
        {progress.map(row => {
          const value = current ? row.currentPct : row.baselinePct;
          if (value === undefined) return null;
          return (
            <div key={row.indicator}>
              <div className={s.gauge}>
                <svg viewBox="0 0 220 126" fill="none" aria-hidden="true">
                  {Array.from({length: 100}, (_, i) => (
                    <path key={i} d="M110 7v25" strokeWidth="2.15"
                      transform={`rotate(${-89.1 + i * 1.8} 110 110)`}
                      stroke={i < value ? 'var(--red-ink)' : 'var(--line)'}
                      style={{ transitionDelay: `${i * 4}ms` }}/>
                  ))}
                  {row.targetPct && <path d="M110 1v38" stroke="currentColor" strokeWidth="2"
                    transform={`rotate(${row.targetPct * 1.8 - 90} 110 110)`}/>}
                </svg>
                <strong>{row.indicator === 'Internet penetration' && '~'}{value}%</strong>
              </div>
              {row.indicator}
              {row.targetPct && <p>Target: {row.target}</p>}
            </div>
          );
        })}
      </div>
      <details className={s.notes}>
        <summary>All five indicators and sources</summary>
        <dl>{progress.map(row => (
          <div key={row.indicator}>
            <dt>{row.indicator}</dt>
            <dd>2018: {row.baseline2018}</dd>
            <dd>2025–26: {row.current2025_26}</dd>
            {row.target !== '—' && <dd>Target: {row.target}</dd>}
          </div>
        ))}</dl>
        <p>{progressSources} (Report p. 5)</p>
      </details>
    </figure>
  );
}

const laws = [...r.legalRegulatory.enactedLegislation].sort((a, b) => a.year.localeCompare(b.year));
const years = [...new Set(laws.flatMap(law => law.year.split('/')))].sort();
const institutions = r.institutions.list;
const matches = (year: string) => laws.filter(law => law.year.split('/').includes(year));

export function Legislation() {
  const [year, setYear] = useState('2019');
  return (
    <>
      <div className={s.years} role="group" aria-label="Legislation by year">
        {years.map(value => (
          <button key={value} aria-pressed={value === year} onClick={() => setYear(value)}>
            <span aria-hidden="true">{matches(value).map(law => <i key={law.legislation}/>)}</span>
            {value}
          </button>
        ))}
      </div>
      <div className={s.selection}>
        <button aria-pressed={!year} onClick={() => setYear('')}>Show all {laws.length} laws</button>
        <span>Select a year to filter; each block marks a statute enacted or amended that year.</span>
      </div>
      <div key={year} className={s.statutes} aria-live="polite">
        {(year ? matches(year) : laws).map(law => (
          <details key={law.legislation} open={!!year}>
            <summary>
              <span>{law.legislation}</span>
              <span className={s.statuteYear}>{law.year}</span>
            </summary>
            <p>{law.keyProvisions}</p>
            {institutions.some(inst => inst.acronym === law.implementingBody)
              ? <a href={`#institution-${law.implementingBody}`}>Implementing body: {law.implementingBody}</a>
              : <span className={s.statuteBody}>Implementing body: {law.implementingBody}</span>}
          </details>
        ))}
      </div>
    </>
  );
}

const symbols = [LuGlobe, LuRadioTower, LuLandmark, LuNetwork, LuFingerprint,
  LuUsers, LuBuilding2, LuScale, LuShieldCheck];

export function Institutions() {
  const [selected, setSelected] = useState(0);
  useEffect(() => {
    function followLink() {
      const i = institutions.findIndex(item => window.location.hash === `#institution-${item.acronym}`);
      if (i >= 0) setSelected(i);
    }
    followLink();
    window.addEventListener('hashchange', followLink);
    return () => window.removeEventListener('hashchange', followLink);
  }, []);
  const active = institutions[selected];
  const Icon = symbols[selected];
  return (
    <div className={s.directory}>
      <div className={s.matrix} role="group" aria-label="Explore institutions">
        {institutions.map((item, i) => {
          const Mark = symbols[i];
          return (
            <button key={item.acronym} id={`institution-${item.acronym}`}
              aria-pressed={selected === i} onClick={() => setSelected(i)}>
              <Mark aria-hidden="true"/>{item.acronym}
            </button>
          );
        })}
      </div>
      <div aria-live="polite">
        <div className={s.institution} key={active.acronym}>
          <Icon aria-hidden="true"/>
          {active.fullName && <span className={s.instCode}>{active.acronym}</span>}
          <h3>{active.fullName || active.acronym}</h3>
          <p>{active.role}</p>
        </div>
      </div>
    </div>
  );
}

const phases = r.immediateActions.phases;
const phaseIcons = [LuScale, LuNetwork, LuListChecks];
const titles = ['Legal foundations', 'Delivery and oversight', 'Before a pilot'];
const labels = ['Data protection', 'Electronic transactions', 'Digital asset rules',
  'Task force', 'Digital identity', 'Wallets and payments', 'National roadmap', 'Entry and exit criteria'];

export function Roadmap() {
  const [number, select] = useState('01');
  const phase = phases.find(p => p.actions.some(a => a.num === number))!;
  const action = phase.actions.find(a => a.num === number)!;
  useEffect(() => {
    function followLink() {
      const item = phases.flatMap(p => p.actions).find(a => window.location.hash === `#action-${Number(a.num)}`);
      if (item) select(item.num);
    }
    followLink();
    window.addEventListener('hashchange', followLink);
    return () => window.removeEventListener('hashchange', followLink);
  }, []);
  return (
    <div className={s.roadmap}>
      <div className={s.phases}>
        {phases.map((item, i) => {
          const Icon = phaseIcons[i];
          return (
            <div key={item.numeral} data-selected={item === phase}>
              <Icon aria-hidden="true"/>
              <h3>{titles[i]}</h3>
              {item.actions.map(a => (
                <button key={a.num} id={`action-${Number(a.num)}`} aria-pressed={number === a.num}
                  onClick={() => select(a.num)}><span>{a.num}</span>{labels[Number(a.num)-1]}</button>
              ))}
            </div>
          );
        })}
      </div>
      <div aria-live="polite">
        <div key={number} className={s.action}>
          <span>Phase {phase.numeral}: {phase.title}</span>
          <h4>{action.title}</h4>
          <p>{action.detail}</p>
        </div>
      </div>
      <details className={s.notes}>
        <summary>Proposed reporting structure</summary>
        <ol>{[...r.immediateActions.governanceLayers].reverse().map(layer => (
          <li key={layer.name}><strong>{layer.name}</strong> ({layer.subtitle})<p>{layer.role}</p></li>
        ))}</ol>
      </details>
    </div>
  );
}
