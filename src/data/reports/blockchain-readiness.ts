/**
 * Sierra Leone Blockchain Readiness & Policy Gap Assessment
 * Government Action Brief · Strategic Analysis — Christex Foundation, April 2026 (17 pages)
 *
 * Single source of truth for the `/library/blockchain-readiness` interactive brief,
 * `/api/library/blockchain-readiness`, and `/llms-full.txt`.
 *
 * Source-faithful discipline:
 * Every heading, quote, statistic, table cell, policy gap status, priority use case,
 * immediate government action, reference, and glossary definition is preserved from
 * the 17-page Christex Foundation PDF (April 2026).
 */

export type GapStatus = 'MISSING' | 'PARTIAL';

export interface HeadlineMetric {
  readonly value: string;
  readonly label: string;
  readonly detail: string;
}

export interface FoundationBlock {
  readonly code: string;
  readonly title: string;
  readonly body: string;
}

export interface ProgressRow {
  readonly indicator: string;
  readonly baseline2018: string;
  readonly current2025_26: string;
  readonly target: string;
  readonly baselinePct?: number;
  readonly currentPct?: number;
  readonly targetPct?: number;
}

export interface StrategyPillar {
  readonly num: string;
  readonly title: string;
  readonly description: string;
}

export interface SectorStrategy {
  readonly strategy: string;
  readonly year: string;
  readonly keyDigitalCommitments: string;
  readonly blockchainRelevance: string;
}

export interface EnactedLaw {
  readonly legislation: string;
  readonly year: string;
  readonly keyProvisions: string;
  readonly implementingBody: string;
}

export interface InstitutionItem {
  readonly acronym: string;
  readonly fullName: string;
  readonly role: string;
}

export interface PartnerItem {
  readonly partner: string;
  readonly investment: string;
  readonly scope: 'national' | 'regional' | 'technical';
  readonly focusArea: string;
  readonly period: string;
}

export interface HistoryMilestone {
  readonly date: string;
  readonly title: string;
  readonly detail: string;
}

export interface PolicyGap {
  readonly num: string;
  readonly title: string;
  readonly group?: string;
  readonly consequence: string;
  readonly status: GapStatus;
}

export interface PriorityUseCase {
  readonly id: string;
  readonly area: string;
  readonly subtitle: string;
  readonly whyBlockchainMightHelp: string;
  readonly mainBlockers: string;
}

export interface GovernmentAction {
  readonly num: string;
  readonly title: string;
  readonly detail: string;
}

export interface ActionPhase {
  readonly numeral: 'I' | 'II' | 'III';
  readonly title: string;
  readonly actions: readonly GovernmentAction[];
}

export interface ReferenceGroup {
  readonly heading: string;
  readonly items: readonly {
    readonly label: string;
    readonly url?: string;
  }[];
}

export interface GlossaryEntry {
  readonly term: string;
  readonly definition: string;
}

export const blockchainReadinessReport = {
  slug: 'blockchain-readiness',
  title: 'Sierra Leone Blockchain Readiness & Policy Gap Assessment',
  coverTitle: 'Blockchain readiness, and the gaps blocking execution.',
  coverSubtitle:
    "A government-facing assessment of policy alignment, current readiness, execution gaps, and immediate state actions for Sierra Leone's blockchain priority.",
  briefType: 'Government Action Brief · Strategic Analysis',
  tagline: 'Not whether. But how.',
  date: 'April 2026',
  pages: 17,
  organization: 'Christex Foundation',
  pdfUrl: '/blockchain-readiness.pdf',

  contentsIntro:
    "This document clarifies how blockchain aligns with Sierra Leone's existing national priorities, which readiness conditions already exist, which gaps remain material, and what government should do next before moving into wider implementation.",

  executiveSummary: {
    opening:
      'Since 2018, Sierra Leone has assembled one of West Africa’s more ambitious digital transformation agendas. Under President Bio’s "New Direction" and now the "Big Five Game Changers" framework, the country has produced a 10-year National Innovation & Digital Strategy (NIDS), a National Digital Development Strategy (NDDS), two financial inclusion strategies, and a $50 million World Bank-funded Digital Transformation Project. By late 2025, 6.4 million people had been assigned a National Identification Number, and the National Payment Switch was already live. The institutional machinery — the NDDC, DSTI, MoCTI, NatCA, BSL’s fintech sandbox — is real, but implementation readiness remains uneven.',
    pullQuote:
      'The key policy question is no longer whether government should pay attention, but how it should move.',
    recommendation:
      'Sierra Leone already has meaningful political sponsorship for a blockchain agenda, and blockchain is visible in several national strategy touchpoints. The current answer is: proceed, but with narrower use cases, clearer institutional ownership, stronger legal foundations, and tighter pre-pilot discipline.',
    criticalGap:
      'Yet a critical gap remains. Despite this momentum, Sierra Leone still has no enacted blockchain-specific regulation, no enacted data protection act, no enacted electronic transactions act, and no national strategy for distributed ledger technology — even as blockchain is explicitly named in the NIDS as a target technology, draft legislation exists in key areas, and the government has signed an MoU for sovereign blockchain infrastructure.',
    metrics: [
      {
        value: '6.4M',
        label: 'National ID Numbers',
        detail:
          'World Bank estimates about 8 in 10 people had a NIN by December 2025; card issuance still lagged.',
      },
      {
        value: '~80%',
        label: 'Population Unbanked',
        detail: 'Formal banking penetration remains low; mobile money dominates.',
      },
      {
        value: '$300M+',
        label: 'Remittance Market',
        detail: 'Diaspora inflows above $300M annually. Traditional channels remain costly.',
      },
      {
        value: '75%',
        label: 'Population Under 35',
        detail: 'Digital-native generation emerging as the primary users of new infrastructure.',
      },
    ] as readonly HeadlineMetric[],
  },

  digitalFoundations: {
    intro:
      "Any national blockchain programme will depend on the strength of Sierra Leone's existing digital public infrastructure. This section assesses the current operating base across identity, connectivity, and payments.",
    blocks: [
      {
        code: '2.1',
        title: 'Digital identity',
        body: 'The National Civil Registration Authority (NCRA), established by the National Civil Registration Act (2016), has expanded digital identity significantly. By December 2025, 6.4 million people had been assigned a National Identification Number (NIN), and the World Bank reported that about 8 in 10 people now had an ID number against a universal target of 8.8 million. Starting in 2023, the system began migrating to the open-source MOSIP platform, with a successful pilot completed in February 2024 — a deliberate move toward digital public goods. Coverage should not be confused with fully mature usage: physical card issuance, affordability, and service-level uptake remain constraints.',
      },
      {
        code: '2.2',
        title: 'Connectivity',
        body: 'The ACE submarine cable and the 660km national fiber backbone are both operational; 14 of 16 districts are connected. Mobile voice coverage has reached 93%. Internet penetration stands at approximately 21% (~1.85 million unique users), with a target of 50% by 2030. The WARDIP2 programme ($137M, World Bank, March 2026) aims to bring broadband to 5 million additional citizens.',
      },
      {
        code: '2.3',
        title: 'Payments & financial services',
        body: 'The National Payment Switch, launched in May 2023, established the basis for interoperable digital payments across the financial system. The BSL’s FinTech Regulatory Sandbox, established 2017–2018 with FSD Africa/UNCDF support, provides a testing ground for new financial technologies. Approximately 80% of the population remains unbanked; the diaspora remittance market has remained above $300M annually; PayPal and Stripe are unavailable.',
      },
    ] as readonly FoundationBlock[],
    progressIntro:
      'Indicators below trace the shift from the 2018 baseline to the 2025–26 operating picture, then summarise the design constraints any blockchain layer must meet to be usable in Sierra Leonean conditions.',
    progress: [
      {
        indicator: 'Internet penetration',
        baseline2018: '~13%',
        current2025_26: '~21% (~1.85M)',
        target: '50% by 2030',
        baselinePct: 13,
        currentPct: 21,
        targetPct: 50,
      },
      {
        indicator: 'Mobile voice coverage',
        baseline2018: '79%',
        current2025_26: '93%',
        target: '—',
        baselinePct: 79,
        currentPct: 93,
      },
      {
        indicator: 'National ID enrollment',
        baseline2018: '<2M',
        current2025_26: '6.4M NINs (~8 in 10)',
        target: '8.8M',
      },
      {
        indicator: 'Fiber backbone districts',
        baseline2018: 'Partial',
        current2025_26: '14 of 16',
        target: '16 of 16',
      },
      {
        indicator: 'Payment interoperability',
        baseline2018: 'None',
        current2025_26: 'National Payment Switch',
        target: '—',
      },
    ] as readonly ProgressRow[],
    progressSources:
      'World Bank · MTNDP 2024–2030 · State House · DataReportal 2026 · NCRA/MOSIP',
    designConstraint:
      'Any blockchain solution for Sierra Leone must work on 2G/3G networks, via USSD/SMS where possible, assume intermittent power, support offline capability, and accommodate low digital literacy. The NIDS principles of "Mobile-First" and "Hybrid Technology Systems" are not aspirational — they are survival requirements. For Sierra Leone, where diaspora inflows exceed $300M annually, stablecoins may represent the most immediate blockchain use case — but only if consumer protection, wallet access, foreign-exchange treatment, and compliance obligations are addressed first.',
  },

  nationalStrategy: {
    intro:
      'Not every part of government uses the same language when discussing blockchain. This section acts as policy translation: it shows where blockchain already intersects with adopted national priorities, without treating strategy references as automatic implementation mandates.',
    nidsIntro:
      'The National Innovation and Digital Strategy, launched November 2019, is the country’s primary digital vision document. Themed "Digitization for All: Identity, Economy, and Governance," it is structured around three pillars:',
    nidsPillars: [
      {
        num: '01',
        title: 'Digital Identity',
        description:
          'Enable digital identification of all individuals, businesses, and institutions.',
      },
      {
        num: '02',
        title: 'Digital Economy',
        description: 'Digitise formal and informal economic sectors; drive entrepreneurship.',
      },
      {
        num: '03',
        title: 'Digital Governance',
        description: 'Digitalise service delivery, reduce corruption, increase productivity.',
      },
    ] as readonly StrategyPillar[],
    nidsBlockchainNote:
      'NIDS explicitly names blockchain alongside AI, IoT, and quantum computing. It references "blockchain-enabled digital wallets" linked to national digital identities, and cites Estonia’s e-ID system as a model.',
    nddsBlueprint:
      'The 115-page National Digital Development Strategy defines seven focus areas: Governance & Partnerships, Digital Infrastructure, Digital Skills, Digital Government, E-Commerce & Digital Financial Services, Emerging Technologies, and Data Governance & Cybersecurity. It includes DLT in its official acronyms and recommends scaling regulatory sandboxes beyond FinTech — a direct opening for blockchain.',
    sectorIntro:
      'Beyond the headline NIDS and NDDS frameworks, sector strategies adopted across health, education, broadband, cybersecurity, open-source policy, and food security each open their own surface area for blockchain-relevant work.',
    sectorStrategies: [
      {
        strategy: 'Digital Health Strategy',
        year: '2018',
        keyDigitalCommitments: 'UHC via ICT; electronic disease surveillance',
        blockchainRelevance: 'Immutable records, pharma supply chain',
      },
      {
        strategy: 'National Digital Learning Strategy',
        year: '2025',
        keyDigitalCommitments: 'System-wide edtech; quality education',
        blockchainRelevance: 'Verifiable academic credentials',
      },
      {
        strategy: 'National Broadband Strategy',
        year: '2023',
        keyDigitalCommitments: '50% internet penetration target',
        blockchainRelevance: 'Connectivity prerequisite',
      },
      {
        strategy: 'Cybersecurity Strategy',
        year: '2021',
        keyDigitalCommitments: 'CNII protection; secure cyberspace',
        blockchainRelevance: 'Smart contract auditing standards',
      },
      {
        strategy: 'Open-Source Software Policy',
        year: '2025',
        keyDigitalCommitments: 'Open-source in public sector',
        blockchainRelevance: 'Supports open blockchain governance',
      },
      {
        strategy: 'Feed Salone',
        year: '2024+',
        keyDigitalCommitments: 'Food self-sufficiency by 2030',
        blockchainRelevance: 'Supply chain, farmer credit, parametric insurance',
      },
    ] as readonly SectorStrategy[],
    callout:
      'NIDS is the vision. NDDS is the 115-page operational strategy. MTNDP elevates technology to a Big Five Game Changer.',
  },

  legalRegulatory: {
    intro:
      'Sierra Leone has enacted a meaningful burst of technology-related legislation since 2019. The policy issue is not whether there is any legal basis at all, but where the stack remains incomplete for blockchain-related implementation, supervision, and enforcement.',
    enactedLegislation: [
      {
        legislation: 'National Civil Registration Act',
        year: '2016',
        keyProvisions: 'Integrated civil registration; NIN mandatory for government services',
        implementingBody: 'NCRA',
      },
      {
        legislation: 'Banking Act',
        year: '2019',
        keyProvisions: 'Bank licensing, prudential requirements, governance',
        implementingBody: 'BSL',
      },
      {
        legislation: 'Bank of Sierra Leone Act',
        year: '2019',
        keyProvisions: 'Central bank autonomy; payment system oversight',
        implementingBody: 'BSL',
      },
      {
        legislation: 'Cybersecurity & Crime Act',
        year: '2021',
        keyProvisions: 'CNII designation; electronic evidence; National Cybersecurity Fund (0.005% levy)',
        implementingBody: 'MoCTI',
      },
      {
        legislation: 'National Communications Authority Act',
        year: '2022',
        keyProvisions: '196 sections; technology-neutral regulation; personal data (S.155)',
        implementingBody: 'NatCA',
      },
      {
        legislation: 'National Payment Systems Act',
        year: '2022',
        keyProvisions:
          'Electronic payment systems; settlement finality; repealed and replaced the 2009 Act',
        implementingBody: 'BSL',
      },
      {
        legislation: 'AML/CFT Act',
        year: '2012/2019',
        keyProvisions: 'KYC/CDD; covers "currency exchange or transmission business"',
        implementingBody: 'FIU',
      },
      {
        legislation: 'Consumer Protection Act',
        year: '2020',
        keyProvisions: 'Applies to digital goods and services',
        implementingBody: 'NCPC',
      },
      {
        legislation: 'Right to Access Information Act',
        year: '2013',
        keyProvisions: 'FOI framework; whistleblower protections',
        implementingBody: 'RAIC',
      },
    ] as readonly EnactedLaw[],
    regionalObligations: [
      {
        name: 'ECOWAS Supplementary Act on Personal Data Protection (2010)',
        detail: 'Binding but not yet transposed into domestic law.',
      },
      {
        name: 'AU Malabo Convention (2014)',
        detail: 'Entered force June 2023.',
      },
      {
        name: 'AfCFTA Protocol on Digital Trade (2024)',
        detail: 'Cross-border digital payments and data transfers.',
      },
    ] as const,
    keyObservation:
      'The NatCA Act’s technology-neutral approach could accommodate blockchain services, but there are no explicit provisions for DLT service providers, cryptocurrency exchanges, or digital asset custody. The AML/CFT Act covers "currency exchange or transmission business" broadly enough to potentially apply to blockchain payment services — but no guidance exists. This ambiguity creates uncertainty for blockchain entrepreneurs and investors.',
  },

  institutions: {
    intro:
      "One of Sierra Leone's strengths is a clearly defined institutional structure for digital governance, anchored by DSTI's direct line to the Presidency. The practical issue is not whether institutions exist, but whether ownership and delivery responsibility are clear enough once blockchain moves from political signal to implementation work.",
    list: [
      {
        acronym: 'DSTI',
        fullName: 'Science, Tech & Innovation',
        role: 'Office of the President. Innovation champion. Developed NIDS. Highest political backing.',
      },
      {
        acronym: 'MoCTI',
        fullName: 'Ministry of Communications, Technology and Innovation',
        role: 'Digital policy & regulatory oversight. Owns NDDS and NIDS. Signed SIGN Foundation MoU (Nov 2025).',
      },
      {
        acronym: 'BSL',
        fullName: 'Bank of Sierra Leone',
        role: 'Central bank. Owns NSFI. Operates FinTech Sandbox. Payment system oversight.',
      },
      {
        acronym: 'NatCA',
        fullName: 'National Communications Authority',
        role: 'Telecom/ICT regulation (replaced NATCOM 2022). Spectrum management. Technology-neutral licensing.',
      },
      {
        acronym: 'NCRA',
        fullName: 'National Civil Registration',
        role: 'Civil registration and national ID. 6.4M NINs assigned by late 2025.',
      },
      {
        acronym: 'NDDC',
        fullName: 'National Digital Development Council',
        role: 'Top-level oversight body for the national digital agenda. Coordinates across ministries.',
      },
      {
        acronym: 'NDDA',
        fullName: 'National Digital Development Agency',
        role: 'Operational implementation arm, under NDDC oversight (being established under SLDTP).',
      },
      {
        acronym: 'FIU',
        fullName: 'Financial Intelligence Unit',
        role: 'AML/CFT enforcement under Inter-Ministerial Committee.',
      },
      {
        acronym: 'CIRT-SL',
        fullName: 'National Cybersecurity Incident Response Team',
        role: 'National Cybersecurity Incident Response Team (launched January 2025).',
      },
    ] as readonly InstitutionItem[],
    closingObservation:
      'The institutional architecture exists; what remains missing is a clearer role map across policy, infrastructure, supervision, enforcement, and pilot ownership.',
  },

  deliveryEnablers: {
    intro:
      'Partnerships and projects matter because they shape what government can realistically build on. They create funding, infrastructure, and technical support — but they can also create dependency, uneven ownership, and pressure to move faster than the legal stack allows.',
    partners: [
      {
        partner: 'World Bank · SLDTP',
        investment: '$50M',
        scope: 'national',
        focusArea: 'Broadband, digital skills, e-government, institutional reform',
        period: '2022–2027',
      },
      {
        partner: 'World Bank · WARDIP2',
        investment: '$137M (regional)',
        scope: 'regional',
        focusArea: 'Regional digital integration; AI/cybersecurity training for 9,000',
        period: '2026+',
      },
      {
        partner: 'China EXIM Bank',
        investment: '$30M',
        scope: 'national',
        focusArea: 'National fiber backbone (Phase II, 660km)',
        period: '2019+',
      },
      {
        partner: 'U.S. DFC / Africell',
        investment: '$100M',
        scope: 'national',
        focusArea: 'Mobile connectivity, fiber expansion to 32 cities/towns',
        period: '2022+',
      },
      {
        partner: 'EU / UNCDF',
        investment: '€352M',
        scope: 'national',
        focusArea: 'Financial inclusion, digital financial services for farmers',
        period: '2021–2027',
      },
      {
        partner: 'MOSIP / IIITB',
        investment: 'Technical',
        scope: 'technical',
        focusArea: 'Open-source national digital ID platform',
        period: '2023+',
      },
      {
        partner: 'SIGN Foundation',
        investment: 'Technical',
        scope: 'technical',
        focusArea: 'Sovereign blockchain infrastructure, wallets, asset tokenisation',
        period: '2025+',
      },
      {
        partner: 'UNICEF',
        investment: 'Technical/Funding',
        scope: 'technical',
        focusArea: 'Drone corridor (Njala University), Digital Learning Hubs',
        period: '2019+',
      },
    ] as readonly PartnerItem[],
    keyObservation:
      'The SIGN Foundation MoU (November 2025) is the most directly blockchain-relevant partnership, but it inherits a delivery environment shaped by all of the above. Any blockchain infrastructure programme will need to coordinate with, rather than duplicate, the institutional and technical investments already in motion.',
  },

  blockchainHistory: {
    intro:
      "Sierra Leone's engagement with blockchain has matured significantly. What began with institutional experimentation in fintech has evolved through the emergence of local technical capacity and into direct government prioritisation.",
    milestones: [
      {
        date: '2023 · 2025',
        title: 'Blockchain hackathons build local developer capacity',
        detail:
          "A series of hackathons created Sierra Leone's first generation of blockchain developers: DaVinci Hackathon, Colosseum Radar Hackathon (15 Sierra Leonean projects), Solana Mobile Hackathon. A shift from externally driven blockchain experiments to Sierra Leoneans building blockchain products themselves.",
      },
      {
        date: 'Jun 2025',
        title: 'Government declares AI and blockchain a strategic priority',
        detail:
          'MoCTI formally elevates AI and blockchain as strategic priorities under the national digital agenda. The transition from experimental/NGO-led conversation to blockchain as a stated government priority with ministerial ownership.',
      },
      {
        date: 'Oct 2025',
        title: 'First National AI & Blockchain Competition',
        detail:
          'MoCTI hosts the Big Five AI & Blockchain Hackathon — the first government-sponsored and government-run competition focused on AI and blockchain in Sierra Leone. A shift from passive policy interest to active ecosystem building.',
      },
      {
        date: 'Oct 2025',
        title: 'Felei Tech City designated AI & Blockchain SEZ',
        detail:
          'Felei Tech City receives official designation as a Special Economic Zone for AI and blockchain. Serves as the physical anchor for national digital infrastructure, innovation, and international technology partnerships.',
      },
      {
        date: 'Nov 2025',
        title: 'SIGN Foundation MoU · National blockchain infrastructure',
        detail:
          "MoCTI signed an MoU with the SIGN Foundation for sovereign blockchain-based national digital infrastructure. Covers four foundational areas: sovereign blockchain infrastructure, blockchain-based digital identity, a digital wallet platform, and an asset tokenisation framework. The most ambitious sovereign blockchain commitment in Sierra Leone's history.",
      },
    ] as readonly HistoryMilestone[],
  },

  criticalGaps: {
    intro:
      'With political sponsorship and operational foundations now in place, the remaining question is policy enablement. The gaps below define the instruments needed to convert momentum into credible execution, aligned with the recommended actions in Section 10.',
    gaps: [
      {
        num: '01',
        title: 'VASP Guidance',
        consequence:
          'Without it, legitimate operators cannot set up; illegitimate activity runs unsupervised; private investment stays offshore.',
        status: 'MISSING',
      },
      {
        num: '02',
        title: 'Digital Asset Classification',
        consequence:
          'Without a taxonomy for payment tokens, stablecoins, utility tokens, and tokenised securities, every issuance faces unresolved legal treatment and sound structuring becomes guesswork.',
        status: 'MISSING',
      },
      {
        num: '03',
        title: 'Custody & Consumer Protection',
        consequence:
          'Without rules on asset safeguarding, loss allocation, and complaint handling, citizen losses from failed wallets, exchanges, or key compromise have no defined recourse.',
        status: 'MISSING',
      },
      {
        num: '04',
        title: 'AML/CFT Digital Asset Clarification',
        consequence:
          'Without explicit guidance on wallet screening, reporting, and Travel Rule expectations, banks and operators apply inconsistent controls and Sierra Leone remains exposed on FATF-aligned supervision.',
        status: 'PARTIAL',
      },
      {
        num: '05',
        title: 'Banking access for licensed operators',
        consequence:
          'Without a BSL posture, even licensed operators face arbitrary debanking — the single most common failure point in peer jurisdictions with pro-crypto rhetoric.',
        status: 'MISSING',
      },
      {
        num: '06',
        title: 'Data Protection Law',
        consequence:
          'Without it, identity-linked credentials and data-sharing architectures lack legal ground and citizens have no recourse when personal data is mishandled. Validated 2025 bill; no enacted act.',
        status: 'PARTIAL',
      },
      {
        num: '07',
        title: 'Electronic Transactions Law',
        consequence:
          'Without it, digital signatures, electronic records, and smart-contract agreements cannot be relied upon in court or by counterparties. 2019 bill; no enacted act.',
        status: 'PARTIAL',
      },
      {
        num: '08',
        title: 'Tax treatment of digital assets',
        consequence:
          'Without clarity on capital gains, VAT, payroll, and treasury treatment, regulated operators do not commit and unregulated activity avoids the tax base entirely.',
        status: 'MISSING',
      },
      {
        num: '09',
        title: 'FX treatment of stablecoins',
        consequence:
          'Without a position, the clearest near-term use case — diaspora remittances — cannot be lawfully channelled through compliant rails.',
        status: 'MISSING',
      },
      {
        num: '10',
        title: 'Cross-border & regional harmonisation',
        consequence:
          'Without alignment to ECOWAS, PAPSS, and AfCFTA digital-trade commitments, domestic frameworks risk incompatibility with the corridors Sierra Leone already participates in.',
        status: 'PARTIAL',
      },
      {
        num: '11',
        title: 'Cross-sector pilot governance',
        group: 'Institutional & Delivery',
        consequence:
          'Without a whole-of-government mechanism, pilots remain siloed in finance and cannot be commissioned coherently across identity, procurement, education, or extractives.',
        status: 'PARTIAL',
      },
      {
        num: '12',
        title: 'Operational ownership model',
        group: 'Institutional & Delivery',
        consequence:
          'Without a defined role map, accountability blurs when things go wrong, from licensing failures to citizen harm.',
        status: 'MISSING',
      },
    ] as readonly PolicyGap[],
    criticalDependency:
      'A Data Protection Act and an Electronic Transactions Act remain the two most important prerequisites. Sierra Leone is not starting from zero — both areas have seen draft or validated legislative work — but neither is yet enacted. Until they are, identity-linked credentials, digital signatures, and blockchain-based records all remain on weaker legal ground than they should.',
  },

  priorityUseCases: {
    intro:
      "Given Sierra Leone's current political backing and partial readiness, which use cases are disciplined enough to focus on first? Blockchain is most defensible where multiple institutions need a shared record, trust between actors is weak, and verification crosses organisational boundaries.",
    cases: [
      {
        id: 'identity',
        area: 'National Digital Identity Infrastructure',
        subtitle: 'Verifiable digital credentials',
        whyBlockchainMightHelp:
          'Enables tamper-evident, portable credentials that citizens and residents can present across services, without each provider maintaining its own identity store or repeating verification.',
        mainBlockers:
          'Data protection, electronic transactions law, card issuance, device access, credential standards governance.',
      },
      {
        id: 'wallets',
        area: 'Digital Wallet Integration',
        subtitle: 'Identity-bound wallet platform',
        whyBlockchainMightHelp:
          "An identity-bound wallet allows peer-to-peer value transfer without reliance on a single operator, while keeping a verifiable link to the user's digital identity for compliance and recourse.",
        mainBlockers:
          'Custody rules, consumer protection, wallet interoperability with mobile money, identity–wallet binding standards.',
      },
      {
        id: 'public-payments',
        area: 'Public-Sector Payments & Social Transfers',
        subtitle: 'Pilots on the wallet rail',
        whyBlockchainMightHelp:
          'A shared ledger lets treasury, line ministries, and auditors see the same disbursement record in real time — reducing leakage, duplicate payments, and reconciliation effort across agencies.',
        mainBlockers:
          'Legal enforceability of automated rules, procurement reform, grievance handling, treasury accounting treatment.',
      },
      {
        id: 'remittances',
        area: 'Remittances & Cross-Border Payments',
        subtitle: 'Lower-friction value transfer',
        whyBlockchainMightHelp:
          'Alternative settlement rails may reduce dependence on expensive intermediaries where correspondent banking is weak.',
        mainBlockers:
          'Digital-asset treatment, FX policy, custody, consumer recourse, cash-in/out liquidity, AML/CFT.',
      },
    ] as readonly PriorityUseCase[],
    deliberatelyLeftOut:
      'This report focuses on foundational readiness and near-term priorities. More complex initiatives — retail or wholesale CBDCs, DeFi consumer products, DAO-style financing mechanisms — may warrant consideration later, but require legal, institutional, and infrastructure foundations that are not yet in place.',
  },

  immediateActions: {
    intro:
      'These actions assume blockchain is already a live government priority. Their purpose is to turn political alignment into disciplined execution criteria, rather than premature product announcements.',
    governanceLayers: [
      {
        name: 'NDDC',
        subtitle: 'National Digital Development Council',
        role: 'Top-level oversight authority for the national digital agenda; delegates the task force as a dedicated subsidiary body.',
      },
      {
        name: 'MoCTI Secretariat',
        subtitle: 'Ministry of Communications, Technology and Innovation',
        role: 'Secretariat through which the task force reports to the Council and aligns policy with NDDS and NIDS.',
      },
      {
        name: 'National Digital Assets & Blockchain Task Force',
        subtitle: 'Dedicated subsidiary body under the NDDC',
        role: 'Provides monthly cadence for blockchain infrastructure delivery, regulatory coordination, NCRA identity integration, and oversight.',
      },
    ] as const,
    phases: [
      {
        numeral: 'I',
        title: 'Complete the legal foundations',
        actions: [
          {
            num: '01',
            title: 'Move the Data Protection framework from validation to enactment',
            detail:
              'The most important legal foundation for any identity-linked, credentialing, or data-sharing architecture — blockchain-based or not. A prerequisite for serious implementation, not a parallel reform stream.',
          },
          {
            num: '02',
            title: 'Advance the Electronic Transactions framework',
            detail:
              'Legal recognition of electronic signatures, records, and digital agreements is a baseline requirement for interoperable digital government.',
          },
          {
            num: '03',
            title: 'Publish interim regulatory clarification on digital assets',
            detail:
              'Before comprehensive digital-asset legislation exists, BSL, FIU, and related authorities should issue a concise clarification note on current treatment, sandbox posture, AML expectations, and what remains prohibited or under review.',
          },
        ],
      },
      {
        numeral: 'II',
        title: 'Build the institutional decision stack',
        actions: [
          {
            num: '04',
            title: 'Constitute a National Digital Assets & Blockchain Task Force under the NDDC',
            detail:
              "Delegated to the NDDC as a dedicated subsidiary body. Not a new standalone institution — it sits under the Council's authority, reports through the MoCTI Secretariat, and provides the monthly cadence needed for blockchain infrastructure delivery, regulatory coordination, identity integration, and implementation oversight.",
          },
          {
            num: '05',
            title: 'Make digital identity the first implementation foundation',
            detail:
              "The task force should work with NCRA to ensure any verifiable credential layer builds on, rather than duplicates, the existing identity stack. Aligns with the World Bank's ID4D framing: trusted digital identity is the base layer on which later financial access, credentials, and service delivery depend.",
          },
          {
            num: '06',
            title: 'Make wallet architecture & payment-rail integration the second cornerstone',
            detail:
              'After the identity foundation, wallet infrastructure and payments should be the second near-term priority. Focus on wallet architecture standards, interoperability with existing mobile money, and regulatory treatment for stablecoin and payment-related pilots. This is infrastructure and regulatory groundwork — not a mass-market launch.',
          },
        ],
      },
      {
        numeral: 'III',
        title: 'Enforce pre-pilot discipline',
        actions: [
          {
            num: '07',
            title: 'Produce the National Blockchain Agenda & Strategic Implementation Roadmap',
            detail:
              'Under NDDC oversight. Clearly separate short-term, medium-term, and long-term priorities, alongside delivery phases, KPIs, quarterly reporting outputs, and dependencies across identity, wallets/payments, regulation, and fund governance.',
          },
          {
            num: '08',
            title: 'Define entry and exit criteria before any pilot starts',
            detail:
              'Each pilot should have written go/no-go criteria, a budget owner, a legal basis, data-governance controls, user-safeguard measures, and a clear exit condition. A pilot that cannot define success, failure, and shutdown conditions in advance should not begin.',
          },
        ],
      },
    ] as readonly ActionPhase[],
    prePilotCriteria: [
      'Written go/no-go criteria',
      'Budget owner',
      'Legal basis',
      'Data-governance controls',
      'User-safeguard measures',
      'Clear exit condition',
    ] as const,
    summaryPrinciple:
      'Sierra Leone has enough political sponsorship, digital momentum, and institutional activity to justify serious blockchain preparation. Anchor operating governance under the NDDC, treat digital identity as the first foundation, treat wallet architecture and payment-rail integration as the second cornerstone, complete the legal stack, and use a formal national blockchain agenda with phased priorities to sequence what comes next.',
  },

  references: [
    {
      heading: 'National Strategy Documents',
      items: [
        {
          label: 'National Innovation & Digital Strategy (NIDS) 2019–2029 — DSTI/MoCTI.',
          url: 'https://mocti.gov.sl/wp-content/uploads/2024/12/Sierra-Leone-National-Innovation-and-Digital-Strategy.pdf',
        },
        {
          label: 'National Digital Development Strategy (NDDS) — MoCTI.',
          url: 'https://mocti.gov.sl/wp-content/uploads/2024/12/Sierra-Leone-National-Digital-Development-Strategy-TRE-v22-3-2023.pdf',
        },
        {
          label: 'Medium-Term National Development Plan II (MTNDP 2024–2030) — GoSL.',
          url: 'https://moped.gov.sl/wp-content/uploads/2024/08/Final_Sierra-Leone-MTNDP-2024-2030-1.pdf',
        },
        { label: 'National Strategy for Financial Inclusion (NSFI-2) 2022–2026 — BSL / AFI.' },
        { label: 'National Broadband Strategy 2023–2028 — MoCTI / NatCA.' },
        { label: 'National Digital Learning Strategy — MBSSE / EdTech Hub.' },
      ],
    },
    {
      heading: 'Legislation',
      items: [
        { label: 'Electronic Transaction Bill 2019 — MoCTI.' },
        { label: 'Data Protection and Right to Access Information Bill 2025 (validation update) — MoICE.' },
        { label: 'National Communications Authority Act 2022 — NatCA.' },
        { label: 'Cybersecurity and Crime Act 2021 — Parliament of Sierra Leone.' },
        {
          label:
            'National Payment Systems Act 2022 — Parliament of Sierra Leone (repealed and replaced the Payment Systems Act 2009).',
        },
      ],
    },
    {
      heading: 'International Partnerships & Project Documents',
      items: [
        { label: 'Sierra Leone Digital Transformation Project (SLDTP) — World Bank project page.' },
        { label: 'WARDIP2 press release, March 11 2026 — World Bank.' },
        { label: 'SIGN Foundation national blockchain infrastructure MoU — MoCTI, November 6 2025.' },
        {
          label:
            'Unlocking opportunity: how digital ID can transform lives in Sierra Leone — World Bank blog, December 9 2025.',
        },
        { label: 'Sierra Leone launches instant payment service — MoICE, February 13 2025.' },
        { label: 'National Payments Switch launch — State House, May 3 2023.' },
      ],
    },
    {
      heading: 'Comparative & Data Sources',
      items: [
        { label: 'Digital 2026: Sierra Leone — DataReportal.' },
        { label: 'Personal remittances received (current US$) — Sierra Leone — World Bank Data.' },
        { label: 'Global Findex 2021 Country Note: Sierra Leone — World Bank.' },
        { label: 'Passage of the Virtual Asset Service Providers Bill — SEC Ghana, December 29 2025.' },
        { label: 'Official Announcement of Virtual Asset Sandbox Participants — SEC Ghana, March 10 2026.' },
        { label: "Nigeria's eNaira, One Year After — IMF Working Paper 2023." },
      ],
    },
  ] as readonly ReferenceGroup[],

  glossary: [
    {
      term: 'AML/CFT',
      definition:
        'Anti-Money Laundering / Combating the Financing of Terrorism. Legal framework requiring financial institutions to identify and report suspicious transactions.',
    },
    {
      term: 'DLT',
      definition:
        'Distributed Ledger Technology. A shared, synchronised database across multiple sites. Blockchain is one type of DLT.',
    },
    {
      term: 'KYC',
      definition:
        'Know Your Customer. Identity verification before opening accounts or conducting financial transactions.',
    },
    {
      term: 'NIN',
      definition:
        "National Identification Number. Sierra Leone's unique citizen identifier, mandatory for government services.",
    },
    {
      term: 'Stablecoin',
      definition:
        'A cryptocurrency designed to maintain a stable value, typically pegged 1:1 to a fiat currency.',
    },
    {
      term: 'USSD',
      definition:
        'Unstructured Supplementary Service Data. Mobile protocol for interactive services on basic phones.',
    },
    {
      term: 'VASP',
      definition:
        'Virtual Asset Service Provider. Any entity facilitating exchange, transfer, custody, or administration of virtual assets.',
    },
  ] as readonly GlossaryEntry[],

  colophon: {
    aboutChristex:
      'A Sierra Leonean non-profit driving digital transformation, emerging technology adoption, and startup innovation. Founded in 2022, based in Freetown. Holds a seat on the National Digital Development Council.',
    closingNote:
      'A contribution to the national policy conversation. The path from political sponsorship to disciplined execution is the work that remains.',
    location: 'Christex.Foundation · Built in Freetown',
  },
} as const;
