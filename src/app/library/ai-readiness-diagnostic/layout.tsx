import type { ReactNode } from 'react';
import { sans, serif } from './fonts';
import './readiness.css';

export default function AiReadinessLayout({ children }: { children: ReactNode }) {
  return (
    <div className={`${sans.variable} ${serif.variable} ready-shell contents`}>
      {children}
    </div>
  );
}
