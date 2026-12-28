import { IBM_Plex_Mono, Outfit, Source_Sans_3 } from 'next/font/google';

export const display = Outfit({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-ready-display',
  display: 'swap',
});

export const body = Source_Sans_3({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-ready-body',
  display: 'swap',
});

export const mono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-ready-mono',
  display: 'swap',
});
