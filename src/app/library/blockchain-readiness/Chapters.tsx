import { Pin } from './Pin';
import {
  ActionsScene,
  GapsScene,
  HistoryScene,
  InstitutionsScene,
  LegalScene,
  PartnersScene,
  UseCasesScene,
} from './Scenes';
import { blockchainReadinessReport as r } from '@/data/reports/blockchain-readiness';
import s from './brief.module.css';
import scenes from './scenes.module.css';

export function LegalChapter() {
  return <LegalScene />;
}

export function InstitutionsChapter() {
  return <InstitutionsScene />;
}

export function PartnersChapter() {
  return <PartnersScene />;
}

export function HistoryChapter() {
  return (
    <Pin className={scenes.pin}>
      <div className={scenes.pinInner}>
        <HistoryScene />
      </div>
    </Pin>
  );
}

export function GapsChapter() {
  return (
    <Pin className={scenes.pin}>
      <div className={scenes.pinInner}>
        <GapsScene />
      </div>
    </Pin>
  );
}

export function UseCasesChapter() {
  return <UseCasesScene />;
}

export function ActionsChapter() {
  return <ActionsScene />;
}

export function ArchiveChapter() {
  return (
    <>
      <section id="references" className={s.archiveQuiet} aria-labelledby="references-title">
        <h2 id="references-title">References</h2>
        <ul className={s.quietList}>
          {r.references.flatMap((group) => group.items).map((item) => (
            <li key={item.label}>
              {item.url ? (
                <a href={item.url} target="_blank" rel="noopener noreferrer">{item.label}</a>
              ) : item.label}
            </li>
          ))}
        </ul>
      </section>

      <section id="glossary" className={s.archiveQuiet} aria-labelledby="glossary-title">
        <h2 id="glossary-title">Glossary</h2>
        <dl className={s.quietGlossary}>
          {r.glossary.map((entry) => (
            <div key={entry.term}>
              <dt>{entry.term}</dt>
              <dd>{entry.definition}</dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  );
}
