'use client';

import { useState } from 'react';
import { ScrollGuide } from './ScrollGuide';
import type { InstitutionEntry } from '@/data/reports/digital-identity';

const groups = [
  ['Policy Makers', 'Set policy', 'Set the rules for how agencies use identification.'],
  ['Functional Users & System Providers', 'Deliver services', 'Use records for services such as pensions, licences and school enrolment.'],
  ['Coordinating Entities', 'Coordinate work', 'Help agencies work together and reach people who need services.'],
] as const;

export function InstitutionExplorer({ institutions, mousEstablished, mousPending }: {
  institutions: readonly InstitutionEntry[];
  mousEstablished: readonly string[];
  mousPending: readonly string[];
}) {
  const [active, setActive] = useState(0);
  const [selected, select] = useState(0);
  const visible = institutions.filter(item => item.group === groups[active][0]);
  return (
    <figure className="roles">
      <figcaption>National Civil Registration Authority · {institutions.length} partner roles grouped by responsibility</figcaption>
      <ScrollGuide count={groups.length} onStep={i => { setActive(i); select(0); }}>
        <div className="role-tree" role="group" aria-label="Choose a partner role">
          {groups.map(([group, title, detail], i) => {
            const members = institutions.filter(item => item.group === group);
            return (
              <button key={group} onClick={() => { setActive(i); select(0); }} aria-pressed={active === i}>
                <span className="role-dots" aria-hidden="true">{members.map(item => <i key={item.name} />)}</span>
                <span>{members.length} · {title}</span>
                {detail}
              </button>
            );
          })}
        </div>
        <div className="role-focus">
          <div key={active} className="role-list">
            {visible.map(({ name }, i) => (
              <button key={name} aria-pressed={selected === i} onClick={() => select(i)}>{name}</button>
            ))}
          </div>
          <div><span className="annotation">{groups[active][0]}</span>
            <h4>{visible[selected].name}</h4><p>{visible[selected].role}</p>
          </div>
        </div>
      </ScrollGuide>
      <details>
        <summary>Data exchange agreements · {mousEstablished.length} signed, {mousPending.length} pending</summary>
        <ol>{mousEstablished.map(name => <li key={name}>{name}</li>)}</ol>
        <p>Pending · {mousPending.join(', ')}</p>
      </details>
    </figure>
  );
}
