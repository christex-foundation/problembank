import { Source_Sans_3, Source_Serif_4 } from 'next/font/google';

export const sans = Source_Sans_3({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600'],
  variable: '--font-ready-sans',
  display: 'swap',
});

export const serif = Source_Serif_4({
  subsets: ['latin'],
  weight: ['300', '400'],
  variable: '--font-ready-serif',
  display: 'swap',
});
