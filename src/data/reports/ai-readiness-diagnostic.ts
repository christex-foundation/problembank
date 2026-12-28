/**
 * Sierra Leone AI Readiness Diagnostic (World Bank, 2026)
 *
 * Single source of truth for `/library/ai-readiness-diagnostic`,
 * `/api/library/ai-readiness-diagnostic`, and `/llms-full.txt`.
 *
 * Source-faithful discipline:
 * - Every statistic, framework label, use-case requirement, and recommendation
 *   is taken from World Bank, 2026, *Sierra Leone AI Readiness Diagnostic*.
 * - Table 1.1 reports ID ownership as 43%; Chapter 4 reports 42.6% from ID4D.
 *   Table 1.1 reports internet use as 25%; Figure 5.1 reports 25.1%. Both
 *   figures are preserved rather than reconciled.
 * - The three illustrative use cases are evaluation examples, not recommended
 *   priorities for Sierra Leone.
 * - Responsible AI has no Table 1.1 indicators; the diagnostic states that
 *   sufficiently robust indicators were not available.
 */

export type PillarId = 'responsible' | 'context' | 'connectivity' | 'compute' | 'competency';
export type PathwayId = 'adopt' | 'adapt' | 'advance';
export type HorizonId = 'short' | 'medium' | 'long';
export type ReadinessLevel = 'Low' | 'Med' | 'High' | 'Low/Med';
export type CountryKey = 'sierraLeone' | 'benin' | 'ghana' | 'afwc' | 'hic';

export interface HeadlineStat {
  readonly key: string;
  readonly stat: string;
  readonly note: string;
}

export interface Pillar {
  readonly id: PillarId;
  readonly code: string;
  readonly name: string;
  readonly summary: string;
  readonly finding: string;
  readonly headline: string;
  readonly headlineNote: string;
}

export interface Pathway {
  readonly id: PathwayId;
  readonly step: string;
  readonly name: string;
  readonly verb: string;
  readonly cost: string;
  readonly skills: string;
  readonly needs: readonly string[];
  readonly sierraLeone: string;
}

export interface BenchmarkRow {
  readonly id: string;
  readonly pillar: PillarId;
  readonly label: string;
  readonly unit: string;
  readonly lowerIsBetter?: boolean;
  readonly values: Readonly<Record<CountryKey, string>>;
}

export interface UseCase {
  readonly id: string;
  readonly sector: string;
  readonly title: string;
  readonly basedOn: string;
  readonly summary: string;
  readonly requirements: Readonly<Record<PillarId, ReadinessLevel>>;
  readonly lesson: string;
}

export interface Recommendation {
  readonly id: string;
  readonly objective: 1 | 2 | 3 | 4;
  readonly area: string;
  readonly horizon: HorizonId;
  readonly text: string;
}

export const COUNTRIES: ReadonlyArray<{ key: CountryKey; label: string; short: string }> = [
  { key: 'sierraLeone', label: 'Sierra Leone', short: 'SL' },
  { key: 'benin', label: 'Benin', short: 'Benin' },
  { key: 'ghana', label: 'Ghana', short: 'Ghana' },
  { key: 'afwc', label: 'Africa West and Central', short: 'AFWC' },
  { key: 'hic', label: 'High-income countries', short: 'HIC' },
];

export const aiReadinessReport = {
  slug: 'ai-readiness-diagnostic',
  eyebrow: 'World Bank · Ministry of Communications, Technology and Innovation',
  title: 'AI Readiness Diagnostic',
  shortTitle: 'Sierra Leone AI Readiness Diagnostic',
  date: '2026',
  status: 'National diagnostic',
  pages: 117,
  lede:
    'AI adoption in Sierra Leone is still limited, but interest in specific use cases is growing across government, academia, and the private sector. This World Bank diagnostic, prepared with MoCTI, assesses the foundations the country needs to adopt, adapt, and sustain AI.',
  citation: 'World Bank. 2026. Sierra Leone AI Readiness Diagnostic. © World Bank.',
  headline: [
    {
      key: 'Internet use',
      stat: '25%',
      note: 'of the population used the internet in 2024, against 82% 4G coverage',
    },
    {
      key: '4G coverage',
      stat: '82%',
      note: 'of the population had at least 4G coverage in 2024',
    },
    {
      key: 'Electricity',
      stat: '36%',
      note: 'of the population has access to electricity',
    },
    {
      key: 'AI papers',
      stat: '22',
      note: 'AI research publications, 2000–2024',
    },
  ] as const satisfies readonly HeadlineStat[],
  method: {
    partners: 'World Bank Group and Sierra Leone’s Ministry of Communications, Technology and Innovation',
    evidence:
      'Desk research on publicly available data and bills provided by MoCTI, plus structured consultations. No new quantitative data gathering was undertaken for this Report.',
    workshop: 'A one-week in-person workshop in Freetown brought together stakeholders from 40 institutions.',
    moctiValidation: '15 April 2026',
    validationMission: '18–22 May 2026',
    validationWorkshop: '19 May 2026',
    validationReach: 'More than 120 participants from over 60 institutions.',
    scope:
      'The Report is not a full technical assessment of each 4Cs+R pillar. It identifies priority actions for effective and safe AI adoption, and for medium- to long-term adaptation to Sierra Leone’s context.',
  },
  framework: {
    name: '4Cs+R',
    note: 'Context, Connectivity, Compute, and Competency, with Responsible AI as the cross-cutting legal and institutional foundation.',
    pillars: [
      {
        id: 'responsible',
        code: 'R',
        name: 'Responsible AI',
        summary: 'Coordination and responsible AI governance',
        finding:
          'Progress on legal and institutional foundations is underway, but a whole-of-government approach is not yet in place. The Data Governance Strategy, Data Protection Bill, and digital governance legislation have been drafted and are not yet enacted.',
        headline: 'Drafted',
        headlineNote: 'Data Governance Strategy, Data Protection Bill, and digital governance legislation are not yet enacted',
      },
      {
        id: 'context',
        code: 'C1',
        name: 'Context',
        summary: 'Quality data and content appropriate for local context',
        finding:
          'Sierra Leone’s small digital footprint leaves locally relevant data structurally scarce. SPI rose from 46 in 2016 to 60 in 2024, while the ODIN openness score is 43, below the regional average of 56.',
        headline: '60',
        headlineNote: 'Statistical Performance Indicators score in 2024, up from 46 in 2016',
      },
      {
        id: 'connectivity',
        code: 'C2',
        name: 'Connectivity',
        summary: 'Reliable, high-quality broadband and sustainable energy',
        finding:
          '4G coverage reaches approximately 82 percent of the population, but only 25 percent use the internet. Only 36 percent of the population has access to electricity.',
        headline: '82% → 25%',
        headlineNote: '4G population coverage versus individuals using the internet',
      },
      {
        id: 'compute',
        code: 'C3',
        name: 'Compute',
        summary: 'Affordable and accessible high-performance computing',
        finding:
          'Local compute is extremely limited: 11 secure internet servers per million people, no domestic hyperscale cloud, and no known high-performance computing facilities.',
        headline: '11',
        headlineNote: 'secure internet servers per million people, against 87,824 in high-income countries',
      },
      {
        id: 'competency',
        code: 'C4',
        name: 'Competency',
        summary: 'AI-skilled workforce and AI technical talent',
        finding:
          'The AI talent pipeline is limited and fragmented. Sierra Leone produced 22 AI research publications between 2000 and 2024, compared with 128 in Benin and 973 in Ghana. About three-quarters of the population is under 35.',
        headline: '22',
        headlineNote: 'AI research publications, 2000–2024',
      },
    ] as const satisfies readonly Pillar[],
  },
  pathways: [
    {
      id: 'adopt',
      step: '01',
      name: 'Adopt',
      verb: 'Use existing tools',
      cost: 'Lower cost · lower complexity',
      skills: 'Basic skills and infrastructure',
      needs: ['Off-the-shelf AI solutions', 'Basic connectivity', 'Quick wins and faster return on investment'],
      sierraLeone:
        'The Report proposes focusing first on adoption: using off-the-shelf AI tools, which mainly requires basic connectivity, device access, and foundational digital skills.',
    },
    {
      id: 'adapt',
      step: '02',
      name: 'Adapt',
      verb: 'Local customization',
      cost: 'Rising cost and complexity',
      skills: 'Intermediate skills and infrastructure',
      needs: ['Local data and languages', 'Cloud and applied skills', 'High development value'],
      sierraLeone:
        'As digital foundations strengthen, the Report proposes the adaptation pathway: customizing existing models to local contexts, languages, or use cases.',
    },
    {
      id: 'advance',
      step: '03',
      name: 'Advance',
      verb: 'Build new models',
      cost: 'Higher cost · higher complexity',
      skills: 'Advanced skills and infrastructure',
      needs: ['Frontier compute', 'Advanced research and development talent', 'Extremely high resource requirements'],
      sierraLeone:
        'Advancement — pretraining large models from scratch, building proprietary architectures, and conducting frontier research — is currently feasible in only a small number of countries.',
    },
  ] as const satisfies readonly Pathway[],
  smallAi:
    '“Small AI” covers affordable, accessible, context-appropriate systems that deliver useful performance under constraints in compute, connectivity, energy, devices, or data. It can include compact or fine-tuned models, low-bandwidth cloud interfaces such as SMS or WhatsApp, or models that run on phones and other edge devices.',
  globalDivide: {
    note: 'Low- and middle-income countries other than China and India, from the World Bank Digital Progress and Trends Report 2025.',
    startups: '4%',
    fundingPatentsModels: '<1%',
    papers: '23%',
    population: '48%',
    gdp: '15%',
  },
  benchmarks: [
    { id: 'spi', pillar: 'context', label: 'Statistical Performance Indicators', unit: 'score', values: { sierraLeone: '60', benin: '71', ghana: '66', afwc: '60', hic: '80' } },
    { id: 'odin', pillar: 'context', label: 'ODIN Data Openness Score', unit: 'score', values: { sierraLeone: '43', benin: '64', ghana: '50', afwc: '56', hic: '71' } },
    { id: 'id', pillar: 'context', label: 'ID ownership (proxy for administrative data completeness)', unit: '%', values: { sierraLeone: '43%', benin: '47%', ghana: '88%', afwc: '73%', hic: 'N/A' } },
    { id: 'g4', pillar: 'connectivity', label: 'Population coverage, at least 4G', unit: '%', values: { sierraLeone: '82%', benin: '85%', ghana: '99%', afwc: '74%', hic: '96%' } },
    { id: 'fixed', pillar: 'connectivity', label: 'Average download speed — fixed', unit: 'Mbps', values: { sierraLeone: '39', benin: '32', ghana: '59', afwc: '38', hic: '176' } },
    { id: 'mobile', pillar: 'connectivity', label: 'Average download speed — mobile', unit: 'Mbps', values: { sierraLeone: '40', benin: '78', ghana: '27', afwc: '43', hic: '132' } },
    { id: 'internet', pillar: 'connectivity', label: 'Individuals using the internet', unit: '% of population', values: { sierraLeone: '25%', benin: '34%', ghana: '72%', afwc: '41%', hic: '92%' } },
    { id: 'basket', pillar: 'connectivity', label: 'Data-only mobile broadband basket (2 GB)', unit: '% GNI per capita', lowerIsBetter: true, values: { sierraLeone: '4.5%', benin: '4.6%', ghana: '1.5%', afwc: '5.8%', hic: '0.6%' } },
    { id: 'payment', pillar: 'connectivity', label: 'Made or received a digital payment', unit: '% of adults 15+', values: { sierraLeone: '37%', benin: '48%', ghana: '80%', afwc: '47%', hic: 'N/A' } },
    { id: 'trafficShare', pillar: 'connectivity', label: 'Share of global GenAI website traffic', unit: '%', values: { sierraLeone: '0.0%', benin: '0.0%', ghana: '0.0%', afwc: '1.0%', hic: '57.0%' } },
    { id: 'trafficUser', pillar: 'connectivity', label: 'Generative AI website traffic per internet user', unit: 'visits', values: { sierraLeone: '0.01', benin: '0.32', ghana: '0.27', afwc: '0.30', hic: '2.58' } },
    { id: 'chatgpt', pillar: 'connectivity', label: 'ChatGPT users per internet user', unit: 'users', values: { sierraLeone: '0.001', benin: '0.015', ghana: '0.019', afwc: '0.03', hic: '0.25' } },
    { id: 'servers', pillar: 'compute', label: 'Secure internet servers per million people', unit: 'servers', values: { sierraLeone: '11', benin: '20', ghana: '49', afwc: '64', hic: '87,824' } },
    { id: 'hpc', pillar: 'compute', label: 'Share of global top 500 supercomputing capacity', unit: '%', values: { sierraLeone: '0%', benin: '0%', ghana: '0%', afwc: '0%', hic: '97%' } },
    { id: 'models', pillar: 'compute', label: 'Share of notable AI models developed since 1950', unit: '%', values: { sierraLeone: '0%', benin: '0%', ghana: '0%', afwc: '0%', hic: '87%' } },
    { id: 'papers', pillar: 'competency', label: 'Total AI research publications (2000–2024)', unit: 'publications', values: { sierraLeone: '22', benin: '128', ghana: '973', afwc: '7171', hic: '1.25 million' } },
  ] as const satisfies readonly BenchmarkRow[],
  spiSeries: [
    { year: 2016, score: 46 },
    { year: 2017, score: 49 },
    { year: 2018, score: 54 },
    { year: 2019, score: 53 },
    { year: 2020, score: 52 },
    { year: 2021, score: 59 },
    { year: 2022, score: 60 },
    { year: 2023, score: 61 },
    { year: 2024, score: 60 },
  ] as const,
  internetUseFigure: [
    { key: 'sierraLeone', label: 'Sierra Leone', value: 25.1 },
    { key: 'benin', label: 'Benin', value: 34.0 },
    { key: 'ghana', label: 'Ghana', value: 72.2 },
    { key: 'afwc', label: 'AFWC', value: 41.4 },
    { key: 'hic', label: 'HIC', value: 91.7 },
  ] as const,
  connectivity: {
    coverage4g: '82%',
    uncovered: '18%',
    internetUse: '25%',
    internetUseFigure: '25.1%',
    electricity: '36%',
    backboneDistricts: 'about 90%',
    adultsOfflineCovered: '3.29 million',
    adultsUncovered: '210,000',
    smartphone: '28.5%',
    smartphoneWomen: '28.1%',
    smartphoneMen: '29%',
    cheapest4gDevice: 'SLE 300 ($14)',
    deviceIncomeShare: '22%',
    deviceIncomeShareB10: '66%',
    deviceSsaAverage: '$47',
    data1gbUsd: '$0.94',
    data1gbSsa: '$3.72',
    data1gbLic: '$3.60',
    data1gbIncome: '1.43%',
    data5gbIncome: '5.38%',
    data1gbB10: '4.41%',
    operators: 'Africell and Orange Sierra Leone',
    ace: 'ACE submarine cable',
    starlinkLaunch: '2024',
    starlinkPersonal: 'SLE 1,020 (approximately US$45) per month as of June 2024',
  },
  compute: {
    servers: '11',
    hicServers: 'more than 87,000',
    usServersShare: '50%',
    otherHicServersShare: '41%',
    restOfWorldServersShare: '9%',
    hicColocation: '77%',
    umicColocation: '18%',
    lmicColocation: '5%',
    licColocation: 'less than 0.1%',
    orangeBo: 'Orange Sierra Leone Data Center in Bo, established in 2025',
  },
  competency: {
    under35: 'about three-quarters',
    publications: { sierraLeone: 22, benin: 128, ghana: 973 },
    domains: [
      { name: 'Governing AI', gap: 'Very limited institutional capacity', alignment: 'Critical enabler of adaptation and advancement' },
      { name: 'Using AI', gap: 'Limited; most users can interact with tools but cannot embed, customize, or evaluate them', alignment: 'Supports limited adoption; currently falls short of adaptation' },
      { name: 'Developing AI (applied)', gap: 'Limited but emerging; small pockets of capability, mostly at early data science stage', alignment: 'Emerging but overall minimal adaptation capacity' },
      { name: 'Developing AI (advanced)', gap: 'Minimal; largely absent from the local labor market', alignment: 'Almost no advancement capacity' },
    ],
  },
  dataNotes: {
    odinRise: 'ODIN score rose from 27 in 2016 to 43 in 2024',
    idNarrative: '42.6%',
    idTable: '43%',
    languages: 'Krio, Mende, Temne, and other Sierra Leonean languages',
    localLanguageGap: 'No consolidated digital library of local-language data exists; source material is scattered. The most significant reservoir is audio rather than text.',
  },
  legal: [
    { topic: 'Data governance', instrument: 'Data Governance Strategy drafted but not yet adopted or operationalized. Subsidiary policies such as a data classification policy are not yet drafted.', institutions: 'Forthcoming digital governance legislation provides for DTUs in MDAs and a CDGB. Full allocation of responsibilities among CDGB, line MDAs, and a future Data Protection Authority remains to be clarified.' },
    { topic: 'Data protection', instrument: 'Data Protection Bill drafted but not yet enacted.', institutions: 'The Data Protection Authority does not yet exist and will be set up under the proposed law.' },
    { topic: 'AI policy', instrument: 'National AI strategy to be developed.', institutions: 'Unclear whether an existing cross-government working group could own or implement the AI strategy. No coordination mechanism for sectoral regulators.' },
  ],
  findings: {
    responsible: {
      challenges: [
        'Lack of a whole-of-government vision for coordinating policymaking and governance.',
        'Lack of a data classification policy to guide access while protecting sensitive data.',
        'Guardrails for government procurement of AI tools and a policy framework for sandboxes are not yet in place.',
        'Growing exposure to AI-enabled harms, including deepfakes, synthetic-media fraud, and AI-assisted cybercrime.',
      ],
      opportunities: [
        'A robust Data Governance Strategy has been drafted and is close to finalization.',
        'Draft digital governance legislation provides for a CDGB and DTUs within MDAs.',
        'Greenfield opportunity to leverage existing coordination mechanisms for AI policy.',
        'Data Protection Bill drafted but not yet enacted.',
        'Relevant laws exist that could be applied to govern AI, although no gap analysis has been undertaken yet.',
        'Consultation stakeholders showed generally high recognition of potential AI risks.',
      ],
    },
    context: {
      challenges: [
        'Relative scarcity of unstructured data due to Sierra Leone’s limited digital footprint.',
        'Gaps in the availability, quality, and usability of critical structured data; much essential information still exists only in analog format.',
        'Absence of a data classification policy, data quality standards, open data licensing rules, and an interoperability framework.',
        'Persistent institutional fragmentation across MDAs.',
        'No consolidated digital library of local-language data exists.',
      ],
      opportunities: [
        'Data Governance Strategy soon to be published, emphasizing a whole-of-government approach.',
        'ODIN score rose from 27 in 2016 to 43 in 2024.',
        'A Data Protection Authority is to be set up under the Data Protection Bill.',
        'Greenfield potential to leverage an “AI for data” approach.',
        'Opportunity to adapt local-language data initiatives from other countries.',
        'Private-sector data from mobile networks, fintech platforms, and e-commerce operators remain underutilized.',
      ],
    },
    connectivity: {
      challenges: [
        'National backbone coverage has expanded, but gaps remain beyond major routes; limited international route diversity constrains resilience.',
        'Investment gaps and high operating costs constrain last-mile connectivity, particularly in rural areas.',
        'A large usage gap between 4G population coverage (82 percent) and individuals using the internet (25 percent).',
        'Device and mobile-data affordability remain key constraints on widespread AI adoption.',
        'Local developers report that costs, latency, and unreliable connectivity constrain locally adapted AI applications.',
        'Connectivity depends on fragile energy infrastructure — only 36 percent of the population has access to electricity.',
      ],
      opportunities: [
        'Regional cross-border links and ECOWAS initiatives could increase international route diversity.',
        'Satellite and microwave backhaul offer complementary options for underserved areas.',
        'Relatively high 4G population coverage provides a foundation for expanding meaningful internet use.',
        'Commitments under the National Broadband Strategy could further improve affordability.',
        'The National Energy Compact under Mission 300 offers a vehicle to align digital infrastructure with energy expansion.',
      ],
    },
    compute: {
      challenges: [
        'Local cloud and data infrastructure remains limited, with no domestic hyperscale cloud infrastructure or known high-performance computing facilities.',
        'Private-sector AI developers report that the cost of computing resources constrains their ability to scale.',
        'The public sector lacks a clear cloud-readiness framework; MDAs rely largely on fragmented on-premises infrastructure and basic colocation.',
      ],
      opportunities: [
        'International hyperscale cloud providers are accessible on a pay-as-you-go basis.',
        'The Data Governance Strategy provides an emerging policy foundation for greater government cloud adoption.',
        'Regional cooperation could expand access to shared computing resources.',
      ],
    },
    competency: {
      challenges: [
        'The AI talent pipeline remains limited and fragmented. University programs largely emphasize general computing, hardware, and networking.',
        'Sierra Leone lacks nationally endorsed AI competency standards and shared benchmarks.',
        'Links between digital skills training and employment opportunities remain weak.',
        'Persistent digital exclusion may limit access to AI skills development and reinforce existing inequalities.',
      ],
      opportunities: [
        'Approximately three-quarters of the population is under age 35.',
        'Fourah Bay College and IPAM provide an institutional foundation for modular AI components.',
        'Hackathons and competitions organized by innovation hubs provide exposure.',
        'Integration of digital skills into TVET programs provides a foundation for applied competencies such as data labeling, operation of AI-enabled systems, and records digitization.',
      ],
    },
  },
  useCases: [
    {
      id: 'nuru',
      sector: 'Agriculture',
      title: 'Crop disease identification without internet',
      basedOn: 'PlantVillage Nuru, Kenya and Tanzania',
      summary:
        'An offline Android tool that identifies crop disease and pest symptoms from leaf images. Core diagnosis needs no internet or data plan at the point of use. The application is free and covers cassava, maize, wheat, potato, and other crops.',
      requirements: { responsible: 'Low', context: 'Med', connectivity: 'Low/Med', compute: 'Low/Med', competency: 'Low/Med' },
      lesson:
        'In a cassava study in East Africa, Nuru’s 2020 model diagnosed symptoms with 65 percent accuracy, against 40–58 percent for extension agents and 18–31 percent for farmers. With six leaves per plant, field accuracy reached 74–88 percent. The key local investment is representative crop-image data.',
    },
    {
      id: 'chilecompra',
      sector: 'Government',
      title: 'Procurement integrity monitoring',
      basedOn: 'ChileCompra Observatory, Chile',
      summary:
        'Chile’s Public Contracting Observatory, launched in 2013, monitors procurement on Mercado Público. In October 2025 it extended automated monitoring to 100 percent of published processes, applying 15 business rules. LLM pilots in 2025 extracted information from unstructured documents.',
      requirements: { responsible: 'Med', context: 'High', connectivity: 'Med', compute: 'Med', competency: 'Med' },
      lesson:
        'Of approximately 4,000 processes monitored in 2023, 36.6 percent were flagged for correction or further investigation, and recommendations helped improve contracting procedures worth more than $250 million. Those results predate the LLM tools. Chile built e-procurement more than two decades before adding an AI layer.',
    },
    {
      id: 'mbaza',
      sector: 'Health',
      title: 'Health advisory chatbot for community health workers',
      basedOn: 'RBC-Mbaza, Rwanda',
      summary:
        'An LLM chatbot that lets community health workers ask clinical questions by text or voice. It is a reference and decision-support tool, not a substitute for clinical judgement.',
      requirements: { responsible: 'High', context: 'High', connectivity: 'Med', compute: 'Med', competency: 'Med' },
      lesson:
        'A deployment evaluation analyzed 3,000 questions. Text queries were preferred (66 percent); voice queries showed 97.5 percent user satisfaction and a reported error rate of 2.47 percent, mainly from speech-to-text. Evidence that LLM clinical decision support improves frontline care remains limited and mixed.',
    },
  ] as const satisfies readonly UseCase[],
  useCaseNote:
    'These three cases were selected because they are documented in public sources and make different demands on the 4Cs+R pillars. They do not constitute recommended priorities for Sierra Leone.',
  localDemand: {
    private:
      'Private-sector actors are already applying AI to network management, cybersecurity, fraud detection, and customer-facing automation. Language AI and EdTech start-ups are developing locally relevant solutions.',
    government: [
      'Integrity and fraud prevention, including procurement, identity verification, deepfakes, and disinformation.',
      'Service-delivery efficiency: revenue analysis, field-data consolidation, emergency mapping, and local government services.',
      'Local-language access, particularly through voice interfaces, as a way to make existing services usable.',
    ],
    teacherChatbot:
      'A WhatsApp chatbot for teachers was effective in Sierra Leone in part because teachers are overstretched, with 42 students per primary teacher, and because the tool sat inside WhatsApp as one input among many.',
    easyStem:
      'EasySTEM, an AI platform developed with a community of more than 20 schools, used gamified quizzes, personalized responses, and chat explanations. Local-language support faced translation difficulties.',
  },
  recommendations: [
    { id: 'r1', objective: 1, area: 'Data governance', horizon: 'short', text: 'Establish a clear institutional framework for implementing the Data Governance Strategy.' },
    { id: 'r2', objective: 1, area: 'Strategic planning', horizon: 'short', text: 'Conduct an AI governance stocktaking exercise as part of the national AI strategy.' },
    { id: 'r3', objective: 1, area: 'Strategic planning', horizon: 'short', text: 'Form an external cross-stakeholder advisory group to build people-centered community engagement on AI use cases and policy.' },
    { id: 'r4', objective: 1, area: 'Strategic planning', horizon: 'short', text: 'Create or leverage an existing cross-government working group to own and implement recommendations from the national AI strategy.' },
    { id: 'r5', objective: 1, area: 'Strategic planning', horizon: 'medium', text: 'Conduct consultation workshops on the AI governance policy framework, using findings from the stocktaking exercise.' },
    { id: 'r6', objective: 1, area: 'Strategic planning', horizon: 'medium', text: 'Develop a sectoral regulatory coordination function so existing regulators take a whole-of-government approach to AI regulation.' },
    { id: 'r7', objective: 1, area: 'Strategic planning', horizon: 'long', text: 'Address gaps in the governance framework raised by the stocktaking exercise.' },
    { id: 'r8', objective: 1, area: 'Data protection', horizon: 'short', text: 'Develop an AI-ready data protection capacity-building plan.' },
    { id: 'r9', objective: 1, area: 'Data protection', horizon: 'medium', text: 'Pass a Data Protection Bill aligned with relevant international good practice and begin implementation, focusing on rapid set-up of the Data Protection Authority.' },
    { id: 'r10', objective: 1, area: 'Data protection', horizon: 'long', text: 'Implement regional mechanisms to promote cross-border data flows.' },
    { id: 'r11', objective: 1, area: 'Data classification', horizon: 'short', text: 'Begin whole-of-government consultations on a national data classification policy.' },
    { id: 'r12', objective: 1, area: 'Data classification', horizon: 'medium', text: 'Establish the building blocks of a modern, AI-ready data regime.' },
    { id: 'r13', objective: 1, area: 'Data classification', horizon: 'long', text: 'Adopt technical and organizational measures for safe access to sensitive data.' },
    { id: 'r14', objective: 1, area: 'AI use cases', horizon: 'medium', text: 'Develop an “AI Use Case Playbook” to help MDAs identify problems that AI can solve and conduct cost-benefit analyses.' },
    { id: 'r15', objective: 2, area: 'Data interoperability and sharing', horizon: 'short', text: 'Launch a minimum viable machine-to-machine data exchange pilot for a small number of priority use cases and MDAs.' },
    { id: 'r16', objective: 2, area: 'Data interoperability and sharing', horizon: 'medium', text: 'Introduce shared identifiers, standardized data formats, and formal data-sharing agreements.' },
    { id: 'r17', objective: 2, area: 'Data interoperability and sharing', horizon: 'long', text: 'Develop a federated national data exchange platform that enables secure, standardized access across MDAs.' },
    { id: 'r18', objective: 2, area: 'Data availability and quality', horizon: 'short', text: 'Create a plan for publishing low-risk, AI-relevant datasets with clear metadata and machine-readable formats.' },
    { id: 'r19', objective: 2, area: 'Data availability and quality', horizon: 'short', text: 'Support digitization of analog administrative records.' },
    { id: 'r20', objective: 2, area: 'Data availability and quality', horizon: 'short', text: 'Develop an AI-ready national data quality and metadata framework.' },
    { id: 'r21', objective: 2, area: 'Data availability and quality', horizon: 'medium', text: 'Position open data as a complement to the national data exchange layer.' },
    { id: 'r22', objective: 2, area: 'Data availability and quality', horizon: 'medium', text: 'Strengthen priority administrative data systems to improve coverage and completeness.' },
    { id: 'r23', objective: 2, area: 'Data availability and quality', horizon: 'medium', text: 'Use AI tools, with human oversight, to improve data quality and metadata (“AI for data”).' },
    { id: 'r24', objective: 2, area: 'Data availability and quality', horizon: 'long', text: 'Expand and strengthen the national open data platform with richer datasets, improved metadata, and API access.' },
    { id: 'r25', objective: 2, area: 'Local-language data', horizon: 'short', text: 'Convene a national workshop to define the foundations for a local-language data initiative.' },
    { id: 'r26', objective: 2, area: 'Local-language data', horizon: 'medium', text: 'Develop a roadmap for a public-good local-language data library for Krio, Mende, and other Sierra Leonean languages.' },
    { id: 'r27', objective: 3, area: 'Energy coordination', horizon: 'medium', text: 'Explore mechanisms to align digital infrastructure planning with Sierra Leone’s National Energy Compact under Mission 300, so electrification of key connectivity sites can be prioritized.' },
    { id: 'r28', objective: 3, area: 'Broadband connectivity', horizon: 'short', text: 'Leverage regional cross-border links and ECOWAS initiatives to diversify international connectivity routes and secure more competitive transit terms.' },
    { id: 'r29', objective: 3, area: 'Broadband connectivity', horizon: 'short', text: 'Explore policies to create a level playing field for innovative connectivity options such as satellite providers.' },
    { id: 'r30', objective: 3, area: 'Broadband connectivity', horizon: 'short', text: 'Focus on creating shared internet access points across public institutions.' },
    { id: 'r31', objective: 3, area: 'Broadband connectivity', horizon: 'medium', text: 'Strengthen Sierra Leone’s national internet exchange point through open-access and pro-competitive peering policies.' },
    { id: 'r32', objective: 3, area: 'Broadband connectivity', horizon: 'medium', text: 'Develop and implement a national AI-ready connectivity approach, aligned with the National Broadband Strategy, integrating regional backbone links, domestic fiber, internet exchange points, and complementary satellite or microwave backhaul.' },
    { id: 'r33', objective: 3, area: 'Broadband connectivity', horizon: 'medium', text: 'Create an enabling environment for investment in broadband connectivity.' },
    { id: 'r34', objective: 3, area: 'Affordability', horizon: 'short', text: 'Center device and data affordability as a key pillar of the national AI strategy.' },
    { id: 'r35', objective: 3, area: 'Affordability', horizon: 'short', text: 'Implement policies to increase device and data affordability.' },
    { id: 'r36', objective: 3, area: 'Affordability', horizon: 'medium', text: 'Consider targeted device rollout or subsidy programs linked to specific AI use cases, especially where device access is a binding constraint.' },
    { id: 'r37', objective: 3, area: 'Cloud-forward compute', horizon: 'short', text: 'Conduct a compute landscape mapping study.' },
    { id: 'r38', objective: 3, area: 'Cloud-forward compute', horizon: 'short', text: 'Create a policy framework to encourage AI-enabled cloud readiness for the public sector, while mitigating potential risks.' },
    { id: 'r39', objective: 3, area: 'Cloud-forward compute', horizon: 'medium', text: 'Explore short- and medium-term options for bridging demand gaps in compute access, based on findings from landscape mapping.' },
    { id: 'r40', objective: 3, area: 'Cloud-forward compute', horizon: 'long', text: 'Explore policy options for improving the enabling environment for the cloud services market in Sierra Leone.' },
    { id: 'r41', objective: 4, area: 'Government AI capability', horizon: 'short', text: 'Operationalize digital transformation units under Sierra Leone’s digital governance legislation as institutional homes for AI and data skills within government.' },
    { id: 'r42', objective: 4, area: 'Government AI capability', horizon: 'medium', text: 'Pilot an “AI Talent Embedding” program to place skilled practitioners inside government MDAs for 6–12 months.' },
    { id: 'r43', objective: 4, area: 'AI literacy', horizon: 'medium', text: 'Launch a national AI literacy and AI-for-Work program, focusing on skills needed for users of AI (adoption and governance).' },
    { id: 'r44', objective: 4, area: 'AI literacy', horizon: 'long', text: 'Develop and deploy a cohort of AI instructors drawn from universities, TVET centers, and innovation hubs, trained to a certified standard and tasked with scaling national AI teaching capacity.' },
    { id: 'r45', objective: 4, area: 'AI skills and workforce', horizon: 'medium', text: 'Reform the education and workforce pipeline for skills needed for applied AI (adaptation).' },
    { id: 'r46', objective: 4, area: 'AI skills and workforce', horizon: 'long', text: 'Create incentives for private sector-led AI capability building.' },
    { id: 'r47', objective: 4, area: 'National research capacity', horizon: 'short', text: 'Conduct a feasibility study on whether SLREN, or an alternative research and education network model, can provide affordable internet, compute, and AI research capacity for higher education.' },
    { id: 'r48', objective: 4, area: 'National research capacity', horizon: 'long', text: 'Establish a nationally coordinated applied AI research capacity by leveraging existing universities, innovation hubs, and research institutions, including SLREN, subject to confirming its continued relevance with stakeholders.' },
  ] as const satisfies readonly Recommendation[],
  objectives: [
    { num: 1 as const, title: 'Fostering a legal, policy, and institutional environment for responsible AI' },
    { num: 2 as const, title: 'Building AI-ready data systems' },
    { num: 3 as const, title: 'Strengthening foundational infrastructure enablers for AI' },
    { num: 4 as const, title: 'Developing AI skills and ecosystem' },
  ],
  stakeholders: [
    {
      id: 'government',
      label: 'MoCTI and government',
      named: 'Ministry of Communications, Technology and Innovation; ministries, departments, and agencies',
      cut: 'The Report was prepared with MoCTI. Government consultations covered integrity, service delivery, and local-language access. Draft data-governance, data-protection, and digital-governance instruments are not yet enacted.',
    },
    {
      id: 'telecoms',
      label: 'Telecoms, connectivity and energy',
      named: 'Africell, Orange Sierra Leone, and other telecommunications operators; electricity as a connectivity precondition',
      cut: '4G coverage reaches approximately 82 percent of the population, but only 25 percent use the internet. Only 36 percent have access to electricity. Africell and Orange Sierra Leone are the named mobile operators.',
    },
    {
      id: 'universities',
      label: 'Universities and research',
      named: 'Academia, including Fourah Bay College, IPAM, and Njala University',
      cut: 'Sierra Leone produced 22 AI research publications from 2000 to 2024. University ICT programs currently focus on hardware and networking rather than applied AI skills.',
    },
    {
      id: 'civic',
      label: 'Private sector and civil society',
      named: 'Private sector, civil society, the innovation ecosystem, and the media',
      cut: 'Consultations engaged more than 60 institutions across government, the private sector, academia, civil society, the innovation ecosystem, and the media. Private-sector actors already apply AI to network management, cybersecurity, fraud detection, and customer-facing automation.',
    },
    {
      id: 'partners',
      label: 'Development partners',
      named: 'World Bank Group; Cybersecurity Multi-Donor Trust Fund',
      cut: 'A World Bank Group team prepared the diagnostic with MoCTI. Development of the Report was supported by the Cybersecurity Multi-Donor Trust Fund, a development partner-funded World Bank initiative.',
    },
  ] as const,
  colophon: {
    authors: 'A World Bank Group team led by Hyea Won Lee and co-led by Sophia Schneidewind',
    partner: 'Ministry of Communications, Technology and Innovation, Government of Sierra Leone',
    disclaimer:
      'This Report was prepared to support the government of Sierra Leone as it develops a national AI strategy. It is for information only, has no binding force, and is not legal advice. Findings do not necessarily reflect the views of the World Bank’s Executive Directors or the governments they represent.',
    attribution: 'World Bank. 2026. Sierra Leone AI Readiness Diagnostic. © World Bank.',
  },
} as const;
