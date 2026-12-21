'use client';

import { useState } from 'react';
import { ScrollGuide } from './ScrollGuide';
import type { PublicIdSystem } from '@/data/reports/digital-identity';

const routes = [
  ['Live NCRA API', 'Live checks', 'The agency can check details directly against the national register.'],
  ['Linked / Emerging', 'Partial links', 'Agencies have links to the register, but their use varies.'],
  ['Manual / Siloed', 'Manual or separate', 'Staff check records by hand or use a separate system.'],
] as const;

export function SystemsInteroperabilityLedger({ systems }: { systems: readonly PublicIdSystem[] }) {
  const [selected, select] = useState(systems[0]);
  return (
    <figure className="network">
      <figcaption>How ten public systems use the national register · Follow three examples or select a service</figcaption>
      <ScrollGuide count={routes.length} onStep={i => select(systems.find(item => item.integration === routes[i][0])!)}>
        <div className="hub">National identity register</div>
        <div className="network-tree">
          {routes.map(([kind, title, detail]) => {
            const members = systems.filter(item => item.integration === kind);
            return (
              <div key={kind}>
                <h4>{members.length} · {title}</h4>
                <p>{detail}</p>
                {members.map(item => (
                  <button key={item.code} onClick={() => select(item)} aria-pressed={selected === item}>{item.name}</button>
                ))}
              </div>
            );
          })}
        </div>
        <div className="reading">
          <span className="annotation">{selected.name} · {selected.agency}</span>
          <div>
            <div><h4>How it works</h4><p>{selected.detail}</p></div>
            <div><h4>Operating conditions</h4><p>{selected.scale}</p></div>
            <div><h4>Where it falls short</h4><p>{selected.risk}</p></div>
          </div>
        </div>
      </ScrollGuide>
    </figure>
  );
}
