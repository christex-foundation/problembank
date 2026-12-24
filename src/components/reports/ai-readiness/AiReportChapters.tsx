import { AiBenchmarkComparisons } from './AiBenchmarkComparisons';
import { AiCompetency } from './AiCompetency';
import { AiConnectivity } from './AiConnectivity';
import { AiComputeScene } from './AiComputeScene';
import { ComputeChart } from './AiEvidenceCharts';
import { AiLanguageExplorer } from './AiLanguageExplorer';
import { AccessChart } from './AiReportVisuals';
import { AiPathwayExplorer } from './AiPathwayExplorer';
import { AiPilotBudget, AiPilotCases, AiPilotScene } from './AiPilotScene';
import { AiRequirementsMatrix } from './AiRequirementsMatrix';
import { AiRoadmap } from './AiRoadmap';
import styles from './AiReadiness.module.css';

const FOUNDATIONS = [
  { id: 'connectivity', label: 'Connectivity', hint: 'Can people reach and afford it?' },
  { id: 'context', label: 'Context', hint: 'Does the data fit local life?' },
  { id: 'compute', label: 'Compute', hint: 'Can it run reliably and affordably?' },
  { id: 'competency', label: 'Competency', hint: 'Can people use and check it?' },
] as const;

export function AiReportChapters() {
  return (
    <>
      <section id="pathways" className={styles.section} aria-labelledby="pathway-title">
        <AiPathwayExplorer />
        <aside className={styles.evidence} aria-labelledby="framework-title">
          <h3 id="framework-title">Four foundations, one responsibility</h3>
          <p>The World Bank’s <abbr title="Context, Connectivity, Compute, Competency + Responsible AI">4Cs+R</abbr> framework connects four foundations for useful AI. Use them as a guide to the evidence:</p>
          <nav className={styles.foundationNav} aria-label="The four foundations">
            <ol role="list">
              {FOUNDATIONS.map((foundation) => (
                <li key={foundation.id}>
                  <a href={`#${foundation.id}`}>
                    <strong>{foundation.label}</strong>
                    <span>{foundation.hint}</span>
                  </a>
                </li>
              ))}
            </ol>
          </nav>
          <p className={styles.responsibleBand}>Responsible AI runs through all four: protect privacy, manage bias and security risks, hold institutions accountable, and involve affected communities.</p>
        </aside>
        <p className={styles.recordNote}>Using an existing tool reduces the work of building it. People still need affordable access before it can become an everyday service.</p>
      </section>

      <section id="connectivity" className={styles.section} aria-labelledby="connectivity-title">
        <div className={styles.sectionIntro}>
          <h2 id="connectivity-title">Can people actually use it?</h2>
          <p>About four in five people live within 4G coverage, but only one in four uses the internet. Reaching a signal is only the start: devices, data, power and skills determine who can use a service.</p>
        </div>
        <AccessChart />
        <AiConnectivity>
          <div className={styles.signalGrid} aria-label="Key connectivity signals">
            <div className={styles.signalCard}>
              <span className={styles.signalValue}>28.5%</span>
              <span className={styles.signalLabel}>Adult smartphone ownership</span>
              <p>Global Findex 2025. A phone is the main entry point for most people.</p>
            </div>
            <div className={styles.signalCard}>
              <span className={styles.signalValue}>SLE 300</span>
              <span className={styles.signalLabel}>Cheapest 4G device (Apr 2024)</span>
              <p>About US$14 — roughly 22% of one month’s average income, and 66% for the bottom 10%.</p>
            </div>
            <div className={styles.signalCard}>
              <span className={styles.signalValue}>36%</span>
              <span className={styles.signalLabel}>Population with electricity access (2025)</span>
              <p>The National Energy Compact under Mission 300 targets nearly 80% access by 2030.</p>
            </div>
          </div>
        </AiConnectivity>
        <p className={styles.recordNote}>Affordable, reliable access gets people to the tool. Relevant information and capable staff determine whether it can help them.</p>
      </section>

      <section id="local-fit" className={styles.section} aria-labelledby="local-fit-title">
        <div className={styles.sectionIntro}>
          <h2 id="local-fit-title">Will it fit local information and everyday work?</h2>
          <p>A tool needs local languages and usable records, people who can check its work, and enough processing power to run reliably. These choices should follow the task.</p>
        </div>

        <section id="context" aria-labelledby="context-title">
          <div className={styles.sectionIntro}>
            <h3 id="context-title">Context: Local languages and usable records</h3>
            <p>Sierra Leone’s broadcasters hold recordings in Krio, Mende, Temne, and other languages. These collections are scattered. A proposed language data library could make them useful for tools like a voice interface for online banking.</p>
          </div>
          <AiLanguageExplorer />
          <p className={styles.recordNote}><strong>Public records need preparation too.</strong> Digitizing health and school records is a start. Agencies also need to check for missing entries and agree on common formats and rules for secure sharing.</p>
          <AiBenchmarkComparisons />
          <div className={styles.recordNote}>
            <h3>Why sharing stalled</h3>
            <p>Agencies were uncertain which data they could share and how it would be protected. The diagnostic calls for classifying data by sensitivity, describing datasets and their formats clearly, setting explicit reuse permissions, and providing safe access suited to the data.</p>
          </div>
        </section>

        <section id="compute" aria-labelledby="compute-title">
          <div className={styles.sectionIntro}>
            <h3 id="compute-title">Compute: match capacity to the task</h3>
            <p>Map demand before buying equipment or subsidizing access. Pick the setup that fits the job.</p>
          </div>
          <AiComputeScene />
          <dl className={styles.comparisons}>
            <div><dt>Rent cloud capacity</dt><dd>Scale without buying equipment upfront. Budget for recurring charges, data transfer, outages, and vendor lock-in.</dd></div>
            <div><dt>Run small workloads locally</dt><dd>Useful for narrow tasks where connectivity is poor or data must stay on site. Needs reliable power and maintenance.</dd></div>
            <div><dt>Mix local and cloud</dt><dd>Keep sensitive work local and burst to cloud when needed. No frontier-scale national data center required.</dd></div>
          </dl>
          <p className={styles.figureNotes}>Sierra Leone also had no top-500 supercomputing capacity and no notable AI models developed since 1950 in the diagnostic snapshot (Table 1.1) — a sign to focus on adoption and adaptation, not frontier training.</p>
          <ComputeChart />
        </section>

        <section id="competency" aria-labelledby="competency-title">
          <div className={styles.sectionIntro}>
            <h3 id="competency-title">Competency: People need the skills to use and check it</h3>
            <p>Build on universities, vocational training, and hubs. Tie training to real jobs and real constraints.</p>
          </div>
          <AiCompetency />
        </section>
        <p className={styles.recordNote}>Useful data, skills and infrastructure make a service possible. Clear responsibilities and safeguards determine whether it is safe enough to test.</p>
      </section>

      <section id="responsible-ai" className={styles.section} aria-labelledby="responsible-ai-title">
        <div className={styles.governance}>
          <div>
            <h2 id="responsible-ai-title">Who protects people and takes responsibility?</h2>
            <p className={styles.governanceLead}>Responsible AI is the “R” that runs through Context, Connectivity, Compute and Competency: protect people, and make responsibility clear before scaling a tool.</p>
          </div>
          <div className={styles.evidenceBody}>
            <ul className={styles.governanceList}>
              <li><strong>Clear mandates.</strong> Draft data-governance and protection laws were still moving through the system; coordination across regulators needs to come first.</li>
              <li><strong>Rules in procurement.</strong> Contracts should spell out vendor duties, human review, monitoring, and redress.</li>
              <li><strong>Safeguards in trials.</strong> Pilots need privacy, bias, security, and misuse checks, with sensitive data classified before sharing.</li>
            </ul>
          </div>
        </div>
      </section>

      <section id="practice" className={styles.section} aria-labelledby="practice-title">
        <div className={styles.sectionIntro}>
          <h2 id="practice-title">Test the benefit before expanding</h2>
          <p>Choose a specific problem. Compare with simpler options, test with the people doing the work, and plan for support after the pilot.</p>
        </div>

        <AiPilotScene />
        <aside className={styles.evidence} aria-labelledby="teacher-study-title">
          <h3 id="teacher-study-title">A teacher still in charge</h3>
          <p>Teachers in a Sierra Leone study rated WhatsApp AI chatbot responses more relevant, helpful, and correct than individual web-search extracts.</p>
          <p>In 2025, the estimated mobile-data and compute cost of getting one AI response was 98% lower than the cost of loading one web page. It does not establish better learning or cheaper education.</p>
          <p>The study shows a possibility worth testing. A dependable service still needs human review, evidence of outcomes, running costs and support after the pilot.</p>
        </aside>
        <AiPilotBudget />
        <AiPilotCases>
          <AiRequirementsMatrix />
          <p className={styles.recordNote}>These examples require different foundations. The roadmap puts that preparation in order, so investment follows the work a service actually needs.</p>
        </AiPilotCases>
      </section>

      <AiRoadmap />
    </>
  );
}
