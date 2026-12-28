'use client';

import { useState } from 'react';

export function InternetUseBars({
  rows,
}: {
  rows: ReadonlyArray<{ key: string; label: string; value: number }>;
}) {
  const [activeKey, setActiveKey] = useState(rows[0]?.key ?? 'sierraLeone');
  const active = rows.find((row) => row.key === activeKey) ?? rows[0];

  return (
    <div className="ready-split">
      <div className="ready-scope ready-bars">
        {rows.map((row) => (
          <button
            key={row.key}
            type="button"
            className="ready-bar-row"
            style={{ opacity: activeKey === row.key ? 1 : 0.82 }}
            onPointerEnter={(event) => {
              if (event.pointerType === 'mouse') setActiveKey(row.key);
            }}
            onFocus={() => setActiveKey(row.key)}
            onClick={() => setActiveKey(row.key)}
          >
            <span className="ready-bar-label">{row.label}</span>
            <span className="ready-meter" data-tone={row.key === 'sierraLeone' ? 'gap' : 'cover'}>
              <span style={{ width: `${row.value}%` }} />
            </span>
            <span>{row.value.toFixed(1)}</span>
          </button>
        ))}
      </div>
      <aside className="ready-log" aria-live="polite">
        <p className="ready-label">Figure 5.1 · {active.label}</p>
        <strong>{active.value.toFixed(1)}%</strong>
        <p>Individuals using the internet, 2024</p>
        <p>
          Sierra Leone’s 25.1 percent sits below Benin (34.0), Ghana (72.2), the AFWC average (41.4), and the high-income average (91.7).
        </p>
      </aside>
    </div>
  );
}
