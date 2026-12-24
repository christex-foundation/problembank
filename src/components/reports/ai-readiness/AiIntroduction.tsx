import Link from 'next/link';
import { aiReadinessReport } from '@/data/reports/ai-readiness-diagnostic';
import styles from './AiReadiness.module.css';

export function AiIntroduction() {
  return (
    <section id="introduction" className={styles.chapter} aria-labelledby="introduction-title" tabIndex={-1}>
      <div className={styles.introductionCopy}>
        <h2 id="introduction-title">Why this diagnostic matters</h2>
        <p>The diagnostic helps Sierra Leone’s public agencies decide where AI could help, what needs to improve first, and what’s worth testing.</p>
        <p>Whether a tool helps depends on more than its answers. People must be able to access it, its information must fit the local setting, and someone must be able to check its work and take responsibility when it fails.</p>
        <p>
          Prepared by a <abbr title="World Bank Group">World Bank</abbr> team led by Hyea Won Lee and
          co-led by Sophia Schneidewind in close partnership with Sierra Leone’s{' '}
          <abbr title={aiReadinessReport.partner}>MoCTI</abbr>, its primary purpose is to inform the
          national AI strategy and support wider digital transformation. It is a national diagnostic,
          not a technical assessment of every pillar, a sector-level review, or a detailed costing
          exercise.
        </p>
      </div>
      <div className={styles.introductionUses}>
        <h3>Where AI might help</h3>
        <ul role="list">
          <li>Health records</li>
          <li>Revenue analysis</li>
          <li>Emergency mapping</li>
          <li>Local-language services</li>
        </ul>
        <p>Institutions raised these as possibilities. The diagnostic doesn’t establish that they work.</p>
      </div>

      <div className={styles.sourceContext}>
        <div>
          <h3>How the evidence was gathered</h3>
          <p>
            The analysis combines desk research on public data and an analytical review of bills and
            policy documents provided by <abbr title={aiReadinessReport.partner}>MoCTI</abbr>, with
            structured stakeholder consultations and validation in Freetown.{' '}
            <strong>No new quantitative survey data were collected for this report.</strong> The
            consultation and validation counts below are engagement counts, not a national sample.
          </p>
          <ol className={styles.methodStages} role="list">
            {aiReadinessReport.methodStages.map((stage) => (
              <li key={stage.id}>
                <span className={styles.methodDate}>{stage.date}</span>
                <strong>{stage.label}</strong>
                {stage.count && <span className={styles.methodCount}>{stage.count}</span>}
                <p>{stage.detail}</p>
                {stage.caveat && <p className={styles.methodCaveat}>{stage.caveat}</p>}
                <span className={styles.methodSource}>{stage.page}</span>
              </li>
            ))}
          </ol>
        </div>

        <div>
          <h3>Reading the references</h3>
          <p>
            The <abbr title="Context, Connectivity, Compute, Competency + Responsible AI">4Cs+R</abbr>{' '}
            framework connects four foundations—Context,{' '}
            <abbr title="Connectivity">Connectivity</abbr>,{' '}
            <abbr title="Compute">Compute</abbr>, and{' '}
            <abbr title="Competency">Competency</abbr>—underpinned by responsible AI. Recommendations
            are sequenced with the <abbr title="Adopt, Adapt, Advance">3A</abbr> lens.
          </p>
          <dl className={styles.acronymList}>
            {aiReadinessReport.acronyms.map(({ acronym, meaning }) => (
              <div key={acronym}><dt>{acronym}</dt><dd>{meaning}</dd></div>
            ))}
          </dl>
          <h4>References and source locations</h4>
          <ul className={styles.referenceList} role="list">
            {aiReadinessReport.references.map((reference) => (
              <li key={reference.id}>{reference.text}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className={styles.attribution}>
        <p className={styles.calloutLabel}>Source &amp; attribution</p>
        <p><strong>{aiReadinessReport.citation}</strong></p>
        <p>
          Prepared by {aiReadinessReport.team} with {aiReadinessReport.partner}. Box 1.1, PDF p. 22
          (printed p. 4) and Executive Summary, PDF p. 10 (printed x). Figures, dates, units,
          denominators and caveats are preserved in the{' '}
          <Link href="/api/library/ai-readiness-diagnostic">machine-readable report data</Link>.
          Year {aiReadinessReport.citationYear} is the source publication year; the site’s
          publication date is recorded separately in the library metadata.
        </p>
        <p><Link href="/library">Back to the Problem Bank library</Link></p>
      </div>
    </section>
  );
}
