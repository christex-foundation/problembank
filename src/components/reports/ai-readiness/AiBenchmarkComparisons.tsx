import { aiReadinessReport } from '@/data/reports/ai-readiness-diagnostic';
import styles from './AiReadiness.module.css';

/** Directly labelled benchmark comparisons from Table 1.1 and Chapter 4. */
export function AiBenchmarkComparisons() {
  return (
    <figure className={styles.evidence} aria-labelledby="data-benchmarks-title">
      <h3 id="data-benchmarks-title">How ready are the country’s data systems?</h3>
      <div className={styles.benchmarkList}>
        {aiReadinessReport.benchmarks.map((b) => {
          const { startValue: baseline, endValue: latest, benchmarkValue: regional, unit: suffix } = b;
          return (
            <div key={b.id} className={styles.benchmarkRow}>
              <div className={styles.benchmarkHead}>
                <strong>
                  {b.id === 'spi' ? <abbr title="Statistical Performance Indicators">SPI</abbr>
                    : b.id === 'odin' ? <abbr title="Open Data Inventory">ODIN</abbr>
                    : <abbr title="National identification ownership">ID ownership</abbr>}
                  {' — '}{b.label.replace(/^\([^)]*\)\s*/, '')}
                </strong>
                {b.note && <span className={styles.benchmarkNote}>{b.note}</span>}
              </div>
              <div className={styles.benchmarkScale} aria-hidden="true">
                <span className={styles.benchmarkFill} style={{ width: `${latest}%` }} />
                <span className={styles.benchmarkBaseline} style={{ left: `${baseline}%` }} />
                <span className={styles.benchmarkMarker} style={{ left: `${regional}%` }} />
              </div>
              <div className={styles.benchmarkLabels}>
                <span>Sierra Leone: <strong>{b.sierraLeone}</strong></span>
                <span><abbr title="Africa West and Central">AFWC</abbr> benchmark: <strong>{b.benchmark}{suffix}</strong></span>
              </div>
              <span className={styles.methodSource}>{b.source} · {b.page}</span>
            </div>
          );
        })}
      </div>
      <figcaption className={styles.figureNotes}>
        {aiReadinessReport.benchmarkCaveat} Source: World Bank 2026, Table 1.1 (PDF pp. 24–26) and
        Chapter 4 (SPI). Bars show a 0–100 scale for SPI and ODIN and a 0–100% scale for ID
        ownership; the vertical notch marks the earlier Sierra Leone reading and the diamond marks
        the Africa West and Central benchmark.
      </figcaption>
    </figure>
  );
}
