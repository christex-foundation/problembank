import Link from 'next/link';
import type { Metadata } from 'next';
import { SiteNav } from '@/components/SiteNav';
import { Footer } from '@/components/Footer';
import { buildPageMetadata, REPORT_OG_IMAGES } from '@/lib/metadata';
import { blockchainReadinessReport as r } from '@/data/reports/blockchain-readiness';
import { ReportIndex, Legislation, ProgressCompare, GapExplorer, PilotChecklist } from './Controls';
import { CoverArt, UseCaseArt } from './Figures';
import { Story } from './Story';
import { StoryArt } from './StoryArt';
import s from './brief.module.css';

export const metadata: Metadata = buildPageMetadata({
  title: r.title,
  socialTitle: `${r.title} · Problem Bank`,
  description:
    "Christex Foundation's April 2026 government action brief assessing Sierra Leone's blockchain readiness, 12 policy gaps, four priority use cases, and eight immediate government actions.",
  type: 'article',
  section: 'Infrastructure',
  path: `/library/${r.slug}`,
  image: REPORT_OG_IMAGES['blockchain-readiness'],
});

const scenes = ['identity', 'banking', 'transfers', 'youth'] as const;

function BriefSection({
  id,
  title,
  intro,
  children,
}: {
  id: string;
  title: string;
  intro?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className={s.section} aria-labelledby={`${id}-title`}>
      <div className={s.wrap}>
        <div className={s.sectionHead}>
          <h2 id={`${id}-title`}>{title}</h2>
          {intro && <p className={s.sectionIntro}>{intro}</p>}
        </div>
        <div className={s.sectionBody}>{children}</div>
      </div>
    </section>
  );
}

function nationalUsdMillions(partner: (typeof r.deliveryEnablers.partners)[number]) {
  const amount = partner.investment.match(/^\$(\d+(?:\.\d+)?)M$/);
  return partner.scope === 'national' && amount ? Number(amount[1]) : 0;
}

const largestInvestment = Math.max(...r.deliveryEnablers.partners.map(nationalUsdMillions));

export default function BlockchainReadinessPage() {
  const [topic, emphasis] = r.coverTitle.split(', ');

  const totalRefs = r.references.reduce((sum, group) => sum + group.items.length, 0);

  return (
    <>
      <SiteNav active="library" />
      <main id="main-content" tabIndex={-1} className={s.brief}>
        <article>
          <div className={s.cover}>
            <div className={`${s.wrap} ${s.coverGrid}`}>
              <div>
                <p className={s.byline}>Sierra Leone · {r.organization} · {r.date}</p>
                <h1>{topic}, <em>{emphasis}</em></h1>
                <p className={`${s.coverLead} font-serif`}>{r.coverSubtitle}</p>
                <div className={s.tools}>
                  <ReportIndex />
                  <a href={r.pdfUrl} target="_blank" rel="noopener noreferrer">Original PDF ↗</a>
                </div>
              </div>
              <CoverArt />
            </div>
          </div>

          {/* ─── Section 01 · Executive Summary (PDF p. 3) ─── */}
          <BriefSection id="executive-summary" title="Executive summary.">
            <p className={`${s.prose} font-serif`}>{r.executiveSummary.opening}</p>
            <blockquote className={`${s.pullQuote} font-serif`}>
              {r.executiveSummary.pullQuote}
            </blockquote>
            <p className={`${s.prose} font-serif`}>{r.executiveSummary.recommendation}</p>
            <p className={`${s.prose} font-serif`}>{r.executiveSummary.criticalGap}</p>

            <Story>
              {r.executiveSummary.metrics.map((metric, index) => (
                <figure key={metric.label}>
                  <StoryArt scene={scenes[index]} />
                  <figcaption>
                    <strong>{metric.value}</strong>
                    <h3>{metric.label}</h3>
                    <p className="font-serif">{metric.detail}</p>
                  </figcaption>
                </figure>
              ))}
            </Story>
          </BriefSection>

          <BriefSection id="digital-foundations" title="Digital foundations" intro={r.digitalFoundations.intro}>
            {r.digitalFoundations.blocks.map((block) => (
              <div key={block.code} className={s.foundationText}>
                {block.code === '2.2' && (
                  <figure className={s.network}>
                    <StoryArt scene="network" />
                    <figcaption>14 of 16 districts connected</figcaption>
                  </figure>
                )}
                <p><strong>{block.title}.</strong> {block.body}</p>
              </div>
            ))}

            <ProgressCompare />

            <div className={s.callout}>
              <span className={s.calloutLabel}>Design constraint</span>
              <p>{r.digitalFoundations.designConstraint}</p>
            </div>
          </BriefSection>

          {/* ─── Section 03 · Why Blockchain Fits Existing National Strategy (PDF p. 6–7) ─── */}
          <BriefSection
            id="national-strategy"
            title="Why blockchain fits existing national strategy"
            intro={r.nationalStrategy.intro}
          >
            <p className={s.prose}>{r.nationalStrategy.nidsIntro}</p>

            <div className={s.pillarsGrid}>
              {r.nationalStrategy.nidsPillars.map((pillar) => (
                <div key={pillar.num} className={s.pillarCell}>
                  <h4>{pillar.title}</h4>
                  <p>{pillar.description}</p>
                </div>
              ))}
            </div>

            <p className={s.prose}>{r.nationalStrategy.nidsBlockchainNote}</p>

            <h3 className={s.subhead}>
              The implementation blueprint · NDDS (Dec 2022)
            </h3>
            <p className={s.prose}>{r.nationalStrategy.nddsBlueprint}</p>

            <h3 className={s.subhead}>
              Sector-specific strategies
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
            title="Legal and regulatory readiness"
            intro={r.legalRegulatory.intro}
          >
            <Legislation />

            <h3 className={s.subhead}>
              Regional &amp; continental obligations
            </h3>
            <ul className={s.obligationList}>
              {r.legalRegulatory.regionalObligations.map((item) => (
                <li key={item.name}>
                  <strong>{item.name}</strong> — {item.detail}
                </li>
              ))}
            </ul>

            <div className={s.callout}>
              <p>{r.legalRegulatory.keyObservation}</p>
            </div>
          </BriefSection>

          {/* ─── Section 05 · Current Readiness: Institutions & Delivery (PDF p. 9) ─── */}
          <BriefSection
            id="institutions"
            title="Institutions and delivery"
            intro={r.institutions.intro}
          >
            <ul className={s.institutionList}>
              {r.institutions.list.map((inst) => (
                <li key={inst.acronym} id={`institution-${inst.acronym}`}>
                  <div className={s.instName}>
                    <strong>{inst.acronym}</strong>
                    {inst.fullName && <span>{inst.fullName}</span>}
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
            title="Delivery enablers and execution constraints"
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
                      {nationalUsdMillions(partner) > 0 && (
                        <span className={s.investBar} aria-hidden="true">
                          <span style={{ width: `${nationalUsdMillions(partner) / largestInvestment * 100}%` }} />
                        </span>
                      )}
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
              <p>{r.deliveryEnablers.keyObservation}</p>
            </div>
          </BriefSection>

          {/* ─── Section 07 · Sierra Leone's Blockchain History (PDF p. 11) ─── */}
          <BriefSection
            id="blockchain-history"
            title="Sierra Leone’s blockchain history"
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
            title="Critical gaps blocking execution"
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
            title="Four priority use cases"
            intro={r.priorityUseCases.intro}
          >
            <div className={s.useCaseGrid}>
              {r.priorityUseCases.cases.map((useCase) => (
                <div key={useCase.id} className={s.useCaseCard}>
                  <UseCaseArt id={useCase.id} />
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
            title="Immediate government actions"
            intro={r.immediateActions.intro}
          >
            <figure className={s.govFigure}>
              <figcaption>Proposed reporting structure</figcaption>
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
              <span>Summary principle</span>
              <p className="font-serif">{r.immediateActions.summaryPrinciple}</p>
            </aside>
          </BriefSection>

          {/* ─── Sections 11 & 12 · References, Glossary & Colophon (PDF p. 16–17) ─── */}
          <section className={s.archiveSection} aria-label="References, glossary, and attribution">
            <div className={s.wrap}>
              <div className={s.disclosureList}>
                <details id="references" className={s.disclosure}>
                  <summary>
                    Key documents &amp; references ({totalRefs} sources)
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
                  <summary>Glossary ({r.glossary.length} terms)</summary>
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
                    <a
                      href={r.pdfUrl}
                      download="Sierra-Leone-Blockchain-Readiness-Policy-Gap-Assessment-Christex-Foundation.pdf"
                    >
                      Download original PDF (17 pages) ↓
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
