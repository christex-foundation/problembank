'use client';

import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import script from '@/data/reports/ai-readiness-script.json';
import { DotField, StaticScene, type SceneLabel } from './DotField';
import { loadScene, openingSceneNow, sceneLabel, SCENE_IDS, type PreparedScene } from './sceneKit';
import { usePrefersReducedMotion } from './usePrefersReducedMotion';

type ScriptLabel = {
  id: string;
  text: string;
  x: number;
  y: number;
  color: string;
};

type Beat = (typeof script.beats)[number];

type LabelLayout = {
  overlay: SceneLabel[];
  above: string[];
  below: string[];
};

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

function toneOf(color: string): SceneLabel['tone'] {
  if (color === 'oxblood' || color === 'brass' || color === 'sage') return color;
  return 'ink';
}

function serverRowBounds(scene: PreparedScene, id: string) {
  const names = PEER_GROUPS[id] ?? [];
  const bounds = groupBounds(scene, names);
  if (!bounds) return null;
  const lattice = scene.groups.indexOf('bg_lattice');
  if (lattice < 0) return bounds;
  const order = ['sl', 'benin', 'ghana', 'afwc'];
  const row = order.indexOf(id);
  const spans = order.map((key) => groupBounds(scene, PEER_GROUPS[key] ?? []));
  let minY = bounds.minY;
  let maxY = bounds.maxY;
  for (let i = 0; i < scene.count; i += 1) {
    if (scene.group[i] !== lattice || scene.alpha[i] <= 0.02) continue;
    let band = 0;
    let best = Infinity;
    spans.forEach((span, index) => {
      if (!span) return;
      const dist = scene.y[i] < span.minY ? span.minY - scene.y[i] : scene.y[i] > span.maxY ? scene.y[i] - span.maxY : 0;
      if (dist < best) {
        best = dist;
        band = index;
      }
    });
    if (band !== row) continue;
    minY = Math.min(minY, scene.y[i]);
    maxY = Math.max(maxY, scene.y[i]);
  }
  return { ...bounds, minY, maxY };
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

function scriptLabels(beat: Beat): ScriptLabel[] {
  return ('labels' in beat ? beat.labels : []) as ScriptLabel[];
}

function outsideDrawing(label: ScriptLabel) {
  return label.id === 'unit_key' || label.id === 'key' || label.text.includes('too many to show');
}

function layoutLabels(beat: Beat, scene: PreparedScene | null): LabelLayout {
  const empty = { overlay: [], above: [], below: [] };
  if (!scene) return empty;
  const labels = scriptLabels(beat);
  if (!labels.length) return empty;

  if (beat.id === '06-foundation-data') {
    return {
      overlay: [],
      above: labels.filter((label) => label.y < 0.5).map((label) => label.text),
      below: labels.filter((label) => label.y >= 0.5).map((label) => label.text),
    };
  }

  const above = labels.filter((label) => outsideDrawing(label) && label.y < 0.5).map((label) => label.text);
  const below = labels.filter((label) => outsideDrawing(label) && label.y >= 0.5).map((label) => label.text);
  const drawn = labels.filter((label) => !outsideDrawing(label));

  if (beat.id === '01-opening-map') {
    return {
      above,
      below,
      overlay: drawn.map((label) => {
        const bounds = groupBounds(scene, [label.id]);
        const center = bounds ? (bounds.minX + bounds.maxX) / 2 : label.x;
        const outward = label.id === 'mocti_gov' || label.id === 'universities_research' ? -0.045 : label.id === 'telecoms_energy' || label.id === 'private_civil_society' ? 0.045 : 0;
        return {
          text: label.text,
          x: Math.min(0.92, Math.max(0.08, center + outward)),
          y: bounds ? bounds.maxY + 0.03 : label.y,
          tone: toneOf(label.color),
          align: 'center' as const,
        };
      }),
    };
  }

  if (beat.id.startsWith('02-') || beat.id.startsWith('03-') || beat.id.startsWith('04-')) {
    const inactive = groupBounds(scene, ['inactive_people']);
    return {
      above,
      below,
      overlay: drawn.map((label, index) => ({
        text: label.text,
        x: index === 0 ? 0.18 : 0.5,
        y: index === 0 ? 0.04 : Math.min(1.02, (inactive?.maxY ?? 0.94) + 0.03),
        tone: toneOf(label.color),
        align: 'center' as const,
      })),
    };
  }

  if (beat.id.startsWith('09-')) {
    const placed = drawn.map((label) => {
      const bounds = groupBounds(scene, PEER_GROUPS[label.id] ?? []);
      return {
        text: label.text,
        x: bounds ? (bounds.minX + bounds.maxX) / 2 : label.x,
        y: bounds ? bounds.maxY + 0.035 : label.y,
        tone: toneOf(label.color),
        align: 'center' as const,
        row: label.y < 0.7 ? 'top' : 'bottom',
      };
    });
    const topY = Math.max(...placed.filter((label) => label.row === 'top').map((label) => label.y), 0);
    const bottomY = Math.max(...placed.filter((label) => label.row === 'bottom').map((label) => label.y), 0);
    return {
      above,
      below,
      overlay: placed.map(({ row, ...label }) => ({ ...label, y: row === 'top' ? topY : bottomY })),
    };
  }

  if (beat.id.startsWith('10-')) {
    return {
      above,
      below,
      overlay: drawn.map((label) => {
        const bounds = serverRowBounds(scene, label.id);
        return {
          text: label.text,
          x: bounds ? (bounds.minX + bounds.maxX) / 2 : label.x,
          y: bounds ? Math.max(0.02, bounds.minY - 0.018) : label.y,
          tone: toneOf(label.color),
          align: 'center' as const,
        };
      }),
    };
  }

  if (beat.id.startsWith('11-')) {
    const top = drawn.filter((label) => label.id === 'sl' || label.id === 'benin');
    const topY = Math.max(
      ...top.map((label) => groupBounds(scene, PEER_GROUPS[label.id] ?? [])?.maxY ?? label.y),
      0,
    ) + 0.035;
    const overlay: SceneLabel[] = top.map((label) => {
      const bounds = groupBounds(scene, PEER_GROUPS[label.id] ?? []);
      return {
        text: label.text,
        x: bounds ? (bounds.minX + bounds.maxX) / 2 : label.x,
        y: topY,
        tone: toneOf(label.color),
        align: 'center' as const,
      };
    });
    const ghana = drawn.find((label) => label.id === 'ghana');
    if (ghana) {
      const bounds = groupBounds(scene, PEER_GROUPS.ghana);
      overlay.push({
        text: ghana.text,
        x: bounds ? (bounds.minX + bounds.maxX) / 2 : ghana.x,
        y: bounds ? bounds.maxY + 0.03 : ghana.y,
        tone: toneOf(ghana.color),
        align: 'center',
      });
    }
    return { above, below, overlay };
  }

  return {
    above,
    below,
    overlay: drawn.map((label) => ({
      text: label.text,
      x: label.x,
      y: label.y,
      tone: toneOf(label.color),
      align: 'center' as const,
    })),
  };
}

function SceneFrame({
  beat,
  scene,
  children,
}: {
  beat: Beat;
  scene: PreparedScene | null;
  children: (labels: SceneLabel[]) => ReactNode;
}) {
  const layout = layoutLabels(beat, scene);
  return (
    <div className="ready-scene-frame" data-scene={beat.id}>
      {layout.above.length ? (
        <div className="ready-scene-key">
          {layout.above.map((text) => (
            <p key={text}>{text}</p>
          ))}
        </div>
      ) : null}
      {children(layout.overlay)}
      {layout.below.length ? (
        <div className="ready-scene-key">
          {layout.below.map((text) => (
            <p key={text}>{text}</p>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function useScenes(ids: string[]) {
  const [scenes, setScenes] = useState<Record<string, PreparedScene>>(() => {
    const opening = openingSceneNow();
    return { [opening.id]: opening };
  });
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
          const scene = scenes[item.id] ?? null;
          return (
            <section key={item.id} id={sectionId(item, index)} className="ready-story-static-beat">
              <p className="ready-kicker-line">{item.kicker}</p>
              {index === 0 ? <h1 className="ready-lead">{item.title}</h1> : <h2>{item.title}</h2>}
              <p>{item.body}</p>
              {item.note ? <p className="ready-source-note">{item.note}</p> : null}
              <SceneFrame beat={item} scene={scene}>
                {(labels) => (scene ? <StaticScene scene={scene} label={sceneLabel(item.id)} labels={labels} /> : null)}
              </SceneFrame>
            </section>
          );
        })}
      </div>
    );
  }

  return (
    <div className="ready-story">
      <div className="ready-story-pin">
        <SceneFrame beat={beat} scene={from}>
          {(labels) => (
            <DotField from={from} to={mix > 0 ? to : from} mix={mix} label={sceneLabel(beat.id)} labels={labels} />
          )}
        </SceneFrame>
      </div>
      <div className="ready-story-track">
        {BEATS.map((item, index) => (
          <article
            key={item.id}
            id={sectionId(item, index)}
            className={`ready-story-beat${index === active ? ' is-active' : ''}`}
            data-scroll-beat={index}
            ref={(node) => {
              beatRefs.current[index] = node;
            }}
          >
            <div className="ready-story-copy">
              <p className="ready-kicker-line">{item.kicker}</p>
              {index === 0 ? <h1 className="ready-lead">{item.title}</h1> : <h2>{item.title}</h2>}
              <p>{item.body}</p>
              {item.note ? <p className="ready-source-note">{item.note}</p> : null}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
