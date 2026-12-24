import { aiReadinessReport } from '@/data/reports/ai-readiness-diagnostic';
import styles from './AiReadiness.module.css';

/** Labelled 4Cs+R requirements matrix from Tables 2.2–2.3 and the use-case notes. */
export function AiRequirementsMatrix() {
  return (
    <figure className={styles.evidence} aria-labelledby="use-case-requirements-title">
      <h3 id="use-case-requirements-title">What would it take to deploy each tool?</h3>
      <p className={styles.recordNote}>
        <abbr title="Predictive (“narrow”) AI uses machine learning on historical or real-time data to detect patterns and support decisions">Predictive AI</abbr>{' '}
        classifies or estimates from data, like identifying crop disease signs in a photo.{' '}
        <abbr title="Generative AI creates new text, images or audio, including large language models">Generative AI</abbr>{' '}
        produces new material, like drafting an answer to a health worker’s question. Ratings below
        are from Tables 2.2–2.3, not recommended priorities for Sierra Leone.
      </p>
      <div className={styles.matrixScroll}>
        <table className={styles.requirementMatrix}>
          <caption>Deployed examples: 4Cs+R readiness requirements, location, and supporting evidence</caption>
          <thead>
            <tr>
              <th scope="col">Use case &amp; place</th>
              <th scope="col">Type</th>
              <th scope="col">Responsible AI (R)</th>
              <th scope="col">Context (C)</th>
              <th scope="col">Connectivity (C)</th>
              <th scope="col">Compute (C)</th>
              <th scope="col">Competency (C)</th>
            </tr>
          </thead>
          <tbody>
            {aiReadinessReport.useCases.map((useCase) => (
              <tr key={useCase.id}>
                <th scope="row">
                  <strong>{useCase.name}</strong>
                  <span className={styles.matrixPlace}>{useCase.location}</span>
                </th>
                <td>{useCase.type}</td>
                <td>{useCase.responsibleAi}</td>
                <td>{useCase.context}</td>
                <td>{useCase.connectivity}</td>
                <td>{useCase.compute}</td>
                <td>{useCase.competency}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <dl className={styles.matrixEvidence}>
        {aiReadinessReport.useCases.map((useCase) => (
          <div key={useCase.id}>
            <dt>{useCase.name} · {useCase.location}</dt>
            <dd>{useCase.evidence} <span className={styles.methodSource}>{useCase.source}</span></dd>
          </div>
        ))}
      </dl>
      <figcaption className={styles.figureNotes}>{aiReadinessReport.useCaseNote}</figcaption>
    </figure>
  );
}
