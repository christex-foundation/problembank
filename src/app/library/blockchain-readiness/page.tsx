import Link from 'next/link';
import { SiteNav } from '@/components/SiteNav';
import { Footer } from '@/components/Footer';
import { buildPageMetadata, REPORT_OG_IMAGES } from '@/lib/metadata';
import r from '@/data/reports/blockchain-readiness.json';
import { Contents, Progress, PilotProvider, Cases, Gaps, Glossary, Pilot } from './Controls';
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
  ['Why now?', '3', 'What would a digital identity let people do?'],
  ['Foundations', '4–5', 'Who can use the infrastructure?'],
  ['History', '6–7, 11', 'How did blockchain become a national priority?'],
  ['Policy gaps', '8, 12–13', 'What stands in the way?'],
  ['Use cases', '14', 'Where would a shared record help?'],
  ['Actions', '9, 15', 'What should government do first?'],
  ['Pilot review', '15', 'Is a pilot ready to begin?'],
];
const pdf = '/blockchain-readiness.pdf';
function Chapter({ n, children }: { n: number; children: React.ReactNode }) {
  const [title, pages, heading] = chapters[n - 1];
  return (
    <section id={'chapter-' + n} tabIndex={-1} className={s.chapter}>
      <div className={s.meta}>
        <span>
          {String(n).padStart(2, '0')} / 07 · {title}
        </span>
        <a href={pdf + '#page=' + pages.split(/[,–]/)[0]}>PDF p. {pages}</a>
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
          <div className={s.title}>
            <span className={s.label}>Sierra Leone · Government action brief</span>
            <h1 aria-label={r.title}>
              Blockchain
              <br />
              readiness,
              <br />
              <em>
                and the gaps
                <br />
                blocking execution.
              </em>
            </h1>
            <p>
              Millions of people have an ID number. Can they use it to prove who they are, receive a
              payment or send money home?
            </p>
            <div className={s.links}>
              <a href={pdf}>Original PDF ↗</a>
              <a href="#chapter-11">Sources</a>
              <a href="#chapter-12">Glossary</a>
            </div>
          </div>
          <a className={s.poster} href="#chapter-8">
            <span>12</span> Policy gaps
            <div aria-hidden="true">
              {r.gaps.map(([name, , status]) => (
                <i key={name} data-kind={status} />
              ))}
            </div>
            <small>7 missing · 5 partial ↓</small>
          </a>
          <div className={s.credit}>
            Christex Foundation <small>April 2026</small>
          </div>
        </div>
        <Contents titles={chapters.map((c) => c[0])} />
        <Chapter n={1}>
          <p>
            By December 2025, Sierra Leone had assigned 6.4 million national identification numbers.
            Yet card issuance lagged, and around four in five people remained unbanked.
          </p>
          <div className={s.metrics}>
            {[
              ['6.4M', 'People with an ID number'],
              ['~21%', 'Internet penetration'],
              ['$300M+', 'Annual diaspora remittances'],
            ].map(([v, l]) => (
              <div key={l}>
                <span>{v}</span>
                {l}
              </div>
            ))}
          </div>
          <p>
            For families receiving money from abroad, a cheaper transfer could make a difference.
            But who protects the recipient if a wallet fails? And how does someone without reliable
            internet claim a payment?
          </p>
          <blockquote>
            Start with identity. Connect wallets to existing payments next. Set the rules before a
            pilot begins.
          </blockquote>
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
          <h3>Who is funding the digital foundations?</h3>
          <p>
            Existing projects already support broadband, payments and identity. The SIGN Foundation
            agreement addresses blockchain infrastructure directly.
          </p>
          <figure className={s.funds}>
            <figcaption>
              Digital investments · <a href={pdf + '#page=10'}>PDF p. 10</a>
            </figcaption>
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
              Technical partners · MOSIP / IIITB and SIGN Foundation. UNICEF provides technical and
              funding support.
            </p>
          </figure>
          <details>
            <summary>Partnerships, project dates and funding</summary>
            <p>{r.partnership}</p>
            <Matrix headers={['Partner', 'Investment', 'Focus', 'Period']} rows={r.partners} />
          </details>
        </Chapter>
        <Chapter n={3}>
          <p>
            The National Innovation and Digital Strategy linked digital wallets to national identity
            in 2019. Local developers then began building skills through hackathons. By 2025,
            government had made blockchain a strategic priority.
          </p>
          <ol className={s.timeline}>
            {r.history.map(([date, name, body]) => (
              <li key={name}>
                <small>{date}</small>
                <details>
                  <summary>{name}</summary>
                  <p>{body}</p>
                </details>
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
            </div>
          </Chapter>
        </div>
        <div className={s.archive}>
          <h3>Which laws already apply?</h3>
          <p>
            Existing laws cover banking, payments and communications. The assessment found no
            specific provisions for digital asset custody or cryptocurrency exchanges.
          </p>
          <details>
            <summary>Legal readiness · {r.laws.length} enacted laws</summary>
            <a href={pdf + '#page=8'}>Laws and implementing bodies · PDF p. 8</a>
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
        <PilotProvider>
          <Chapter n={5}>
            <p>
              A shared ledger is most useful when several organisations need to verify the same
              record and cannot rely on one another’s records alone.
            </p>
            <Cases />
          </Chapter>
          <Chapter n={6}>
            <p>
              The assessment proposes a task force under the National Digital Development Council.
              It would report through the Ministry’s secretariat and work with the civil
              registration authority on credentials.
            </p>
            <figure className={s.org}>
              <figcaption>Proposed oversight and delivery</figcaption>
              <div>National Digital Development Council</div>
              <span>MoCTI Secretariat</span>
              <div>Digital Assets &amp; Blockchain Task Force</div>
              <span>Identity integration with NCRA</span>
            </figure>
            <details>
              <summary>Institutional responsibilities</summary>
              <Matrix
                headers={['Institution', 'Role in digital governance']}
                rows={r.institutions}
              />
            </details>
            <h3>Eight actions in three phases</h3>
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
                        0{i * 3 + j + 1} · {title}
                      </summary>
                      <p>{why}</p>
                    </details>
                  ))}
                </li>
              ))}
            </ol>
          </Chapter>
          <Chapter n={7}>
            <blockquote>
              Preparation can begin. A pilot should wait until its owners can describe success,
              failure and when to stop.
            </blockquote>
            <div id="pilot">
              <Pilot />
            </div>
          </Chapter>
        </PilotProvider>
        <div className={s.archive}>
          <details id="chapter-11">
            <summary>References · PDF p. 16</summary>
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

            <a href={pdf + '#page=16'}>View references in the PDF</a>
          </details>
          <div id="chapter-12">
            <h3>Glossary</h3>
            <Glossary />
            <a href={pdf + '#page=17'}>View glossary in the PDF</a>
          </div>
        </div>
        <div className={s.end}>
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
