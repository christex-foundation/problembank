import type { ReactNode } from 'react';
import { body, display, mono } from './fonts';
import './readiness.css';

export default function AiReadinessLayout({ children }: { children: ReactNode }) {
  return (
    <div className={`${display.variable} ${body.variable} ${mono.variable} ready-shell contents`}>
      {children}
    </div>
  );
}
