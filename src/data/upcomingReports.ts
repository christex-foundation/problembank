import type { Sector, UrgencyKey } from '@/lib/enums';

interface UpcomingReport {
  id: string;
  title: string;
  summary: string;
  sector: Sector;
  urgency: UrgencyKey;
  source: string;
}

export const UPCOMING_REPORTS: UpcomingReport[] = [
  {
    id: 'ai-readiness-diagnostic',
    title: 'AI Readiness Diagnostic',
    summary:
      'Where Sierra Leone stands on AI adoption and what needs to change to put it to work.',
    sector: 'Infrastructure',
    urgency: 'critical',
    source: 'World Bank',
  },
  {
    id: 'sierra-leone-fintech-ecosystem',
    title: 'State of the Sierra Leone Fintech Ecosystem Report',
    summary:
      'A snapshot of Sierra Leone’s fintech sector — the products, payment rails, and barriers shaping digital financial services.',
    sector: 'Finance',
    urgency: 'high',
    source: 'Christex research',
  },
];
