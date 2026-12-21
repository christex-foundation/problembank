import { ScrollWordReveal } from '@/design/motion';
import { PopulationScene } from '@/components/reports/digital-identity/PopulationScene';
import { RecordMatch } from '@/components/reports/digital-identity/RecordMatch';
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
import { SectorStories } from '@/components/reports/digital-identity/SectorStories';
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

const context = report.context;
const chapters = [
  ['study', 'The study', '', '8, 15–16, 35–36, 79'],
  ['identity', 'Identity', 'What is digital about a national ID?', '9–10, 33–36, 40, 43'],
  ['progress', 'History', 'How Sierra Leone built its register', '11–14, 40–41, 71'],
  ['coverage', 'Coverage', 'Who has a number? Who has a card?', '14, 33, 53, 79'],
  ['duplicates', 'Duplicates', 'When one person has two records', '13, 35, 40–41, 45–46, 71–72, 79'],
  ['registration', 'Registration', 'From a birth record to an ID card', '34–39, 43–46, 53–55'],
  ['barriers', 'Cost', 'What a free number can cost', '14, 54–56, 70'],
  ['rules', 'Safeguards', 'Who can check a person’s identity?', '17–32, 51–53, 69'],
  ['systems', 'Technology', 'How the registers talk to each other', '12, 34–35, 40–43, 46–53, 71'],
  ['services', 'Services', 'When a service depends on proof of identity', '57–64'],
  ['goal', 'The goal', '', '2–5, 42–43, 59, 62, 69–72'],
  ['roadmap', 'Roadmap', 'Four goals for digital identity', '65–72'],
] as const;

function Chapter({ index, children }: { index: number; children: React.ReactNode }) {
  const [id, label, title] = chapters[index];
  return (
    <section className="section" id={id} aria-labelledby={id + '-title'}>
      <div className="chapter-line">
        <a href="#index">{String(index + 1).padStart(2, '0')} / {label}</a>
      </div>
      <h2 className={title ? undefined : 'sr-only'} id={id + '-title'}>{title || label}</h2>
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
        <article>
          <div className="cover">
            <svg className="contours" viewBox="0 0 1600 750" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
              {Array.from({ length: 42 }, (_, i) => (
                <path key={i} transform={'translate(' + (i * -14) + ' ' + (i * -11) + ')'}
                  d="M-100 640C420 340 720 1050 1130 650S1240 110 1560 50S1950 440 2330 0" />
              ))}
            </svg>
            <div className="cover-inner">
              <div className="chapter-line"><Link href="/library">← Library</Link><span>{report.date} · 79 pages</span></div>
              <p className="annotation">World Bank · Identification for Development</p>
              <h1>Sierra Leone<br /><span>ID4D Diagnostic</span></h1>
              <p className="lede font-serif">{report.lede}</p>
              <IdHeadlineLedger items={report.headline} />
            </div>
          </div>
          <nav id="index" aria-label="Report chapters">
            {chapters.map(([id, label]) => <a href={'#' + id} key={id}>{label}</a>)}
          </nav>
          <Chapter index={0}>
            <div className="opening font-serif">
              <ScrollWordReveal segments={['Sierra Leone’s 2024–2030 development plan sets a goal for ', { text: 'every citizen', strong: true }, ' to have a national identification number. Getting one can begin at birth, when a health worker records a child’s name and the names of their parents.']} />
              <ScrollWordReveal segments={['The World Bank’s ', { text: 'Identification for Development', strong: true }, ' study followed the steps from recording a birth to checking someone’s identity. The researchers found families making long trips to register and officials searching paper ledgers for proof of birth.']} />
              <ScrollWordReveal segments={['At the registration authority’s headquarters, the researchers noticed where the longest queue had formed. People were waiting to ', { text: 'correct their records.', strong: true }]} />
            </div>
            <h3>How the authors investigated</h3>
            <p>{report.colophon.authors} wrote the October 2025 diagnostic for the World Bank. The Ministry of Communication, Technology and Innovation, the National Civil Registration Authority (NCRA) and the Sierra Leone Digital Transformation Project helped arrange consultations and review the findings.</p>
            <p>The authors reviewed documents and administrative records. They consulted government and private organisations from September to December 2024. World Bank teams conducted interviews during visits from February to April 2025. Stakeholders reviewed the findings again in April.</p>
            <p>The report gives no total for the interviews. The sample of 1,000 citizens over age 15 refers to a separate Findex survey of card ownership in 2021.</p>
          </Chapter>

          <Chapter index={1}>
            <p>An officer can look someone up on a computer even when that person has nothing digital to show. At the time of the diagnostic, the NCRA processed applications electronically and printed physical cards. The card had neither a QR code nor a contactless chip. Sierra Leone had yet to issue a credential someone could present and verify on a smart device.</p>
            <figure>
              <figcaption>What a person receives at each stage</figcaption>
              <ol className="flow">
                <li>Birth certificate<p>A parent registers a birth. The certificate provides evidence of that event and can support an ID application.</p></li>
                <li>National ID number<p>The NCRA checks for an existing identity. A new applicant gets a unique number, called a NIN, and a receipt at no charge.</p></li>
                <li>Physical card<p>A citizen can pay to have the NCRA print a card. The number already exists even if the applicant stops before this step.</p></li>
              </ol>
            </figure>
            <h3>Who could use a digital service?</h3>
            <p>The authors looked at the devices people owned, the connections available to them and whether they could read an application. Each measure describes a different obstacle.</p>
            <figure className="context-rings">
              {[
                [49, 'Literacy', 'People over 15 considered literate in 2022'],
                [19.88, 'Mobile internet', 'Penetration rate in the last quarter of 2024'],
                [25, 'Smartphones', 'Share of the eight million phones in the country'],
              ].map(([value, name, note]) => (
                <div key={name}>
                  <svg viewBox="0 0 120 120" aria-hidden="true">
                    <circle cx="60" cy="60" r="54" />
                    <circle cx="60" cy="60" r="54" transform="rotate(-90 60 60)" pathLength="100" strokeDasharray={value + ' 100'} />
                  </svg>
                  <span>{value}%</span>
                  <h4>{name}</h4><p>{note}</p>
                </div>
              ))}
            </figure>
            <p>For someone who could not read the English form, an officer could read the questions aloud or arrange translation. The authors recommended keeping assistance available in local languages as registration expands.</p>
          </Chapter>

          <Chapter index={2}>
            <p>People already had ways of proving who they were. The social security programme began issuing numbers and cards in 2001. From 2008, the National Registration Secretariat issued about 475,000 free cards over eight years. Those cards lacked biometrics and unique alphanumeric identifiers.</p>
            <p>In 2012, the electoral commission registered 2.7 million voters using biometrics. The ID4D diagnostic in 2016 found that only about 5% of the population appeared in a national identity register. The voter roll and the national register served different purposes.</p>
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
            <p>The government and the diagnostic’s authors arrived at different answers to the first question. Both counted registrations. They used different population estimates.</p>
            <PopulationScene />
            <h3>What the figures count</h3>
            <p>In 2021, Findex asked people over 15 whether they had a physical card. The report gives two nearly identical figures for that survey, 61.5% and 61.6%. Those cards were still valid then. The 5% estimate counts only the new cards and compares them with the whole population, including children.</p>
            <p>The register answers a different question. Its {context.totalRecords.toLocaleString('en-US')} entries include duplicate profiles and 24,418 non-citizens. The chart shows how many records fall in each age group. To work out the share of each group registered, we would also need to know how many people of that age lived in Sierra Leone.</p>
            <CoveragePyramidExplorer ageBrackets={context.ageBrackets} groups={[
              { name: 'All records', counts: { total: context.totalRecords, female: context.totalRecordsFemale, male: context.totalRecordsMale } },
              { name: 'National cards', counts: context.nidCards },
              { name: 'ECOWAS cards', counts: context.ecowasCards },
            ]} />
            <p>Women account for just over half the register, but 45.5% of national cards and 31.4% of regional ECOWAS cards. The authors write that the register contained 250,000 more men than women. The chart uses the published administrative counts, which show the opposite pattern.</p>
            <p className="annotation">Select an age row for its counts. The NCRA lists age five separately. Its age rows total 6,952,479, one fewer than the published total.</p>
          </Chapter>

          <Chapter index={4}>
            <p>The registration drives reached people across the country. They also left the NCRA with a problem. The system checked for conflicts in daily batches. A person could register twice under different names before a fingerprint match came to light. Once the system flagged a conflict, the applicant had to wait for a decision before receiving a number or card. The authors found that duplicates from the campaigns mainly affected people who had been old enough to vote.</p>
            <p>Some people had lost birth documents during the civil war. Others changed the spelling of their name. After marriage or divorce, some registered again because correcting an existing entry was difficult. Major changes required documents, a fee and processing at headquarters. A correction could take three to six weeks.</p>
            <RecordMatch />
            <p>The NCRA counted 527,061 duplicate records in 2024. Three or four staff worked on manual checks at a time. A pilot tested a module for finding duplicates in the civil register, but the cost kept the NCRA from including it in the upgrade.</p>
            <p>The authors proposed having a second person check data entry and allowing agencies to request corrections on someone’s behalf. Both would give people a chance to fix an existing record without starting over.</p>
          </Chapter>

          <Chapter index={5}>
            <p>At 58 of more than 1,200 health facilities, staff could register a birth and obtain a NIN for the baby on site. After a home birth or a delivery at an unconnected facility, a parent had to visit an NCRA office. A health worker’s electronic notification alone did not reach the national register.</p>
            <p>For an older applicant who lost a certificate, staff might have to locate a volume by year and place of birth. Only 10% of the paper archive had been digitised. Finding the record could take three to six days, followed by another visit to collect a certified copy.</p>
            <p>Most applicants brought a birth certificate to an NCRA office. Officers also accepted a valid passport, an old ID, an attestation from a chief or an affidavit from a justice of the peace.</p>
            <p>After checking for an existing record, an officer could issue a number and receipt. Applicants who wanted a card then paid the fee and provided a photo and fingerprints.</p>
            <CitizenJourneyTracker birthJourney={report.journeys.birthJourney} nidJourney={report.journeys.nidJourney} />
          </Chapter>

          <Chapter index={6}>
            <p>A free number could still mean paying for transport, taking time away from work and making another trip to collect a card. Families who missed the first 90 days after a birth also faced a registration fee.</p>
            <figure>
              <figcaption>Fees at the time of the study · Bar lengths use the report’s US dollar equivalents</figcaption>
              <dl className="fees">
                {report.exclusion.fees.slice(0, 5).map(({ service, localFee, usdApprox }) => (
                  <div key={service}>
                    <dt>{service}</dt>
                    <dd>{localFee} · {usdApprox.replace('~', '')}</dd>
                    <dd aria-hidden="true"><i style={{ width: Number(usdApprox.split('$')[1]) / 6.33 * 100 + '%' }} /></dd>
                  </div>
                ))}
              </dl>
            </figure>
            <p className="annotation">The report quotes late fees in old leones (Le) and card fees in new leones (nLe).</p>
            <p>Some people outside the Freetown Peninsula described travelling nearly a day to reach a district office. Services in Freetown could require an overnight stay. Civil society groups argued that new parents needed at least a year to register a birth for free. The existing window was 90 days.</p>
            <p>In 2022, the NCRA arranged for a private company to provide equipment and produce cards. The 15-year concession began in 2023. It helped finance printing equipment, and citizens paid much of the cost through the card fee. At 145 new leones, the card alone cost US$6.33 before transport or childcare.</p>
            <p>The authors recommended studying how to fund registration before revising fees. They also proposed school registration drives, mobile teams and clinics closer to where people live.</p>
          </Chapter>

          <Chapter index={7}>
            <p>The 2016 Act gave the NCRA responsibility for recording vital events and managing identity information. When a ministry checks that information, who decides what it can see? Where can an applicant take a complaint?</p>
            <p>Agencies also needed rules for sharing information. The authors identified gaps in privacy protection, independent oversight and cybersecurity. They recommended passing the draft data protection law and setting rules for who could check ID records.</p>
            <p>The authors examined 23 legal safeguards. Three had full coverage under the Act. The proposed changes would bring that number to six, but people would still lack an independent body to oversee privacy complaints.</p>
            <LegalGapMatrix indicators={report.legal.indicators} />
            <h3>Who handles a request?</h3>
            <p>The NCRA holds the national record. Other agencies run their own systems. The Ministry of Communication, Technology and Innovation coordinates digital policy. The authors proposed bringing these institutions together to agree on common rules.</p>
            <InstitutionExplorer institutions={report.institutions.list} mousEstablished={report.institutions.mousEstablished} mousPending={report.institutions.mousPending} />
          </Chapter>

          <Chapter index={8}>
            <p>A birth record and a national ID profile sit in different systems. The NCRA was testing a new civil register in Freetown and the districts. It had imported older records and built a connection to the identity system. The report lists late 2025 as the planned launch date.</p>
            <figure>
              <figcaption>How records move · Status at the time of the diagnostic</figcaption>
              <ol className="flow">
                <li>Civil register<p>Births, deaths and marriages. The proposed link would send updates electronically from the new register.</p></li>
                <li>National ID system<p>The NCRA stores personal details and biometrics, checks for duplicates and issues numbers.</p></li>
                <li>Agency systems<p>An agency can request information under an agreement. The NCRA charged government agencies five new leones per electronic request.</p></li>
              </ol>
            </figure>
            <p>The NCRA had signed 21 agreements for data exchange. The authors could not establish how many connections were live. Agencies still issued their own identifiers and could hold different details for the same person.</p>
            <SystemsInteroperabilityLedger systems={report.publicSystems} />

            <p>Banks were among the first places where officials tried a new way to check identity. In 2019, a pilot explored letting bank customers prove their identity with fingerprints. The pandemic interrupted the rollout. By the time of the study, the team found no plan to restart it.</p>
            <p>In 2022, the NCRA ended its service contract with Smartmatic. It still needed to move the records out of the old system. The next pilot asked whether an open-source platform could accept existing identities as well as register new ones.</p>
            <figure className="pilot">
              <figcaption>MOSIP pilot · Two Freetown sites · February 2024</figcaption>
              <div><span>500<small>Existing records migrated</small></span><span>500<small>New applicants enrolled</small></span></div>
            </figure>
            <p>The team demonstrated enrolment, duplicate checks and the use of biometrics or a one-time code to confirm identity. A national rollout would require a readiness assessment, secure transfer of the remaining records and staff who could maintain the system.</p>
            <p>The NCRA introduced weekly backups after losing data in 2017. It also restricted staff access by job and encrypted information in transit. The authors found that the risks introduced by connections to other agencies still needed assessment.</p>
          </Chapter>

          <Chapter index={9}>
            <SectorStories sectors={report.sectors} />
          </Chapter>

          <Chapter index={10}>
            <p>A birth registered at a local clinic could help a family establish a child’s eligibility for support. If a name were misspelled, staff could request a correction while the family kept the same identity record. The authors proposed giving people a way to challenge errors at every stage.</p>
            <figure className="pathway">
              <figcaption>From local registration to a service · Proposed reforms</figcaption>
              <ol>
                {proposedSteps.map(([title, detail, refs]) => (
                  <li key={title}>
                    <span>{title}</span><p>{detail}</p><small>Rec. {refs}</small>
                  </li>
                ))}
              </ol>
              <p>Agencies would have to agree on which details they could share, how to protect them and who would handle complaints.</p>
            </figure>
            <p>Only a quarter of the country’s phones were smartphones. The authors advised investing first in reliable records and ways to verify identity that people could use with the technology available to them.</p>
          </Chapter>

          <Chapter index={11}>
            <p>The authors proposed 41 actions across four goals. They gave immediate priority to passing the data protection bill, enabling the ID system to recognise scanned birth certificates and helping government agencies prepare to exchange records.</p>
            <p>Use the filters to explore the authors’ priorities and timeframes. These reflect their October 2025 recommendations.</p>
            <IdRoadmapExplorer goals={report.roadmap.goals} recommendations={report.roadmap.recommendations} />
            <aside className="ending">
              <h3>Conclusion</h3>
              <p className="font-serif">Sierra Leone has issued millions of ID numbers. For a family far from a district office, the value of that number depends on whether they can register a birth nearby, correct a mistake and prove who they are when a payment is due. The authors put <strong>reliable records, affordable registration and secure identity checks</strong> ahead of issuing a digital credential.</p>
            </aside>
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
            <div className="credits">
              <div>
                <h3>Source &amp; attribution</h3>
                <p className="font-serif">{report.colophon.authors} wrote the <cite>{report.title}</cite> for the World Bank. They drew on government records, interviews and consultations with public and private organisations in Sierra Leone.</p>
                <p className="annotation">{report.colophon.disclaimer}</p>
              </div>
              <div>
                <span className="annotation">World Bank · {report.date}</span>
                <p className="font-serif"><em>Identification for Development</em><br />{report.title}</p>
                <Link href="/library">← Back to the Library</Link>
              </div>
            </div>
          </Chapter>
        </article>
      </main>
      <Footer />
    </div>
  );
}
