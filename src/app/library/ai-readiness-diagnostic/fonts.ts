import { IBM_Plex_Mono, Syne } from 'next/font/google';

export const display = Syne({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800'],
  variable: '--font-ready-display',
  display: 'swap',
});

export const mono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-ready-mono',
  display: 'swap',
});
