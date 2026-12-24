import { ScrollWordReveal } from '@/design/motion';
import Link from 'next/link';
import { SiteNav } from '@/components/SiteNav';
import { Footer } from '@/components/Footer';
import { buildPageMetadata, REPORT_OG_IMAGES } from '@/lib/metadata';
import r from '@/data/reports/blockchain-readiness.json';
import {
  RouteMap,
  Contents,
  Progress,
  PilotProvider,
  Cases,
  Gaps,
  Glossary,
  Pilot,
} from './Controls';
import s from './brief.module.css';

export const metadata = buildPageMetadata({
  title: r.title,
  socialTitle: r.title + ' · Problem Bank',
  description:
    'Christex Foundation identifies 12 policy gaps and eight immediate government actions for blockchain readiness in Sierra Leone.',
  type: 'article',
  path: '/library/' + r.slug,
  image: REPORT_OG_IMAGES['blockchain-readiness'],
});

const chapters = [
  ['The question', 'From identity to payments'],
  ['Access', 'Could a wallet work without reliable internet?'],
  ['History', 'From hackathons to a national commitment'],
  ['Policy gaps', 'What stands in the way?'],
  ['Use cases', 'When does a shared record help?'],
  ['Roadmap', 'Eight steps towards a first pilot'],
  ['Decision', 'When should a pilot go ahead?'],
];
const pdf = '/blockchain-readiness.pdf';
function Chapter({ n, children }: { n: number; children: React.ReactNode }) {
  return (
    <section id={'chapter-' + n} tabIndex={-1} className={s.chapter}>
      <h2 className={n === 1 ? 'sr-only' : undefined}>{chapters[n - 1][1]}</h2>
      {children}
    </section>
  );
}
function Matrix({ headers, rows }: { headers: string[]; rows: string[][] }) {
  return (
    <table>
      <thead>
        <tr>
          {headers.map((h) => (
            <th key={h}>{h}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map(([key, ...cells]) => (
          <tr key={key}>
            <th scope="row">{key}</th>
            {cells.map((value, i) => (
              <td data-label={headers[i + 1]} key={headers[i + 1]}>
                {value}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
export default function Report() {
  return (
    <>
      <SiteNav active="library" variant="overlay" />
      <main id="main-content" className={s.brief}>
        <div className={s.cover} tabIndex={-1} id="opening">
          <svg
            className={s.weave}
            viewBox="0 0 1440 800"
            preserveAspectRatio="xMidYMid slice"
            aria-hidden="true"
          >
            {Array.from({ length: 24 }, (_, i) => (
              <path
                key={i}
                transform={'translate(' + i * 11 + ' ' + i * 6 + ')'}
                d="M-340 480 H-120 Q-92 480 -72 500 L170 742 Q190 762 220 762 H540 M940 -140 V-70 Q940 -45 960 -25 L1220 235 Q1240 255 1270 255 H1600"
              />
            ))}
          </svg>
          <div className={s.top}>
            <Link href="/library">← Library</Link>
            <a href={pdf}>April 2026 · 17 pages ↗</a>
          </div>
          <small>Christex Foundation · Sierra Leone</small>
          <h1>
            Blockchain
            <br />
            <span>Readiness Report</span>
          </h1>
          <p className="font-serif">
            Sierra Leone has a national ID system and a payment switch. What would it take to
            connect them so a family could receive money safely?
          </p>
          <div className={s.ledger}>
            {[
              ['6.4M', 'People with an ID number', 1],
              ['~21%', 'Internet penetration', 2],
              ['$300M+', 'Annual diaspora remittances', 5],
              ['12', 'Policy gaps', 4],
            ].map(([v, l, n], i) => (
              <a href={'#chapter-' + n} key={l}>
                <span>{l}</span>
                <b>{v}</b>
                <svg viewBox="0 0 44 44" aria-hidden="true">
                  {i === 1 ? (
                    <>
                      <circle cx="22" cy="22" r="18" opacity=".2" />
                      <circle
                        cx="22"
                        cy="22"
                        r="18"
                        strokeDasharray="23.75 114"
                        transform="rotate(-90 22 22)"
                      />
                    </>
                  ) : i === 0 ? (
                    <path d="M3 8H41V36H3Z M27 17H36 M27 24H36 M7 30Q14 20 22 30 M19 18A5 5 0 1 0 9 18A5 5 0 1 0 19 18" />
                  ) : i === 2 ? (
                    <path d="M3 14H39L29 4M41 30H5L15 40" />
                  ) : (
                    r.gaps.map((g, j) => (
                      <rect
                        key={j}
                        x={2 + (j % 4) * 11}
                        y={6 + Math.floor(j / 4) * 12}
                        width="6"
                        height="7"
                        fill={g[2] === 'MISSING' ? 'currentColor' : 'none'}
                      />
                    ))
                  )}
                </svg>
              </a>
            ))}
          </div>
        </div>
        <Contents titles={chapters.map((c) => c[0])} />
        <Chapter n={1}>
          <div className={s.intro + ' font-serif'}>
            <ScrollWordReveal
              segments={[
                'By December 2025, Sierra Leone had assigned ',
                { text: '6.4 million national identification numbers.', strong: true },
                ' Card issuance lagged behind. Around four in five people remained unbanked.',
              ]}
            />
            <ScrollWordReveal
              segments={[
                'Every year, Sierra Leoneans abroad send home ',
                { text: 'more than $300 million.', strong: true },
                ' A digital wallet could lower the cost of a transfer. But if the money goes missing, who helps the family recover it?',
              ]}
            />
            <ScrollWordReveal
              segments={[
                'Christex Foundation examined where blockchain could help institutions verify the same payment. For families, access comes first. ',
                { text: 'Can the person receiving it get online?', strong: true },
              ]}
            />
          </div>
          <details id="scope">
            <summary>Executive summary and scope</summary>
            <p>{r.summary}</p>
            <p>{r.caveat}</p>
            <p>{r.scope}</p>
            <p>Three in four people are under 35.</p>
          </details>
        </Chapter>
        <Chapter n={2}>
          <p>
            Mobile voice coverage reached 93%. Internet penetration stood at about 21%. Requiring a
            continuous data connection would leave many people out.
          </p>
          <Progress />
          <p>
            Design for intermittent power. Give people a way to use services offline and through SMS
            or USSD where possible.
          </p>
          <details>
            <summary>Infrastructure figures and design constraints</summary>
            <Matrix headers={['Indicator', '2018', '2025–26', 'Target']} rows={r.progress} />
            <p>{r.constraint}</p>
          </details>
          {r.foundations.map(([name, body]) => (
            <details key={name}>
              <summary>{name}</summary>
              <p>{body}</p>
            </details>
          ))}
          <p className={s.bridge}>
            Sierra Leone can build on existing investments. The fibre backbone reaches 14 of 16
            districts, and the National Payment Switch already connects payment providers. A new
            wallet would have to work with both.
          </p>
          <details>
            <summary>How existing projects support identity and payments</summary>
            <figure className={s.funds}>
              <figcaption>Digital infrastructure programmes · US dollars</figcaption>
              {r.partners
                .filter(([, v]) => v.startsWith('$'))
                .map(([name, value, focus]) => (
                  <div key={name}>
                    <span>{name}</span>
                    <span>{value}</span>
                    <meter
                      min="0"
                      max="137"
                      value={parseInt(value.slice(1))}
                      aria-label={name + ' in millions of US dollars'}
                    />
                    <small>{focus}</small>
                  </div>
                ))}
              <p>Euro funding · EU / UNCDF €352M</p>
              <p>
                Technical partners · MOSIP / IIITB and SIGN Foundation. UNICEF provides technical
                and funding support.
              </p>
            </figure>
            <p>{r.partnership}</p>
            <Matrix headers={['Partner', 'Investment', 'Focus', 'Period']} rows={r.partners} />
          </details>
        </Chapter>
        <Chapter n={3}>
          <p>
            The 2019 digital strategy proposed linking wallets to national IDs. The next six years
            changed who was building the technology and who was responsible for delivering it.
          </p>
          <ol className={s.timeline}>
            {r.history.map(([date, name, body]) => (
              <li key={name}>
                <small>{date}</small>
                <h4>{name}</h4>
                <p>{body}</p>
              </li>
            ))}
          </ol>
          <details>
            <summary>National strategy and sector priorities</summary>
            <p>{r.vision}</p>
            <div className={s.pillars}>
              {r.pillars.map(([title, body], i) => (
                <div key={title}>
                  <span>0{i + 1}</span>
                  <h3>{title}</h3>
                  {body}
                </div>
              ))}
            </div>
            <p>{r.wallets} A strategy reference alone gives no implementation mandate.</p>
            <p>{r.blueprint}</p>
            <p>
              The Medium-Term National Development Plan elevates technology to a Big Five Game
              Changer.
            </p>
            <Matrix
              headers={['Strategy', 'Year', 'Digital priority', 'Blockchain relevance']}
              rows={r.strategies}
            />
          </details>
        </Chapter>
        <div className={s.dark}>
          <Chapter n={4}>
            <div id="chapter-8">
              <p>
                As of April 2026, two bills still awaited enactment. Without data protection,
                citizens have limited recourse if someone misuses their information. Without
                electronic transactions law, the legal standing of a digital signature remains
                uncertain.
              </p>
              <Gaps />
              <details>
                <summary>Legal readiness · {r.laws.length} enacted laws</summary>
                <div className={s.laws}>
                  {r.laws.map(([name, year, what, who]) => (
                    <details key={name}>
                      <summary>
                        <span>{year}</span>
                        <span>{name}</span>
                        <span>{who}</span>
                      </summary>
                      <p>{what}</p>
                    </details>
                  ))}
                </div>
                <p>{r.ambiguity}</p>
                <p>{r.dependency}</p>
                {r.regional.map((line) => (
                  <p key={line}>{line}</p>
                ))}
              </details>
            </div>
          </Chapter>
        </div>
        <PilotProvider>
          <Chapter n={5}>
            <p>
              Consider a payment from government to a household. The recipient needs to prove who
              they are. The ministry needs to know who received the money. An auditor needs to
              verify that the same payment happened only once.
            </p>
            <Cases />
          </Chapter>
          <Chapter n={6}>
            <p>
              The report proposes a national task force to coordinate the work. Its first technical
              priority would be to build on the identity register. Wallets and payment integration
              would follow.
            </p>
            <figure className={s.org}>
              <figcaption>Proposed responsibilities</figcaption>
              <ol>
                {[
                  ['National Digital Development Council', 'Oversees the programme'],
                  ['MoCTI Secretariat', 'Receives task force reports for the Council'],
                  [
                    'Blockchain Task Force',
                    'Coordinates delivery with the civil registration authority',
                  ],
                ].map(([name, role]) => (
                  <li key={name}>
                    {name}
                    <p>{role}</p>
                  </li>
                ))}
              </ol>
            </figure>
            <details>
              <summary>Institutional responsibilities</summary>
              <Matrix
                headers={['Institution', 'Role in digital governance']}
                rows={r.institutions}
              />
            </details>

            <div className={s.route}>
              <RouteMap />
              <ol className={s.road}>
                {[
                  'Complete the legal foundations',
                  'Assign responsibility and build on identity',
                  'Set the conditions for pilots',
                ].map((phase, i) => (
                  <li key={phase}>
                    <span>Phase {i + 1}</span>
                    <h4>{phase}</h4>
                    {r.actions.slice(i * 3, i * 3 + 3).map(([title, why], j) => (
                      <details id={'action-' + (i * 3 + j + 1)} key={title}>
                        <summary>
                          <span>0{i * 3 + j + 1}</span>
                          {title}
                        </summary>
                        <p>{why}</p>
                      </details>
                    ))}
                  </li>
                ))}
              </ol>
            </div>
          </Chapter>
          <Chapter n={7}>
            <p>
              Before committing public money, a team needs to document six decisions. Choose a
              proposal and check what the team can already demonstrate.
            </p>
            <div id="pilot">
              <Pilot />
            </div>
          </Chapter>
        </PilotProvider>
        <div className={s.archive}>
          <details id="chapter-11">
            <summary>Sources and references</summary>
            {r.references.map((group, i) => (
              <div key={i}>
                <h3>
                  {
                    [
                      'National strategy documents',
                      'Legislation',
                      'International partnerships and projects',
                      'Comparative and data sources',
                    ][i]
                  }
                </h3>
                <ul>
                  {group.map((ref) => {
                    const [title, url] = ref.split(/ (?=(?:mocti|moped)\.gov\.sl\/)/);
                    return (
                      <li key={ref}>{url ? <a href={'https://' + url}>{title}</a> : title}</li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </details>
          <div id="chapter-12">
            <Glossary />
          </div>
        </div>
        <div className={s.end}>
          <aside>
            <small>A note on public safeguards</small>
            <p className="font-serif">
              A family receiving money needs to know who can see their information and who will help
              if a transfer fails. Before a pilot begins, its owners should agree on what success
              looks like, what counts as failure and when to stop.
            </p>
          </aside>
          <div className={s.colophon}>
            <div>
              <small>Source and scope</small>
              <p className="font-serif">
                Based on the{' '}
                <a href={pdf}>Sierra Leone Blockchain Readiness &amp; Policy Gap Assessment</a>,
                prepared by Christex Foundation in April 2026. The assessment reviews national
                strategies, laws, institutions and digital infrastructure. Policy classifications
                reflect that date.
              </p>
            </div>
            <div>
              <small>Government action brief</small>
              <p className="font-serif">
                Prepared by <strong>Christex Foundation</strong>
                <br />
                April 2026
              </p>
              <small>Christex Foundation · Built in Freetown</small>
            </div>
          </div>
          <div className={s.links}>
            <Link href="/library">← Library</Link>
            <a href={pdf}>Original PDF ↗</a>
            <a href="#opening">Back to top ↑</a>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
