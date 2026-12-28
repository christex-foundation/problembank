import type { ReactNode } from 'react';
import { display, mono } from './fonts';
import './readiness.css';

export default function AiReadinessLayout({ children }: { children: ReactNode }) {
  return (
    <div className={`${display.variable} ${mono.variable} ready-shell contents`}>
      {children}
    </div>
  );
}
