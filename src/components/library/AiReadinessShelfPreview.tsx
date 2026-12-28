'use client';

import { StippleCanvas } from '@/components/reports/ai-readiness/StippleCanvas';
import { mapDots } from '@/components/reports/ai-readiness/stipple';
import '@/app/library/ai-readiness-diagnostic/readiness.css';

export function AiReadinessShelfPreview() {
  return (
    <div className="ready-shell ready-shelf">
      <p className="ready-shelf-lead">
        4G covers about 82 percent of the population. Only 25 percent use the internet.
      </p>
      <StippleCanvas
        dots={(width, height) => mapDots(width, height, 1800)}
        label="Stippled map of Sierra Leone for the AI Readiness Diagnostic."
      />
      <p className="ready-caption">World Bank · MoCTI · 2026 · Extended executive summary</p>
    </div>
  );
}
