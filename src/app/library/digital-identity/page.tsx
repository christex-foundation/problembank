import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteNav } from '@/components/SiteNav';
import { IdHeadlineLedger } from '@/components/reports/digital-identity/IdHeadlineLedger';
import { Footer } from '@/components/Footer';
import { CoveragePyramidExplorer } from '@/components/reports/digital-identity/CoveragePyramidExplorer';
import { LegalGapMatrix } from '@/components/reports/digital-identity/LegalGapMatrix';
import { InstitutionExplorer } from '@/components/reports/digital-identity/InstitutionExplorer';
import { CitizenJourneyTracker } from '@/components/reports/digital-identity/CitizenJourneyTracker';
import { SystemsInteroperabilityLedger } from '@/components/reports/digital-identity/SystemsInteroperabilityLedger';
import { SectorUseCaseTabs } from '@/components/reports/digital-identity/SectorUseCaseTabs';
import { IdRoadmapExplorer } from '@/components/reports/digital-identity/IdRoadmapExplorer';
import { digitalIdentityReport as report } from '@/data/reports/digital-identity';
import { buildPageMetadata, REPORT_OG_IMAGES } from '@/lib/metadata';

export const metadata: Metadata = buildPageMetadata({
  title: report.title,
  socialTitle: `${report.title} · Problem Bank`,
  description: report.lede,
  path: `/library/${report.slug}`,
  type: 'article',
  publishedTime: '2025-10-01',
  section: 'Infrastructure',
  image: REPORT_OG_IMAGES['digital-identity'],
});

const chapters = [
  ['study', 'About the study', 'Who studied Sierra Leone’s ID system?', '8, 15–16, 79'],
  ['coverage', 'Coverage', 'A number and a card are two different things', '14, 33, 43, 53, 79'],
  ['progress', 'Progress', 'How the register grew', '11–14, 40–41, 71'],
  ['registration', 'Registration', 'What does an applicant have to do?', '34–39, 43–46, 55'],
  ['barriers', 'Barriers', 'What gets in the way?', '17–32, 36, 51–56'],
  ['services', 'Everyday use', 'When does an ID help?', '46–51, 57–64'],
  ['goal', 'The goal', 'What would a working digital ID look like?', '2–5, 42–43, 69–72'],
  ['roadmap', 'Roadmap', 'How could Sierra Leone get there?', '65–72'],
] as const;

function Chapter({ index, children }: { index: number; children: React.ReactNode }) {
  const [id, label, title, pages] = chapters[index];
  return (
    <section className="section" id={id} aria-labelledby={id + '-title'}>
      <div className="chapter-line">
        <a href="#index">0{index + 1} / {label}</a>
        <span>PDF pp. {pages}</span>
      </div>
      <h2 id={id + '-title'}>{title}</h2>
      {children}
    </section>
  );
}

const proposedSteps = [
  ['Register a birth', 'Families could register a child closer to home through more health facilities, local offices and mobile teams.', '12–16'],
  ['Check the record', 'Staff could check for duplicates, correct mistakes and link a birth certificate to the national ID record.', '27, 32–33'],
  ['Verify identity', 'A provider could choose a check suited to the risk of the transaction. The authors include options that work offline.', '37–38'],
  ['Use a service', 'A bank could confirm a customer’s identity or a social programme could check a beneficiary’s details.', '37, 40–41'],
];

export default function DigitalIdentityReportPage() {
  return (
    <div className="id4d-report">
      <SiteNav active="library" />
      <main id="main-content" tabIndex={-1}>
        <article className="folder">
          <div className="folder-tab" aria-hidden="true">SL / ID4D / 2025</div>
          <div className="cover">
            <div className="cover-top">
              <Link href="/library">← Library</Link>
              <span>79 pp. / {report.date}</span>
              <a href="#index">File index ↓</a>
            </div>
            <p className="eyebrow">World Bank · Identification for Development · October 2025</p>
            <h1><span>Sierra Leone</span> <span className="line-two">ID4D Diagnostic</span></h1>
            <div className="title-rule" />
            <p className="lede">{report.lede}</p>
            <IdHeadlineLedger items={report.headline} />
            <p className="annotation">2024 registration data · PDF pp. 33, 43, 55, 79</p>
          </div>

          <nav id="index" aria-label="File index">
            {chapters.map(([id, label], index) => (
              <a href={'#' + id} key={id}><span>0{index + 1}</span> {label}</a>
            ))}
          </nav>

          <Chapter index={0}>
            <p>The World Bank’s Identification for Development (ID4D) diagnostic examined how Sierra Leone records births, issues identification and checks people’s identities when they need a service.</p>
            <p>{report.colophon.authors} wrote the report for the World Bank. They worked with Sierra Leone’s Ministry of Communication, Technology and Innovation, the National Civil Registration Authority and the Sierra Leone Digital Transformation Project.</p>
            <aside className="study-note">
              <div>
                <h3>How the team worked</h3>
                <p>Researchers reviewed documents and government records. They consulted public and private organisations from September to December 2024. World Bank teams visited Sierra Leone between February and April 2025 for interviews and consultations. Stakeholders reviewed the findings in April.</p>
              </div>
              <div>
                <h3>How many people took part?</h3>
                <p>The authors give no total for the interviews. The sample of 1,000 citizens over age 15 in Annex 3 describes a separate Findex survey about card ownership in 2021.</p>
              </div>
            </aside>
          </Chapter>

          <Chapter index={1}>
            <p>The National Civil Registration Authority (NCRA) assigns a national identification number (NIN) for free. A citizen who wants a physical card pays 145 new leones. At the time of the study, Sierra Leone issued physical cards and had yet to introduce a fully digital credential.</p>
            <figure className="comparison">
              <figcaption>Estimated share of the population · 2024</figcaption>
              {report.headline.slice(0, 2).map((item, i) => (
                <div key={item.code}>
                  <strong>{item.stat}</strong>
                  <div>{i ? 'Had a new national ID card' : 'Had a national identification number'}
                    <div className="track"><div style={{ width: item.stat }} /></div>
                  </div>
                </div>
              ))}
            </figure>
            <p><strong>Why does the government report 95%?</strong> It used the 2021 midterm census to estimate enrolment in 2025. The authors used 2024 records and the UN’s 2023 population estimate of 8.79 million. Their estimate was 73%.</p>
            <details className="file">
              <summary>Compare the counts, age groups and survey methods</summary>
              <CoveragePyramidExplorer
                population2023={report.context.population2023}
                citizenNins={report.context.citizenNins}
                totalRecords={report.context.totalRecords}
                duplicates={report.context.duplicates}
                nidCards={report.context.nidCards}
                ecowasCards={report.context.ecowasCards}
                ageBrackets={report.context.ageBrackets}
                methodologies={report.context.methodologies}
                genderNote={report.context.genderNote}
              />
            </details>
          </Chapter>

          <Chapter index={2}>
            <p>Two nationwide drives helped millions of people get a number. The NCRA also had to work out which records belonged to the same person. In 2024, it counted 527,061 duplicate records (Annex 3, p. 79).</p>
            <ol className="history">
              {report.context.timeline.map(({ year, title, detail }) => (
                <li key={year}>
                  <strong>{year}</strong>
                  <div><h3>{title}</h3><p>{detail}</p></div>
                </li>
              ))}
            </ol>
          </Chapter>

          <Chapter index={3}>
            <p>Most applicants brought a birth certificate to an NCRA office. Officers also accepted a valid passport, an old ID, an attestation from a chief or an affidavit from a justice of the peace.</p>
            <p>After checking for an existing record, an officer could issue a number and receipt. Applicants who wanted a card then paid the fee and provided a photo and fingerprints.</p>
            <CitizenJourneyTracker birthJourney={report.journeys.birthJourney} nidJourney={report.journeys.nidJourney} />
          </Chapter>

          <Chapter index={4}>
            <p>A free number could still mean paying for transport, taking time away from work and making another trip to collect a card. Families who missed the first 90 days after a birth also faced a registration fee.</p>
            <dl className="fees">
              {report.exclusion.fees.slice(0, 5).map(({ service, localFee }) => (
                <div key={service}><dt>{service}</dt><dd>{localFee}</dd></div>
              ))}
            </dl>
            <p className="annotation">The report quotes late fees in old leones (Le) and card fees in new leones (nLe).</p>
            <p>Distance mattered at birth, too. Only 58 health facilities had NCRA registration desks. Elsewhere, parents could leave with a paper slip and still need a trip to a registration office.</p>
            <p>Agencies also needed rules for sharing information. The authors identified gaps in privacy protection, independent oversight and cybersecurity. They recommended passing the draft data protection law and setting rules for who could check ID records.</p>
            <details className="file">
              <summary>Compare the 2016 Act and proposed changes across 23 legal safeguards</summary>
              <LegalGapMatrix indicators={report.legal.indicators} />
            </details>
            <details className="file">
              <summary>Who manages registration and data sharing?</summary>
              <InstitutionExplorer institutions={report.institutions.list} mousEstablished={report.institutions.mousEstablished} mousPending={report.institutions.mousPending} />
            </details>
          </Chapter>

          <Chapter index={5}>
            <p>A family collecting a cash transfer, a farmer applying for a subsidy and a customer opening a bank account all face the same question. How can the provider check who they are?</p>
            <SectorUseCaseTabs sectors={report.sectors} />
            <details className="file">
              <summary>Which public systems could check a national ID?</summary>
              <SystemsInteroperabilityLedger systems={report.publicSystems} />
            </details>
          </Chapter>

          <Chapter index={6}>
            <p>Sierra Leone’s 2024–2030 development plan aimed to enrol every citizen. The authors also wanted people to be able to prove their identity when they needed a service, correct mistakes and challenge misuse of their personal information.</p>
            <figure className="pathway">
              <figcaption>How the proposed system could work · Recommendations by number</figcaption>
              <ol>
                {proposedSteps.map(([title, detail, refs]) => (
                  <li key={title}>
                    <h3>{title}</h3><p>{detail}</p><small>Rec. {refs}</small>
                  </li>
                ))}
              </ol>
              <p>Across all four steps, agencies would need to protect personal data and give people a way to raise complaints. (Recommendations 4–8, 32)</p>
            </figure>
            <p>Only a quarter of the country’s phones were smartphones (p. 62). The authors advised investing first in reliable records and ways to verify identity that people could use with the technology available to them.</p>
          </Chapter>

          <Chapter index={7}>
            <p>The authors proposed 41 actions across four goals. Among their immediate priorities were passing the data protection bill, helping the ID system recognise scanned birth certificates and agreeing on how agencies would share information.</p>
            <p>Use the filters to explore the authors’ priorities and timeframes. These reflect their October 2025 recommendations.</p>
            <IdRoadmapExplorer {...report.roadmap} />
        {/* Collapsible Reference Appendix */}
        <div className="mt-10 md:mt-12 border-y border-foreground/15 divide-y divide-foreground/12">
          <details className="group py-5">
            <summary className="list-none [&::-webkit-details-marker]:hidden cursor-pointer flex items-center justify-between gap-4 font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-foreground/75 hover:text-accent transition-soft">
              <span>Acronyms &amp; Abbreviations ({report.acronyms.length} terms)</span>
              <span
                aria-hidden="true"
                className="text-muted group-open:rotate-45 transition-transform text-base leading-none"
              >
                +
              </span>
            </summary>
            <dl className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-2.5 border-t border-foreground/10 pt-5">
              {report.acronyms.map(([abbr, full]) => (
                <div
                  key={abbr}
                  className="grid grid-cols-[minmax(74px,auto)_1fr] gap-2.5 items-baseline"
                >
                  <dt className="font-mono text-[11px] font-bold text-accent">{abbr}</dt>
                  <dd className="font-sans text-[13px] leading-[1.5] text-foreground/75">
                    {full}
                  </dd>
                </div>
              ))}
            </dl>
          </details>

          <details className="group py-5">
            <summary className="list-none [&::-webkit-details-marker]:hidden cursor-pointer flex items-center justify-between gap-4 font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-foreground/75 hover:text-accent transition-soft">
              <span>References &amp; Bibliography ({report.references.length} sources)</span>
              <span
                aria-hidden="true"
                className="text-muted group-open:rotate-45 transition-transform text-base leading-none"
              >
                +
              </span>
            </summary>
            <ol className="mt-6 space-y-2.5 border-t border-foreground/10 pt-5">
              {report.references.map((ref, idx) => (
                <li
                  key={ref}
                  className="grid grid-cols-[30px_1fr] gap-2 items-baseline"
                >
                  <span className="font-mono text-[10px] tabular-nums text-muted">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span className="font-sans text-[13px] leading-[1.6] text-foreground/75">
                    {ref}
                  </span>
                </li>
              ))}
            </ol>
          </details>
        </div>
            <p className="annotation">Source · {report.title}, {report.date}. {report.colophon.disclaimer}</p>
            <a className="underline" href="#index">Back to file index ↑</a>
          </Chapter>
        </article>
      </main>
      <Footer />
    </div>
  );
}
