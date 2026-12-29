'use client';

import { useEffect, useRef } from 'react';
import s from './brief.module.css';

const navSections = [
  ['executive-summary', '01', 'Executive summary'],
  ['digital-foundations', '02', 'Digital foundations'],
  ['national-strategy', '03', 'National strategy'],
  ['legal-regulatory', '04', 'Legal & regulatory'],
  ['institutions', '05', 'Institutions'],
  ['delivery-enablers', '06', 'Delivery enablers'],
  ['blockchain-history', '07', 'History'],
  ['critical-gaps', '08', 'Critical gaps'],
  ['priority-use-cases', '09', 'Priority use cases'],
  ['immediate-actions', '10', 'Immediate actions'],
  ['references', '11', 'References'],
  ['glossary', '12', 'Glossary'],
] as const;

export function ReportIndex() {
  const menu = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const dismiss = (event: Event) => {
      if (menu.current && event.target instanceof Node && !menu.current.contains(event.target)) {
        menu.current.open = false;
      }
    };
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('focusin', dismiss);
    return () => {
      document.removeEventListener('pointerdown', dismiss);
      document.removeEventListener('focusin', dismiss);
    };
  }, []);

  return (
    <details ref={menu} className={s.contents} onKeyDown={(event) => {
      if (event.key === 'Escape') {
        event.currentTarget.open = false;
        event.currentTarget.querySelector('summary')?.focus();
      }
    }}>
      <summary>Contents</summary>
      <nav id="index" className={s.indexNav} aria-label="Report sections">
        <div className={s.indexNavInner}>
          {navSections.map(([id, num, label]) => (
            <a key={id} href={`#${id}`} onClick={(event) => {
              event.currentTarget.closest('details')?.removeAttribute('open');
            }}>
              <span>{num}</span>
              {label}
            </a>
          ))}
        </div>
      </nav>
    </details>
  );
}
