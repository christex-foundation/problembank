'use client';

import { useMemo, useState } from 'react';
import {
  COUNTRIES,
  type BenchmarkRow,
  type CountryKey,
} from '@/data/reports/ai-readiness-diagnostic';

const HEADLINE_IDS = ['internet', 'g4', 'spi', 'servers', 'papers'] as const;

function parseBenchmarkNumber(value: string): number | null {
  if (value === 'N/A') return null;
  const million = value.match(/^([\d.]+)\s*million$/i);
  if (million) return Number(million[1]) * 1_000_000;
  const parsed = Number(value.replace(/[%,]/g, ''));
  return Number.isFinite(parsed) ? parsed : null;
}

export function PeerCompare({ rows }: { rows: readonly BenchmarkRow[] }) {
  const headline = useMemo(
    () => HEADLINE_IDS.map((id) => rows.find((row) => row.id === id)).filter((row): row is BenchmarkRow => Boolean(row)),
    [rows],
  );
  const [rowId, setRowId] = useState(headline[0]?.id ?? '');
  const [country, setCountry] = useState<CountryKey>('sierraLeone');
  const active = headline.find((row) => row.id === rowId) ?? headline[0];
  const countryMeta = COUNTRIES.find((item) => item.key === country) ?? COUNTRIES[0];

  if (!active) return null;

  const peak = Math.max(
    0,
    ...COUNTRIES.map((item) => parseBenchmarkNumber(active.values[item.key]) ?? 0),
  );

  return (
    <div className="ready-split">
      <div>
        <div className="ready-peer" role="listbox" aria-label="Headline Table 1.1 indicators">
          {headline.map((row) => (
            <button
              key={row.id}
              type="button"
              className="ready-peer-row"
              data-active={row.id === active.id}
              aria-selected={row.id === active.id}
              onPointerEnter={(event) => {
                if (event.pointerType === 'mouse') setRowId(row.id);
              }}
              onFocus={() => setRowId(row.id)}
              onClick={() => setRowId(row.id)}
            >
              <span className="ready-peer-label">{row.label}</span>
              <strong>{row.values.sierraLeone}</strong>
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
      </div>
      <aside className="ready-panel ready-readout" aria-live="polite">
        <div>
          <p className="ready-label">{countryMeta.label}</p>
          <strong>{active.values[country]}</strong>
          <p>{active.label}</p>
          <p className="ready-caption">{active.unit}</p>
        </div>
        <div className="ready-bars">
          {COUNTRIES.map((item) => {
            const numeric = parseBenchmarkNumber(active.values[item.key]);
            const width = numeric === null || peak === 0 ? 0 : (numeric / peak) * 100;
            return (
              <button
                key={item.key}
                type="button"
                className="ready-bar-row"
                onPointerEnter={(event) => {
                  if (event.pointerType === 'mouse') setCountry(item.key);
                }}
                onFocus={() => setCountry(item.key)}
                onClick={() => setCountry(item.key)}
              >
                <span>{item.short}</span>
                <span className="ready-meter" data-tone={item.key === 'sierraLeone' ? 'gap' : 'cover'}>
                  <span style={{ width: `${width}%` }} />
                </span>
                <span>{active.values[item.key]}</span>
              </button>
            );
          })}
        </div>
        <p className="ready-caption">
          Table 1.1. Responsible AI is omitted because sufficiently robust indicators were not available.
          Choose a comparator to rewrite this readout.
        </p>
      </aside>
    </div>
  );
}
