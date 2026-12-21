import { body, display } from '@/app/library/digital-identity/fonts';
import { IdHeadlineLedger } from '@/components/reports/digital-identity/IdHeadlineLedger';
import { digitalIdentityReport } from '@/data/reports/digital-identity';
import './DigitalIdentityShelfPreview.css';

export function DigitalIdentityShelfPreview() {
  return (
    <div className={`${display.variable} ${body.className} id4d-preview`}>
      <IdHeadlineLedger items={digitalIdentityReport.headline} />
    </div>
  );
}
