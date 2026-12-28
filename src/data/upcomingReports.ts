import type { Sector, UrgencyKey } from '@/lib/enums';

interface UpcomingReport {
  id: string;
  title: string;
  summary: string;
  sector: Sector;
  urgency: UrgencyKey;
  source: string;
}

export const UPCOMING_REPORTS: UpcomingReport[] = [];
