import Link from 'next/link';
import { SiteNav } from '@/components/SiteNav';
import { Footer } from '@/components/Footer';
import { buildPageMetadata, REPORT_OG_IMAGES } from '@/lib/metadata';
import r from '@/data/reports/blockchain-readiness.json';
import { Contents, Gaps, Glossary, Pilot } from './Controls';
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
  ['Summary', '3', 'Preparation can begin. Pilots need safeguards.'],
  ['Foundations', '4–5', 'Who can use the infrastructure?'],
  ['Strategy', '6–7', 'Where blockchain fits'],
  ['Law', '8', 'Which rules already apply?'],
  ['Institutions', '9', 'Who owns delivery?'],
  ['Partnerships', '10', 'What is already funded?'],
  ['History', '11', 'From hackathons to government action'],
  ['Policy gaps', '12–13', '12 gaps blocking execution'],
  ['Use cases', '14', 'Where a shared record helps'],
  ['Actions', '15', 'Eight actions before a pilot'],
  ['References', '16', 'Documents and sources'],
  ['Glossary', '17', 'Glossary'],
];
const pdf = '/blockchain-readiness.pdf';
function Chapter({ n, children }: { n: number; children: React.ReactNode }) {
  const [title, pages, heading] = chapters[n - 1];
  return (
    <section id={'chapter-' + n} tabIndex={-1} className={s.chapter}>
      <div className={s.meta}>
        <span>
          {String(n).padStart(2, '0')} / 12 · {title}
        </span>
        <a href={pdf + '#page=' + pages.split('–')[0]}>PDF p. {pages}</a>
      </div>
      <h2>{heading}</h2>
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
          <div className={s.label}>Sierra Leone · Government action brief</div>
          <h1 aria-label={r.title}>
            Blockchain readiness
            <br />
            <em>&amp; policy gaps.</em>
          </h1>
          <p>
            Build on national digital identity first. Connect wallets to existing payment systems
            next. Before any pilot, settle the legal basis and decide when to stop.
          </p>
          <div className={s.byline}>Christex Foundation · April 2026</div>
          <div className={s.links}>
            <a href={pdf}>Original PDF</a>
            <a href="#scope">Scope</a>
            <a href="#chapter-11">Sources</a>
          </div>
          <div className={s.figures}>
            {[
              ['12', 'Policy gaps', 8],
              ['4', 'Priority use cases', 9],
              ['8', 'Government actions', 10],
            ].map(([value, name, n]) => (
              <a key={name} href={'#chapter-' + n}>
                <strong>{value}</strong>
                {name}
              </a>
            ))}
          </div>
        </div>
        <Contents titles={chapters.map((c) => c[0])} />
        <Chapter n={1}>
          <p>{r.summary}</p>
          <p>{r.caveat}</p>
          <aside id="scope">
            <h3>Scope of the assessment</h3>
            <p>{r.scope}</p>
          </aside>
          <div className={s.metrics}>
            {[
              [
                '6.4M',
                'people assigned a national ID number by December 2025. Card issuance lagged.',
              ],
              ['~80%', 'of the population unbanked. Mobile money dominates.'],
              ['$300M+', 'in annual diaspora remittances through often costly channels.'],
              ['75%', 'of the population under 35.'],
            ].map(([number, note]) => (
              <div key={number}>
                <strong>{number}</strong>
                {note}
              </div>
            ))}
          </div>
        </Chapter>
        <Chapter n={2}>
          <p>
            Mobile voice coverage reached 93%. Internet penetration stood at about 21%. A service
            that requires continuous internet access would leave many people out.
          </p>
          <figure>
            <figcaption>Coverage and access · 2018 to 2025–26</figcaption>
            {r.progress.slice(0, 2).map(([name, base, now, target], i) => (
              <div key={name}>
                <h3>{name}</h3>
                {[base, now].map((value, j) => (
                  <div className={s.bar} key={value}>
                    <span>{j ? '2025–26' : '2018'}</span>
                    <i>
                      <b
                        style={{
                          width:
                            [
                              [13, 21],
                              [79, 93],
                            ][i][j] + '%',
                        }}
                      />
                    </i>
                    <span>{value.split(' ')[0]}</span>
                  </div>
                ))}
                {!i && <small>About 1.85 million unique users in 2025–26 · Target {target}</small>}
              </div>
            ))}
            <small>
              World Bank · MTNDP 2024–2030 · State House · DataReportal 2026 · NCRA/MOSIP · p. 5
            </small>
          </figure>
          <Matrix headers={['Indicator', '2018', '2025–26', 'Target']} rows={r.progress.slice(2)} />
          <aside>
            <h3>Design for intermittent power</h3>
            <p>{r.constraint}</p>
          </aside>
          {r.foundations.map(([name, body]) => (
            <details key={name}>
              <summary>{name}</summary>
              <p>{body}</p>
            </details>
          ))}
        </Chapter>
        <Chapter n={3}>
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
        </Chapter>
        <Chapter n={4}>
          <p>{r.ambiguity}</p>
          <Matrix
            headers={['Enacted law', 'Year', 'Key provisions', 'Implementing body']}
            rows={r.laws}
          />
          <h3>Regional and continental obligations</h3>
          {r.regional.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </Chapter>
        <Chapter n={5}>
          <p>
            Sierra Leone needs a clearer division of responsibility for policy, infrastructure,
            supervision, enforcement and pilot ownership.
          </p>
          <Matrix headers={['Institution', 'Role in digital governance']} rows={r.institutions} />
        </Chapter>
        <Chapter n={6}>
          <p>{r.partnership}</p>
          <Matrix headers={['Partner', 'Investment', 'Focus', 'Period']} rows={r.partners} />
        </Chapter>
        <Chapter n={7}>
          {r.history.map(([date, name, body]) => (
            <div className={s.event} key={name}>
              <span>{date}</span>
              <div>
                <h3>{name}</h3>
                <p>{body}</p>
              </div>
            </div>
          ))}
        </Chapter>
        <Chapter n={8}>
          <p>{r.dependency}</p>
          <Gaps />
        </Chapter>
        <Chapter n={9}>
          <p>
            Blockchain is most defensible where multiple institutions need a shared record, trust
            between actors is weak, and verification crosses organisational boundaries.
          </p>
          {r.cases.map(([area, name, benefit, blocker], i) => (
            <div className={s.use} key={area}>
              <div className={s.label}>
                0{i + 1} · {area}
              </div>
              <h3>{name}</h3>
              <p>{benefit}</p>
              <p>
                <b>What stands in the way</b> {blocker}
              </p>
            </div>
          ))}
          <a href="#pilot">Check a use case against the pilot conditions ↓</a>
        </Chapter>
        <Chapter n={10}>
          {r.actions.map(([action, why], i) => (
            <div key={action} id={'action-' + (i + 1)}>
              {[0, 3, 6].includes(i) && (
                <div className={s.phase}>
                  {
                    [
                      'I · Complete the legal foundations',
                      'II · Assign responsibility for delivery',
                      'III · Set conditions for pilots',
                    ][i / 3]
                  }
                </div>
              )}
              <div className={s.action}>
                <span>0{i + 1}</span>
                <div>
                  <h3>{action}</h3>
                  <p>{why}</p>
                </div>
              </div>
            </div>
          ))}
          <div id="pilot">
            <Pilot />
          </div>
          <aside>
            <h3>When to stop</h3>
            <p>
              A pilot that cannot define success, failure and shutdown conditions in advance should
              not begin.
            </p>
          </aside>
        </Chapter>
        <Chapter n={11}>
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
                  return <li key={ref}>{url ? <a href={'https://' + url}>{title}</a> : title}</li>;
                })}
              </ul>
            </div>
          ))}
        </Chapter>
        <Chapter n={12}>
          <Glossary />
        </Chapter>
        <div className={s.end}>
          <div className={s.label}>Christex Foundation · Freetown</div>
          <h2>From sponsorship to execution.</h2>
          <p>{r.closing}</p>
          <p>
            Christex Foundation is a Sierra Leonean non-profit founded in 2022. It holds a seat on
            the National Digital Development Council.
          </p>
          <div className={s.links}>
            <Link href="/library">← Library</Link>
            <a href={pdf}>Original PDF</a>
            <a href="#opening">Top ↑</a>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
