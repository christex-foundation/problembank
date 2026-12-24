import type { ReactNode } from 'react';
import { Space_Mono } from 'next/font/google';
import { display, body } from './fonts';
import './dossier.css';

const mono = Space_Mono({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-dossier-mono',
  display: 'swap',
});

export default function DigitalIdentityLayout({ children }: { children: ReactNode }) {
  return (
    <div className={`${display.variable} ${body.variable} ${mono.variable} id4d-dossier contents`}>
      {children}
    </div>
  );
}
