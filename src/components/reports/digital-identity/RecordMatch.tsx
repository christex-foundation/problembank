'use client';

import { useState } from 'react';

const steps = [
  ['Flag', 'Two profiles appear to match', 'The first registration becomes the reference record. The system shows the receipt number, name and date of the conflict. A flag alone does not establish that the two people are the same.'],
  ['Compare', 'An officer checks the evidence', 'The officer looks at both photographs and checks the fingerprint comparison. Differences in the spelling of a name can matter when deciding whether the profiles belong together.'],
  ['Same person', 'Reconcile the profiles', 'If both records belong to one person, the officer reconciles them and notes conflicts such as different spellings. The person keeps a single identity in the register.'],
  ['Different people', 'Issue a separate number', 'If the officer finds that the profiles belong to different people, the system generates a new national identification number. Both people need their own record.'],
];

export function RecordMatch() {
  const [step, setStep] = useState(0);
  return (
    <figure className="match">
      <figcaption>How an officer resolves a possible duplicate · Illustrated process, p. 46</figcaption>
      <div className="stages" role="group" aria-label="Review a possible match">
        {steps.map(([label], i) => (
          <button key={label} aria-pressed={step === i} onClick={() => setStep(i)}>{label}</button>
        ))}
      </div>
      <div className="spread">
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
        <div aria-live="polite"><h3>{steps[step][1]}</h3><p>{steps[step][2]}</p></div>
      </div>
    </figure>
  );
}
