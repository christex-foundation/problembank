'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import script from '@/data/reports/ai-readiness-script.json';
import { DotField, StaticScene, type SceneLabel } from './DotField';
import { loadScene, sceneLabel, SCENE_IDS, type PreparedScene } from './sceneKit';
import { usePrefersReducedMotion } from './usePrefersReducedMotion';

type ScriptLabel = {
  id: string;
  text: string;
  x: number;
  y: number;
  color: string;
};

type Beat = (typeof script.beats)[number];

const BEATS = script.beats;

const SECTION_IDS: Record<string, string> = {
  Opening: 'opening',
  'The Usage Gap': 'gap',
  'Foundations (4Cs + R)': 'foundations',
  'Regional Peers': 'peers',
  'Pathways (3A)': 'pathways',
  'Worked Examples': 'usecases',
  'Sequenced Roadmap': 'roadmap',
  Close: 'close',
};

const PEER_GROUPS: Record<string, string[]> = {
  sl: ['sl_online', 'sl_offline', 'sl_servers', 'sl_papers'],
  benin: ['benin_online', 'benin_offline', 'benin_servers', 'benin_papers'],
  ghana: ['ghana_online', 'ghana_offline', 'ghana_servers', 'ghana_papers'],
  afwc: ['afwc_online', 'afwc_offline', 'afwc_servers', 'afwc_papers'],
  hic: ['hic_online', 'hic_offline', 'hic_servers', 'hic_papers'],
};

function spellLabel(text: string) {
  return text
    .replace(/\bAFWC\b/g, 'Africa West and Central')
    .replace(/\bHIC\b/g, 'high-income countries')
    .replace(/\bHigh-income\b/g, 'high-income countries');
}

function toneOf(color: string): SceneLabel['tone'] {
  if (color === 'oxblood' || color === 'brass' || color === 'sage') return color;
  return 'ink';
}

function groupBounds(scene: PreparedScene, names: string[]) {
  const ids = new Set(names.map((name) => scene.groups.indexOf(name)).filter((id) => id >= 0));
  let minX = 1;
  let minY = 1;
  let maxX = 0;
  let maxY = 0;
  let found = false;
  for (let i = 0; i < scene.count; i += 1) {
    if (!ids.has(scene.group[i]) || scene.alpha[i] <= 0.02) continue;
    found = true;
    minX = Math.min(minX, scene.x[i]);
    minY = Math.min(minY, scene.y[i]);
    maxX = Math.max(maxX, scene.x[i]);
    maxY = Math.max(maxY, scene.y[i]);
  }
  return found ? { minX, minY, maxX, maxY } : null;
}

function labelsFor(beat: Beat, scene: PreparedScene | null): SceneLabel[] {
  if (!scene) return [];
  const labels = ('labels' in beat ? beat.labels : []) as ScriptLabel[];
  if (beat.id === '01-opening-map') {
    return labels.map((label) => {
      const bounds = groupBounds(scene, [label.id]);
      const x = bounds ? (bounds.minX + bounds.maxX) / 2 : label.x;
      const below = bounds ? bounds.maxY + 0.028 : label.y;
      const y = below < 0.99 ? below : bounds ? bounds.maxY + 0.01 : label.y;
      return { text: spellLabel(label.text), x, y, tone: toneOf(label.color), align: 'center' as const };
    });
  }
  if (beat.id.startsWith('02-') || beat.id.startsWith('03-') || beat.id.startsWith('04-')) {
    const mast = groupBounds(scene, ['mast']);
    const inactive = groupBounds(scene, ['inactive_people']);
    return labels.map((label, index) => {
      if (index === 0) {
        return {
          text: spellLabel(label.text),
          x: 0.16,
          y: 0.11,
          tone: toneOf(label.color),
          align: 'center' as const,
        };
      }
      return {
        text: spellLabel(label.text),
        x: 0.5,
        y: Math.min(0.985, (inactive?.maxY ?? 0.94) + 0.028),
        tone: toneOf(label.color),
        align: 'center' as const,
      };
    });
  }
  if (beat.id.startsWith('09-') || beat.id.startsWith('10-') || beat.id.startsWith('11-')) {
    return labels.map((label) => {
      if (label.id === 'unit_key') {
        return { text: spellLabel(label.text), x: 0.5, y: 0.035, tone: toneOf(label.color), align: 'center' as const };
      }
      const bounds = groupBounds(scene, PEER_GROUPS[label.id] ?? []);
      return {
        text: spellLabel(label.text),
        x: bounds ? (bounds.minX + bounds.maxX) / 2 : label.x,
        y: bounds ? Math.min(0.975, bounds.maxY + 0.055) : label.y,
        tone: toneOf(label.color),
        align: 'center' as const,
      };
    });
  }
  return [];
}

function useScenes(ids: string[]) {
  const [scenes, setScenes] = useState<Record<string, PreparedScene>>({});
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

function sectionId(beat: Beat, index: number) {
  const previous = BEATS[index - 1];
  if (previous?.section === beat.section) return undefined;
  return SECTION_IDS[beat.section];
}

export function StoryStage() {
  const reduced = usePrefersReducedMotion();
  const [active, setActive] = useState(0);
  const [mix, setMix] = useState(0);
  const beatRefs = useRef<Array<HTMLElement | null>>([]);
  const needed = useMemo(() => {
    const ids = new Set<string>([BEATS[active]?.id ?? SCENE_IDS[0], BEATS[Math.min(BEATS.length - 1, active + 1)]?.id ?? SCENE_IDS[0]]);
    if (active > 0) ids.add(BEATS[active - 1].id);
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
  const from = scenes[beat.id] ?? null;
  const to = scenes[nextBeat.id] ?? from;

  if (reduced) {
    return (
      <div className="ready-story ready-story-static">
        {BEATS.map((item, index) => {
          const scene = scenes[item.id];
          return (
            <section key={item.id} id={sectionId(item, index)} className="ready-story-static-beat">
              <p className="ready-kicker-line">{item.kicker}</p>
              {index === 0 ? <h1 className="ready-lead">{item.title}</h1> : <h2>{item.title}</h2>}
              <p>{item.body}</p>
              {item.note ? <p className="ready-caption">{item.note}</p> : null}
              <div className="ready-scene-frame">
                {scene ? <StaticScene scene={scene} label={sceneLabel(item.id)} labels={labelsFor(item, scene)} /> : null}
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
        <div className="ready-scene-frame" data-scene={beat.id}>
          <DotField from={from} to={mix > 0 ? to : from} mix={mix} label={sceneLabel(beat.id)} labels={labelsFor(beat, from)} />
        </div>
        {beat.id === '01-opening-map' ? (
          <ul className="ready-opening-legend">
            {labelsFor(beat, from).map((label) => (
              <li key={label.text}>{label.text}</li>
            ))}
          </ul>
        ) : null}
        {beat.note ? <p className="ready-scene-note">{beat.note}</p> : null}
      </div>
      <div className="ready-story-track">
        {BEATS.map((item, index) => (
          <article
            key={item.id}
            id={sectionId(item, index)}
            className="ready-story-beat"
            data-scroll-beat={index}
            ref={(node) => {
              beatRefs.current[index] = node;
            }}
          >
            <p className="ready-kicker-line">{item.kicker}</p>
            {index === 0 ? <h1 className="ready-lead">{item.title}</h1> : <h2>{item.title}</h2>}
            <p>{item.body}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
