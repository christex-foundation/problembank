'use client';

import { useState } from 'react';
import { ScrollGuide } from './ScrollGuide';
import type { AgeBracketRecord } from '@/data/reports/digital-identity';

type Counts = Pick<AgeBracketRecord, 'female' | 'male' | 'total'>;
const format = (n: number) => n.toLocaleString('en-US');

export function CoveragePyramidExplorer({ ageBrackets, groups }: {
  ageBrackets: readonly AgeBracketRecord[];
  groups: { name: string; counts: Counts }[];
}) {
  const [selected, setSelected] = useState(0);
  const max = Math.max(...ageBrackets.map(b => Math.max(b.female, b.male)));
  const active = ageBrackets[selected];
  return (
    <figure className="pyramid">
      <figcaption>Records by age and sex · NCRA, 2024</figcaption>
      <ScrollGuide count={ageBrackets.length} onStep={setSelected}>
        <div className="age-row"><span>Female</span><span>Age</span><span>Male</span></div>
        {ageBrackets.map((b, i) => (
          <button key={b.id} className="age-row" aria-pressed={i === selected} onClick={() => setSelected(i)}
            aria-label={b.label + ', female ' + format(b.female) + ', male ' + format(b.male)}>
            <i style={{ width: b.female / max * 100 + '%' }} />
            <span>{b.label.split(' ')[1]}</span>
            <i style={{ width: b.male / max * 100 + '%' }} />
          </button>
        ))}
        <p>{active.label} · {format(active.total)} records · {format(active.female)} female and {format(active.male)} male</p>
      </ScrollGuide>
      <figcaption>Share of each group by sex</figcaption>
      {groups.map(({ name, counts }) => (
        <div key={name} className="split-row">
          <span>{name}</span>
          <div style={{ gridTemplateColumns: counts.female + 'fr ' + counts.male + 'fr' }}>
            {(['female', 'male'] as const).map(sex => (
              <span key={sex}>{(counts[sex] / counts.total * 100).toFixed(1)}% {sex}</span>
            ))}
          </div>
        </div>
      ))}
    </figure>
  );
}
