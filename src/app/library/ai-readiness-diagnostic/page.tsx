import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteNav } from '@/components/SiteNav';
import { Footer } from '@/components/Footer';
import { HeroMorph } from '@/components/reports/ai-readiness/HeroMorph';
import {
  CloseCrowd,
  FoundationsFinding,
  PathwaysFinding,
  PeersFinding,
  UsageFinding,
  UseCasesFinding,
} from '@/components/reports/ai-readiness/FindingScenes';
import { RoadmapDeck } from '@/components/reports/ai-readiness/RoadmapDeck';
import { RoadmapScene } from '@/components/reports/ai-readiness/RoadmapScene';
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
  ['framework', '02', 'Foundations'],
  ['peers', '03', 'Peers'],
  ['pathways', '04', 'Pathways'],
  ['usecases', '05', 'Use cases'],
  ['roadmap', '06', 'Roadmap'],
] as const;

export default function AiReadinessReportPage() {
  return (
    <div className="ready-report">
      <SiteNav active="library" />
      <main id="main-content" tabIndex={-1}>
        <article>
          <HeroMorph />

          <nav className="ready-index" aria-label="Key findings">
            {findings.map(([id, num, label]) => (
              <a key={id} href={`#${id}`}>
                <span>{num}</span>
                {label}
              </a>
            ))}
          </nav>

          <UsageFinding />
          <FoundationsFinding />
          <PeersFinding />
          <PathwaysFinding />
          <UseCasesFinding />

          <section className="ready-find ready-find-flip" id="roadmap">
            <div className="ready-pic">
              <RoadmapScene />
            </div>
            <div className="ready-find-copy">
              <p className="ready-num">06</p>
              <h2>A sequenced roadmap for the national AI strategy.</h2>
              <p>
                The Report groups quick wins, medium-term actions, and long-term actions under four objectives.
                Every item is taken from Table A and Table 9.1. Cards are findings from the diagnostic, not quotations.
              </p>
              <RoadmapDeck />
            </div>
          </section>

          <section className="ready-close" id="method">
            <p className="ready-num">Close</p>
            <h2>Desk research, then consultation</h2>
            <p>{report.method.evidence}</p>
            <p>{report.method.workshop}</p>
            <p>
              Findings were first validated with MoCTI on {report.method.moctiValidation}. A validation
              mission ran from {report.method.validationMission}, with a national workshop on {report.method.validationWorkshop}.
              {` ${report.method.validationReach}`}
            </p>
            <p>{report.method.scope}</p>
            <CloseCrowd />
            <p>
              {report.colophon.authors} prepared this diagnostic with {report.colophon.partner}.
              Please cite: {report.colophon.attribution}
            </p>
            <p className="ready-caption">{report.colophon.disclaimer}</p>
            <p>
              <a href="https://www.worldbank.org/en/country/sierraleone/publication/sierra-leone-ai-readiness-diagnostic">
                Read the full diagnostic
              </a>
              {' · '}
              <Link href="/library">Back to the Library</Link>
            </p>
          </section>
        </article>
      </main>
      <Footer />
    </div>
  );
}
