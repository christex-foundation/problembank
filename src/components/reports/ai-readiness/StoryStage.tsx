'use client';

import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { aiReadinessReport, COUNTRIES } from '@/data/reports/ai-readiness-diagnostic';
import { DotField, StaticScene, type SceneLabel } from './DotField';
import { composeClose, loadScene, sceneLabel, SCENE_IDS, type PreparedScene, type SceneId } from './sceneKit';
import { usePrefersReducedMotion } from './usePrefersReducedMotion';

type Beat = {
  id: string;
  section: string;
  scene: SceneId;
  step: number;
  kicker: string;
  title: string;
  body: string;
  note?: string;
  extra?: ReactNode;
};

const report = aiReadinessReport;

const BEATS: Beat[] = [
  {
    id: 'lead',
    section: 'opening',
    scene: '01-opening-stakeholders',
    step: 0,
    kicker: 'World Bank · Ministry of Communications · 2026',
    title: '4G reaches most of Sierra Leone. Daily internet use does not.',
    body: 'Coverage is already wide. The diagnostic asks what still keeps people offline, and what the country needs before AI tools can be used safely.',
    note: 'World Bank, 2026.',
  },
  {
    id: 'map',
    section: 'opening',
    scene: '01-opening-stakeholders',
    step: 1,
    kicker: 'The country',
    title: 'The finding belongs to the whole country.',
    body: 'Government, telecoms and energy, universities, the private sector and civil society, and development partners all have a stake in this gap.',
  },
  {
    id: 'crowd',
    section: 'gap',
    scene: '02-usage-gap',
    step: 0,
    kicker: 'Usage',
    title: 'Coverage, power, and use are three different figures.',
    body: 'About 82 percent of the population has at least 4G coverage, 36 percent has electricity, and 25 percent uses the internet.',
  },
  {
    id: 'coverage',
    section: 'gap',
    scene: '02-usage-gap',
    step: 1,
    kicker: 'Coverage',
    title: '4G covers about 82 percent of the population.',
    body: 'At least 4G covers about 82 percent of the population. About 18 percent of the population remains outside 4G coverage.',
    note: 'World Bank, 2026.',
  },
  {
    id: 'power',
    section: 'gap',
    scene: '02-usage-gap',
    step: 2,
    kicker: 'Power',
    title: 'Electricity reaches 36 percent of the population.',
    body: 'Only 36 percent of the population has access to electricity. Towers, phones, and computers all depend on it.',
  },
  {
    id: 'use',
    section: 'gap',
    scene: '02-usage-gap',
    step: 3,
    kicker: 'Use',
    title: 'Internet use is about 25 percent.',
    body: 'About 3.29 million adults live within coverage and still do not use the internet. Device and data cost, unreliable service, and missing power all sit in that gap.',
  },
  {
    id: 'responsible',
    section: 'framework',
    scene: '03-foundations',
    step: 0,
    kicker: 'Foundations',
    title: 'Responsible AI is the floor.',
    body: 'A Data Governance Strategy, a Data Protection Bill, and digital governance legislation have been drafted. None is enacted yet.',
  },
  {
    id: 'context',
    section: 'framework',
    scene: '03-foundations',
    step: 1,
    kicker: 'Context',
    title: 'Local data is still thin.',
    body: 'The statistical score rose from 46 in 2016 to 60 in 2024. Open-data openness is 43, below the regional average of 56.',
    note: 'World Bank, 2026.',
  },
  {
    id: 'connectivity',
    section: 'framework',
    scene: '03-foundations',
    step: 2,
    kicker: 'Connectivity',
    title: 'Coverage is wide. Reliable power is not.',
    body: 'Connectivity here includes sustainable energy, not only the radio signal. Daily use still lags the coverage already in place.',
  },
  {
    id: 'compute',
    section: 'framework',
    scene: '03-foundations',
    step: 3,
    kicker: 'Compute',
    title: 'Local compute is scarce.',
    body: 'Sierra Leone has 11 secure internet servers per million people, no domestic hyperscale cloud, and no known high-performance computing facility.',
  },
  {
    id: 'competency',
    section: 'framework',
    scene: '03-foundations',
    step: 4,
    kicker: 'Competency',
    title: 'The skills pipeline is narrow.',
    body: 'University ICT programs still lean toward hardware and networking. About three-quarters of the population is under 35.',
  },
  {
    id: 'internet',
    section: 'peers',
    scene: '04a-peers-internet',
    step: 1,
    kicker: 'Peers',
    title: 'Internet use trails the peer figures.',
    body: 'About 25 percent of people in Sierra Leone use the internet, against 34 percent in Benin, 72 percent in Ghana, 41 percent across Africa West and Central, and 92 percent in high-income countries.',
    note: 'World Bank, 2026. Table 1.1.',
  },
  {
    id: 'servers',
    section: 'peers',
    scene: '04b-peers-servers',
    step: 0,
    kicker: 'Servers',
    title: 'Secure servers are scarce.',
    body: 'Sierra Leone has 11 secure internet servers per million people. Benin has 20, Ghana 49, and Africa West and Central 64. High-income countries have 87,824.',
    note: 'World Bank, 2026. Table 1.1.',
  },
  {
    id: 'papers',
    section: 'peers',
    scene: '04c-peers-papers',
    step: 0,
    kicker: 'Papers',
    title: 'Published research is thin.',
    body: 'From 2000 to 2024, Sierra Leone published 22 AI research papers, Benin 128, and Ghana 973. Africa West and Central published 7,171, and high-income countries 1.25 million.',
    note: 'World Bank, 2026. Table 1.1, 2000–2024.',
  },
  {
    id: 'adopt',
    section: 'pathways',
    scene: '05-pathways',
    step: 0,
    kicker: 'Pathways',
    title: 'Adopt what already works.',
    body: 'The first move is to use tools that already exist. That mainly needs basic connectivity, a device, and foundational digital skills.',
  },
  {
    id: 'adapt',
    section: 'pathways',
    scene: '05-pathways',
    step: 1,
    kicker: 'Adapt',
    title: 'Then fit tools to this place.',
    body: 'As the foundations strengthen, existing models can be fitted to local contexts, languages, or uses.',
  },
  {
    id: 'advance',
    section: 'pathways',
    scene: '05-pathways',
    step: 2,
    kicker: 'Advance',
    title: 'Training large models from scratch stays out of reach.',
    body: 'Training large models from scratch, and the frontier research around that, is currently feasible in only a small number of countries.',
  },
  {
    id: 'nuru',
    section: 'usecases',
    scene: '06a-usecase-farmer',
    step: 0,
    kicker: 'Agriculture',
    title: 'A leaf photo can diagnose crop disease.',
    body: 'PlantVillage Nuru reads crop disease and pest symptoms from a leaf photo. The core diagnosis can run offline, and the tool covers cassava and other crops.',
    note: 'PlantVillage Nuru, Kenya and Tanzania.',
  },
  {
    id: 'nuru-phone',
    section: 'usecases',
    scene: '06a-usecase-farmer',
    step: 1,
    kicker: 'Agriculture',
    title: 'The diagnosis can happen offline.',
    body: 'Core diagnosis needs no internet or data plan at the point of use.',
  },
  {
    id: 'nuru-scan',
    section: 'usecases',
    scene: '06a-usecase-farmer',
    step: 2,
    kicker: 'Agriculture',
    title: 'A leaf photo can show disease or pests.',
    body: 'Nuru identifies crop disease and pest symptoms from a leaf image.',
  },
  {
    id: 'chile',
    section: 'usecases',
    scene: '06b-usecase-procurement',
    step: 0,
    kicker: 'Government',
    title: 'Published contracts can be watched.',
    body: 'Chile’s procurement observatory monitors published processes on Mercado Público.',
    note: 'ChileCompra Observatory.',
  },
  {
    id: 'chile-desk',
    section: 'usecases',
    scene: '06b-usecase-procurement',
    step: 1,
    kicker: 'Government',
    title: 'Published processes can be checked.',
    body: 'The observatory applies business rules to those published processes. Language-model pilots came later.',
  },
  {
    id: 'chile-flag',
    section: 'usecases',
    scene: '06b-usecase-procurement',
    step: 2,
    kicker: 'Government',
    title: 'One record can be flagged for a closer look.',
    body: 'In 2023, 36.6 percent of about 4,000 monitored processes were flagged for correction or investigation. Those results came before the later language-model pilots.',
  },
  {
    id: 'mbaza',
    section: 'usecases',
    scene: '06c-usecase-health',
    step: 0,
    kicker: 'Health',
    title: 'Community health workers can ask clinical questions.',
    body: 'RBC-Mbaza lets community health workers ask clinical questions by text or voice.',
    note: 'RBC-Mbaza, Rwanda.',
  },
  {
    id: 'mbaza-phone',
    section: 'usecases',
    scene: '06c-usecase-health',
    step: 1,
    kicker: 'Health',
    title: 'Questions can be asked by text or voice.',
    body: 'The tool is a reference for the health worker. It does not replace clinical judgement.',
  },
  {
    id: 'mbaza-answer',
    section: 'usecases',
    scene: '06c-usecase-health',
    step: 2,
    kicker: 'Health',
    title: 'The reply is advice for the health worker.',
    body: 'A deployment evaluation analysed 3,000 questions. Evidence that this kind of support improves frontline care remains limited.',
  },
  {
    id: 'short',
    section: 'roadmap',
    scene: '07-roadmap',
    step: 0,
    kicker: 'Roadmap',
    title: 'Start with the work that can begin now.',
    body: 'Set the data-governance frame, pilot a small data exchange, treat device and data cost as a strategy pillar, and give government a home for AI skills.',
  },
  {
    id: 'medium',
    section: 'roadmap',
    scene: '07-roadmap',
    step: 1,
    kicker: 'Next',
    title: 'Then pass the laws and widen the skills.',
    body: 'Pass the Data Protection Bill, align digital plans with electrification, and launch a national AI literacy program.',
  },
  {
    id: 'long',
    section: 'roadmap',
    scene: '07-roadmap',
    step: 2,
    kicker: 'Later',
    title: 'Research capacity takes longer.',
    body: 'Train instructors, close governance gaps found in the stocktaking, and build a nationally coordinated applied research capacity.',
  },
  {
    id: 'close',
    section: 'method',
    scene: '01-opening-stakeholders',
    step: 1,
    kicker: 'Close',
    title: 'The same country, still waiting on use.',
    body: 'Coverage is still ahead of use, and the foundations still decide what AI can do here.',
    note: 'World Bank, 2026.',
  },
  {
    id: 'close-use',
    section: 'method',
    scene: '02-usage-gap',
    step: 3,
    kicker: 'Close',
    title: 'Coverage is still ahead of internet use.',
    body: 'About 82 percent of the population has at least 4G coverage. About 25 percent uses the internet.',
  },
];

function labelsFor(item: Beat): SceneLabel[] {
  if (item.scene === '01-opening-stakeholders' && item.step > 0) {
    return [
      { text: 'Ministry of Communications and government', x: 0.04, y: 0.42 },
      { text: 'Telecoms and energy', x: 0.74, y: 0.42 },
      { text: 'Universities and research', x: 0.05, y: 0.94 },
      { text: 'Private sector and civil society', x: 0.7, y: 0.94 },
      { text: 'Development partners', x: 0.62, y: 0.86 },
    ];
  }
  if (item.scene === '02-usage-gap' && item.step === 1) return [{ text: '82 covered by 4G', x: 0.72, y: 0.18, tone: 'sage' }];
  if (item.scene === '02-usage-gap' && item.step === 2) return [{ text: '36 with electricity', x: 0.08, y: 0.22, tone: 'brass' }];
  if (item.id === 'close-use') {
    return [
      { text: '25 online', x: 0.74, y: 0.62, tone: 'oxblood' },
    ];
  }
  if (item.scene === '02-usage-gap' && item.step === 3) return [{ text: '25 online', x: 0.62, y: 0.16, tone: 'oxblood' }];
  if (item.scene === '04a-peers-internet') {
    const row = report.benchmarks.find((entry) => entry.id === 'internet');
    return COUNTRIES.map((country, index) => ({
      text: `${country.key === 'sierraLeone' ? 'Sierra Leone' : country.key === 'afwc' ? 'West and Central Africa' : country.key === 'hic' ? 'High-income' : country.short} ${row?.values[country.key] ?? ''}`,
      x: [0.12, 0.42, 0.72, 0.26, 0.58][index] ?? 0.2,
      y: index < 3 ? 0.5 : 0.9,
      tone: country.key === 'sierraLeone' ? 'oxblood' : 'ink',
    }));
  }
  if (item.scene === '04b-peers-servers') {
    const row = report.benchmarks.find((entry) => entry.id === 'servers');
    return COUNTRIES.map((country, index) => ({
      text: `${country.key === 'sierraLeone' ? 'Sierra Leone' : country.key === 'afwc' ? 'West and Central Africa' : country.key === 'hic' ? 'High-income' : country.short} ${row?.values[country.key] ?? ''}`,
      x: [0.1, 0.4, 0.72, 0.24, 0.58][index] ?? 0.2,
      y: index < 3 ? 0.52 : 0.9,
      tone: country.key === 'sierraLeone' ? 'oxblood' : 'ink',
    }));
  }
  if (item.scene === '04c-peers-papers') {
    const row = report.benchmarks.find((entry) => entry.id === 'papers');
    return COUNTRIES.map((country, index) => ({
      text:
        `${country.key === 'sierraLeone' ? 'Sierra Leone' : country.key === 'afwc' ? 'West and Central Africa' : country.key === 'hic' ? 'High-income' : country.short} ${row?.values[country.key] ?? ''}`,
      x: [0.08, 0.36, 0.68, 0.22, 0.58][index] ?? 0.2,
      y: index < 3 ? 0.52 : 0.9,
      tone: country.key === 'sierraLeone' ? 'oxblood' : 'ink',
    }));
  }
  return [];
}

function useScenes(ids: SceneId[]) {
  const [scenes, setScenes] = useState<Partial<Record<SceneId, PreparedScene>>>({});
  useEffect(() => {
    let live = true;
    ids.forEach((id) => {
      loadScene(id).then((scene) => {
        if (live) setScenes((current) => (current[id] ? current : { ...current, [id]: scene }));
      });
    });
    return () => {
      live = false;
    };
  }, [ids]);
  return scenes;
}

export function StoryStage() {
  const reduced = usePrefersReducedMotion();
  const [active, setActive] = useState(0);
  const [mix, setMix] = useState(0);
  const beatRefs = useRef<Array<HTMLElement | null>>([]);
  const needed = useMemo(() => {
    const ids = new Set<SceneId>([BEATS[active]?.scene ?? SCENE_IDS[0], BEATS[Math.min(BEATS.length - 1, active + 1)]?.scene ?? SCENE_IDS[0]]);
    if (active > 0) ids.add(BEATS[active - 1].scene);
    return [...ids];
  }, [active]);
  const scenes = useScenes(reduced ? [...SCENE_IDS] : needed);

  useEffect(() => {
    if (reduced) return;
    let frame = 0;
    const read = () => {
      frame = 0;
      const nodes = beatRefs.current;
      const mark = window.innerHeight * 0.42;
      let index = 0;
      for (let i = 0; i < nodes.length; i += 1) {
        const node = nodes[i];
        if (!node) continue;
        if (node.getBoundingClientRect().top <= mark) index = i;
      }
      const node = nodes[index];
      const next = nodes[index + 1];
      let nextMix = 0;
      if (node && next) {
        const start = node.getBoundingClientRect().top;
        const end = next.getBoundingClientRect().top;
        const span = Math.max(1, end - start);
        const local = (mark - start) / span;
        nextMix = local < 0.62 ? 0 : Math.min(1, (local - 0.62) / 0.38);
      }
      setActive(index);
      setMix(nextMix);
    };
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(read);
    };
    read();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [reduced]);

  const beat = BEATS[active] ?? BEATS[0];
  const nextBeat = BEATS[Math.min(BEATS.length - 1, active + 1)] ?? beat;
  const closeScene =
    scenes['01-opening-stakeholders'] && scenes['02-usage-gap']
      ? composeClose(scenes['01-opening-stakeholders'], scenes['02-usage-gap'])
      : null;
  const sceneFor = (item: Beat) => (item.id === 'close-use' ? closeScene : scenes[item.scene] ?? null);
  const from = sceneFor(beat);
  const to = sceneFor(nextBeat) ?? from;

  const sectionId = (item: Beat) =>
    item.id === 'crowd' ||
    item.id === 'responsible' ||
    item.id === 'internet' ||
    item.id === 'adopt' ||
    item.id === 'nuru' ||
    item.id === 'short' ||
    item.id === 'close' ||
    item.id === 'nuru'
      ? item.section
      : undefined;

  if (reduced) {
    return (
      <div className="ready-story ready-story-static">
        {BEATS.map((item) => {
          const scene = item.id === 'close-use' && scenes['01-opening-stakeholders'] && scenes['02-usage-gap']
            ? composeClose(scenes['01-opening-stakeholders'], scenes['02-usage-gap'])
            : scenes[item.scene];
          return (
            <section key={item.id} id={sectionId(item)} className="ready-story-static-beat">
              <p className="ready-kicker-line">{item.kicker}</p>
              {item.id === 'lead' ? <h1 className="ready-lead">{item.title}</h1> : <h2>{item.title}</h2>}
              <p>{item.body}</p>
              {item.note ? <p className="ready-caption">{item.note}</p> : null}
              <div className="ready-scene-frame">
                {scene ? (
                  <StaticScene scene={scene} step={item.step} label={sceneLabel(item.id === 'close-use' ? 'close-map-crowd' : item.scene, item.step)} labels={labelsFor(item)} />
                ) : null}
              </div>
            </section>
          );
        })}
      </div>
    );
  }

  return (
    <div className="ready-story">
      <div className="ready-story-pin">
        <div className="ready-scene-frame">
          <DotField
            from={from}
            to={mix > 0 ? to : from}
            fromStep={beat.step}
            toStep={mix > 0 ? nextBeat.step : beat.step}
            mix={mix}
            label={sceneLabel(beat.id === 'close-use' ? 'close-map-crowd' : beat.scene, beat.step)}
            labels={labelsFor(beat)}
          />
        </div>
        {beat.note ? <p className="ready-scene-note">{beat.note}</p> : null}
      </div>
      <div className="ready-story-track">
        {BEATS.map((item, index) => (
          <article
            key={item.id}
            id={sectionId(item)}
            className="ready-story-beat"
            data-scroll-beat={index}
            ref={(node) => {
              beatRefs.current[index] = node;
            }}
          >
            <p className="ready-kicker-line">{item.kicker}</p>
            {item.id === 'lead' ? <h1 className="ready-lead">{item.title}</h1> : <h2>{item.title}</h2>}
            <p>{item.body}</p>
            {item.scene === '01-opening-stakeholders' && item.step > 0 ? (
              <ul className="ready-story-groups">
                {report.stakeholders.map((group) => (
                  <li key={group.id}>{group.id === 'government' ? 'Ministry of Communications and government' : group.label}</li>
                ))}
              </ul>
            ) : null}
          </article>
        ))}
      </div>
    </div>
  );
}
