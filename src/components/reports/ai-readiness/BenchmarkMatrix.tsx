'use client';

import { useMemo, useState } from 'react';
import {
  COUNTRIES,
  type BenchmarkRow,
  type CountryKey,
  type PillarId,
} from '@/data/reports/ai-readiness-diagnostic';

const PILLARS: Array<{ id: PillarId | 'all'; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'context', label: 'Context' },
  { id: 'connectivity', label: 'Connectivity' },
  { id: 'compute', label: 'Compute' },
  { id: 'competency', label: 'Competency' },
];

function parseBenchmarkNumber(value: string): number | null {
  if (value === 'N/A') return null;
  const million = value.match(/^([\d.]+)\s*million$/i);
  if (million) return Number(million[1]) * 1_000_000;
  const parsed = Number(value.replace(/[%,]/g, ''));
  return Number.isFinite(parsed) ? parsed : null;
}

export function BenchmarkMatrix({ rows }: { rows: readonly BenchmarkRow[] }) {
  const [pillar, setPillar] = useState<PillarId | 'all'>('all');
  const [country, setCountry] = useState<CountryKey>('sierraLeone');
  const [rowId, setRowId] = useState(rows[0]?.id ?? '');

  const visible = useMemo(
    () => (pillar === 'all' ? rows : rows.filter((row) => row.pillar === pillar)),
    [pillar, rows],
  );
  const active = visible.find((row) => row.id === rowId) ?? visible[0] ?? rows[0];
  const countryMeta = COUNTRIES.find((item) => item.key === country) ?? COUNTRIES[0];

  return (
    <div>
      <div className="ready-chip-row" role="group" aria-label="Filter Table 1.1 by pillar">
        {PILLARS.map((item) => (
          <button
            key={item.id}
            type="button"
            className="ready-chip"
            aria-pressed={pillar === item.id}
            onClick={() => {
              setPillar(item.id);
              const next = item.id === 'all' ? rows : rows.filter((row) => row.pillar === item.id);
              if (next[0]) setRowId(next[0].id);
            }}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div className="ready-chip-row" role="group" aria-label="Compare a country or benchmark">
        {COUNTRIES.map((item) => (
          <button
            key={item.key}
            type="button"
            className="ready-chip"
            aria-pressed={country === item.key}
            onClick={() => setCountry(item.key)}
          >
            {item.short}
          </button>
        ))}
      </div>
      <div className="ready-benchmark">
        <div className="ready-table-wrap ready-panel">
          <table className="ready-table ready-table-benchmark">
            <caption className="ready-caption" style={{ captionSide: 'top', textAlign: 'left', marginBottom: 8 }}>
              Table 1.1 · Snapshot of AI enablers. Choose a row to rewrite the readout.
              <span className="ready-table-swipe"> Scroll sideways for Benin, Ghana, AFWC, and HIC.</span>
            </caption>
            <thead>
              <tr>
                <th scope="col">Indicator</th>
                {COUNTRIES.map((item) => (
                  <th key={item.key} scope="col">{item.short}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visible.map((row) => (
                <tr
                  key={row.id}
                  data-active={active?.id === row.id}
                  onPointerEnter={(event) => {
                    if (event.pointerType === 'mouse') setRowId(row.id);
                  }}
                  onFocus={() => setRowId(row.id)}
                  onClick={() => setRowId(row.id)}
                  tabIndex={0}
                >
                  <td>{row.label}</td>
                  {COUNTRIES.map((item) => (
                    <td key={item.key} style={{ fontWeight: item.key === country ? 700 : 400 }}>
                      {row.values[item.key]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {active && (
          <aside className="ready-panel ready-readout" aria-live="polite">
            <div>
              <p className="ready-label">{countryMeta.label}</p>
              <strong>{active.values[country]}</strong>
              <p>{active.label}</p>
              <p className="ready-caption">{active.unit}{active.lowerIsBetter ? ' · lower is better' : ''}</p>
            </div>
            <div className="ready-bars" style={{ marginTop: 18 }}>
              {COUNTRIES.map((item) => {
                const numeric = parseBenchmarkNumber(active.values[item.key]);
                const peak = Math.max(
                  0,
                  ...COUNTRIES.map((countryItem) => parseBenchmarkNumber(active.values[countryItem.key]) ?? 0),
                );
                const width = numeric === null || peak === 0 ? 0 : (numeric / peak) * 100;
                return (
                  <div key={item.key} className="ready-bar-row">
                    <span>{item.short}</span>
                    <span className="ready-meter" data-tone={item.key === country ? 'gap' : 'cover'}>
                      <span style={{ width: `${width}%` }} />
                    </span>
                    <span>{active.values[item.key]}</span>
                  </div>
                );
              })}
            </div>
            <p className="ready-caption">
              Responsible AI is omitted from Table 1.1 because sufficiently robust indicators were not available.
              Green, yellow, and orange in the source table mark relative standing among Sierra Leone, Benin, and Ghana.
            </p>
          </aside>
        )}
      </div>
    </div>
  );
}
