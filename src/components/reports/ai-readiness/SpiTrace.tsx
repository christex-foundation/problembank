'use client';

import { useState } from 'react';

export function SpiTrace({
  series,
}: {
  series: ReadonlyArray<{ year: number; score: number }>;
}) {
  const [year, setYear] = useState(series[series.length - 1]?.year ?? 2024);
  const active = series.find((point) => point.year === year) ?? series[0];
  const width = 640;
  const height = 220;
  const pad = { l: 36, r: 16, t: 16, b: 32 };
  const minYear = series[0]?.year ?? 2016;
  const maxYear = series[series.length - 1]?.year ?? 2024;
  const x = (value: number) =>
    pad.l + ((value - minYear) / Math.max(1, maxYear - minYear)) * (width - pad.l - pad.r);
  const y = (score: number) => pad.t + ((100 - score) / 100) * (height - pad.t - pad.b);
  const path = series.map((point, index) => `${index === 0 ? 'M' : 'L'} ${x(point.year)} ${y(point.score)}`).join(' ');

  return (
    <div className="ready-split">
      <div className="ready-panel">
        <svg
          className="ready-spi"
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label={`Sierra Leone Statistical Performance Indicators from ${series[0]?.score} in ${series[0]?.year} to ${series[series.length - 1]?.score} in ${series[series.length - 1]?.year}.`}
        >
          {[0, 20, 40, 60, 80, 100].map((tick) => (
            <g key={tick}>
              <line x1={pad.l} x2={width - pad.r} y1={y(tick)} y2={y(tick)} stroke="var(--line)" />
              <text x={8} y={y(tick) + 4} fontSize="11" fill="var(--muted)">{tick}</text>
            </g>
          ))}
          <path d={path} fill="none" stroke="var(--ready-wb-cyan)" strokeWidth="3" />
          {series.map((point) => (
            <g key={point.year}>
              <circle
                cx={x(point.year)}
                cy={y(point.score)}
                r="16"
                fill="transparent"
                tabIndex={0}
                role="button"
                aria-label={`${point.year}: SPI ${point.score}`}
                onPointerEnter={(event) => {
                  if (event.pointerType === 'mouse') setYear(point.year);
                }}
                onFocus={() => setYear(point.year)}
                onClick={() => setYear(point.year)}
              />
              <circle
                cx={x(point.year)}
                cy={y(point.score)}
                r={point.year === year ? 7 : 5}
                fill={point.year === year ? 'var(--accent)' : 'var(--ready-wb-navy)'}
                pointerEvents="none"
              />
              <text x={x(point.year)} y={height - 10} textAnchor="middle" fontSize="11" fill="var(--muted)">
                {point.year}
              </text>
            </g>
          ))}
        </svg>
      </div>
      <aside className="ready-panel ready-readout" aria-live="polite">
        <div>
          <p className="ready-label">Figure 4.1 · {active.year}</p>
          <strong>{active.score}</strong>
          <p>Overall SPI score (0–100)</p>
        </div>
        <p>The score rose from 46 in 2016 to 60 in 2024. Choose a year to read that year’s published score.</p>
      </aside>
    </div>
  );
}
