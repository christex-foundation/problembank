import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteNav } from '@/components/SiteNav';
import { Footer } from '@/components/Footer';
import { BenchmarkMatrix } from '@/components/reports/ai-readiness/BenchmarkMatrix';
import { CoverageGapScene } from '@/components/reports/ai-readiness/CoverageGapScene';
import { InternetUseBars } from '@/components/reports/ai-readiness/InternetUseBars';
import { PathwayScene } from '@/components/reports/ai-readiness/PathwayScene';
import { ReadinessLattice } from '@/components/reports/ai-readiness/ReadinessLattice';
import { RoadmapExplorer } from '@/components/reports/ai-readiness/RoadmapExplorer';
import { SpiTrace } from '@/components/reports/ai-readiness/SpiTrace';
import { UseCaseExplorer } from '@/components/reports/ai-readiness/UseCaseExplorer';
import { aiReadinessReport as report } from '@/data/reports/ai-readiness-diagnostic';
import { buildPageMetadata, REPORT_OG_IMAGES } from '@/lib/metadata';

export const metadata: Metadata = buildPageMetadata({
  title: report.title,
  socialTitle: `${report.shortTitle} · Problem Bank`,
  description: report.lede,
  path: `/library/${report.slug}`,
  type: 'article',
  publishedTime: '2026-05-19',
  section: 'Infrastructure',
  image: REPORT_OG_IMAGES['ai-readiness-diagnostic'],
});

const chapters = [
  ['framework', 'Framework'],
  ['pathways', '3A pathways'],
  ['benchmarks', 'Benchmarks'],
  ['responsible', 'Responsible AI'],
  ['context', 'Context'],
  ['connectivity', 'Connectivity'],
  ['compute', 'Compute'],
  ['competency', 'Competency'],
  ['usecases', 'Use cases'],
  ['roadmap', 'Roadmap'],
] as const;

function Findings({
  challenges,
  opportunities,
}: {
  challenges: readonly string[];
  opportunities: readonly string[];
}) {
  return (
    <div className="ready-findings">
      <div className="ready-panel">
        <p className="ready-label">Challenges</p>
        <ul>
          {challenges.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
      <div className="ready-panel">
        <p className="ready-label">Opportunities</p>
        <ul>
          {opportunities.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default function AiReadinessReportPage() {
  return (
    <div className="ready-report">
      <SiteNav active="library" />
      <main id="main-content" tabIndex={-1}>
        <article>
          <div className="ready-cover">
            <div className="ready-kicker">
              <Link href="/library">← Library</Link>
              <span>
                {report.date} · {report.pages} pages
              </span>
            </div>
            <p className="ready-label" style={{ marginTop: 28 }}>
              <span className="ready-flag" aria-hidden="true" />
              {report.eyebrow}
            </p>
            <h1>
              AI Readiness
              <span>Diagnostic</span>
            </h1>
            <p className="ready-lede">{report.lede}</p>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
                gap: 12,
                marginTop: 32,
              }}
            >
              {report.headline.map((item) => (
                <div key={item.key} className="ready-panel">
                  <p className="ready-label">{item.key}</p>
                  <p
                    style={{
                      fontFamily: 'var(--display)',
                      fontSize: '2.2rem',
                      letterSpacing: '-0.04em',
                      lineHeight: 1,
                      marginTop: 8,
                    }}
                  >
                    {item.stat}
                  </p>
                  <p style={{ marginTop: 8, fontSize: '0.92rem' }}>{item.note}</p>
                </div>
              ))}
            </div>
          </div>

          <nav className="ready-index" aria-label="Report chapters">
            {chapters.map(([id, label]) => (
              <a key={id} href={`#${id}`}>
                {label}
              </a>
            ))}
          </nav>

          <section className="ready-section" id="framework">
            <p className="ready-label">01 · Framework</p>
            <h2>Four foundations, plus responsible AI</h2>
            <p className="ready-prose">
              AI readiness depends on Context, Connectivity, Compute, and Competency, which in turn
              require legal and institutional enablers for coordination and responsible AI governance.
              Select a pillar to rewrite the readout.
            </p>
            <div style={{ marginTop: 24 }}>
              <ReadinessLattice pillars={report.framework.pillars} />
            </div>
            <p className="ready-caption">
              Figure A / Figure 1.2, adapted from World Bank (2025a, 20). Responsible AI is not scored
              in Table 1.1.
            </p>
          </section>

          <section className="ready-section" id="pathways">
            <p className="ready-label">02 · Conceptual framework</p>
            <h2>Adopt now. Adapt as foundations strengthen.</h2>
            <p className="ready-prose">
              Given the maturity of Sierra Leone’s digital ecosystem, the Report proposes a combination
              of adoption and, later, adaptation. Countries do not need every foundation in place before
              they begin to benefit from AI. {report.smallAi}
            </p>
            <PathwayScene pathways={report.pathways} />
            <p className="ready-prose">
              The World Bank’s Digital Progress and Trends Report 2025 found that low- and
              middle-income countries other than China and India are home to only {report.globalDivide.startups} of
              AI start-ups, account for less than 1 percent of
              AI start-up funding, GenAI patents, and notable AI models, and contribute {report.globalDivide.papers} of
              global AI papers. Those countries represent {report.globalDivide.population} of the global
              population and {report.globalDivide.gdp} of global GDP.
            </p>
          </section>

          <section className="ready-section" id="benchmarks">
            <p className="ready-label">03 · Table 1.1</p>
            <h2>Where Sierra Leone stands against peers</h2>
            <p className="ready-prose">
              Select a pillar or a comparator. Choose a row to rewrite the sibling readout. For the 2 GB
              affordability indicator, lower values are better.
            </p>
            <div style={{ marginTop: 20 }}>
              <BenchmarkMatrix rows={report.benchmarks} />
            </div>
          </section>

          <section className="ready-section" id="responsible">
            <p className="ready-label">04 · Responsible AI</p>
            <h2>The laws are drafted. The institutions are not yet in place.</h2>
            <p className="ready-prose">{report.framework.pillars[0].finding}</p>
            <div className="ready-table-wrap ready-panel" style={{ marginTop: 20 }}>
              <table className="ready-table">
                <caption className="ready-caption" style={{ captionSide: 'top', textAlign: 'left' }}>
                  Table 3.1 · AI-related policy frameworks and responsible institutions
                </caption>
                <thead>
                  <tr>
                    <th scope="col">Topic</th>
                    <th scope="col">Instrument</th>
                    <th scope="col">Institutions</th>
                  </tr>
                </thead>
                <tbody>
                  {report.legal.map((row) => (
                    <tr key={row.topic}>
                      <td>{row.topic}</td>
                      <td style={{ textAlign: 'left' }}>{row.instrument}</td>
                      <td style={{ textAlign: 'left' }}>{row.institutions}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div style={{ marginTop: 20 }}>
              <Findings
                challenges={report.findings.responsible.challenges}
                opportunities={report.findings.responsible.opportunities}
              />
            </div>
          </section>

          <section className="ready-section" id="context">
            <p className="ready-label">05 · Context</p>
            <h2>Local data is scarce, and much of it is still on paper.</h2>
            <p className="ready-prose">
              Sierra Leone’s statistical system improved, but administrative data remain incomplete.
              Table 1.1 reports ID ownership as {report.dataNotes.idTable}; Chapter 4 reports {report.dataNotes.idNarrative} from
              the ID4D database. {report.dataNotes.localLanguageGap} Languages named in the diagnostic
              include {report.dataNotes.languages}.
            </p>
            <div style={{ marginTop: 20 }}>
              <SpiTrace series={report.spiSeries} />
            </div>
            <p className="ready-caption">Source: World Bank, Statistical Performance Indicators (data through 2024).</p>
            <div style={{ marginTop: 20 }}>
              <Findings
                challenges={report.findings.context.challenges}
                opportunities={report.findings.context.opportunities}
              />
            </div>
          </section>

          <section className="ready-section" id="connectivity">
            <p className="ready-label">06 · Connectivity</p>
            <h2>The network reaches most people. Use does not.</h2>
            <p className="ready-prose">
              While 4G coverage reaches approximately 82 percent of the population, only 25 percent use
              the internet. Device and data costs, reliability, and electricity sit behind that gap. The
              national backbone covers {report.connectivity.backboneDistricts} of districts as of 2025.
              Last-mile access is dominated by {report.connectivity.operators}.
            </p>
            <CoverageGapScene />
            <div style={{ marginTop: 28 }}>
              <InternetUseBars rows={report.internetUseFigure} />
            </div>
            <p className="ready-caption">
              Figure 5.1. International Telecommunication Union via World Bank WDI. Sierra Leone, Benin, and Ghana: 2024.
            </p>
            <div className="ready-findings" style={{ marginTop: 20 }}>
              <div className="ready-panel">
                <p className="ready-label">Devices</p>
                <p>
                  Smartphone ownership is {report.connectivity.smartphone} of adults
                  ({report.connectivity.smartphoneWomen} of women, {report.connectivity.smartphoneMen} of men).
                  The cheapest 4G device costs {report.connectivity.cheapest4gDevice}, equal to {report.connectivity.deviceIncomeShare} of
                  a month’s income for the average citizen and {report.connectivity.deviceIncomeShareB10} for the bottom 10 percent.
                  That $14 price is below the Sub-Saharan Africa average of {report.connectivity.deviceSsaAverage}.
                </p>
              </div>
              <div className="ready-panel">
                <p className="ready-label">Data</p>
                <p>
                  The cheapest 1 GB plan costs {report.connectivity.data1gbUsd}, or {report.connectivity.data1gbIncome} of
                  monthly income for the average citizen. A 5 GB plan costs {report.connectivity.data5gbIncome}.
                  For the poorest 10 percent, 1 GB consumes {report.connectivity.data1gbB10} of income.
                  Sierra Leone’s nominal 1 GB price is roughly a quarter of the Sub-Saharan Africa average
                  ({report.connectivity.data1gbSsa}) and the low-income country average ({report.connectivity.data1gbLic}).
                </p>
              </div>
            </div>
            <div style={{ marginTop: 20 }}>
              <Findings
                challenges={report.findings.connectivity.challenges}
                opportunities={report.findings.connectivity.opportunities}
              />
            </div>
          </section>

          <section className="ready-section" id="compute">
            <p className="ready-label">07 · Compute</p>
            <h2>Eleven secure servers per million people</h2>
            <p className="ready-prose">
              Sierra Leone has {report.compute.servers} secure internet servers per million people, against {report.compute.hicServers} in
              high-income countries. In 2024 the United States hosted {report.compute.usServersShare} of global secure internet
              servers and other high-income countries another {report.compute.otherHicServersShare}, leaving {report.compute.restOfWorldServersShare} for
              the rest of the world. As of June 2025, high-income countries accounted for {report.compute.hicColocation} of
              global colocation data-center capacity; low-income countries, {report.compute.licColocation}.
              The {report.compute.orangeBo} can host government and enterprise data locally. There is still no domestic
              hyperscale cloud or known high-performance computing facility.
            </p>
            <div style={{ marginTop: 20 }}>
              <Findings
                challenges={report.findings.compute.challenges}
                opportunities={report.findings.compute.opportunities}
              />
            </div>
          </section>

          <section className="ready-section" id="competency">
            <p className="ready-label">08 · Competency</p>
            <h2>A young population, and a thin AI skills base</h2>
            <p className="ready-prose">
              {report.competency.under35} of the population is under 35. Sierra Leone produced {report.competency.publications.sierraLeone} AI
              research publications between 2000 and 2024, against {report.competency.publications.benin} in Benin
              and {report.competency.publications.ghana} in Ghana. Consultations in February 2026 found foundational
              skills gaps even among hackathon participants.
            </p>
            <div className="ready-table-wrap ready-panel" style={{ marginTop: 20 }}>
              <table className="ready-table">
                <caption className="ready-caption" style={{ captionSide: 'top', textAlign: 'left' }}>
                  Table 7.1 · Competency domains
                </caption>
                <thead>
                  <tr>
                    <th scope="col">Domain</th>
                    <th scope="col">Current gap</th>
                    <th scope="col">3A alignment</th>
                  </tr>
                </thead>
                <tbody>
                  {report.competency.domains.map((row) => (
                    <tr key={row.name}>
                      <td>{row.name}</td>
                      <td style={{ textAlign: 'left' }}>{row.gap}</td>
                      <td style={{ textAlign: 'left' }}>{row.alignment}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div style={{ marginTop: 20 }}>
              <Findings
                challenges={report.findings.competency.challenges}
                opportunities={report.findings.competency.opportunities}
              />
            </div>
          </section>

          <section className="ready-section" id="usecases">
            <p className="ready-label">09 · Use cases</p>
            <h2>Not every AI tool asks the same of the foundations</h2>
            <p className="ready-prose">{report.useCaseNote}</p>
            <div style={{ marginTop: 20 }}>
              <UseCaseExplorer cases={report.useCases} />
            </div>
            <p className="ready-prose" style={{ marginTop: 24 }}>
              {report.localDemand.private} Within government, demand clusters around three themes:
            </p>
            <ul className="ready-prose">
              {report.localDemand.government.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <p className="ready-prose">{report.localDemand.teacherChatbot}</p>
            <p className="ready-prose">{report.localDemand.easyStem}</p>
            <p className="ready-prose">
              Before piloting, the government must ask whether AI is needed for the problem, and what it
              will cost to develop, deploy, maintain, and scale.
            </p>
          </section>

          <section className="ready-section" id="roadmap">
            <p className="ready-label">10 · Recommendations</p>
            <h2>A sequenced roadmap for the national AI strategy</h2>
            <p className="ready-prose">
              Chapter 9 groups quick wins, medium-term actions, and long-term actions under four
              objectives. Filter the list; every item is taken from Table A and Table 9.1.
            </p>
            <div style={{ marginTop: 16 }}>
              <RoadmapExplorer items={report.recommendations} objectives={report.objectives} />
            </div>
          </section>

          <section className="ready-section" id="method">
            <p className="ready-label">How this Report was prepared</p>
            <h2>Desk research, then consultation</h2>
            <p className="ready-prose">{report.method.evidence}</p>
            <p className="ready-prose">{report.method.workshop}</p>
            <p className="ready-prose">
              Findings were first validated with MoCTI on {report.method.moctiValidation}. A validation
              mission ran from {report.method.validationMission}, with a national workshop on {report.method.validationWorkshop}.
              {` ${report.method.validationReach}`}
            </p>
            <p className="ready-prose">{report.method.scope}</p>
            <div className="ready-credits" style={{ marginTop: 36 }}>
              <div>
                <h3>Source and attribution</h3>
                <p>
                  {report.colophon.authors} prepared this diagnostic with {report.colophon.partner}.
                  Please cite: {report.colophon.attribution}
                </p>
                <p className="ready-caption">{report.colophon.disclaimer}</p>
              </div>
              <div>
                <p className="ready-label">World Bank · {report.date}</p>
                <p style={{ fontFamily: 'var(--display)', fontSize: '1.4rem', marginTop: 8 }}>
                  {report.shortTitle}
                </p>
                <p style={{ marginTop: 16 }}>
                  <Link href="/library">← Back to the Library</Link>
                </p>
              </div>
            </div>
          </section>
        </article>
      </main>
      <Footer />
    </div>
  );
}
