import { SL_DISTRICTS } from '@/data/reports/sierra-leone-map';
import s from './story.module.css';

function Identity() {
  return (
    <g>
      {Array.from({ length: 10 }, (_, i) => (
        <g key={i} transform={`translate(${10 + (i % 5) * 92} ${i < 5 ? 54 : 194})`}>
          <g className={s.arrive} style={{ animationDelay: `${i * 65}ms` }}>
            <rect width="82" height="128" rx="6" fill={i < 8 ? 'var(--accent)' : 'none'}
              stroke={i < 8 ? 'none' : 'var(--line-strong)'} strokeWidth="1.6"/>
            <g fill={i < 8 ? 'var(--paper)' : '#bfb6a7'}>
              <circle cx="41" cy="41" r="18"/>
              <path d="M12 94a29 29 0 0 1 58 0Z"/>
              <rect x="13" y="106" width="36" height="3"/>
              <rect x="55" y="106" width="14" height="3"/>
            </g>
            {i < 8 && <path d="M57 16l5 5 10-11" stroke="var(--ink)" fill="none" strokeWidth="3"/>}
          </g>
        </g>
      ))}
    </g>
  );
}

function Banking() {
  return (
    <g>
      {Array.from({ length: 100 }, (_, i) => (
        <g key={i} transform={`translate(${56 + i % 10 * 40} ${10 + Math.floor(i / 10) * 36})`}>
          <path
            className={s.arrive}
            style={{ animationDelay: `${(i % 10 + Math.floor(i / 10)) * 40}ms` }}
            fill={i < 80 ? 'var(--accent)' : '#c5bcae'}
            d="M4 7a7 7 0 1 0 14 0 7 7 0 1 0-14 0M0 29v-2a11 11 0 0 1 22 0v2Z"
          />
        </g>
      ))}
    </g>
  );
}

function Remittances() {
  return (
    <g>
      <g stroke="var(--line-strong)" fill="none" strokeWidth="1">
        {[78, 118, 158, 188].map(radius => <circle key={radius} cx="235" cy="190" r={radius}/>)}
      </g>
      {Array.from({length: 13}, (_, i) => (
        <g key={i} transform={`rotate(${i * 360 / 13} 235 190)`}>
          <path d="M235 9Q100 120 235 190" fill="none" stroke="var(--red-ink)" strokeWidth="1.5"/>
          <circle cx="235" cy="9" r="5" fill="var(--ink)" />
          <circle className={s.transfer} r="5" fill="var(--red)" style={{animationDelay: `${i * 85}ms`}} />
        </g>
      ))}
      <g transform="translate(150 105) scale(.39)" fill="var(--accent)" stroke="var(--paper)" strokeWidth="2">
        {SL_DISTRICTS.map(d => <path key={d.id} d={d.d}/>)}
      </g>
    </g>
  );
}

function Generation() {
  return (
    <g transform="translate(235 190)">
      {Array.from({length: 100}, (_, i) => (
        <g key={i} transform={`rotate(${i * 3.6})`}>
          <path className={s.ray} style={{ animationDelay: `${i * 10}ms` }}
            d="M-2 -77L-4 -183H4L2 -77Z" fill={i < 75 ? 'var(--accent)' : '#c5bcae'}/>
        </g>
      ))}
      <circle r="56" fill="var(--ink)"/>
      <text textAnchor="middle" fill="var(--paper)">
        <tspan x="0" y="-8" fontSize="21">Under</tspan>
        <tspan x="0" y="30" fontSize="40">35</tspan>
      </text>
    </g>
  );
}

function Network() {
  return (
    <g transform="translate(28 88)">
      {Array.from({length: 16}, (_, i) => {
        const x = (i % 4) * 104;
        const y = Math.floor(i / 4) * 56;
        return (
          <g key={i} transform={`translate(${x} ${y})`}>
            <g className={s.arrive} style={{animationDelay: `${i * 48}ms`}}>
              <rect width="96" height="48" rx="24" fill={i < 14 ? 'var(--accent)' : '#c5bcae'}/>
              <circle cx={i < 14 ? 72 : 24} cy="24" r="16" fill="var(--paper)"/>
            </g>
          </g>
        );
      })}
    </g>
  );
}

const drawings = { identity: Identity, banking: Banking, transfers: Remittances, youth: Generation, network: Network };

export function StoryArt({ scene }: { scene: keyof typeof drawings }) {
  const Drawing = drawings[scene];
  return (
    <svg viewBox="0 0 470 380" aria-hidden="true" className={s.drawing}>
      <Drawing />
    </svg>
  );
}
