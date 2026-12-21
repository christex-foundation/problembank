import { Barlow_Condensed, Chivo } from 'next/font/google';

export const display = Barlow_Condensed({
  subsets: ['latin'],
  weight: ['500', '600'],
  variable: '--font-dossier-display',
  display: 'swap',
});

export const body = Chivo({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-dossier-body',
  display: 'swap',
});
