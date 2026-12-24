import type { Sector, UrgencyKey } from '@/lib/enums';

export interface UpcomingReport {
  id: string;
  title: string;
  summary: string;
  sector: Sector;
  urgency: UrgencyKey;
  source: string;
}

// All announced reports are published; no upcoming reports are accepting alerts yet.
export const UPCOMING_REPORTS: UpcomingReport[] = [];
