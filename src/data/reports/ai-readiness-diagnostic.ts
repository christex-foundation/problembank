/**
 * Sierra Leone AI Readiness Diagnostic (World Bank, 2026)
 *
 * Curated, source-faithful evidence for the `/library/ai-readiness-diagnostic`
 * interactive report, the `/api/library/ai-readiness-diagnostic` JSON payload,
 * and `/llms-full.txt`.
 *
 * Source: World Bank. 2026. Sierra Leone AI Readiness Diagnostic. © World Bank.
 * PDF page numbers below refer to the PDF page index (printed page in parentheses).
 */

export interface AiSourceLocation {
  readonly label: string;
  readonly detail: string;
  readonly page: string;
}

export interface AiHeadlineStat {
  readonly key: string;
  readonly stat: string;
  readonly note: string;
  readonly source: string;
  readonly page: string;
}

export interface AiMethodStage {
  readonly id: string;
  readonly label: string;
  readonly date: string;
  readonly detail: string;
  readonly count?: string;
  readonly caveat?: string;
  readonly page: string;
}

export interface AiBenchmark {
  readonly id: string;
  readonly foundation: 'Context';
  readonly label: string;
  readonly sierraLeone: string;
  readonly startValue: number;
  readonly endValue: number;
  readonly benchmark: string;
  readonly benchmarkValue: number;
  readonly benchmarkLabel: string;
  readonly unit: '' | '%';
  readonly source: string;
  readonly page: string;
  readonly note?: string;
}

export interface AiUseCaseRequirement {
  readonly id: string;
  readonly sector: string;
  readonly name: string;
  readonly location: string;
  readonly type: 'Predictive ("narrow") AI' | 'Generative AI';
  readonly responsibleAi: string;
  readonly context: string;
  readonly connectivity: string;
  readonly compute: string;
  readonly competency: string;
  readonly evidence: string;
  readonly source: string;
}

export interface AiAcronym {
  readonly acronym: string;
  readonly meaning: string;
}

export interface AiReference {
  readonly id: string;
  readonly text: string;
}

export const aiReadinessReport = {
  slug: 'ai-readiness-diagnostic',
  title: 'AI Readiness Diagnostic',
  fullTitle: 'Sierra Leone AI Readiness Diagnostic',
  organization: 'World Bank',
  /** Prescribed citation year; 2026-12-16 is the site publication date, not a source date. */
  citationYear: '2026',
  citation: 'World Bank. 2026. Sierra Leone AI Readiness Diagnostic. © World Bank.',
  sitePublishedAt: '2026-12-16',
  date: '2026',
  status: 'World Bank national diagnostic',
  lede:
    'A World Bank diagnostic, prepared with Sierra Leone’s Ministry of Communication, Technology and Innovation, assessing the foundations for responsible AI adoption to inform the national AI strategy.',
  partner:
    'Ministry of Communication, Technology and Innovation (MoCTI), Government of Sierra Leone',
  team: 'World Bank Group team led by Hyea Won Lee and co-led by Sophia Schneidewind, with Jeremy Ng shaping the analytical framework and coordinating the initial draft, under the overall guidance of Jana Kunicova.',
  purpose:
    'To support the Government of Sierra Leone as it prepares a national AI strategy and accelerates digital transformation. It is not a full technical assessment of each 4Cs+R pillar, a sector- or institution-level readiness review, or a detailed private-sector AI diagnostic, and it does not provide detailed costing.',
  framework:
    'The 4Cs+R framework: Context, Connectivity, Compute, and Competency, underpinned by Responsible AI and legal and institutional enablers. Recommendations are sequenced with the Adopt, Adapt, Advance (3A) lens.',
  sourceLocation: {
    label: 'Box 1.1, PDF p. 22 (printed p. 4); Executive Summary, PDF p. 10 (printed x)',
    detail: 'Methodology, stakeholder engagement, scope, and 4Cs+R framework',
    page: 'PDF pp. 10, 22',
  } satisfies AiSourceLocation,

  headline: [
    {
      key: '4G coverage',
      stat: '≈82%',
      note: 'Estimated population coverage by at least 4G (2024). A separate 2024 indicator from internet use.',
      source: 'International Telecommunication Union via World Bank Data360; Table 1.1, source 4',
      page: 'Table 1.1, PDF pp. 24–25 (printed pp. 6–7)',
    },
    {
      key: 'Internet use',
      stat: '25.1%',
      note: 'Individuals using the internet, % of population (2024). Coverage and use are separate indicators, not the same people tracked over time.',
      source: 'International Telecommunication Union via World Bank WDI; Figure 5.1 and Table 1.1, source 6',
      page: 'Figure 5.1, PDF p. 59 (printed p. 41); Table 1.1, PDF pp. 24–25',
    },
    {
      key: 'Offline in coverage',
      stat: '3.29M',
      note: 'Adults living within network coverage who do not use the internet. Separate adult population base from the 4G coverage indicator; 210,000 adults live outside coverage.',
      source: 'World Bank staff calculations based on Global Findex Database 2025 (Klapper et al. 2025), footnote 12',
      page: 'PDF p. 59 (printed p. 41), footnote 12',
    },
  ] as readonly AiHeadlineStat[],

  methodStages: [
    {
      id: 'desk',
      label: 'Desk research & policy review',
      date: 'Pre-consultation',
      detail:
        'Analysis of publicly available data on Sierra Leone’s AI ecosystem across the 4Cs+R framework, plus an analytical review of bills and policy documents provided by MoCTI. No new quantitative survey data were collected for this report.',
      page: 'Box 1.1, PDF p. 22 (printed p. 4)',
    },
    {
      id: 'consultations',
      label: 'Initial stakeholder consultations',
      date: 'One-week Freetown workshop',
      detail:
        'Structured consultations across government, academia, the private sector, and innovation hubs to contextualize the preliminary analysis and identify additional constraints and opportunities.',
      count: '40 institutions',
      caveat: 'A consultation count, not a national sample.',
      page: 'Box 1.1, PDF p. 22 (printed p. 4)',
    },
    {
      id: 'mocti-validation',
      label: 'MoCTI draft validation',
      date: '15 April 2026',
      detail: 'Key findings and recommendations validated first with the Ministry.',
      page: 'Box 1.1, PDF p. 22 (printed p. 4)',
    },
    {
      id: 'mission',
      label: 'Broader validation mission',
      date: '18–22 May 2026',
      detail:
        'Co-organized with MoCTI in Freetown: a national validation workshop on 19 May plus focus group discussions across thematic areas, spanning government, the private sector, academia, civil society, the innovation ecosystem, and the media.',
      count: 'Over 120 participants from over 60 institutions',
      caveat: 'A validation mission count, not a national survey sample.',
      page: 'Box 1.1, PDF p. 22 (printed p. 4)',
    },
  ] as readonly AiMethodStage[],

  benchmarks: [
    {
      id: 'spi',
      foundation: 'Context',
      label: 'Statistical performance (SPI, 0–100)',
      sierraLeone: '46 (2016) → 60 (2024)',
      startValue: 46,
      endValue: 60,
      benchmark: '60',
      benchmarkValue: 60,
      benchmarkLabel: 'Africa West & Central (AFWC), 2024',
      unit: '',
      source: 'World Bank Statistical Performance Indicators, WDI series IQ.SPI.OVRL',
      page: 'Figure 4.1 and Table 1.1, PDF pp. 24–25, 46–47',
    },
    {
      id: 'odin',
      foundation: 'Context',
      label: 'Data openness (ODIN, 0–100)',
      sierraLeone: '27 (2016) → 43 (2024/25)',
      startValue: 27,
      endValue: 43,
      benchmark: '56',
      benchmarkValue: 56,
      benchmarkLabel: 'Africa West & Central (AFWC)',
      unit: '',
      source: 'Open Data Watch, Open Data Inventory',
      page: 'Table 1.1, PDF pp. 24–25 (printed pp. 6–7)',
    },
    {
      id: 'id-ownership',
      foundation: 'Context',
      label: 'ID ownership (proxy for administrative data completeness)',
      sierraLeone: '43% (2024)',
      startValue: 43,
      endValue: 43,
      benchmark: '73%',
      benchmarkValue: 73,
      benchmarkLabel: 'Africa West & Central (AFWC)',
      unit: '%',
      source: 'World Bank ID4D and Global Findex',
      page: 'Table 1.1, PDF pp. 24–25 (printed pp. 6–7)',
      note: 'A proxy for administrative record completeness, kept separate from SPI and ODIN scores.',
    },
  ] as readonly AiBenchmark[],

  benchmarkCaveat:
    'These indicators measure different things, use different sources and dates, and cannot be combined into a single AI readiness score. The Responsible AI pillar is not scored because sufficiently robust indicators were not available.',

  useCases: [
    {
      id: 'nuru',
      sector: 'Agriculture',
      name: 'PlantVillage Nuru — crop disease identification without internet',
      location: 'Kenya / Tanzania',
      type: 'Predictive ("narrow") AI',
      responsibleAi: 'Low',
      context: 'Med',
      connectivity: 'Low/Med',
      compute: 'Low/Med',
      competency: 'Low/Med',
      evidence:
        'An offline-capable app; field evaluation reported 65% accuracy for the 2020 model versus 40–58% for agricultural extension agents and 18–31% for farmers (74–88% with six leaves per plant).',
      source: 'World Bank diagnostic, Tables 2.2–2.3 and Use Case #1',
    },
    {
      id: 'chilecompra',
      sector: 'Government',
      name: 'ChileCompra Observatory — procurement integrity monitoring',
      location: 'Chile',
      type: 'Predictive ("narrow") AI',
      responsibleAi: 'Med',
      context: 'High',
      connectivity: 'Med',
      compute: 'Med',
      competency: 'Med',
      evidence:
        'Builds on digital procurement records (100% of processes, 15 business rules). In 2023, 36.6% of ~4,000 monitored processes were flagged, representing over $250 million; these flags predate its LLM-based tools.',
      source: 'World Bank diagnostic, Tables 2.2–2.3 and Use Case #2',
    },
    {
      id: 'rbc-mbaza',
      sector: 'Health',
      name: 'RBC-Mbaza — health advisory chatbot for community health workers',
      location: 'Rwanda',
      type: 'Generative AI',
      responsibleAi: 'High',
      context: 'High',
      connectivity: 'Med',
      compute: 'Med',
      competency: 'Med',
      evidence:
        'Tested on 3,000 questions: 66% for text responses, 97.5% voice satisfaction, and an error rate of 2.47% primarily from speech-to-text transcription. Evidence that LLM-based clinical decision support improves frontline care or patient outcomes remains limited and mixed.',
      source: 'World Bank diagnostic, Tables 2.2–2.3 and Use Case #3',
    },
  ] as readonly AiUseCaseRequirement[],

  useCaseNote:
    'Nuru’s Low (deploy) / Medium (adapt) split matters: deploying the existing offline app requires modest competencies, while adapting it to new crop varieties and agroecological conditions requires collecting and expert-labeling additional field images. These three cases are illustrative, not recommended priorities for Sierra Leone.',

  kanoStepTitle: 'Narrower instructions reduced unsuitable suggestions',
  kanoStepDetail:
    'In a pilot with EHA Clinics in Kano (Nigeria), GPT-4 often recommended too many laboratory tests based on high-income clinical norms. Prompt engineering limited suggestions to tests actually available and emphasized cost-effectiveness: relevance and practicality improved, but inappropriate suggestions were not fully eliminated and better patient outcomes were not established. Human supervision, contextual calibration, and local validation were essential.',

  expansionCriteria: [
    'Local validation in the real setting, with the people doing the work',
    'Human oversight and clear responsibility when a tool is wrong',
    'Evidence of improved outcomes compared with simpler alternatives',
    'Ongoing costs for devices, data, compute, maintenance, and support — including whether hiring an additional health worker for the same money would yield better outcomes',
  ] as readonly string[],

  acronyms: [
    { acronym: '3A', meaning: 'Adopt, Adapt, Advance framework' },
    { acronym: 'AFWC', meaning: 'Africa West and Central (World Bank regional classification)' },
    { acronym: 'AI', meaning: 'Artificial intelligence' },
    { acronym: 'Findex', meaning: 'Global Findex Database (World Bank)' },
    { acronym: 'GPT-4', meaning: 'Generative Pre-trained Transformer 4 (OpenAI)' },
    { acronym: 'ID4D', meaning: 'Identification for Development (World Bank)' },
    { acronym: 'ID', meaning: 'Identification' },
    { acronym: 'LLM', meaning: 'Large language model' },
    { acronym: 'ML', meaning: 'Machine learning' },
    { acronym: 'MoCTI', meaning: 'Ministry of Communication, Technology and Innovation, Sierra Leone' },
    { acronym: 'ODIN', meaning: 'Open Data Inventory (Open Data Watch)' },
    { acronym: 'SPI', meaning: 'Statistical Performance Indicators (World Bank)' },
    { acronym: '4Cs+R', meaning: 'Context, Connectivity, Compute, Competency + Responsible AI' },
  ] as readonly AiAcronym[],

  references: [
    { id: 'wb-2026', text: 'World Bank. 2026. Sierra Leone AI Readiness Diagnostic. © World Bank. (PDF p. 3)' },
    { id: 'box-1-1', text: 'World Bank. 2026. Sierra Leone AI Readiness Diagnostic, Box 1.1: Diagnostic Methodology, Stakeholder Engagement, and Scope (PDF p. 22).' },
    { id: 'table-1-1', text: 'World Bank. 2026. Sierra Leone AI Readiness Diagnostic, Table 1.1: Benchmarks and sources 1–13 (PDF pp. 24–26).' },
    { id: 'fig-5-1', text: 'International Telecommunication Union via World Bank WDI; Figure 5.1, Percentage of Individuals Using the Internet (PDF p. 59).' },
    { id: 'findex-2025', text: 'Klapper et al. 2025. Global Findex Database 2025; World Bank staff calculations for adult offline estimates, footnote 12 (PDF p. 59).' },
    { id: 'tables-2-2-2-3', text: 'World Bank. 2026. Sierra Leone AI Readiness Diagnostic, Tables 2.2–2.3 and Illustrative AI Use Cases (PDF pp. 31–33).' },
    { id: 'box-8-1', text: 'McPeak et al. 2024, cited in Box 8.1: Using Generative AI to Support Frontline Health Workers — Lessons from Nigeria (PDF pp. 84–85).' },
  ] as readonly AiReference[],

  toMarkdown: (canonicalUrl: string): string =>
    [
      `## ${aiReadinessReport.fullTitle}`,
      '',
      `- **Slug:** \`${aiReadinessReport.slug}\``,
      `- **Source:** ${aiReadinessReport.organization} in partnership with ${aiReadinessReport.partner}`,
      `- **Citation:** ${aiReadinessReport.citation}`,
      `- **URL:** ${canonicalUrl}`,
      '',
      aiReadinessReport.lede,
      '',
      `Team: ${aiReadinessReport.team}`,
      '',
      `Purpose: ${aiReadinessReport.purpose}`,
      '',
      '### How the evidence was gathered',
      ...aiReadinessReport.methodStages.map(
        (s) => `- **${s.date} — ${s.label}:** ${s.detail}${s.count ? ` (${s.count}${s.caveat ? `; ${s.caveat}` : ''})` : ''} [${s.page}]`,
      ),
      '',
      '### Headline findings',
      ...aiReadinessReport.headline.map((h) => `- **${h.key}: ${h.stat}** — ${h.note} [${h.source}; ${h.page}]`),
      '',
      '### Context benchmarks',
      ...aiReadinessReport.benchmarks.map(
        (b) => `- **${b.label}:** Sierra Leone ${b.sierraLeone} vs ${b.benchmarkLabel} ${b.benchmark}. ${b.note ?? ''} [${b.source}; ${b.page}]`,
      ),
      `- **Caveat:** ${aiReadinessReport.benchmarkCaveat}`,
      '',
      '### Illustrative use-case requirements (Tables 2.2–2.3)',
      ...aiReadinessReport.useCases.map(
        (u) =>
          `- **${u.name} (${u.location}; ${u.type}):** Responsible AI ${u.responsibleAi}, Context ${u.context}, Connectivity ${u.connectivity}, Compute ${u.compute}, Competency ${u.competency}. Evidence: ${u.evidence} [${u.source}]`,
      ),
      `- ${aiReadinessReport.useCaseNote}`,
      '',
      '### What justifies expanding a service',
      ...aiReadinessReport.expansionCriteria.map((c) => `- ${c}`),
      '',
      '### References',
      ...aiReadinessReport.references.map((r) => `- ${r.text}`),
    ].join('\n'),
} as const;
