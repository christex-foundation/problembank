import type { SectorUseCase } from '@/data/reports/digital-identity';

function FarmerPlot({ count, label }: { count: number; label: string }) {
  return (
    <div>
      <svg viewBox="0 0 200 100" aria-hidden="true">
        {Array.from({ length: 100 }, (_, i) => (
          <path key={i} transform={'translate(' + (i % 20 * 10) + ' ' + Math.floor(i / 20) * 20 + ')'}
            d="M0 0h8v18H0z" fill={i < count ? 'currentColor' : 'var(--line)'} />
        ))}
      </svg>
      <span>{count}%</span> {label}
    </div>
  );
}

export function SectorStories({ sectors }: { sectors: readonly SectorUseCase[] }) {
  const [benefits, farming, banking] = sectors;
  return (
    <>
      <div className="sector" id="benefits">
        <h3>Social protection</h3>
        <p>For a family receiving cash support, the switch to mobile payments introduced a new obstacle. How could someone open an account without an ID card? More than 600,000 people living in extreme poverty had received regular cash transfers. During the pandemic the government expanded the programme to reach another 75,000 households with informal workers.</p>
        <figure>
          <svg className="transfer" viewBox="0 0 600 80" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M134 40H266M334 40H466" strokeDasharray="5 5" />
            <path d="m256 32 10 8-10 8m200-16 10 8-10 8" />
            <rect x="78" y="12" width="44" height="56" rx="3" />
            <path d="M86 26h28M86 38h28M86 50h16" />
            <rect x="281" y="7" width="38" height="66" rx="6" />
            <path d="M282 55h36m-22 9h8" />
            <path stroke="var(--rust)" d="m290 33 7 7 13-15" />
            <rect x="470" y="21" width="60" height="38" rx="4" />
            <path d="M477 59v7h59V28h-6" />
            <circle cx="500" cy="40" r="11" />
          </svg>
          <ol className="flow">
            <li>Register for support<p>Volunteers collected personal details on paper. Most programmes offered no way for people to enrol themselves online.</p></li>
            <li>Open an account<p>Mobile operators asked for an ID number. Few recipients had a card, and families told researchers the fee was a barrier.</p></li>
            <li>Receive the transfer<p>The National Commission for Social Action often asked operators to waive their usual checks so beneficiaries could open an account.</p></li>
          </ol>
        </figure>
        <p>Eligibility also changes over time. With fewer than 13% of deaths registered, staff could struggle to tell when a payment should stop or go to another family member. {benefits.momentum}</p>
      </div>
      <div className="sector" id="agriculture">
        <h3>Agriculture</h3>
        <p>{farming.lede}</p>
        <figure>
          <figcaption>Two findings from the same group of 50,000 farmers · 2024 pilot</figcaption>
          <div className="plots">
            <FarmerPlot count={30} label="had a national ID number" />
            <FarmerPlot count={60} label="had no phone number" />
          </div>
          <p className="annotation">Each mark represents 1% of the pilot group. A farmer could appear in both groups.</p>
        </figure>
        <p>A separate trial of electronic vouchers for supplies reached over 90,000 farmers. A code sent to a phone let a farmer redeem a voucher. Several farmers could share a phone, so the same number could appear more than once.</p>
        <p>{farming.momentum} A reliable link between each farmer and their plot could help the ministry check subsidy eligibility and send advice about growing conditions for that particular location.</p>
      </div>
      <div className="sector" id="finance">
        <h3>Financial services</h3>
        <p>{banking.lede} The authors estimated that three million of Sierra Leone’s 8.8 million people had access to financial services. Only 23% had ever made a digital payment.</p>
        <figure>
          <div className="branches">
            <div>
              <h4>Without a number</h4>
              <p>Customers could use a voter ID to open a basic mobile money account. About 40% of customers signed up at this level. They had to keep transactions under the Tier 1 limits.</p>
            </div>
            <div>
              <h4>With a number</h4>
              <p>For higher limits, an operator also asked for a date of birth and physical address. The national instant payment service required a NIN to link multiple accounts to one alias.</p>
            </div>
          </div>
        </figure>
        <p>{banking.bottlenecks[2].challenge} That matters when the person receiving a code uses it to prove they own an account. The authors recommend choosing the strength of each check according to the risk of the transaction.</p>
      </div>
    </>
  );
}
