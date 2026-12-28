'use client';

import { useMemo, useState } from 'react';
import {
  aiReadinessReport,
  COUNTRIES,
  type PillarId,
} from '@/data/reports/ai-readiness-diagnostic';
import { FindingDeck } from './FindingDeck';
import { StippleCanvas } from './StippleCanvas';
import {
  crowdScene,
  foundationTown,
  pathwayScene,
  peerColumns,
  usagePosts,
  useCaseScene,
} from './stipple';

const usageCards = [
  {
    id: 'gap',
    kicker: 'Finding · Connectivity',
    statement: '4G coverage reaches approximately 82 percent of the population. Only 25 percent use the internet.',
    note: 'World Bank, 2026, Sierra Leone AI Readiness Diagnostic.',
  },
  {
    id: 'offline',
    kicker: 'Finding · Coverage without use',
    statement: 'An estimated 3.29 million adults live within covered areas but do not use the internet.',
    note: 'About 210,000 adults remain outside coverage.',
  },
  {
    id: 'power',
    kicker: 'Finding · Electricity',
    statement: 'Only 36 percent of the population has access to electricity.',
    note: 'Electricity powers devices and the networks, cloud, and computing equipment AI depends on.',
  },
  {
    id: 'device',
    kicker: 'Finding · Affordability',
    statement: 'Smartphone ownership is 28.5 percent of adults. The cheapest 4G device costs SLE 300 ($14).',
    note: 'That device is 22 percent of a month’s income for the average citizen, and 66 percent for the bottom 10 percent.',
  },
] as const;

export function UsageFinding() {
  const dots = useMemo(() => (width: number, height: number) => usagePosts(width, height), []);
  return (
    <section className="ready-find" id="gap">
      <div className="ready-find-copy">
        <p className="ready-num">01</p>
        <h2>The network reaches most people. Use does not.</h2>
        <FindingDeck cards={usageCards} label="Usage-gap findings" />
        <p>
          While 4G coverage reaches approximately 82 percent of Sierra Leone’s population, only 25 percent
          use the internet. Device and data costs, reliability, and electricity sit behind that gap.
          Figure 5.1 reports internet use as 25.1 percent.
        </p>
        <p className="ready-caption">
          Figure 5.1. International Telecommunication Union via World Bank WDI. Sierra Leone, Benin, and Ghana: 2024.
        </p>
      </div>
      <div className="ready-pic ready-pic-chart">
        <StippleCanvas dots={dots} label="Stippled chart of 82 percent 4G coverage, 36 percent electricity access, 25 percent internet use, and Figure 5.1 peer internet-use rates." />
        <div className="ready-chart-legend ready-chart-legend-top">
          <span>82% coverage</span>
          <span>36% electricity</span>
          <span>25% use</span>
        </div>
        <div className="ready-chart-legend ready-chart-legend-peers">
          <span>Sierra Leone 25.1</span>
          <span>Benin 34.0</span>
          <span>Ghana 72.2</span>
          <span>AFWC 41.4</span>
          <span>HIC 91.7</span>
        </div>
      </div>
    </section>
  );
}

export function FoundationsFinding() {
  const pillars = aiReadinessReport.framework.pillars;
  const [active, setActive] = useState<PillarId>('connectivity');
  const index = pillars.findIndex((pillar) => pillar.id === active);
  const pillar = pillars[index] ?? pillars[0];
  const dots = useMemo(
    () => (width: number, height: number) => foundationTown(width, height, Math.max(0, index)),
    [index],
  );

  return (
    <section className="ready-find ready-find-flip" id="framework">
      <div className="ready-pic">
        <StippleCanvas dots={dots} label="Five stippled buildings for the 4Cs+R foundations." />
        <p className="ready-pic-label">{pillar.name}</p>
      </div>
      <div className="ready-find-copy">
        <p className="ready-num">02</p>
        <h2>Four foundations, plus responsible AI.</h2>
        <p>
          AI readiness depends on Context, Connectivity, Compute, and Competency, which in turn require
          legal and institutional enablers for coordination and responsible AI governance. Key elements of
          that framework have been drafted and are not yet enacted.
        </p>
        <div className="ready-tabs" role="tablist" aria-label="4Cs+R pillars">
          {pillars.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={item.id === active}
              className={item.id === active ? 'is-on' : undefined}
              onClick={() => setActive(item.id)}
            >
              {item.name}
            </button>
          ))}
        </div>
        <p className="ready-statement">{pillar.finding}</p>
        <p className="ready-caption">
          {pillar.headline} — {pillar.headlineNote}. SPI rose from 46 in 2016 to 60 in 2024.
        </p>
      </div>
    </section>
  );
}

function parseValue(raw: string) {
  if (raw === 'N/A') return 0;
  if (raw.includes('million')) return 1_250_000;
  return Number(raw.replace(/[% ,]/g, ''));
}

export function PeersFinding() {
  const headlineIds = ['spi', 'internet', 'g4', 'servers', 'papers'] as const;
  const rows = aiReadinessReport.benchmarks.filter((row) => headlineIds.includes(row.id as (typeof headlineIds)[number]));
  const [activeId, setActiveId] = useState<(typeof headlineIds)[number]>('internet');
  const row = rows.find((item) => item.id === activeId) ?? rows[0];
  const values = COUNTRIES.map((country) => parseValue(row.values[country.key]));
  const visual = values.map((value, index) => {
    if (row.id === 'servers' || row.id === 'papers') {
      return index === 4 ? Math.max(...values.slice(0, 4)) : value;
    }
    return value;
  });
  const dots = useMemo(
    () => (width: number, height: number) => peerColumns(width, height, visual, 0),
    [visual],
  );

  return (
    <section className="ready-find" id="peers">
      <div className="ready-find-copy">
        <p className="ready-num">03</p>
        <h2>Where Sierra Leone stands against peers.</h2>
        <p>
          Five headline indicators from Table 1.1. Sierra Leone’s internet use is 25 percent, against
          34 percent in Benin and 72 percent in Ghana. Local compute is 11 secure internet servers per
          million people. AI research output is 22 publications from 2000 to 2024.
        </p>
        <div className="ready-tabs" role="tablist" aria-label="Table 1.1 indicators">
          {rows.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={item.id === activeId}
              className={item.id === activeId ? 'is-on' : undefined}
              onClick={() => setActiveId(item.id as (typeof headlineIds)[number])}
            >
              {item.label}
            </button>
          ))}
        </div>
        <ul className="ready-figure-list">
          {COUNTRIES.map((country) => (
            <li key={country.key}>
              <span>{country.label}</span>
              <strong>{row.values[country.key]}</strong>
            </li>
          ))}
        </ul>
        {(row.id === 'servers' || row.id === 'papers') && (
          <p className="ready-caption">
            High-income values sit far above the other comparators. The column is capped so Sierra Leone remains visible; the figure list keeps the source values.
          </p>
        )}
      </div>
      <div className="ready-pic">
        <StippleCanvas dots={dots} label={`Stippled columns for ${row.label}.`} />
        <p className="ready-pic-label">{row.label}</p>
      </div>
    </section>
  );
}

export function PathwaysFinding() {
  const pathways = aiReadinessReport.pathways;
  const [stage, setStage] = useState(0);
  const current = pathways[stage];
  const dots = useMemo(() => (width: number, height: number) => pathwayScene(width, height, stage), [stage]);

  return (
    <section className="ready-find ready-find-flip" id="pathways">
      <div className="ready-pic">
        <StippleCanvas dots={dots} label="Stippled path through Adopt, Adapt, and Advance." />
        <p className="ready-pic-label">{current.name}</p>
      </div>
      <div className="ready-find-copy">
        <p className="ready-num">04</p>
        <h2>Adopt now. Adapt as foundations strengthen.</h2>
        <p>
          Given the maturity of Sierra Leone’s digital ecosystem, the Report proposes a combination of
          adoption and, later, adaptation. Countries do not need every foundation in place before they
          begin to benefit from AI. {aiReadinessReport.smallAi}
        </p>
        <div className="ready-tabs" role="tablist" aria-label="3A pathways">
          {pathways.map((item, index) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={index === stage}
              className={index === stage ? 'is-on' : undefined}
              onClick={() => setStage(index)}
            >
              {item.name}
            </button>
          ))}
        </div>
        <p className="ready-statement">{current.sierraLeone}</p>
        <p className="ready-caption">
          {current.verb}. {current.cost}. {current.skills}.
        </p>
      </div>
    </section>
  );
}

export function UseCasesFinding() {
  const cases = aiReadinessReport.useCases;
  const [active, setActive] = useState(0);
  const current = cases[active];
  const kind = current.id as 'nuru' | 'chilecompra' | 'mbaza';
  const dots = useMemo(() => (width: number, height: number) => useCaseScene(width, height, kind), [kind]);

  return (
    <section className="ready-find" id="usecases">
      <div className="ready-find-copy">
        <p className="ready-num">05</p>
        <h2>Not every AI tool asks the same of the foundations.</h2>
        <p>{aiReadinessReport.useCaseNote}</p>
        <div className="ready-tabs" role="tablist" aria-label="Illustrative use cases">
          {cases.map((item, index) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={index === active}
              className={index === active ? 'is-on' : undefined}
              onClick={() => setActive(index)}
            >
              {item.sector}
            </button>
          ))}
        </div>
        <p className="ready-statement">{current.title}</p>
        <p>{current.summary}</p>
        <p className="ready-caption">Based on {current.basedOn}. {current.lesson}</p>
      </div>
      <div className="ready-pic">
        <StippleCanvas dots={dots} label={`Stippled scene for ${current.title}.`} />
        <p className="ready-pic-label">{current.sector}</p>
      </div>
    </section>
  );
}

export function CloseCrowd() {
  const dots = useMemo(() => (width: number, height: number) => crowdScene(width, height), []);
  return (
    <div className="ready-crowd">
      <StippleCanvas dots={dots} label="A stippled crowd of figures closing the summary." />
    </div>
  );
}
