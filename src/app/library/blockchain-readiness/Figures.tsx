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

const historyScenes = {
  hackathons: <><circle cx="78" cy="58" r="16"/><circle cx="130" cy="50" r="18"/><circle cx="182" cy="58" r="16"/><path d="M52 108a26 22 0 0 1 52 0M104 108a28 24 0 0 1 52 0M156 108a26 22 0 0 1 52 0"/></>,
  priority: <><path d="M78 108V48l52-24 52 24v60"/><path d="M118 108V78h24v30"/><path d="M130 24v18"/></>,
  competition: <><path d="M86 108h88M104 108V78h52v30"/><path d="M118 78V58h24v20"/><path d="M130 58V36l28 10-28 10"/></>,
  sez: <><rect x="62" y="58" width="40" height="50"/><rect x="110" y="38" width="40" height="70"/><rect x="158" y="50" width="40" height="58"/><path d="M54 108h152"/></>,
  mou: <><rect x="58" y="36" width="70" height="72" rx="4"/><rect x="132" y="48" width="70" height="72" rx="4"/><path d="M74 58h38M74 74h30M148 70h38M148 86h28"/></>,
};

export function HistoryArt({ scene }: { scene: keyof typeof historyScenes }) {
  return (
    <svg className={s.scene} viewBox="0 0 260 136" aria-hidden="true" fill="none"
      stroke="currentColor" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
      {historyScenes[scene]}
    </svg>
  );
}
