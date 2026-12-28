import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteNav } from '@/components/SiteNav';
import { Footer } from '@/components/Footer';
import { InferenceField } from '@/components/reports/ai-readiness/InferenceField';
import { InternetUseBars } from '@/components/reports/ai-readiness/InternetUseBars';
import { PathwayScene } from '@/components/reports/ai-readiness/PathwayScene';
import { PeerCompare } from '@/components/reports/ai-readiness/PeerCompare';
import { ReadinessLattice } from '@/components/reports/ai-readiness/ReadinessLattice';
import { RoadmapExplorer } from '@/components/reports/ai-readiness/RoadmapExplorer';
import { SpiTrace } from '@/components/reports/ai-readiness/SpiTrace';
import { UsageField } from '@/components/reports/ai-readiness/UsageField';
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

const findings = [
  ['gap', '01', 'Usage gap'],
  ['framework', '02', '4Cs+R'],
  ['peers', '03', 'Peers'],
  ['pathways', '04', '3A pathways'],
  ['usecases', '05', 'Use cases'],
  ['roadmap', '06', 'Roadmap'],
] as const;

export default function AiReadinessReportPage() {
  return (
    <div className="ready-report">
      <SiteNav active="library" />
      <main id="main-content" tabIndex={-1}>
        <article>
          <div className="ready-cover">
            <div className="ready-kicker">
              <Link href="/library">← Library</Link>
              <span>Extended executive summary · {report.date}</span>
            </div>
            <div className="ready-mast">
              <p className="ready-label">
                <span className="ready-flag" aria-hidden="true" />
                {report.eyebrow}
              </p>
              <p className="ready-run">Trace console · 4Cs+R · live readout</p>
              <h1>
                AI readiness
                <span>Diagnostic trace</span>
              </h1>
              <p className="ready-lede">
                AI adoption in Sierra Leone is still limited, but interest in specific use cases is growing.
                This World Bank diagnostic, prepared with MoCTI, assesses the foundations the country needs
                to adopt, adapt, and sustain AI. This page is an extended executive summary of the key findings.
              </p>
            </div>
            <InferenceField pillars={report.framework.pillars} />
            <div className="ready-ticker">
              {report.headline.map((item) => (
                <div key={item.key} className="ready-tick">
                  <p className="ready-label">{item.key}</p>
                  <strong>{item.stat}</strong>
                  <p>{item.note}</p>
                </div>
              ))}
            </div>
          </div>

          <nav className="ready-index" aria-label="Key findings">
            {findings.map(([id, num, label]) => (
              <a key={id} href={`#${id}`}>
                <span>{num}</span>
                {label}
              </a>
            ))}
          </nav>

          <section className="ready-section" id="gap">
            <p className="ready-label">01 · Connectivity</p>
            <h2>The network reaches most people. Use does not.</h2>
            <p className="ready-prose">
              While 4G coverage reaches approximately 82 percent of Sierra Leone’s population, only 25 percent
              use the internet. Device and data costs, reliability, and electricity sit behind that gap.
              Only 36 percent of the population has access to electricity. An estimated 3.29 million adults
              live within covered areas but do not use the internet.
            </p>
            <UsageField />
            <div style={{ marginTop: 28 }}>
              <InternetUseBars rows={report.internetUseFigure} />
            </div>
            <p className="ready-caption">
              Figure 5.1. International Telecommunication Union via World Bank WDI. Sierra Leone, Benin, and Ghana: 2024.
            </p>
          </section>

          <section className="ready-section" id="framework">
            <p className="ready-label">02 · Framework</p>
            <h2>Four foundations, plus responsible AI</h2>
            <p className="ready-prose">
              AI readiness depends on Context, Connectivity, Compute, and Competency, which in turn require
              legal and institutional enablers for coordination and responsible AI governance. Key elements of
              that framework have been drafted and are not yet enacted. Select a register to rewrite the trace.
            </p>
            <div style={{ marginTop: 24 }}>
              <ReadinessLattice pillars={report.framework.pillars} />
            </div>
            <p className="ready-caption">
              Figure A / Figure 1.2, adapted from World Bank (2025a, 20). Responsible AI is not scored in Table 1.1.
            </p>
            <div style={{ marginTop: 28 }}>
              <SpiTrace series={report.spiSeries} />
            </div>
            <p className="ready-caption">
              Context finding: SPI rose from 46 in 2016 to 60 in 2024. Source: World Bank, Statistical Performance Indicators.
            </p>
          </section>

          <section className="ready-section" id="peers">
            <p className="ready-label">03 · Table 1.1</p>
            <h2>Where Sierra Leone stands against peers</h2>
            <p className="ready-prose">
              Five headline indicators from Table 1.1. Choose an indicator or a comparator to rewrite the readout.
              Sierra Leone’s internet use is 25 percent, against 34 percent in Benin and 72 percent in Ghana.
              Local compute is 11 secure internet servers per million people. AI research output is 22 publications
              from 2000 to 2024, against 128 in Benin and 973 in Ghana.
            </p>
            <div style={{ marginTop: 20 }}>
              <PeerCompare rows={report.benchmarks} />
            </div>
          </section>

          <section className="ready-section" id="pathways">
            <p className="ready-label">04 · Conceptual framework</p>
            <h2>Adopt now. Adapt as foundations strengthen.</h2>
            <p className="ready-prose">
              Given the maturity of Sierra Leone’s digital ecosystem, the Report proposes a combination of
              adoption and, later, adaptation. Countries do not need every foundation in place before they
              begin to benefit from AI. {report.smallAi}
            </p>
            <PathwayScene pathways={report.pathways} />
          </section>

          <section className="ready-section" id="usecases">
            <p className="ready-label">05 · Use cases</p>
            <h2>Not every AI tool asks the same of the foundations</h2>
            <p className="ready-prose">{report.useCaseNote}</p>
            <div style={{ marginTop: 20 }}>
              <UseCaseExplorer cases={report.useCases} />
            </div>
            <p className="ready-prose" style={{ marginTop: 24 }}>
              {report.localDemand.private} Within government, demand clusters around integrity and fraud
              prevention, service-delivery efficiency, and local-language access.
            </p>
          </section>

          <section className="ready-section" id="roadmap">
            <p className="ready-label">06 · Recommendations</p>
            <h2>A sequenced roadmap for the national AI strategy</h2>
            <p className="ready-prose">
              The Report groups quick wins, medium-term actions, and long-term actions under four objectives.
              This summary opens on the short-term list. Filter by objective or horizon; every item is taken
              from Table A and Table 9.1.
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
                <p className="ready-cite">{report.shortTitle}</p>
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
