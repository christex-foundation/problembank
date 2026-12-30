import type { Sector, UrgencyKey } from '@/lib/enums';

export type Origin = 'research' | 'community';

export interface SampleLibraryEntry {
  id: string;
  slug: string;
  title: string;
  /** Curated HTML. Rendered with dangerouslySetInnerHTML. */
  problemStatement: string;
  sector: Sector;
  urgency: UrgencyKey;
  origin: Origin;
  publishedAt: string;
  kitUrl: string | null;
  demoUrl: string | null;
  /** External infographic embed (data visualization). */
  infographicUrl: string | null;
}

// Array order sets the shelf order across the library and public feeds.
export const SAMPLE_LIBRARY_ENTRIES: SampleLibraryEntry[] = [
  {
    id: 'lib-community-needs-assessment',
    slug: 'community-needs-assessment',
    title: 'Community Survey 2026',
    problemStatement: `
      <p>An early release of a community needs assessment: 609 people across
      four marginalised Freetown communities, plus Fourah Bay College, on the
      problems they face and the help they want. Water and sanitation dominate
      everywhere, while the support people ask for is economic, skills and
      jobs. Kroobay is hardest hit, and trust in outside help is thin, and it
      was earned.</p>
    `,
    sector: 'Infrastructure',
    urgency: 'critical',
    origin: 'research',
    publishedAt: '2026-05-20',
    kitUrl: null,
    demoUrl: null,
    infographicUrl: null,
  },
  {
    id: 'lib-gig-economy-feasibility',
    slug: 'gig-economy-feasibility',
    title: 'Gig Economy Feasibility Report',
    problemStatement: `
      <p>The Ministry of Communication, Technology &amp; Innovation (MoCTI), Government of
      Sierra Leone, tests whether digital gig work can employ youth, women, and persons with
      disabilities under SLDTP. This April 2025 study combines 700+ surveys, 50+ interviews,
      NatCA 2019–2023 records, and 16-country data benchmarks.</p>
    `,
    sector: 'Economy',
    urgency: 'high',
    origin: 'research',
    publishedAt: '2025-04-30',
    kitUrl: null,
    demoUrl: null,
    infographicUrl: null,
  },
  {
    id: 'lib-digital-identity',
    slug: 'digital-identity',
    title: 'Sierra Leone ID4D Diagnostic',
    problemStatement: `
      <p>In 2024, an estimated 73% of Sierra Leone’s population had a national identification
      number and 5% had a new national ID card. The October 2025 World Bank diagnostic
      examines what made registration difficult and how people could prove their identity
      when applying for benefits, farm support and financial services.</p>
    `,
    sector: 'Infrastructure',
    urgency: 'critical',
    origin: 'research',
    publishedAt: '2025-10-01',
    kitUrl: null,
    demoUrl: null,
    infographicUrl: null,
  },
  {
    id: 'lib-ai-readiness-diagnostic',
    slug: 'ai-readiness-diagnostic',
    title: 'AI Readiness Diagnostic',
    problemStatement: `
      <p>The 2026 World Bank diagnostic, prepared with Sierra Leone’s Ministry of
      Communication, Technology and Innovation, finds that AI adoption is limited,
      but interest is growing. 4G reaches about 82% of the population, but only 25% use the
      internet, and only 36% have electricity. The report assesses Context,
      Connectivity, Compute, Competency, and Responsible AI, then sets a
      sequenced roadmap for the national AI strategy.</p>
    `,
    sector: 'Infrastructure',
    urgency: 'critical',
    origin: 'research',
    publishedAt: '2026-05-19',
    kitUrl: null,
    demoUrl: null,
    infographicUrl: null,
  },
];
