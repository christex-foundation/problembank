'use client';

import { StippleCanvas } from '@/components/reports/ai-readiness/StippleCanvas';
import { mapDots } from '@/components/reports/ai-readiness/stipple';
import '@/app/library/ai-readiness-diagnostic/readiness.css';

export function AiReadinessShelfPreview() {
  return (
    <div className="ready-shell ready-shelf">
      <p className="ready-shelf-lead">
        AI adoption is limited in Sierra Leone, but interest is growing.
      </p>
      <StippleCanvas
        dots={(width, height) => mapDots(width, height, 1800)}
        label="Stippled map of Sierra Leone for the AI Readiness Diagnostic."
      />
      <p className="ready-caption">World Bank · Ministry of Communication, Technology and Innovation · 2026</p>
    </div>
  );
}
