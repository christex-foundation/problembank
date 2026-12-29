import { blockchainReadinessReport as r } from '@/data/reports/blockchain-readiness';
import { HistoryArt, UseCaseArt } from './Figures';
import { Count, Reveal } from './Motion';
import s from './brief.module.css';

const laws = [...r.legalRegulatory.enactedLegislation].sort((a, b) => a.year.localeCompare(b.year));
const chartYears = ['2012', '2013', '2016', '2019', '2020', '2021', '2022'] as const;

function lawsForChartYear(year: string) {
  return laws.filter((law) => {
    if (law.year.includes('/')) return law.year.split('/')[0] === year;
    return law.year === year;
  });
}

const roleGroups = [
  { job: 'Policy', acronyms: ['DSTI', 'MoCTI'] },
  { job: 'Infrastructure', acronyms: ['NCRA', 'NatCA'] },
  { job: 'Supervision', acronyms: ['BSL'] },
  { job: 'Enforcement', acronyms: ['FIU', 'CIRT-SL'] },
  { job: 'Pilot ownership', acronyms: ['NDDC', 'NDDA'] },
] as const;

const historyScenes = ['hackathons', 'priority', 'competition', 'sez', 'mou'] as const;

function moneyAmount(investment: string) {
  const match = investment.match(/[$€](\d+)/);
  return match ? Number(match[1]) : null;
}

function firstLine(text: string) {
  return text.split(/(?<=\.)\s/)[0];
}

export function LegalChapter() {
  return (
    <>
      <Reveal>
        <figure className={s.lawSpine}>
          <figcaption>Enacted or amended statutes by year</figcaption>
          <ol className={s.yearChart} aria-hidden="true">
            {chartYears.map((year) => {
              const stack = lawsForChartYear(year);
              return (
                <li key={year}>
                  <span className={s.yearStack}>
                    {stack.map((law) => <i key={law.legislation} />)}
                  </span>
                  <strong>{year}</strong>
                </li>
              );
            })}
          </ol>
          <ol className={s.lawCards}>
            {laws.map((law, index) => (
              <li key={law.legislation} style={{ ['--stagger' as string]: `${index * 40}ms` }}>
                <span className={s.lawYear}>{law.year}</span>
                <h3>{law.legislation}</h3>
                <p className={s.lawBody}>{law.implementingBody}</p>
              </li>
            ))}
          </ol>
        </figure>
      </Reveal>

      <Reveal delay={80}>
        <h3 className={s.subhead}>Regional and continental obligations</h3>
        <ul className={s.regionCards}>
          {r.legalRegulatory.regionalObligations.map((item) => (
            <li key={item.name}>
              <h3>{item.name}</h3>
              <p>{item.detail}</p>
            </li>
          ))}
        </ul>
      </Reveal>

      <Reveal>
        <figure className={s.unclearGrid}>
          <figcaption>Where the law remains unclear</figcaption>
          <ul>
            <li>DLT service providers</li>
            <li>Cryptocurrency exchanges</li>
            <li>Digital asset custody</li>
            <li>AML/CFT guidance</li>
          </ul>
        </figure>
      </Reveal>
    </>
  );
}

export function InstitutionsChapter() {
  const byAcronym = Object.fromEntries(r.institutions.list.map((item) => [item.acronym, item]));

  return (
    <>
      <Reveal>
        <div className={s.roleMap}>
          {roleGroups.map((group) => (
            <section key={group.job} className={s.roleGroup} aria-label={group.job}>
              <p>{group.job}</p>
              <ul>
                {group.acronyms.map((acronym) => {
                  const item = byAcronym[acronym];
                  return (
                    <li key={item.acronym} id={`institution-${item.acronym}`}>
                      <p className={s.instCode}>{item.acronym}</p>
                      <h3>{item.fullName || item.acronym}</h3>
                      <p>{firstLine(item.role)}</p>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      </Reveal>
      <p className={s.takeaway}>A clearer role map is still missing.</p>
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
      <Reveal>
        <div className={s.bubbleRow} aria-hidden="true">
          {dollars.map((partner) => {
            const amount = moneyAmount(partner.investment) ?? 0;
            const size = 56 + Math.round((amount / usdMax) * 88);
            return (
              <div key={partner.partner} className={s.bubble} data-scope={partner.scope}>
                <i style={{ width: size, height: size }} />
                <strong>{partner.investment}</strong>
                <span>{partner.partner}</span>
              </div>
            );
          })}
        </div>
      </Reveal>

      <Reveal delay={60}>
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
      </Reveal>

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
    <Reveal>
      <ol className={s.historyTrack}>
        {r.blockchainHistory.milestones.map((item, index) => (
          <li key={item.title} style={{ ['--stagger' as string]: `${index * 50}ms` }}>
            <HistoryArt scene={historyScenes[index]} />
            <div>
              <span className={s.timelineDate}>{item.date}</span>
              <h3>{item.title}</h3>
              <p>{item.detail}</p>
            </div>
          </li>
        ))}
      </ol>
    </Reveal>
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
          <strong><Count value={missingCount} /></strong>
          <figcaption>Missing</figcaption>
        </figure>
        <figure>
          <strong><Count value={partialCount} /></strong>
          <figcaption>Partial</figcaption>
        </figure>
      </div>

      <Reveal>
        <ol id="chapter-8" className={s.gapMatrix} aria-label="Twelve policy gaps by status">
          {gaps.map((gap, index) => (
            <li
              key={gap.num}
              data-status={gap.status}
              data-prereq={gap.num === '06' || gap.num === '07' ? 'true' : undefined}
              style={{ ['--stagger' as string]: `${index * 35}ms` }}
            >
              <span>{gap.num} · {gap.status === 'PARTIAL' ? 'Partial' : 'Missing'}</span>
              {gap.group && <em>{gap.group}</em>}
              {(gap.num === '06' || gap.num === '07') && <em>Critical legal prerequisite</em>}
              <h3>{gap.title}</h3>
              <p>{gap.consequence}</p>
            </li>
          ))}
        </ol>
      </Reveal>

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
      <Reveal>
        <div className={s.useBoard} aria-label="Main blockers across the four use cases">
          {r.priorityUseCases.cases.map((useCase) => (
            <article key={useCase.id}>
              <h3>{useCase.area}</h3>
              <span>Main blockers</span>
              <p>{useCase.mainBlockers}</p>
            </article>
          ))}
        </div>
      </Reveal>

      <div className={s.useCards}>
        {r.priorityUseCases.cases.map((useCase, index) => (
          <Reveal key={useCase.id} delay={index * 40}>
            <article>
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
          </Reveal>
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
      <Reveal>
        <ol className={s.roadmapBoard} aria-label="Three phases of immediate government action">
          {r.immediateActions.phases.map((phase) => (
            <li key={phase.numeral}>
              <span className={s.actionNum}>Phase {phase.numeral}</span>
              <h3>{phase.title}</h3>
              <ol>
                {phase.actions.map((action) => (
                  <li key={action.num}>
                    <p className={s.actionNum}>{action.num}</p>
                    <h4>{action.title}</h4>
                  </li>
                ))}
              </ol>
            </li>
          ))}
        </ol>
      </Reveal>

      <ol className={s.phaseFlow}>
        {r.immediateActions.phases.map((phase) => (
          <li key={phase.numeral}>
            <span>Phase {phase.numeral}</span>
            <h3>{phase.title}</h3>
            <ol>
              {phase.actions.map((action) => (
                <li key={action.num} id={`action-${Number(action.num)}`} className={action.num === '04' ? s.actionWithChain : undefined}>
                  <div>
                    <p className={s.actionNum}>{action.num}</p>
                    <p>{action.detail}</p>
                  </div>
                  {action.num === '04' && (
                    <div>
                      <h3 className={s.subhead}>Proposed reporting structure</h3>
                      <ol className={s.chain}>
                        {r.immediateActions.governanceLayers.map((layer) => (
                          <li key={layer.name}>
                            <h4>{layer.name}</h4>
                            <p className={s.useCaseSub}>{layer.subtitle}</p>
                            <p>{layer.role}</p>
                          </li>
                        ))}
                      </ol>
                    </div>
                  )}
                </li>
              ))}
            </ol>
          </li>
        ))}
      </ol>

      <h3 className={s.subhead}>Before a pilot starts</h3>
      <p className={s.prose}>
        Action 08 asks each pilot to define six conditions in writing before work begins.
      </p>
      <ol className={s.pilotMarks}>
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
        <div className={`${s.refGroups} ${s.refCompact}`}>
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
