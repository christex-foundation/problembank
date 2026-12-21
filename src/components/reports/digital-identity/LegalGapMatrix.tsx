'use client';

import { useState } from 'react';
import { ScrollGuide } from './ScrollGuide';
import type { LegalIndicator } from '@/data/reports/digital-identity';

const status = {
  full: 'Fully covered',
  partial: 'Partly covered',
  none: 'Absent',
  'no-amendment': 'No change proposed',
};

const versions = [
  ['status2016', '2016 Act', 'currentDetail'],
  ['statusAmended', 'Proposed changes', 'amendmentDetail'],
] as const;

export function LegalGapMatrix({ indicators }: { indicators: readonly LegalIndicator[] }) {
  const [selected, select] = useState(indicators[1]);
  return (
    <figure className="safeguards">
      <figcaption>Each column compares one safeguard. Follow five examples or select any pair.</figcaption>
      <ScrollGuide count={5} onStep={i => select(indicators[[1, 7, 12, 17, 20][i]])}>
        <div className="safeguard-key">
          {Object.entries(status).map(([key, label]) => <span key={key}><i data-law={key} />{label}</span>)}
        </div>
        <div className="law-chart">
          <div>{versions.map(([field, title]) => <span key={field}>{title}</span>)}</div>
          {indicators.map(item => (
            <button key={item.code} onClick={() => select(item)} aria-pressed={item === selected}
              aria-label={item.practice + ', 2016 Act ' + status[item.status2016] + ', proposals ' + status[item.statusAmended]}
              title={item.practice}>
              {versions.map(([field]) => <i key={field} data-law={item[field]} />)}
            </button>
          ))}
        </div>
        <div className="law-totals">
          {versions.map(([field, title]) => (
            <p key={field}>{title} · {Object.entries(status).map(([key, label]) => {
              const count = indicators.filter(item => item[field] === key).length;
              return count ? count + ' ' + label.toLowerCase() : null;
            }).filter(Boolean).join(' · ')}</p>
          ))}
        </div>
        <select aria-label="Find a safeguard" value={selected.code} onChange={event => select(indicators[event.target.selectedIndex])}>
          {indicators.map(item => <option key={item.code} value={item.code}>{item.practice}</option>)}
        </select>
        <div className="reading">
          <span className="annotation">{selected.pillar} / {selected.practice}</span>
          <div>
            {versions.map(([field, title, detail]) => (
              <div key={field}><h4>{title}</h4><p>{selected[detail]}</p></div>
            ))}
            <div><h4>Remaining gap</h4><p>{selected.remainingGap}</p></div>
          </div>
        </div>
      </ScrollGuide>
    </figure>
  );
}
