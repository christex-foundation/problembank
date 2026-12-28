import Link from 'next/link';
import type { Metadata } from 'next';
import { SiteNav } from '@/components/SiteNav';
import { Footer } from '@/components/Footer';
import { buildPageMetadata, REPORT_OG_IMAGES } from '@/lib/metadata';
import { blockchainReadinessReport as r } from '@/data/reports/blockchain-readiness';
import { ProgressCompare, GapExplorer, PilotChecklist } from './Controls';
import s from './brief.module.css';

export const metadata: Metadata = buildPageMetadata({
  title: r.title,
  socialTitle: `${r.title} · Problem Bank`,
  description:
    "Christex Foundation's April 2026 government action brief assessing Sierra Leone's blockchain readiness, 12 policy gaps, four priority use cases, and eight immediate government actions.",
  type: 'article',
  publishedTime: '2026-04-01',
  section: 'Infrastructure',
  path: `/library/${r.slug}`,
  image: REPORT_OG_IMAGES['blockchain-readiness'],
});

const navSections = [
  ['executive-summary', '01', 'Executive summary'],
  ['digital-foundations', '02', 'Digital foundations'],
  ['national-strategy', '03', 'National strategy'],
  ['legal-regulatory', '04', 'Legal & regulatory'],
  ['institutions', '05', 'Institutions'],
  ['delivery-enablers', '06', 'Delivery enablers'],
  ['blockchain-history', '07', 'History'],
  ['critical-gaps', '08', 'Critical gaps'],
  ['priority-use-cases', '09', 'Priority use cases'],
  ['immediate-actions', '10', 'Immediate actions'],
  ['references', '11', 'References'],
  ['glossary', '12', 'Glossary'],
] as const;

function BriefSection({
  id,
  num,
  title,
  intro,
  children,
}: {
  id: string;
  num: string;
  title: string;
  intro?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className={s.section} aria-labelledby={`${id}-title`}>
      <div className={s.wrap}>
        <div className={s.sectionHead}>
          <span className={s.sectionNum}>Section {num}</span>
          <div className={s.sectionTitleWrap}>
            <h2 id={`${id}-title`}>{title}</h2>
            {intro && <p className={s.sectionIntro}>{intro}</p>}
          </div>
        </div>
        <div className={s.sectionBody}>{children}</div>
      </div>
    </section>
  );
}

export default function BlockchainReadinessPage() {
  const missingCount = r.criticalGaps.gaps.filter((g) => g.status === 'MISSING').length;
  const partialCount = r.criticalGaps.gaps.filter((g) => g.status === 'PARTIAL').length;
  const totalRefs = r.references.reduce((sum, group) => sum + group.items.length, 0);

  return (
    <>
      <SiteNav active="library" />
      <main id="main-content" tabIndex={-1} className={s.brief}>
        <article>
          {/* ─── Cover (PDF Page 1) ─── */}
          <div className={s.cover}>
            <div className={s.wrap}>
              <div className={s.coverTop}>
                <Link href="/library">← Library</Link>
                <div className={s.coverTopMeta}>
                  <span>
                    {r.date} · {r.pages} pages
                  </span>
                  <a href={r.pdfUrl} target="_blank" rel="noopener noreferrer">
                    Original PDF ↗
                  </a>
                </div>
              </div>

              <div className={s.coverGrid}>
                <div className={s.coverMain}>
                  <div>
                    <p className={s.kicker}>
                      {r.organization} · {r.briefType}
                    </p>
                    <h1>{r.coverTitle}</h1>
                    <p className={`${s.coverLead} font-serif`}>{r.coverSubtitle}</p>
                  </div>

                  <dl className={s.coverMetaStrip}>
                    <div>
                      <dt>Date</dt>
                      <dd>{r.date}</dd>
                    </div>
                    <div>
                      <dt>Prepared by</dt>
                      <dd>{r.organization}</dd>
                    </div>
                    <div>
                      <dt>Scope</dt>
                      <dd>Sierra Leone · 12-section operational brief</dd>
                    </div>
                  </dl>
                </div>

                <div className={s.coverSignal}>
                  <a href="#critical-gaps" className={s.signalTop}>
                    <span className={s.signalEyebrow}>For government</span>
                    <div className={s.signalStat}>
                      <strong>{r.criticalGaps.gaps.length}</strong>
                      <span>Policy gaps identified</span>
                    </div>
                    <span className={s.signalSplit}>
                      {missingCount} missing · {partialCount} partial →
                    </span>
                  </a>
                  <div className={s.signalBottom}>
                    <span className={s.signalEyebrow}>An action brief</span>
                    <p>
                      Not whether.
                      <br />
                      <em>But how.</em>
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ─── Section Index Nav ─── */}
          <nav id="index" className={s.indexNav} aria-label="Report sections">
            <div className={s.indexNavInner}>
              {navSections.map(([id, num, label]) => (
                <a key={id} href={`#${id}`}>
                  <span>{num}</span>
                  {label}
                </a>
              ))}
            </div>
          </nav>

          {/* ─── Section 01 · Executive Summary (PDF p. 3) ─── */}
          <BriefSection id="executive-summary" num="01" title="Executive summary.">
            <p className={`${s.prose} font-serif`}>{r.executiveSummary.opening}</p>
            <blockquote className={`${s.pullQuote} font-serif`}>
              {r.executiveSummary.pullQuote}
            </blockquote>
            <p className={`${s.prose} font-serif`}>{r.executiveSummary.recommendation}</p>
            <p className={`${s.prose} font-serif`}>{r.executiveSummary.criticalGap}</p>

            <dl className={s.metricsGrid}>
              {r.executiveSummary.metrics.map((m) => (
                <div key={m.label} className={s.metricCell}>
                  <dd className={s.metricValue}>{m.value}</dd>
                  <dt className={s.metricLabel}>{m.label}</dt>
                  <dd className={s.metricDetail}>{m.detail}</dd>
                </div>
              ))}
            </dl>
          </BriefSection>

          {/* ─── Section 02 · Current Readiness: Digital Foundations (PDF p. 4–5) ─── */}
          <BriefSection
            id="digital-foundations"
            num="02"
            title="Current readiness: digital foundations."
            intro={r.digitalFoundations.intro}
          >
            <div className={s.threeCol}>
              {r.digitalFoundations.blocks.map((block) => (
                <div key={block.code} className={s.foundationCard}>
                  <span className={s.foundationCode}>{block.code}</span>
                  <h3>{block.title}</h3>
                  <p>{block.body}</p>
                </div>
              ))}
            </div>

            <ProgressCompare />

            <div className={s.callout}>
              <span className={s.calloutLabel}>Design constraint</span>
              <p>{r.digitalFoundations.designConstraint}</p>
            </div>
          </BriefSection>

          {/* ─── Section 03 · Why Blockchain Fits Existing National Strategy (PDF p. 6–7) ─── */}
          <BriefSection
            id="national-strategy"
            num="03"
            title="Why blockchain fits existing national strategy."
            intro={r.nationalStrategy.intro}
          >
            <h3 className={s.subhead} style={{ marginTop: 0 }}>
              <span>3.1</span>The vision · NIDS 2019–2029
            </h3>
            <p className={s.prose}>{r.nationalStrategy.nidsIntro}</p>

            <div className={s.pillarsGrid}>
              {r.nationalStrategy.nidsPillars.map((pillar) => (
                <div key={pillar.num} className={s.pillarCell}>
                  <span>{pillar.num}</span>
                  <h4>{pillar.title}</h4>
                  <p>{pillar.description}</p>
                </div>
              ))}
            </div>

            <p className={s.prose}>{r.nationalStrategy.nidsBlockchainNote}</p>

            <h3 className={s.subhead}>
              <span>3.2</span>The implementation blueprint · NDDS (Dec 2022)
            </h3>
            <p className={s.prose}>{r.nationalStrategy.nddsBlueprint}</p>

            <h3 className={s.subhead}>
              <span>3.3</span>Sector-specific strategies
            </h3>
            <p className={s.prose}>{r.nationalStrategy.sectorIntro}</p>

            <table className={s.table}>
              <thead>
                <tr>
                  <th>Strategy</th>
                  <th>Year</th>
                  <th>Key digital commitments</th>
                  <th>Blockchain relevance</th>
                </tr>
              </thead>
              <tbody>
                {r.nationalStrategy.sectorStrategies.map((row) => (
                  <tr key={row.strategy}>
                    <th scope="row">{row.strategy}</th>
                    <td data-label="Year" className={s.yearCol}>
                      {row.year}
                    </td>
                    <td data-label="Key digital commitments">{row.keyDigitalCommitments}</td>
                    <td data-label="Blockchain relevance">{row.blockchainRelevance}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <blockquote className={`${s.pullQuote} font-serif`}>
              {r.nationalStrategy.callout}
            </blockquote>
          </BriefSection>

          {/* ─── Section 04 · Current Readiness: Legal & Regulatory (PDF p. 8) ─── */}
          <BriefSection
            id="legal-regulatory"
            num="04"
            title="Current readiness: legal & regulatory."
            intro={r.legalRegulatory.intro}
          >
            <h3 className={s.subhead} style={{ marginTop: 0 }}>
              <span>4.1</span>Enacted legislation
            </h3>
            <table className={s.table}>
              <thead>
                <tr>
                  <th>Legislation</th>
                  <th>Year</th>
                  <th>Key provisions</th>
                  <th>Implementing body</th>
                </tr>
              </thead>
              <tbody>
                {r.legalRegulatory.enactedLegislation.map((law) => (
                  <tr key={law.legislation}>
                    <th scope="row">{law.legislation}</th>
                    <td data-label="Year" className={s.yearCol}>
                      {law.year}
                    </td>
                    <td data-label="Key provisions">{law.keyProvisions}</td>
                    <td data-label="Implementing body" className={s.bodyCol}>
                      {law.implementingBody}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <h3 className={s.subhead}>
              <span>4.2</span>Regional &amp; continental obligations
            </h3>
            <ul className={s.obligationList}>
              {r.legalRegulatory.regionalObligations.map((item) => (
                <li key={item.name}>
                  <strong>{item.name}</strong> — {item.detail}
                </li>
              ))}
            </ul>

            <div className={s.callout}>
              <span className={s.calloutLabel}>Key observation</span>
              <p>{r.legalRegulatory.keyObservation}</p>
            </div>
          </BriefSection>

          {/* ─── Section 05 · Current Readiness: Institutions & Delivery (PDF p. 9) ─── */}
          <BriefSection
            id="institutions"
            num="05"
            title="Current readiness: institutions & delivery."
            intro={r.institutions.intro}
          >
            <ul className={s.institutionList}>
              {r.institutions.list.map((inst) => (
                <li key={inst.acronym}>
                  <div className={s.instName}>
                    <strong>{inst.acronym}</strong>
                    {inst.fullName !== inst.role && <span>{inst.fullName}</span>}
                  </div>
                  <p>{inst.role}</p>
                </li>
              ))}
            </ul>

            <p className={`${s.noteLine} font-serif`}>{r.institutions.closingObservation}</p>
          </BriefSection>

          {/* ─── Section 06 · Delivery Enablers & Execution Constraints (PDF p. 10) ─── */}
          <BriefSection
            id="delivery-enablers"
            num="06"
            title="Delivery enablers & execution constraints."
            intro={r.deliveryEnablers.intro}
          >
            <table className={s.table} style={{ marginTop: 0 }}>
              <thead>
                <tr>
                  <th>Partner</th>
                  <th>Investment</th>
                  <th>Focus area</th>
                  <th>Period</th>
                </tr>
              </thead>
              <tbody>
                {r.deliveryEnablers.partners.map((partner) => (
                  <tr key={partner.partner}>
                    <th scope="row">{partner.partner}</th>
                    <td data-label="Investment">
                      <span className={s.investBadge} data-scope={partner.scope}>
                        {partner.investment}
                      </span>
                    </td>
                    <td data-label="Focus area">{partner.focusArea}</td>
                    <td data-label="Period" className={s.yearCol}>
                      {partner.period}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className={s.callout}>
              <span className={s.calloutLabel}>Key observation</span>
              <p>{r.deliveryEnablers.keyObservation}</p>
            </div>
          </BriefSection>

          {/* ─── Section 07 · Sierra Leone's Blockchain History (PDF p. 11) ─── */}
          <BriefSection
            id="blockchain-history"
            num="07"
            title="Sierra Leone's blockchain history."
            intro={r.blockchainHistory.intro}
          >
            <ol className={s.timeline}>
              {r.blockchainHistory.milestones.map((item) => (
                <li key={`${item.date}-${item.title}`}>
                  <span className={s.timelineDate}>{item.date}</span>
                  <h3>{item.title}</h3>
                  <p>{item.detail}</p>
                </li>
              ))}
            </ol>
          </BriefSection>

          {/* ─── Section 08 · Critical Gaps Blocking Execution (PDF p. 12–13) ─── */}
          <BriefSection
            id="critical-gaps"
            num="08"
            title="Critical gaps blocking execution."
            intro={r.criticalGaps.intro}
          >
            <GapExplorer />

            <div className={s.callout}>
              <span className={s.calloutLabel}>Critical dependency</span>
              <p>{r.criticalGaps.criticalDependency}</p>
            </div>
          </BriefSection>

          {/* ─── Section 09 · Priority Use Cases for Near-Term Focus (PDF p. 14) ─── */}
          <BriefSection
            id="priority-use-cases"
            num="09"
            title="Priority use cases for near-term focus."
            intro={r.priorityUseCases.intro}
          >
            <div className={s.useCaseGrid}>
              {r.priorityUseCases.cases.map((useCase) => (
                <div key={useCase.id} className={s.useCaseCard}>
                  <div>
                    <h3>{useCase.area}</h3>
                    <p className={s.useCaseSub}>{useCase.subtitle}</p>
                  </div>
                  <div className={s.useCaseBlock}>
                    <span>Why blockchain might help</span>
                    <p>{useCase.whyBlockchainMightHelp}</p>
                  </div>
                  <div className={`${s.useCaseBlock} ${s.useCaseBlockers}`}>
                    <span>Main blockers</span>
                    <p>{useCase.mainBlockers}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className={s.callout}>
              <span className={s.calloutLabel}>What this report deliberately leaves out</span>
              <p>{r.priorityUseCases.deliberatelyLeftOut}</p>
            </div>
          </BriefSection>

          {/* ─── Section 10 · Immediate Government Actions (PDF p. 15) ─── */}
          <BriefSection
            id="immediate-actions"
            num="10"
            title="Immediate government actions."
            intro={r.immediateActions.intro}
          >
            <figure className={s.govFigure}>
              <figcaption>Proposed operating governance (Actions 04–05)</figcaption>
              <ol className={s.govFlow}>
                {r.immediateActions.governanceLayers.map((layer) => (
                  <li key={layer.name}>
                    <strong>{layer.name}</strong>
                    <span className={s.govSub}>{layer.subtitle}</span>
                    <p>{layer.role}</p>
                  </li>
                ))}
              </ol>
            </figure>

            <div className={s.phaseList}>
              {r.immediateActions.phases.map((phase) => (
                <div key={phase.numeral} className={s.phaseBlock}>
                  <div className={s.phaseHeader}>
                    <span className={s.phaseNumeral}>{phase.numeral}</span>
                    <h3>{phase.title}</h3>
                  </div>
                  <ol className={s.actionList}>
                    {phase.actions.map((action) => (
                      <li
                        key={action.num}
                        id={`action-${Number(action.num)}`}
                        className={s.actionItem}
                      >
                        <span className={s.actionTag}>Action {action.num}</span>
                        <div>
                          <h4>{action.title}</h4>
                          <p>{action.detail}</p>
                        </div>
                      </li>
                    ))}
                  </ol>
                </div>
              ))}
            </div>

            <PilotChecklist />

            <aside className={s.summaryPrinciple}>
              <span>Summary principle · Section 10 closing</span>
              <p className="font-serif">{r.immediateActions.summaryPrinciple}</p>
            </aside>
          </BriefSection>

          {/* ─── Sections 11 & 12 · References, Glossary & Colophon (PDF p. 16–17) ─── */}
          <section className={s.archiveSection} aria-label="References, glossary, and attribution">
            <div className={s.wrap}>
              <div className={s.disclosureList}>
                <details id="references" className={s.disclosure}>
                  <summary>
                    Section 11 · Key documents &amp; references ({totalRefs} sources)
                  </summary>
                  <div className={s.disclosureBody}>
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
                  </div>
                </details>

                <details id="glossary" className={s.disclosure}>
                  <summary>Section 12 · Glossary ({r.glossary.length} terms)</summary>
                  <div className={s.disclosureBody}>
                    <dl className={s.glossaryList}>
                      {r.glossary.map((entry) => (
                        <div key={entry.term}>
                          <dt>{entry.term}</dt>
                          <dd>{entry.definition}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                </details>
              </div>

              <div className={s.colophon}>
                <div className={s.colophonLeft}>
                  <span className={s.colophonEyebrow}>About Christex Foundation</span>
                  <p className="font-serif">{r.colophon.aboutChristex}</p>
                  <div className={s.colophonLinks}>
                    <a href={r.pdfUrl} target="_blank" rel="noopener noreferrer">
                      Download original PDF (17 pages) ↗
                    </a>
                  </div>
                </div>
                <div className={s.colophonRight}>
                  <span className={s.colophonEyebrow}>Closing note</span>
                  <p className="font-serif">{r.colophon.closingNote}</p>
                  <div className={s.colophonLinks}>
                    <span>{r.colophon.location}</span>
                    <Link href="/library">← Back to the Library</Link>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </article>
      </main>
      <Footer />
    </>
  );
}
