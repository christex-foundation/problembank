import { blockchainReadinessReport as r } from '@/data/reports/blockchain-readiness';
import { SL_DISTRICTS } from '@/data/reports/sierra-leone-map';
import s from './scenes.module.css';

const laws = r.legalRegulatory.enactedLegislation;
const institutions = r.institutions.list;
const partners = r.deliveryEnablers.partners;
const milestones = r.blockchainHistory.milestones;
const gaps = r.criticalGaps.gaps;
const cases = r.priorityUseCases.cases;
const phases = r.immediateActions.phases;

function UseCaseDrawing({ id }: { id: string }) {
  if (id === 'identity') {
    return (
      <svg viewBox="0 0 220 180" aria-hidden="true">
        {Array.from({ length: 8 }, (_, i) => (
          <g key={i} transform={`translate(${16 + (i % 4) * 50} ${18 + Math.floor(i / 4) * 78})`}>
            <rect width="42" height="66" rx="4" fill="var(--accent)" />
            <circle cx="21" cy="24" r="9" fill="var(--paper)" />
            <path d="M8 50a13 13 0 0 1 26 0Z" fill="var(--paper)" />
          </g>
        ))}
      </svg>
    );
  }
  if (id === 'wallets') {
    return (
      <svg viewBox="0 0 220 180" aria-hidden="true">
        <rect x="38" y="48" width="144" height="92" rx="10" fill="var(--accent)" />
        <rect x="118" y="74" width="78" height="40" rx="8" fill="var(--ink)" />
        <circle cx="142" cy="94" r="8" fill="var(--paper)" />
      </svg>
    );
  }
  if (id === 'public-payments') {
    return (
      <svg viewBox="0 0 220 180" aria-hidden="true">
        <path d="M30 70 L110 28 L190 70 Z" fill="var(--accent)" />
        <rect x="48" y="78" width="18" height="62" fill="var(--accent)" />
        <rect x="82" y="78" width="18" height="62" fill="var(--accent)" />
        <rect x="116" y="78" width="18" height="62" fill="var(--accent)" />
        <rect x="150" y="78" width="18" height="62" fill="var(--accent)" />
        <rect x="36" y="140" width="148" height="12" fill="var(--ink)" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 220 180" aria-hidden="true">
      <g transform="translate(62 28) scale(.22)" fill="var(--accent)">
        {SL_DISTRICTS.map((district) => <path key={district.id} d={district.d} />)}
      </g>
      <path d="M28 148 C 78 58, 142 58, 192 148" fill="none" stroke="var(--red-ink)" strokeWidth="4" />
    </svg>
  );
}

function money(investment: string) {
  const match = investment.match(/[$€](\d+)/);
  return match ? Number(match[1]) : 0;
}

export function LegalScene() {
  return (
    <figure className={s.scene}>
      <svg viewBox="0 0 640 420" role="img" aria-label="Nine enacted laws stand as a foundation. Four openings remain: DLT providers, exchanges, custody, and AML guidance.">
        {laws.map((law, index) => {
          const col = index % 3;
          const row = Math.floor(index / 3);
          return (
            <g key={law.legislation} className={s.rise} style={{ animationDelay: `${index * 70}ms` }}>
              <rect x={36 + col * 150} y={250 - row * 78} width="132" height="68" fill="var(--accent)" />
            </g>
          );
        })}
        {[0, 1, 2, 3].map((index) => (
          <rect
            key={index}
            className={s.rise}
            style={{ animationDelay: `${700 + index * 90}ms` }}
            x={36 + index * 108}
            y={328}
            width="96"
            height="68"
            fill="none"
            stroke="var(--accent)"
            strokeWidth="3"
            strokeDasharray="8 7"
          />
        ))}
      </svg>
      <figcaption>
        <strong>9</strong>
        <h3>Enacted laws</h3>
        <p>Four openings remain.</p>
        <ul className={s.labels}>
          <li>DLT providers</li>
          <li>Exchanges</li>
          <li>Custody</li>
          <li>AML guidance</li>
        </ul>
      </figcaption>
    </figure>
  );
}

export function InstitutionsScene() {
  return (
    <figure className={s.scene}>
      <svg viewBox="0 0 640 420" role="img" aria-label="Nine institutions are present. A clearer role map is still missing.">
        {institutions.map((item, index) => {
          const angle = (index / institutions.length) * Math.PI * 2 - Math.PI / 2;
          const x = 320 + Math.cos(angle) * 148;
          const y = 210 + Math.sin(angle) * 128;
          return (
            <g key={item.acronym} className={s.rise} style={{ animationDelay: `${index * 60}ms` }}>
              <circle cx={x} cy={y} r="34" fill="var(--accent)" />
              <text x={x} y={y + 5} textAnchor="middle" fill="var(--paper)" fontSize="13">{item.acronym}</text>
            </g>
          );
        })}
        <circle cx="320" cy="210" r="46" fill="var(--ink)" />
        <text x="320" y="216" textAnchor="middle" fill="var(--paper)" fontSize="22">9</text>
      </svg>
      <figcaption>
        <strong>9</strong>
        <h3>Institutions</h3>
        <p>Role map still missing.</p>
      </figcaption>
    </figure>
  );
}

export function PartnersScene() {
  const dollars = partners.filter((partner) => partner.investment.includes('$'));
  const euro = partners.find((partner) => partner.investment.includes('€'));
  const max = Math.max(...dollars.map((partner) => money(partner.investment)));

  return (
    <figure className={`${s.scene} ${s.dark}`}>
      <svg viewBox="0 0 640 420" role="img" aria-label="Dollar investments drawn to scale. WARDIP2 is 137 million dollars, marked regional. The EU and UNCDF figure is 352 million euros.">
        {dollars.map((partner, index) => {
          const radius = 28 + (money(partner.investment) / max) * 62;
          const x = 90 + index * 150;
          return (
            <g key={partner.partner} className={s.rise} style={{ animationDelay: `${index * 80}ms` }}>
              <circle cx={x} cy="210" r={radius} fill={partner.scope === 'regional' ? '#e2b15a' : 'var(--red-bright)'} />
              <text x={x} y="360" textAnchor="middle" fill="var(--paper)" fontSize="16">{partner.investment}</text>
            </g>
          );
        })}
      </svg>
      <figcaption>
        <strong>{euro?.investment}</strong>
        <h3>EU / UNCDF</h3>
        <p>$137M is regional.</p>
      </figcaption>
    </figure>
  );
}

export function HistoryScene() {
  return (
    <figure className={s.scene}>
      <svg viewBox="0 0 640 420" role="img" aria-label="Five dated milestones run from blockchain hackathons in 2023 to the SIGN Foundation MoU in November 2025.">
        <path className={s.draw} d="M48 300 C 160 300, 150 120, 280 150 S 430 340, 590 120" fill="none" stroke="var(--accent)" strokeWidth="10" strokeLinecap="round" />
        {milestones.map((item, index) => {
          const points = [
            [48, 300],
            [190, 168],
            [320, 168],
            [455, 250],
            [590, 120],
          ] as const;
          const [x, y] = points[index];
          return (
            <g key={item.title} className={s.rise} style={{ animationDelay: `${200 + index * 90}ms` }}>
              <circle cx={x} cy={y} r="16" fill="var(--ink)" />
              <text x={x} y={y - 28} textAnchor="middle" fill="var(--ink)" fontSize="14">{item.date}</text>
            </g>
          );
        })}
      </svg>
      <figcaption>
        <strong>2025</strong>
        <h3>National MoU</h3>
        <p>Hackathons to a sovereign commitment.</p>
      </figcaption>
    </figure>
  );
}

export function GapsScene() {
  return (
    <figure className={s.scene}>
      <ol id="chapter-8" className={s.gapField} aria-label="Twelve policy gaps: seven missing, five partial. Gaps 06 and 07 are the legal prerequisites.">
        {gaps.map((gap, index) => (
          <li
            key={gap.num}
            data-status={gap.status}
            data-prereq={gap.num === '06' || gap.num === '07' ? 'true' : undefined}
            className={s.rise}
            style={{ animationDelay: `${index * 45}ms` }}
          >
            <span>{gap.num}</span>
          </li>
        ))}
      </ol>
      <figcaption>
        <strong>7</strong>
        <h3>Missing</h3>
        <p>5 partial. 06 and 07 first.</p>
      </figcaption>
    </figure>
  );
}

export function UseCasesScene() {
  return (
    <figure className={s.scene}>
      <div className={s.caseRow}>
        {cases.map((item, index) => (
          <div key={item.id} className={s.caseMark}>
            <UseCaseDrawing id={item.id} />
            <p>{['Identity', 'Wallets', 'Public payments', 'Remittances'][index]}</p>
          </div>
        ))}
      </div>
      <figcaption>
        <strong>4</strong>
        <h3>Use cases</h3>
        <p>Identity, wallets, payments, remittances.</p>
      </figcaption>
    </figure>
  );
}

export function ActionsScene() {
  return (
    <figure className={s.scene}>
      <svg viewBox="0 0 640 420" role="img" aria-label="Three phases assemble in order: legal foundations, institutional stack, then pre-pilot discipline.">
        {phases.map((phase, index) => (
          <g key={phase.numeral} className={s.rise} style={{ animationDelay: `${index * 140}ms` }}>
            <rect x={70 + index * 180} y={250 - index * 70} width="150" height={90 + index * 70} fill={index === 2 ? 'var(--ink)' : 'var(--accent)'} />
            <text x={145 + index * 180} y={290 - index * 70} textAnchor="middle" fill="var(--paper)" fontSize="28">{phase.numeral}</text>
          </g>
        ))}
      </svg>
      <figcaption>
        <strong>Phase I</strong>
        <h3>Legal foundations</h3>
        <p>Phase I is the legal stack.</p>
      </figcaption>
    </figure>
  );
}
