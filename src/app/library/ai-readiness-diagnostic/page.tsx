import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteNav } from '@/components/SiteNav';
import { Footer } from '@/components/Footer';
import { FindingIndex } from '@/components/reports/ai-readiness/FindingIndex';
import { StoryStage } from '@/components/reports/ai-readiness/StoryStage';
import { aiReadinessReport as report } from '@/data/reports/ai-readiness-diagnostic';
import script from '@/data/reports/ai-readiness-script.json';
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

const sectionIds: Record<string, string> = {
  'The Usage Gap': 'gap',
  'Foundations (4Cs + R)': 'foundations',
  'Regional Peers': 'peers',
  'Pathways (3A)': 'pathways',
  'Worked Examples': 'usecases',
  'Sequenced Roadmap': 'roadmap',
};

const findings = script.beats
  .filter((beat, index) => sectionIds[beat.section] && script.beats[index - 1]?.section !== beat.section)
  .map((beat, index) => [sectionIds[beat.section], String(index + 1).padStart(2, '0'), beat.section] as const);

export default function AiReadinessReportPage() {
  return (
    <div className="ready-report">
      <SiteNav active="library" />
      <main id="main-content" tabIndex={-1}>
        <article>
          <div className="ready-report-column">
            <FindingIndex items={findings} />

            <StoryStage />

            <section className="ready-close" id="sources">
              <div className="ready-credits">
                <div>
                  <h3>Source &amp; attribution</h3>
                  <p>{report.method.evidence}</p>
                  <p>
                    Validated with the Ministry of Communication, Technology and Innovation on {report.method.moctiValidation}. {report.method.validationReach}
                  </p>
                  <p>
                    {report.colophon.authors} prepared this diagnostic with {report.colophon.partner}.
                    Please cite: {report.colophon.attribution}
                  </p>
                  <p className="ready-credits-note">{report.colophon.disclaimer}</p>
                </div>
                <div>
                  <span>World Bank · {report.date}</span>
                  <p>{report.shortTitle}</p>
                  <a href="https://www.worldbank.org/en/country/sierraleone/publication/sierra-leone-ai-readiness-diagnostic">
                    Read the full diagnostic
                  </a>
                  <Link href="/library">← Back to the Library</Link>
                </div>
              </div>
            </section>
          </div>
        </article>
      </main>
      <Footer />
    </div>
  );
}
