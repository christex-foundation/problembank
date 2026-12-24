'use client';

import { useEffect, useRef, useState } from 'react';

const steps = [
  ['Flag', 'Two profiles appear to match', 'The first registration becomes the reference record. The system shows the receipt number, name and date of the conflict. A flag alone does not establish that the two people are the same.'],
  ['Compare', 'An officer checks the evidence', 'The officer looks at both photographs and checks the fingerprint comparison. Differences in the spelling of a name can matter when deciding whether the profiles belong together.'],
  ['Same person', 'Reconcile the profiles', 'If both records belong to one person, the officer reconciles them and notes conflicts such as different spellings. The person keeps a single identity in the register.'],
  ['Different people', 'Issue a separate number', 'If the officer finds that the profiles belong to different people, the system generates a new national identification number. Both people need their own record.'],
];

export function RecordMatch() {
  const [step, setStep] = useState(0);
  const list = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const elements = Array.from(list.current!.children);
    const update = () => {
      const middle = window.innerHeight * 0.55;
      if (elements[0].getBoundingClientRect().top > window.innerHeight ||
          elements[elements.length - 1].getBoundingClientRect().bottom < 0) return;
      const first = elements.findIndex(el => el.getBoundingClientRect().bottom > middle);
      setStep(first < 0 ? elements.length - 1 : first);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  return (
    <figure className="match">
      <figcaption>How an officer resolves a possible duplicate</figcaption>
      <div className="review">
        <div className="review-picture">
        <svg viewBox="0 0 420 205" aria-hidden="true" data-match={step}>
          {[0, 1].map(i => (
            <g key={i} className="profile" style={{ transform: 'translateX(' + (step === 2 ? 133 : 20 + i * 226) + 'px)' }}>
              <rect x="0" y="22" width="154" height="156" rx="6" fill="var(--background)" stroke="currentColor" />
              <circle cx="77" cy="66" r="18" fill="currentColor" />
              <path d="M43 114a34 24 0 0 1 68 0Z" fill="currentColor" />
              <path d="M28 135h98m-98 12h68" stroke="currentColor" strokeWidth="3" />
              <text x="12" y="41">{step === 2 ? 'A + B' : i ? 'B' : 'A'}</text>
            </g>
          ))}
          {step !== 2 && <text x="210" y="110" textAnchor="middle" fontSize="32">{['?', '↔', '', '≠'][step]}</text>}
          {step === 1 && <rect className="scan" x="14" y="42" width="392" height="2" fill="var(--id-signal)" />}
        </svg>
          <span className="annotation">{steps[step][0]} · {steps[step][1]}</span>
        </div>
        <ol ref={list}>
          {steps.map(([label, title, copy], i) => (
            <li key={label} data-active={i === step}>
              <button type="button" onClick={event => {
                event.currentTarget.parentElement?.scrollIntoView({ block: 'center', behavior: 'instant' });
                setStep(i);
              }}>
                <span className="annotation">{i < 2 ? 'Step ' + (i + 1) : 'Outcome ' + (i === 2 ? 'A' : 'B')} · {label}</span>
                {title}
              </button>
              <p>{copy}</p>
            </li>
          ))}
        </ol>
      </div>
    </figure>
  );
}
