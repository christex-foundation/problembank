import s from './brief.module.css';

export function CoverArt() {
  return (
    <svg className={s.art} viewBox="0 0 500 500" aria-hidden="true" fill="none">
      <g stroke="currentColor" strokeWidth="4">
        {Array.from({ length: 26 }, (_, i) => (
          <g key={i} transform={`rotate(${i * 3.15} 250 250)`}>
            <rect
              x={35 + i * 7}
              y={35 + i * 7}
              width={430 - i * 14}
              height={430 - i * 14}
              rx={20}
              style={{ animationDelay: `${i * 22}ms` }}
            />
          </g>
        ))}
      </g>
    </svg>
  );
}

// Illustrative counts from sections 2.1–2.3. Each row uses its own denominator.
const foundations = {
  '2.1': { total: 10, filled: 8, label: 'About 8 in 10 people had an ID number by December 2025.' },
  '2.2': { total: 16, filled: 14, label: '14 of 16 districts connected to the fiber backbone.' },
  '2.3': { total: 100, filled: 80, label: 'About 80% of the population remains unbanked.' },
};

export function FoundationFigure({ code }: { code: string }) {
  const chart = foundations[code as keyof typeof foundations];
  if (!chart) return null;
  const columns = code === '2.1' ? 5 : code === '2.2' ? 8 : 20;
  const step = 400 / columns;
  return (
    <figure className={s.figure}>
      <svg viewBox={`0 0 400 ${(chart.total / columns) * step}`} aria-hidden="true">
        {Array.from({ length: chart.total }, (_, i) => (
          <g key={i} transform={`translate(${(i % columns) * step} ${Math.floor(i / columns) * step})`}>
            <g fill={i < chart.filled ? 'currentColor' : 'var(--line-strong)'}>
              {code === '2.1' ? (
                <path d="M40 4a15 15 0 1 1 0 30 15 15 0 1 1 0-30M10 72a30 30 0 0 1 60 0Z" />
              ) : code === '2.2' ? (
                <rect x="3" y="3" width="44" height="44" />
              ) : (
                <circle cx="10" cy="10" r="7.8" />
              )}
            </g>
          </g>
        ))}
      </svg>
      <figcaption>{chart.label}</figcaption>
    </figure>
  );
}

const scenes = {
  identity: <><rect x="60" y="24" width="140" height="88" rx="8"/><circle cx="100" cy="57" r="13"/><path d="M77 94a23 20 0 0 1 46 0M139 51h40m-40 17h27m-27 17h33"/></>,
  wallets: <><path d="M68 47l94-32 10 32M68 47h116v69H68a9 9 0 0 1-9-9V56a9 9 0 0 1 9-9Z"/><rect x="145" y="68" width="52" height="26" rx="8"/><circle cx="159" cy="81" r="3"/></>,
  'public-payments': <><path d="M68 43l62-30 62 30ZM75 94h110M65 106h130M86 54v29m29-29v29m30-29v29m29-29v29"/></>,
  remittances: <><circle cx="130" cy="68" r="54"/><ellipse cx="130" cy="68" rx="28" ry="54"/><path d="M42 55h176l-13-13M218 81H42l13 13"/></>,
};

export function UseCaseArt({ id }: { id: string }) {
  return (
    <svg className={s.scene} viewBox="0 0 260 136" aria-hidden="true" fill="none"
      stroke="currentColor" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
      {scenes[id as keyof typeof scenes]}
    </svg>
  );
}
