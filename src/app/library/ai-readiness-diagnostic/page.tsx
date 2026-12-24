import type { Metadata } from 'next';
import Link from 'next/link';
import { LuArrowLeft } from 'react-icons/lu';
import { SiteNav } from '@/components/SiteNav';
import { Footer } from '@/components/Footer';
import { Lede } from '@/design/typography';
import { AiReportChapters } from '@/components/reports/ai-readiness/AiReportChapters';
import { AiIntroduction } from '@/components/reports/ai-readiness/AiIntroduction';
import { AiOpeningFigures } from '@/components/reports/ai-readiness/AiOpeningFigures';
import { ReadinessLandscape } from '@/components/reports/ai-readiness/AiReportVisuals';
import styles from '@/components/reports/ai-readiness/AiReadiness.module.css';

export const metadata: Metadata = {
  title: 'Sierra Leone AI Readiness Diagnostic · Problem Bank',
  description: 'Explore Sierra Leone’s AI readiness through the World Bank’s findings on local data, connectivity, compute, skills, and safeguards.',
};

export default function AiReadinessDiagnosticPage() {
  return (
    <div className="relative min-h-screen flex flex-col bg-background text-foreground">
      <SiteNav active="library" />
      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
        <div className={styles.report}>
          <a href="#introduction" className={styles.skip}>Skip to the report</a>

          <article>
            <div className={styles.wrap}>
              <Link href="/library" className={styles.back}><LuArrowLeft aria-hidden="true" />Back to the Library</Link>
              <section className={styles.hero} aria-labelledby="report-title">
                <div className={styles.heroHeading}>
                  <p className={styles.heroEyebrow}>World Bank · Research diagnostic</p>
                  <h1 id="report-title"><span className={styles.titleHighlight}>AI Readiness</span>{' '}<span>Diagnostic</span></h1>
                </div>
                <div className={styles.heroCopy}>
                  <Lede className={styles.heroDescription}>
                    What would it take for AI to improve everyday services in Sierra Leone? This diagnostic examines the access, local data, skills and safeguards needed, and which foundations deserve attention first.
                  </Lede>
                </div>
                <AiOpeningFigures />
                <div className={styles.heroDiagram}>
                  <ReadinessLandscape />
                </div>
              </section>
            </div>

            <div className={styles.wrap}>
              <AiIntroduction />
              <AiReportChapters />
            </div>
          </article>
        </div>
      </main>
      <Footer />
    </div>
  );
}
