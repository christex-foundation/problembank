'use client';

import { useMemo, type ReactNode } from 'react';
import {
  aiReadinessReport,
  COUNTRIES,
  type HorizonId,
  type PillarId,
} from '@/data/reports/ai-readiness-diagnostic';
import { MorphCanvas } from './MorphCanvas';
import { RoadmapScene } from './RoadmapScene';
import { StippleCanvas } from './StippleCanvas';
import {
  crowdScene,
  foundationTown,
  pathwayScene,
  peerColumns,
  usagePosts,
  useCaseScene,
  type Dot,
} from './stipple';
import { usePrefersReducedMotion } from './usePrefersReducedMotion';
import { useScrollBeats } from './useScrollBeats';

type Beat = {
  id: string;
  kicker: string;
  statement: string;
  note: string;
  extra?: ReactNode;
};

function parseValue(raw: string) {
  if (raw === 'N/A') return 0;
  if (raw.includes('million')) return 1_250_000;
  return Number(raw.replace(/[% ,]/g, ''));
}

function ScrollFinding({
  id,
  flip,
  num,
  title,
  intro,
  beats,
  pills,
  visual,
  visualLabel,
  picClass,
  legend,
}: {
  id: string;
  flip?: boolean;
  num: string;
  title: string;
  intro: ReactNode;
  beats: readonly Beat[];
  pills: ReadonlyArray<{ id: string; label: string }>;
  visual: (stage: number) => (width: number, height: number) => Dot[];
  visualLabel: (stage: number) => string;
  picClass?: string;
  legend?: (stage: number) => ReactNode;
}) {
  const reduced = usePrefersReducedMotion();
  const { active, setBeatRef, jumpTo } = useScrollBeats(beats.length, reduced);
  const dots = useMemo(() => visual(active), [visual, active]);
  const visualFor = visual;

  return (
    <section className={`ready-find ready-scroll${flip ? ' ready-find-flip' : ''}`} id={id} data-active-beat={reduced ? 'all' : String(active)}>
      <div className="ready-find-copy">
        <p className="ready-num">{num}</p>
        <h2>{title}</h2>
        {intro}
      </div>
      <div className={`ready-pic${picClass ? ` ${picClass}` : ''}`}>
        <div className="ready-tabs" role="tablist" aria-label={`${title} beats`}>
          {pills.map((pill, index) => (
            <button
              key={pill.id}
              type="button"
              role="tab"
              aria-selected={!reduced && index === active}
              className={!reduced && index === active ? 'is-on' : undefined}
              onClick={() => jumpTo(index)}
            >
              {pill.label}
            </button>
          ))}
        </div>
        <div className="ready-pic-frame">
          {reduced ? (
            <StippleCanvas dots={visualFor(beats.length - 1)} label={visualLabel(beats.length - 1)} />
          ) : (
            <MorphCanvas dots={dots} sceneKey={active} label={visualLabel(active)} />
          )}
          {legend ? legend(reduced ? beats.length - 1 : active) : null}
        </div>
      </div>
      <div className="ready-beats">
        {beats.map((beat, index) => (
          <article
            key={beat.id}
            className={`ready-beat${!reduced && index === active ? ' is-on' : ''}`}
            data-scroll-beat={index}
            ref={(node) => setBeatRef(index, node)}
          >
            {reduced ? (
              <div className="ready-beat-visual">
                <div className="ready-pic-frame">
                  <StippleCanvas dots={visualFor(index)} label={visualLabel(index)} />
                  {legend ? legend(index) : null}
                </div>
              </div>
            ) : null}
            <p className="ready-deck-kicker">{beat.kicker}</p>
            <p className="ready-statement">{beat.statement}</p>
            <p className="ready-caption">{beat.note}</p>
            {beat.extra}
          </article>
        ))}
      </div>
    </section>
  );
}

const usageBeats: Beat[] = [
  {
    id: 'coverage',
    kicker: 'Beat 1 · 4G coverage',
    statement: '4G coverage reaches approximately 82 percent of Sierra Leone’s population.',
    note: 'World Bank, 2026, Sierra Leone AI Readiness Diagnostic.',
  },
  {
    id: 'electricity',
    kicker: 'Beat 2 · Electricity',
    statement: 'Only 36 percent of the population has access to electricity.',
    note: 'Electricity powers devices and the networks, cloud, and computing equipment AI depends on.',
  },
  {
    id: 'use',
    kicker: 'Beat 3 · Internet use',
    statement: 'Only 25 percent use the internet. An estimated 3.29 million adults live within covered areas but do not use it.',
    note: 'About 210,000 adults remain outside coverage. Figure 5.1 reports internet use as 25.1 percent.',
  },
  {
    id: 'peers',
    kicker: 'Beat 4 · Figure 5.1',
    statement: 'Sierra Leone’s internet use is 25.1 percent, against 34.0 in Benin, 72.2 in Ghana, 41.4 in AFWC, and 91.7 in high-income countries.',
    note: 'Figure 5.1. International Telecommunication Union via World Bank WDI. Sierra Leone, Benin, and Ghana: 2024.',
  },
];

export function UsageFinding() {
  const visual = useMemo(
    () => (stage: number) => (width: number, height: number) => usagePosts(width, height, stage),
    [],
  );
  return (
    <ScrollFinding
      id="gap"
      num="01"
      title="The network reaches most people. Use does not."
      intro={
        <p>
          While 4G coverage reaches approximately 82 percent of Sierra Leone’s population, only 25 percent
          use the internet. Device and data costs, reliability, and electricity sit behind that gap.
        </p>
      }
      beats={usageBeats}
      pills={[
        { id: 'coverage', label: '82% coverage' },
        { id: 'electricity', label: '36% electricity' },
        { id: 'use', label: '25% use' },
        { id: 'peers', label: 'Figure 5.1' },
      ]}
      visual={visual}
      visualLabel={(stage) =>
        [
          'Stippled chart highlighting 82 percent 4G coverage.',
          'Stippled chart highlighting 36 percent electricity access.',
          'Stippled chart highlighting 25 percent internet use.',
          'Stippled chart of Figure 5.1 peer internet-use rates.',
        ][stage] ?? 'Stippled usage-gap chart.'
      }
      picClass="ready-pic-chart"
      legend={(stage) => (
        <>
          <div className="ready-chart-legend ready-chart-legend-top">
            <span className={stage === 0 ? 'is-on' : undefined}>82% coverage</span>
            <span className={stage === 1 ? 'is-on' : undefined}>36% electricity</span>
            <span className={stage === 2 ? 'is-on' : undefined}>25% use</span>
          </div>
          {stage >= 3 ? (
            <div className="ready-chart-legend ready-chart-legend-peers is-on">
              <span>Sierra Leone 25.1</span>
              <span>Benin 34.0</span>
              <span>Ghana 72.2</span>
              <span>AFWC 41.4</span>
              <span>HIC 91.7</span>
            </div>
          ) : null}
        </>
      )}
    />
  );
}

export function FoundationsFinding() {
  const pillars = ['context', 'connectivity', 'compute', 'competency', 'responsible'].map(
    (id) => aiReadinessReport.framework.pillars.find((pillar) => pillar.id === id)!,
  );
  const visual = useMemo(
    () => (stage: number) => (width: number, height: number) => foundationTown(width, height, stage),
    [],
  );
  const beats: Beat[] = pillars.map((pillar) => ({
    id: pillar.id,
    kicker: `${pillar.code} · ${pillar.name}`,
    statement: pillar.finding,
    note: `${pillar.headline} — ${pillar.headlineNote}.`,
    extra:
      pillar.id === 'context' ? (
        <p className="ready-spi" data-spi-flow="true">
          SPI rose from 46 in 2016 to 60 in 2024.
        </p>
      ) : null,
  }));

  return (
    <ScrollFinding
      id="framework"
      flip
      num="02"
      title="Four foundations, plus responsible AI."
      intro={
        <p>
          AI readiness depends on Context, Connectivity, Compute, and Competency, which in turn require
          legal and institutional enablers for coordination and responsible AI governance. Key elements of
          that framework have been drafted and are not yet enacted. SPI rose from 46 in 2016 to 60 in 2024.
        </p>
      }
      beats={beats}
      pills={pillars.map((pillar) => ({
        id: pillar.id,
        label: pillar.id === 'responsible' ? 'Responsible' : pillar.name,
      }))}
      visual={visual}
      visualLabel={(stage) => `Stippled buildings for the 4Cs+R foundations, highlighting ${pillars[stage]?.name ?? 'Responsible AI'}.`}
      legend={(stage) => <p className="ready-pic-label">{pillars[stage]?.name}</p>}
    />
  );
}

const PEER_IDS = ['internet', 'g4', 'servers', 'papers'] as const;

export function PeersFinding() {
  const rows = useMemo(
    () => PEER_IDS.map((id) => aiReadinessReport.benchmarks.find((row) => row.id === id)!),
    [],
  );
  const visuals = useMemo(
    () =>
      rows.map((row) => {
        const values = COUNTRIES.map((country) => parseValue(row.values[country.key]));
        return values.map((value, index) => {
          if (row.id === 'servers' || row.id === 'papers') {
            return index === 4 ? Math.max(...values.slice(0, 4)) : value;
          }
          return value;
        });
      }),
    [rows],
  );

  const visual = useMemo(
    () => (stage: number) => (width: number, height: number) =>
      peerColumns(width, height, visuals[stage] ?? visuals[0], 0),
    [visuals],
  );
  const beats: Beat[] = rows.map((row) => ({
    id: row.id,
    kicker: `Table 1.1 · ${row.label}`,
    statement: `Sierra Leone: ${row.values.sierraLeone}. Benin ${row.values.benin}. Ghana ${row.values.ghana}.`,
    note:
      row.id === 'servers' || row.id === 'papers'
        ? `AFWC ${row.values.afwc}. High-income countries ${row.values.hic}. The column is capped so Sierra Leone remains visible; the figures keep the source values.`
        : `AFWC ${row.values.afwc}. High-income countries ${row.values.hic}.`,
    extra: (
      <ul className="ready-figure-list">
        {COUNTRIES.map((country) => (
          <li key={country.key}>
            <span>{country.label}</span>
            <strong>{row.values[country.key]}</strong>
          </li>
        ))}
      </ul>
    ),
  }));

  return (
    <ScrollFinding
      id="peers"
      num="03"
      title="Where Sierra Leone stands against peers."
      intro={
        <p>
          Four headline indicators from Table 1.1. Sierra Leone’s internet use is 25 percent, against
          34 percent in Benin and 72 percent in Ghana. Local compute is 11 secure internet servers per
          million people. AI research output is 22 publications from 2000 to 2024.
        </p>
      }
      beats={beats}
      pills={rows.map((row) => ({
        id: row.id,
        label:
          row.id === 'internet'
            ? 'Internet use'
            : row.id === 'g4'
              ? '4G coverage'
              : row.id === 'servers'
                ? 'Secure servers'
                : 'AI papers',
      }))}
      visual={visual}
      visualLabel={(stage) => `Stippled columns for ${rows[stage]?.label ?? rows[0].label}.`}
      legend={(stage) => <p className="ready-pic-label">{rows[stage]?.label}</p>}
    />
  );
}

export function PathwaysFinding() {
  const pathways = aiReadinessReport.pathways;
  const visual = useMemo(
    () => (stage: number) => (width: number, height: number) => pathwayScene(width, height, stage),
    [],
  );
  const beats: Beat[] = pathways.map((item) => ({
    id: item.id,
    kicker: `${item.step} · ${item.name}${item.id === 'advance' ? ' · locked' : ''}`,
    statement: item.sierraLeone,
    note: `${item.verb}. ${item.cost}. ${item.skills}.`,
  }));

  return (
    <ScrollFinding
      id="pathways"
      flip
      num="04"
      title="Adopt now. Adapt as foundations strengthen."
      intro={
        <p>
          Given the maturity of Sierra Leone’s digital ecosystem, the Report proposes a combination of
          adoption and, later, adaptation. Countries do not need every foundation in place before they
          begin to benefit from AI. {aiReadinessReport.smallAi}
        </p>
      }
      beats={beats}
      pills={pathways.map((item) => ({ id: item.id, label: item.id === 'advance' ? 'Advance · locked' : item.name }))}
      visual={visual}
      visualLabel={(stage) => `Stippled path highlighting ${pathways[stage]?.name ?? 'Adopt'}.`}
      legend={(stage) => <p className="ready-pic-label">{pathways[stage]?.name}</p>}
    />
  );
}

export function UseCasesFinding() {
  const cases = aiReadinessReport.useCases;
  const visual = useMemo(
    () => (stage: number) => (width: number, height: number) =>
      useCaseScene(width, height, (cases[stage]?.id ?? 'nuru') as 'nuru' | 'chilecompra' | 'mbaza'),
    [cases],
  );
  const beats: Beat[] = cases.map((item) => ({
    id: item.id,
    kicker: `${item.sector} · ${item.title}`,
    statement: item.summary,
    note: `Based on ${item.basedOn}. ${item.lesson}`,
    extra: (
      <ul className="ready-figure-list" data-requirements={item.id}>
        {(Object.keys(item.requirements) as PillarId[]).map((pillar) => (
          <li key={pillar}>
            <span>{aiReadinessReport.framework.pillars.find((entry) => entry.id === pillar)?.name ?? pillar}</span>
            <strong>{item.requirements[pillar]}</strong>
          </li>
        ))}
      </ul>
    ),
  }));

  return (
    <ScrollFinding
      id="usecases"
      num="05"
      title="Not every AI tool asks the same of the foundations."
      intro={<p>{aiReadinessReport.useCaseNote}</p>}
      beats={beats}
      pills={cases.map((item) => ({ id: item.id, label: item.sector }))}
      visual={visual}
      visualLabel={(stage) => `Stippled scene for ${cases[stage]?.title ?? cases[0].title}.`}
      legend={(stage) => <p className="ready-pic-label">{cases[stage]?.sector}</p>}
    />
  );
}

const ROADMAP_HIGHLIGHTS: Record<HorizonId, readonly string[]> = {
  short: ['r1', 'r15', 'r34', 'r41'],
  medium: ['r9', 'r27', 'r32', 'r43'],
  long: ['r7', 'r17', 'r44', 'r48'],
};

export function RoadmapFinding() {
  const reduced = usePrefersReducedMotion();
  const horizons: Array<{ id: HorizonId; label: string; title: string }> = [
    { id: 'short', label: 'Short', title: 'Short-term actions' },
    { id: 'medium', label: 'Medium', title: 'Medium-term actions' },
    { id: 'long', label: 'Long', title: 'Long-term actions' },
  ];
  const { active, setBeatRef, jumpTo } = useScrollBeats(horizons.length, reduced);
  const horizon = horizons[active] ?? horizons[0];

  return (
    <section className="ready-find ready-find-flip ready-scroll" id="roadmap" data-active-beat={reduced ? 'all' : String(active)} data-horizon={reduced ? 'all' : horizon.id}>
      <div className="ready-pic">
        <div className="ready-tabs" role="tablist" aria-label="Recommendation horizon">
          {horizons.map((item, index) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={!reduced && index === active}
              className={!reduced && index === active ? 'is-on' : undefined}
              onClick={() => jumpTo(index)}
            >
              {item.label}
            </button>
          ))}
        </div>
        <RoadmapScene horizon={horizon.id} morph={!reduced} />
      </div>
      <div className="ready-find-copy">
        <p className="ready-num">06</p>
        <h2>A sequenced roadmap for the national AI strategy.</h2>
        <p>
          The Report groups quick wins, medium-term actions, and long-term actions under four objectives.
          Every item is taken from Table A and Table 9.1. The lines below are findings from the diagnostic, not quotations.
        </p>
      </div>
      <div className="ready-beats">
        {horizons.map((item, index) => {
          const actions = ROADMAP_HIGHLIGHTS[item.id]
            .map((id) => aiReadinessReport.recommendations.find((row) => row.id === id))
            .filter((row): row is NonNullable<typeof row> => Boolean(row));
          return (
            <article
              key={item.id}
              className={`ready-beat${!reduced && index === active ? ' is-on' : ''}`}
              data-scroll-beat={index}
              data-horizon={item.id}
              ref={(node) => setBeatRef(index, node)}
            >
              {reduced ? (
                <div className="ready-beat-visual">
                  <RoadmapScene horizon={item.id} morph={false} />
                </div>
              ) : null}
              <p className="ready-deck-kicker">06 · {item.title}</p>
              <ul className="ready-action-list">
                {actions.map((action) => (
                  <li key={action.id}>
                    <strong>
                      Objective {action.objective} · {action.area}
                    </strong>
                    <span>{action.text}</span>
                  </li>
                ))}
              </ul>
            </article>
          );
        })}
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
