'use client';

import { useMemo, type ReactNode } from 'react';
import {
  aiReadinessReport,
  COUNTRIES,
  type HorizonId,
  type PillarId,
} from '@/data/reports/ai-readiness-diagnostic';
import {
  closeScene,
  foundationPlace,
  pathwayRoad,
  peerScene,
  usageCrowd,
  useCaseArt,
} from './lineart';
import { MorphCanvas } from './MorphCanvas';
import { RoadmapScene } from './RoadmapScene';
import { StippleCanvas } from './StippleCanvas';
import { type Dot } from './stipple';
import { usePrefersReducedMotion } from './usePrefersReducedMotion';
import { useScrollBeats } from './useScrollBeats';

type Beat = {
  id: string;
  kicker: string;
  statement: string;
  note: string;
  extra?: ReactNode;
};

function ScrollFinding({
  id,
  flip,
  num,
  title,
  intro,
  beats,
  cues,
  visual,
  visualLabel,
  legend,
}: {
  id: string;
  flip?: boolean;
  num: string;
  title: string;
  intro: ReactNode;
  beats: readonly Beat[];
  cues: ReadonlyArray<{ id: string; label: string }>;
  visual: (stage: number) => (width: number, height: number) => Dot[];
  visualLabel: (stage: number) => string;
  legend?: (stage: number) => ReactNode;
}) {
  const reduced = usePrefersReducedMotion();
  const { active, progress, setBeatRef, jumpTo } = useScrollBeats(beats.length, reduced);
  const dots = useMemo(() => visual(active), [visual, active]);
  const next = useMemo(
    () => visual(Math.min(beats.length - 1, active + 1)),
    [visual, active, beats.length],
  );

  return (
    <section className={`ready-find ready-scroll${flip ? ' ready-find-flip' : ''}`} id={id} data-active-beat={reduced ? 'all' : String(active)}>
      <div className="ready-find-copy">
        <p className="ready-num">{num}</p>
        <h2>{title}</h2>
        {intro}
      </div>
      <div className="ready-pic">
        <div className="ready-cues">
          {cues.map((cue, index) => (
            <button
              key={cue.id}
              type="button"
              aria-label={cue.label}
              aria-current={!reduced && index === active ? 'step' : undefined}
              className={!reduced && index === active ? 'is-on' : undefined}
              onClick={() => jumpTo(index)}
            />
          ))}
        </div>
        <div className="ready-pic-frame">
          {reduced ? (
            <StippleCanvas dots={visual(beats.length - 1)} label={visualLabel(beats.length - 1)} />
          ) : (
            <MorphCanvas
              dots={dots}
              nextDots={next}
              mixTo={active < beats.length - 1 ? Math.max(0, (progress - 0.58) / 0.42) : 0}
              sceneKey={active}
              label={visualLabel(active)}
            />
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
                  <StippleCanvas dots={visual(index)} label={visualLabel(index)} />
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
    kicker: 'The network',
    statement: 'A mast stands over a hundred people. Signal reaches most of them.',
    note: 'World Bank, 2026. 4G coverage is approximately 82 percent of the population.',
  },
  {
    id: 'electricity',
    kicker: 'Power',
    statement: 'Only some of those homes have electricity. Devices, towers, and computers all need it.',
    note: 'Only 36 percent of the population has access to electricity.',
  },
  {
    id: 'use',
    kicker: 'Use',
    statement: 'Only a few hold a lit phone. Device and data cost, unreliable service, and missing power keep the rest offline.',
    note: 'About 3.29 million adults live within coverage but do not use the internet. About 210,000 adults remain outside coverage.',
  },
];

export function UsageFinding() {
  const visual = useMemo(
    () => (stage: number) => (width: number, height: number) => usageCrowd(width, height, stage),
    [],
  );
  return (
    <ScrollFinding
      id="gap"
      num="01"
      title="The network reaches most people. Use does not."
      intro={
        <p>
          Coverage is already wide. Daily use is not. The diagnostic names the obstacles in the same
          breath: the cost of a device and of data, the reliability of the connection, and electricity.
        </p>
      }
      beats={usageBeats}
      cues={[
        { id: 'coverage', label: 'Signal' },
        { id: 'electricity', label: 'Power' },
        { id: 'use', label: 'Use' },
      ]}
      visual={visual}
      visualLabel={(stage) =>
        [
          'A hundred dotted people under a mast. Signal reaches 82 of them.',
          'Thirty-six of the hundred homes are lit for electricity.',
          'Twenty-five of the hundred people hold a lit phone.',
        ][stage] ?? 'A hundred dotted people under a mast.'
      }
      legend={(stage) => (
        <p className="ready-pic-label">
          {stage === 0 ? '82 of 100 in signal' : stage === 1 ? '36 of 100 with electricity' : '25 of 100 using the internet'}
        </p>
      )}
    />
  );
}

export function FoundationsFinding() {
  const pillars = ['context', 'connectivity', 'compute', 'competency', 'responsible'].map(
    (id) => aiReadinessReport.framework.pillars.find((pillar) => pillar.id === id)!,
  );
  const visual = useMemo(
    () => (stage: number) => (width: number, height: number) => foundationPlace(width, height, stage),
    [],
  );
  const beats: Beat[] = pillars.map((pillar) => ({
    id: pillar.id,
    kicker: pillar.name,
    statement:
      pillar.id === 'connectivity'
        ? 'The mast and the wires are already here. Daily use and reliable power are not. Connectivity in this diagnostic includes sustainable energy, not only the radio signal.'
        : pillar.id === 'competency'
          ? 'The AI talent pipeline is limited and fragmented. University ICT programs still focus on hardware and networking rather than applied AI skills. About three-quarters of the population is under 35.'
          : pillar.finding,
    note:
      pillar.id === 'context'
        ? 'ODIN openness is 43, against a regional average of 56. World Bank, 2026.'
        : pillar.id === 'connectivity'
          ? 'World Bank, 2026. Coverage, use, and electricity were set out in the opening scene.'
          : pillar.id === 'competency'
            ? 'Research totals are drawn in the peer scene. World Bank, 2026.'
            : pillar.headlineNote,
    extra:
      pillar.id === 'context' ? (
        <p className="ready-spi" data-spi-flow="true">
          46 → 60
        </p>
      ) : null,
  }));

  return (
    <ScrollFinding
      id="framework"
      flip
      num="02"
      title="The missing rooms under the network."
      intro={
        <p>
          AI readiness depends on Context, Connectivity, Compute, and Competency. Responsible AI holds
          those rooms together. The Data Governance Strategy, the Data Protection Bill, and digital
          governance legislation have been drafted and are not yet enacted.
        </p>
      }
      beats={beats}
      cues={pillars.map((pillar) => ({
        id: pillar.id,
        label: pillar.id === 'responsible' ? 'Responsible' : pillar.name,
      }))}
      visual={visual}
      visualLabel={(stage) => `A stippled public building showing ${pillars[stage]?.name ?? 'Responsible AI'}.`}
      legend={(stage) => (
        <p className="ready-pic-label">
          {pillars[stage]?.id === 'context' ? 'Context · SPI 46 to 60' : pillars[stage]?.name}
        </p>
      )}
    />
  );
}

const PEER_IDS = ['internet', 'g4', 'servers', 'papers'] as const;
const PEER_KINDS = ['internet', 'g4', 'servers', 'papers'] as const;

export function PeersFinding() {
  const rows = useMemo(
    () => PEER_IDS.map((id) => aiReadinessReport.benchmarks.find((row) => row.id === id)!),
    [],
  );
  const visual = useMemo(
    () => (stage: number) => (width: number, height: number) =>
      peerScene(width, height, PEER_KINDS[stage] ?? 'internet'),
    [],
  );
  const beats: Beat[] = rows.map((row) => ({
    id: row.id,
    kicker: row.label,
    statement:
      row.id === 'internet'
        ? 'Internet use in Sierra Leone sits below Benin, Ghana, the region, and high-income countries.'
        : row.id === 'g4'
          ? '4G coverage is already closer to its peers than internet use is.'
          : row.id === 'servers'
            ? 'Local secure servers are scarce. High-income countries sit on a different scale.'
            : 'Published AI research is thin beside Benin, Ghana, and the wider totals.',
    note: 'Table 1.1. World Bank, 2026.',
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
      title="The same measures, in other places."
      intro={
        <p>
          Internet use, coverage, local servers, and published research put Sierra Leone beside Benin,
          Ghana, the region, and high-income countries. The drawings keep the source numbers readable.
        </p>
      }
      beats={beats}
      cues={rows.map((row) => ({
        id: row.id,
        label:
          row.id === 'internet'
            ? 'Internet'
            : row.id === 'g4'
              ? 'Coverage'
              : row.id === 'servers'
                ? 'Servers'
                : 'Papers',
      }))}
      visual={visual}
      visualLabel={(stage) => `Stippled comparison of ${rows[stage]?.label ?? rows[0].label}.`}
      legend={(stage) => (
        <>
          <p className="ready-pic-label">{rows[stage]?.label}</p>
          <ul className="ready-onpic">
            {COUNTRIES.map((country) => (
              <li key={country.key}>
                <span>{country.short}</span>
                <strong>{rows[stage]?.values[country.key]}</strong>
              </li>
            ))}
          </ul>
          {rows[stage]?.id === 'internet' || rows[stage]?.id === 'g4' ? (
            <p className="ready-caption">Each crowd is 25 people. Lit figures follow the published share, rounded to the nearest person.</p>
          ) : rows[stage]?.id === 'servers' ? (
            <p className="ready-caption">Each rack unit is one secure server per million people. The high-income figure is labelled, not drawn to that scale.</p>
          ) : (
            <p className="ready-caption">Sierra Leone and Benin are drawn as individual papers. Larger totals stay in the figures beside the stacks.</p>
          )}
        </>
      )}
    />
  );
}

export function PathwaysFinding() {
  const pathways = aiReadinessReport.pathways;
  const visual = useMemo(
    () => (stage: number) => (width: number, height: number) => pathwayRoad(width, height, stage),
    [],
  );
  const beats: Beat[] = pathways.map((item) => ({
    id: item.id,
    kicker: item.id === 'advance' ? 'Advance, still closed' : item.name,
    statement: item.sierraLeone,
    note: `${item.verb}. ${item.needs.join('. ')}.`,
  }));

  return (
    <ScrollFinding
      id="pathways"
      flip
      num="04"
      title="Walk the road that is open."
      intro={
        <p>
          The Report proposes adoption first, then adaptation as foundations strengthen. Advancement —
          pretraining large models from scratch — is currently feasible in only a small number of
          countries. {aiReadinessReport.smallAi}
        </p>
      }
      beats={beats}
      cues={pathways.map((item) => ({ id: item.id, label: item.id === 'advance' ? 'Advance' : item.name }))}
      visual={visual}
      visualLabel={(stage) => `A stippled road through ${pathways[stage]?.name ?? 'Adopt'}.`}
      legend={(stage) => (
        <p className="ready-pic-label">
          {pathways[stage]?.id === 'advance' ? 'Advance · closed for now' : pathways[stage]?.name}
        </p>
      )}
    />
  );
}

export function UseCasesFinding() {
  const cases = aiReadinessReport.useCases;
  const visual = useMemo(
    () => (stage: number) => (width: number, height: number) =>
      useCaseArt(width, height, (cases[stage]?.id ?? 'nuru') as 'nuru' | 'chilecompra' | 'mbaza'),
    [cases],
  );
  const beats: Beat[] = cases.map((item) => ({
    id: item.id,
    kicker: item.sector,
    statement: item.summary,
    note: `Based on ${item.basedOn}. ${item.lesson}`,
    extra: (
      <p className="ready-levels" data-requirements={item.id}>
        {(Object.keys(item.requirements) as PillarId[])
          .map((pillar) => {
            const name = aiReadinessReport.framework.pillars.find((entry) => entry.id === pillar)?.name ?? pillar;
            return `${name} ${item.requirements[pillar]}`;
          })
          .join(' · ')}
      </p>
    ),
  }));

  return (
    <ScrollFinding
      id="usecases"
      num="05"
      title="Three tools, three different demands."
      intro={<p>{aiReadinessReport.useCaseNote}</p>}
      beats={beats}
      cues={cases.map((item) => ({ id: item.id, label: item.sector }))}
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
    { id: 'short', label: 'Short', title: 'What can start now' },
    { id: 'medium', label: 'Medium', title: 'What comes next' },
    { id: 'long', label: 'Long', title: 'What takes longer' },
  ];
  const { active, setBeatRef, jumpTo } = useScrollBeats(horizons.length, reduced);
  const horizon = horizons[active] ?? horizons[0];

  return (
    <section className="ready-find ready-find-flip ready-scroll" id="roadmap" data-active-beat={reduced ? 'all' : String(active)} data-horizon={reduced ? 'all' : horizon.id}>
      <div className="ready-pic">
        <div className="ready-cues">
          {horizons.map((item, index) => (
            <button
              key={item.id}
              type="button"
              aria-label={item.title}
              aria-current={!reduced && index === active ? 'step' : undefined}
              className={!reduced && index === active ? 'is-on' : undefined}
              onClick={() => jumpTo(index)}
            />
          ))}
        </div>
        <RoadmapScene horizon={horizon.id} morph={!reduced} />
      </div>
      <div className="ready-find-copy">
        <p className="ready-num">06</p>
        <h2>Build the place in order.</h2>
        <p>
          The Report sequences quick wins, medium-term work, and long-term capacity under four
          objectives. The actions below are the highest-signal items from that roadmap.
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
              <p className="ready-deck-kicker">{item.title}</p>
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
  const dots = useMemo(() => (width: number, height: number) => closeScene(width, height), []);
  return (
    <div className="ready-crowd">
      <StippleCanvas dots={dots} label="The Sierra Leone map and a hundred-person crowd, with 25 holding a lit phone." />
    </div>
  );
}
