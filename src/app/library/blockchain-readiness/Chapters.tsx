import {
  LuBuilding2, LuFingerprint, LuGlobe, LuLandmark, LuNetwork,
  LuRadioTower, LuScale, LuShieldCheck, LuUsers,
} from 'react-icons/lu';
import { blockchainReadinessReport as r } from '@/data/reports/blockchain-readiness';
import { HistoryArt, UseCaseArt } from './Figures';
import s from './brief.module.css';

const laws = [...r.legalRegulatory.enactedLegislation].sort((a, b) => a.year.localeCompare(b.year));
const years = [...new Set(laws.flatMap((law) => law.year.split('/')))].sort();
const matches = (year: string) => laws.filter((law) => law.year.split('/').includes(year));

const institutionMarks = [
  LuGlobe, LuRadioTower, LuLandmark, LuNetwork, LuFingerprint,
  LuUsers, LuBuilding2, LuScale, LuShieldCheck,
];

const historyScenes = ['hackathons', 'priority', 'competition', 'sez', 'mou'] as const;

function moneyAmount(investment: string) {
  const match = investment.match(/[$€](\d+)/);
  return match ? Number(match[1]) : null;
}

export function LegalChapter() {
  return (
    <>
      <figure className={s.yearChart}>
        <figcaption>Enacted or amended statutes by year</figcaption>
        <ol>
          {years.map((year) => {
            const count = matches(year).length;
            return (
              <li key={year}>
                <span className={s.yearStack} aria-hidden="true">
                  {Array.from({ length: count }, (_, i) => <i key={i} />)}
                </span>
                <strong>{year}</strong>
                <span className={s.yearCount}>{count} {count === 1 ? 'law' : 'laws'}</span>
              </li>
            );
          })}
        </ol>
      </figure>

      <ol className={s.lawList}>
        {laws.map((law) => (
          <li key={law.legislation}>
            <span className={s.lawYear}>{law.year}</span>
            <div>
              <h3>{law.legislation}</h3>
              <p>{law.keyProvisions}</p>
              <p className={s.lawBody}>Implementing body: {law.implementingBody}</p>
            </div>
          </li>
        ))}
      </ol>

      <h3 className={s.subhead}>Regional and continental obligations</h3>
      <ol className={s.regionFlow}>
        {r.legalRegulatory.regionalObligations.map((item, index) => (
          <li key={item.name}>
            <span>{String(index + 1).padStart(2, '0')}</span>
            <h3>{item.name}</h3>
            <p>{item.detail}</p>
          </li>
        ))}
      </ol>

      <div className={s.callout}>
        <span className={s.calloutLabel}>Where the law remains unclear</span>
        <p>{r.legalRegulatory.keyObservation}</p>
      </div>
    </>
  );
}

export function InstitutionsChapter() {
  return (
    <>
      <ul className={s.instGrid}>
        {r.institutions.list.map((item, index) => {
          const Mark = institutionMarks[index];
          return (
            <li key={item.acronym} id={`institution-${item.acronym}`}>
              <Mark aria-hidden="true" />
              <p className={s.instCode}>{item.acronym}</p>
              <h3>{item.fullName || item.role}</h3>
              {item.fullName && <p>{item.role}</p>}
            </li>
          );
        })}
      </ul>
      <div className={s.noteLine}>
        <p className="font-serif">{r.institutions.closingObservation}</p>
      </div>
    </>
  );
}

export function PartnersChapter() {
  const dollars = r.deliveryEnablers.partners.filter((partner) => partner.investment.includes('$'));
  const euros = r.deliveryEnablers.partners.filter((partner) => partner.investment.includes('€'));
  const technical = r.deliveryEnablers.partners.filter((partner) => moneyAmount(partner.investment) === null);
  const usdMax = Math.max(...dollars.map((partner) => moneyAmount(partner.investment) ?? 0));

  return (
    <>
      <figure className={s.investChart}>
        <figcaption>US dollar investments, drawn to the same scale</figcaption>
        <ul>
          {dollars.map((partner) => {
            const amount = moneyAmount(partner.investment) ?? 0;
            const width = Math.round((amount / usdMax) * 100);
            return (
              <li key={partner.partner} data-scope={partner.scope}>
                <div className={s.investMeta}>
                  <strong>{partner.partner}</strong>
                  <span>{partner.period}</span>
                </div>
                <div className={s.investTrack} aria-hidden="true">
                  <span style={{ width: `${width}%` }} />
                </div>
                <p className={s.investValue}>{partner.investment}</p>
                <p>{partner.focusArea}</p>
              </li>
            );
          })}
        </ul>
      </figure>

      {euros.map((partner) => (
        <figure key={partner.partner} className={s.euroFigure}>
          <strong>{partner.investment}</strong>
          <figcaption>
            {partner.partner} · {partner.period}
            <span>{partner.focusArea}</span>
          </figcaption>
        </figure>
      ))}

      <h3 className={s.subhead}>Technical partnerships</h3>
      <ul className={s.techPartners}>
        {technical.map((partner) => (
          <li key={partner.partner}>
            <p className={s.investValue}>{partner.investment}</p>
            <h3>{partner.partner}</h3>
            <p>{partner.focusArea}</p>
            <span>{partner.period}</span>
          </li>
        ))}
      </ul>

      <div className={s.callout}>
        <p>{r.deliveryEnablers.keyObservation}</p>
      </div>
    </>
  );
}

export function HistoryChapter() {
  return (
    <>
      <ol className={s.historyFlow} aria-label="From local capacity to a national commitment">
        {r.blockchainHistory.milestones.map((item, index) => (
          <li key={`${item.date}-${item.title}`}>
            <span>{String(index + 1).padStart(2, '0')}</span>
            <strong>{item.date}</strong>
            <p>{item.title}</p>
          </li>
        ))}
      </ol>

      <ol className={s.historyStory}>
        {r.blockchainHistory.milestones.map((item, index) => (
          <li key={item.title}>
            <HistoryArt scene={historyScenes[index]} />
            <div>
              <span className={s.timelineDate}>{item.date}</span>
              <h3>{item.title}</h3>
              <p>{item.detail}</p>
            </div>
          </li>
        ))}
      </ol>
    </>
  );
}

export function GapsChapter() {
  const gaps = r.criticalGaps.gaps;
  const missingCount = gaps.filter((gap) => gap.status === 'MISSING').length;
  const partialCount = gaps.filter((gap) => gap.status === 'PARTIAL').length;

  return (
    <>
      <div className={s.gapTally}>
        <figure>
          <strong>{missingCount}</strong>
          <figcaption>Missing</figcaption>
        </figure>
        <figure>
          <strong>{partialCount}</strong>
          <figcaption>Partial</figcaption>
        </figure>
      </div>

      <ol id="chapter-8" className={s.gapMap} aria-label="Twelve policy gaps by status">
        {gaps.map((gap) => (
          <li key={gap.num} data-status={gap.status}>
            <span>{gap.num}</span>
            <em>{gap.status === 'PARTIAL' ? 'Partial' : 'Missing'}</em>
          </li>
        ))}
      </ol>

      <div className={s.gapGrid}>
        {gaps.map((gap) => (
          <article key={gap.num} data-status={gap.status}>
            <p className={s.gapKicker}>
              Gap {gap.num} · {gap.status === 'PARTIAL' ? 'Partial' : 'Missing'}
              {gap.group ? ` · ${gap.group}` : ''}
            </p>
            <h3>{gap.title}</h3>
            <p>{gap.consequence}</p>
          </article>
        ))}
      </div>

      <div className={s.callout}>
        <span className={s.calloutLabel}>Critical legal prerequisite</span>
        <p>{r.criticalGaps.criticalDependency}</p>
      </div>
    </>
  );
}

export function UseCasesChapter() {
  return (
    <>
      <div className={s.useStories}>
        {r.priorityUseCases.cases.map((useCase) => (
          <article key={useCase.id}>
            <UseCaseArt id={useCase.id} />
            <div>
              <h3>{useCase.area}</h3>
              <p className={s.useCaseSub}>{useCase.subtitle}</p>
              <div className={s.useCaseBlock}>
                <span>Why blockchain might help</span>
                <p>{useCase.whyBlockchainMightHelp}</p>
              </div>
              <div className={s.useCaseBlock}>
                <span>Main blockers</span>
                <p>{useCase.mainBlockers}</p>
              </div>
            </div>
          </article>
        ))}
      </div>

      <div className={s.callout}>
        <span className={s.calloutLabel}>What this report deliberately leaves out</span>
        <p>{r.priorityUseCases.deliberatelyLeftOut}</p>
      </div>
    </>
  );
}

export function ActionsChapter() {
  return (
    <>
      <ol className={s.phaseOverview} aria-label="Three phases of immediate government action">
        {r.immediateActions.phases.map((phase) => (
          <li key={phase.numeral}>
            <span>Phase {phase.numeral}</span>
            <strong>{phase.title}</strong>
            <p>{phase.actions.map((action) => action.num).join(' · ')}</p>
          </li>
        ))}
      </ol>

      <ol className={s.phaseFlow}>
        {r.immediateActions.phases.map((phase) => (
          <li key={phase.numeral}>
            <span>Phase {phase.numeral}</span>
            <h3>{phase.title}</h3>
            <ol>
              {phase.actions.map((action) => (
                <li key={action.num} id={`action-${Number(action.num)}`}>
                  <p className={s.actionNum}>{action.num}</p>
                  <h4>{action.title}</h4>
                  <p>{action.detail}</p>
                </li>
              ))}
            </ol>
          </li>
        ))}
      </ol>

      <h3 className={s.subhead}>Proposed reporting structure</h3>
      <ol className={s.govStack}>
        {r.immediateActions.governanceLayers.map((layer, index) => (
          <li key={layer.name}>
            <span>{String(index + 1).padStart(2, '0')}</span>
            <div>
              <h4>{layer.name}</h4>
              <p className={s.useCaseSub}>{layer.subtitle}</p>
              <p>{layer.role}</p>
            </div>
          </li>
        ))}
      </ol>

      <h3 className={s.subhead}>Before a pilot starts</h3>
      <p className={s.prose}>
        Action 08 asks each pilot to define six conditions in writing before work begins.
      </p>
      <ol className={s.pilotGridStatic}>
        {r.immediateActions.prePilotCriteria.map((label, index) => (
          <li key={label}>
            <span>{String(index + 1).padStart(2, '0')}</span>
            {label}
          </li>
        ))}
      </ol>

      <div className={s.summaryPrincipleWrap}>
        <span className={s.calloutLabel}>Summary principle</span>
        <blockquote className={`${s.summaryPrinciple} font-serif`}>
          {r.immediateActions.summaryPrinciple}
        </blockquote>
      </div>
    </>
  );
}

export function ArchiveChapter() {
  const totalRefs = r.references.reduce((sum, group) => sum + group.items.length, 0);

  return (
    <>
      <section id="references" className={s.archiveBlock} aria-labelledby="references-title">
        <h2 id="references-title">Key documents and references</h2>
        <p className={s.sectionIntro}>{totalRefs} sources named in the brief.</p>
        <div className={s.refGroups}>
          {r.references.map((group) => (
            <div key={group.heading} className={s.refGroup}>
              <h3>{group.heading}</h3>
              <ul>
                {group.items.map((item) => (
                  <li key={item.label}>
                    {item.url ? (
                      <a href={item.url} target="_blank" rel="noopener noreferrer">
                        {item.label}
                      </a>
                    ) : (
                      item.label
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section id="glossary" className={s.archiveBlock} aria-labelledby="glossary-title">
        <h2 id="glossary-title">Glossary</h2>
        <p className={s.sectionIntro}>{r.glossary.length} terms used in the brief.</p>
        <dl className={s.glossaryList}>
          {r.glossary.map((entry) => (
            <div key={entry.term}>
              <dt>{entry.term}</dt>
              <dd>{entry.definition}</dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  );
}
