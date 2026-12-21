import type { IdHeadlineStat } from '@/data/reports/digital-identity';

export function IdHeadlineLedger({ items }: { items: readonly IdHeadlineStat[] }) {
  return (
    <dl className="figures" aria-label="Headline figures">
      {items.map(({ code, stat, unit, key, note }, index) => (
        <div className="figure" key={code}>
          {index === 2 && <span className="tape tape-a" aria-hidden="true" />}
          <dt className="fig-label"><span className="fig-code">{code}</span>{key}</dt>
          <dd className="fig-num">{stat.slice(0, -unit.length)}<span>{unit}</span></dd>
          <dd className="fig-note">{note}</dd>
        </div>
      ))}
    </dl>
  );
}
