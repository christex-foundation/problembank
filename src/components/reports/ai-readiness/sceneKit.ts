import { hash, sampleSierraLeone } from './stipple';

export const PAPER = '#F4EDE0';
export const INK = '#16130E';
export const OXBLOOD = '#8E2F22';
export const BRASS = '#B08A4F';
export const SAGE = '#77806B';
export const NAVY = '#0A1F2B';

export const SCENE_IDS = [
  '01-opening-stakeholders',
  '02-usage-gap',
  '03-foundations',
  '04a-peers-internet',
  '04b-peers-servers',
  '04c-peers-papers',
  '05-pathways',
  '06a-usecase-farmer',
  '06b-usecase-procurement',
  '06c-usecase-health',
  '07-roadmap',
] as const;

export type SceneId = (typeof SCENE_IDS)[number];

type RawScene = {
  id: string;
  w: number;
  h: number;
  count: number;
  colors: string[];
  groups: string[];
  anchors: Record<string, [number, number]>;
  xy: string;
  a: string;
  g: string;
  c: string;
  t: string;
  meta?: { map_slot_bbox?: [number, number, number, number] };
};

export type PreparedScene = {
  id: string;
  w: number;
  h: number;
  count: number;
  x: Float32Array;
  y: Float32Array;
  alpha: Float32Array;
  group: Uint8Array;
  color: Uint8Array;
  tone: Uint8Array;
  groups: string[];
  anchors: Record<string, [number, number]>;
  person: Int16Array;
};

const COLOR: Record<string, [number, number, number]> = {
  ink: [22, 19, 14],
  oxblood: [142, 47, 34],
  brass: [176, 138, 79],
  sage: [119, 128, 107],
  navy: [10, 31, 43],
  chalk: [22, 19, 14],
};

const cache = new Map<string, Promise<PreparedScene>>();

function b64ToBytes(b64: string) {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) out[i] = bin.charCodeAt(i);
  return out;
}

function decode(raw: RawScene): PreparedScene {
  const xyBytes = b64ToBytes(raw.xy);
  const xy = new Uint16Array(xyBytes.buffer, xyBytes.byteOffset, raw.count * 2);
  const alphaBytes = b64ToBytes(raw.a);
  const group = b64ToBytes(raw.g);
  const color = b64ToBytes(raw.c);
  const tone = b64ToBytes(raw.t);
  const x = new Float32Array(raw.count);
  const y = new Float32Array(raw.count);
  const alpha = new Float32Array(raw.count);
  for (let i = 0; i < raw.count; i += 1) {
    x[i] = xy[i * 2] / 65535;
    y[i] = xy[i * 2 + 1] / 65535;
    alpha[i] = alphaBytes[i] / 255;
  }
  return {
    id: raw.id,
    w: raw.w,
    h: raw.h,
    count: raw.count,
    x,
    y,
    alpha,
    group,
    color,
    tone,
    groups: raw.groups,
    anchors: raw.anchors ?? {},
    person: new Int16Array(raw.count).fill(-1),
  };
}

function groupIndex(scene: PreparedScene, name: string) {
  return scene.groups.indexOf(name);
}

function hideGroup(scene: PreparedScene, name: string) {
  const id = groupIndex(scene, name);
  if (id < 0) return;
  for (let i = 0; i < scene.count; i += 1) {
    if (scene.group[i] === id) scene.alpha[i] = 0;
  }
}

function kmeansPeople(scene: PreparedScene, groupName: string, people: number, startId: number) {
  const gid = groupIndex(scene, groupName);
  const indices: number[] = [];
  for (let i = 0; i < scene.count; i += 1) {
    if (scene.group[i] === gid) indices.push(i);
  }
  if (!indices.length || people < 1) return startId;
  const centers: Array<[number, number]> = [[scene.x[indices[0]], scene.y[indices[0]]]];
  while (centers.length < people) {
    let best = indices[0];
    let bestD = -1;
    for (const i of indices) {
      let nearest = Infinity;
      for (const center of centers) {
        const dx = scene.x[i] - center[0];
        const dy = scene.y[i] - center[1];
        nearest = Math.min(nearest, dx * dx + dy * dy);
      }
      if (nearest > bestD) {
        bestD = nearest;
        best = i;
      }
    }
    centers.push([scene.x[best], scene.y[best]]);
  }
  const assign = new Int16Array(indices.length);
  for (let iter = 0; iter < 10; iter += 1) {
    for (let n = 0; n < indices.length; n += 1) {
      const i = indices[n];
      let pick = 0;
      let pickD = Infinity;
      for (let c = 0; c < centers.length; c += 1) {
        const dx = scene.x[i] - centers[c][0];
        const dy = scene.y[i] - centers[c][1];
        const d = dx * dx + dy * dy;
        if (d < pickD) {
          pickD = d;
          pick = c;
        }
      }
      assign[n] = pick;
    }
    const sx = new Float64Array(people);
    const sy = new Float64Array(people);
    const sn = new Float64Array(people);
    for (let n = 0; n < indices.length; n += 1) {
      const i = indices[n];
      const c = assign[n];
      sx[c] += scene.x[i];
      sy[c] += scene.y[i];
      sn[c] += 1;
    }
    for (let c = 0; c < people; c += 1) {
      if (sn[c] > 0) centers[c] = [sx[c] / sn[c], sy[c] / sn[c]];
    }
  }
  for (let n = 0; n < indices.length; n += 1) scene.person[indices[n]] = startId + assign[n];
  return startId + people;
}

function prepareUsage(scene: PreparedScene) {
  let next = 0;
  next = kmeansPeople(scene, 'crowd_connected_25', 25, next);
  next = kmeansPeople(scene, 'crowd_powered_11', 11, next);
  next = kmeansPeople(scene, 'crowd_covered_46', 46, next);
  kmeansPeople(scene, 'crowd_uncovered_18', 18, next);
}

function injectMap(scene: PreparedScene, bbox: [number, number, number, number]) {
  const [x0, y0, x1, y1] = bbox;
  const width = 440;
  const height = 440;
  const points = sampleSierraLeone(width, height, 2200);
  const extra = points.length;
  const count = scene.count + extra;
  const x = new Float32Array(count);
  const y = new Float32Array(count);
  const alpha = new Float32Array(count);
  const group = new Uint8Array(count);
  const color = new Uint8Array(count);
  const tone = new Uint8Array(count);
  const person = new Int16Array(count).fill(-1);
  x.set(scene.x);
  y.set(scene.y);
  alpha.set(scene.alpha);
  group.set(scene.group);
  color.set(scene.color);
  tone.set(scene.tone);
  person.set(scene.person);
  const mapGroup = scene.groups.length;
  for (let i = 0; i < extra; i += 1) {
    const px = points[i].x / width;
    const py = points[i].y / height;
    const at = scene.count + i;
    x[at] = x0 + px * (x1 - x0);
    y[at] = y0 + py * (y1 - y0);
    alpha[at] = 0.9;
    group[at] = mapGroup;
    color[at] = 0;
    tone[at] = 0;
  }
  scene.count = count;
  scene.x = x;
  scene.y = y;
  scene.alpha = alpha;
  scene.group = group;
  scene.color = color;
  scene.tone = tone;
  scene.person = person;
  scene.groups = [...scene.groups, 'map_geometry'];
}

function prepare(raw: RawScene): PreparedScene {
  const scene = decode(raw);
  hideGroup(scene, 'map_zone_outline');
  if (scene.id === '01-opening-stakeholders') {
    injectMap(scene, raw.meta?.map_slot_bbox ?? [0.3, 0.16, 0.7, 0.7]);
  }
  if (scene.id === '02-usage-gap') prepareUsage(scene);
  if (scene.id === '04b-peers-servers') hideGroup(scene, 'hic_servers');
  if (scene.id === '04c-peers-papers') {
    hideGroup(scene, 'afwc_papers');
    hideGroup(scene, 'hic_papers');
  }
  if (scene.id === '06c-usecase-health') {
    const chart = groupIndex(scene, 'clinic_chart');
    for (let i = 0; i < scene.count; i += 1) {
      if (scene.group[i] === chart && scene.y[i] < 0.2) scene.alpha[i] = 0;
    }
  }
  return scene;
}

export function loadScene(id: SceneId) {
  const hit = cache.get(id);
  if (hit) return hit;
  const pending = fetch(`/ai-readiness/scenes/${id}.json`)
    .then((res) => {
      if (!res.ok) throw new Error(`Scene ${id} failed to load`);
      return res.json() as Promise<RawScene>;
    })
    .then(prepare);
  cache.set(id, pending);
  return pending;
}

function pickPeople(count: number, salt: number) {
  return Array.from({ length: 100 }, (_, i) => i)
    .sort((a, b) => hash(a * 19.7 + salt) - hash(b * 19.7 + salt))
    .slice(0, count);
}

const COVERED = Array.from({ length: 82 }, (_, i) => i);

function pickCovered(count: number, salt: number) {
  return [...COVERED].sort((a, b) => hash(a * 19.7 + salt) - hash(b * 19.7 + salt)).slice(0, count);
}

const ELECTRIC = new Set(pickCovered(36, 3.1));
const ONLINE = new Set(pickCovered(25, 8.4));
const SAGE_COVERED: [number, number, number] = [78, 86, 68];

export type PaintDot = {
  x: number;
  y: number;
  a: number;
  r: number;
  rgb: [number, number, number];
};

function rgbFor(scene: PreparedScene, index: number, step: number): { rgb: [number, number, number]; alpha: number } {
  const group = scene.groups[scene.group[index]] ?? '';
  const tone = scene.tone[index];
  let alpha = scene.alpha[index];
  let name = scene.id.startsWith('01') || scene.id.startsWith('02') ? 'ink' : 'ink';
  const stored = ['ink', 'oxblood', 'brass', 'sage', 'chalk'][scene.color[index]] ?? 'ink';

  if (scene.id === '02-usage-gap' || scene.id === 'close-map-crowd') {
    const usage = scene.id === '02-usage-gap' || group.startsWith('use:');
    const local = group.startsWith('use:') ? group.slice(4) : group;
    const person = scene.person[index];
    if (scene.id === 'close-map-crowd' && !usage) {
      name = stored === 'chalk' ? 'ink' : stored;
      if (local === 'map_geometry') name = 'ink';
    } else {
      name = 'ink';
      if (local === 'signal_arcs') {
        if (step < 1) alpha = 0;
        else name = 'sage';
      } else if (local === 'mast') {
        name = step >= 1 ? 'sage' : 'ink';
      } else if (person >= 0) {
        const covered = local !== 'crowd_uncovered_18';
        if (step === 1 && covered) {
          name = 'sage';
          alpha = Math.max(alpha, 0.96);
        }
        if (step === 2 && covered && ELECTRIC.has(person)) {
          name = 'brass';
          alpha = Math.max(alpha, 0.92);
        }
        if (step >= 3 && covered && ONLINE.has(person)) {
          name = 'oxblood';
          alpha = Math.max(alpha, 0.96);
        } else if (step >= 3 && covered) {
          name = 'ink';
          alpha = Math.min(alpha, 0.34);
        }
        if (!covered) {
          name = 'ink';
          alpha = Math.min(Math.max(alpha, 0.34), 0.46);
        }
      }
    }
  } else if (scene.id === '03-foundations') {
    name = 'ink';
    if (group === 'responsible_ai') name = step >= 0 ? 'sage' : 'ink';
    if (group === 'context_archives') name = step >= 1 ? 'sage' : 'ink';
    if (group === 'connectivity_mast') name = step >= 2 ? 'brass' : 'ink';
    if (group === 'compute_rack') name = step >= 3 ? 'brass' : 'ink';
    if (group === 'competency_table') name = step >= 4 ? 'oxblood' : 'ink';
    const order = ['responsible_ai', 'context_archives', 'connectivity_mast', 'compute_rack', 'competency_table'];
    const at = order.indexOf(group);
    if (at > step) alpha *= 0.18;
  } else if (scene.id === '04a-peers-internet') {
    name = 'ink';
    if (step >= 1 && group.endsWith('_online')) name = group.startsWith('sl_') ? 'oxblood' : 'brass';
  } else if (scene.id === '04b-peers-servers') {
    name = group.startsWith('sl_') ? 'oxblood' : group.endsWith('_servers') ? 'brass' : 'ink';
  } else if (scene.id === '04c-peers-papers') {
    name = group.startsWith('sl_') ? 'oxblood' : 'ink';
  } else if (scene.id === '05-pathways') {
    name = 'ink';
    const adopt = group === 'adopt_tool' || group === 'adopt_station';
    const adapt = group === 'adapt_board' || group === 'adapt_workshop' || group === 'adapt_tools';
    if (adopt) {
      name = step === 0 ? 'oxblood' : 'ink';
      if (step !== 0) alpha *= 0.34;
    }
    if (group === 'adapt_board' || group === 'adapt_workshop') name = step === 1 ? 'sage' : 'ink';
    if (group === 'adapt_tools') name = step === 1 ? 'brass' : 'ink';
    if (adapt && step !== 1) alpha *= step < 1 ? 0.28 : 0.34;
    if (group === 'advance_locked') {
      name = step >= 2 ? 'oxblood' : 'navy';
      alpha = Math.max(alpha, step >= 2 ? 0.96 : 0.28);
    }
  } else if (scene.id === '06a-usecase-farmer') {
    name = 'ink';
    if (group === 'cassava_leaf') name = 'sage';
    if (group === 'phone') name = step >= 1 ? 'brass' : 'ink';
    if (group === 'disease_patches') name = step >= 2 ? 'oxblood' : 'sage';
  } else if (scene.id === '06b-usecase-procurement') {
    name = 'ink';
    if (group === 'records_archive') name = step >= 1 ? 'sage' : 'ink';
    if (group === 'workstation') name = step >= 1 ? 'brass' : 'ink';
    if (group === 'flagged_record') name = step >= 2 ? 'oxblood' : 'ink';
  } else if (scene.id === '06c-usecase-health') {
    name = 'ink';
    if (group === 'clinic_chart') name = step >= 1 ? 'sage' : 'ink';
    if (group === 'triage_phone') name = step >= 1 ? 'brass' : 'ink';
    if (group === 'triage_alert') name = 'ink';
  } else if (scene.id === '07-roadmap') {
    name = 'ink';
    if (group === 'short_term_actions' || group === 'short_term_zone') name = step >= 0 ? 'oxblood' : 'ink';
    if (group === 'medium_term_actions' || group === 'medium_term_zone') name = step >= 1 ? 'brass' : 'ink';
    if (group === 'long_term_research' || group === 'long_term_zone') name = step >= 2 ? 'sage' : 'ink';
    if (group === 'long_term_lights') name = step >= 2 ? 'brass' : 'ink';
    if (step < 1 && (group.startsWith('medium_') || group.startsWith('long_'))) alpha *= 0.16;
    if (step < 2 && group.startsWith('long_')) alpha *= 0.16;
  } else if (scene.id === '01-opening-stakeholders') {
    name = stored === 'chalk' ? 'ink' : stored;
    if (group === 'map_geometry') name = 'ink';
    if (step < 1 && group !== 'map_geometry' && group !== 'bg_lattice') alpha = Math.max(alpha * 0.86, 0.62);
  }

  if (group === 'advance_locked') {
    name = step >= 2 ? 'oxblood' : 'navy';
  } else if (group === 'bg_lattice' || group.endsWith('bg_lattice') || stored === 'chalk') {
    name = 'ink';
    alpha *= 0.38;
  }
  const recolored = name === 'sage' || name === 'brass' || name === 'oxblood' || name === 'navy';
  if (tone === 2 && group !== 'bg_lattice' && !group.endsWith('crowd_uncovered_18') && !recolored) alpha *= 0.7;
  const coveredSage = (scene.id === '02-usage-gap' || scene.id === 'close-map-crowd') && step === 1 && name === 'sage' && scene.person[index] >= 0;
  return { rgb: coveredSage ? SAGE_COVERED : (COLOR[name] ?? COLOR.ink), alpha };
}

export function fitScene(scene: PreparedScene, width: number, height: number) {
  const pad = Math.max(8, Math.min(18, Math.round(Math.min(width, height) * 0.03)));
  const scale = Math.min((width - pad * 2) / scene.w, (height - pad * 2) / scene.h);
  return {
    scale,
    ox: (width - scene.w * scale) / 2,
    oy: (height - scene.h * scale) / 2,
  };
}

export function paintScene(scene: PreparedScene, step: number, width: number, height: number): PaintDot[] {
  const { scale, ox, oy } = fitScene(scene, width, height);
  const base = Math.max(0.7, scale * 2.15);
  const dots: PaintDot[] = [];
  for (let i = 0; i < scene.count; i += 1) {
    const painted = rgbFor(scene, i, step);
    const tone = scene.tone[i];
    const coveredSage = scene.person[i] >= 0 && step === 1 && painted.rgb[0] === 78 && painted.rgb[1] === 86;
    const onlineFigure = scene.person[i] >= 0 && step >= 3 && painted.rgb[0] === 142 && painted.rgb[1] === 47;
    const radius = base * (onlineFigure ? 1.18 : coveredSage ? 1.28 : tone === 0 ? 1.06 : tone === 2 ? 0.72 : 0.96);
    dots.push({
      x: ox + scene.x[i] * scene.w * scale,
      y: oy + scene.y[i] * scene.h * scale,
      a: painted.alpha,
      r: radius,
      rgb: painted.rgb,
    });
  }
  return dots;
}

function takeDots(scene: PreparedScene, skip: Set<string>) {
  const picked: number[] = [];
  for (let i = 0; i < scene.count; i += 1) {
    const group = scene.groups[scene.group[i]] ?? '';
    if (scene.alpha[i] <= 0.02 || skip.has(group)) continue;
    picked.push(i);
  }
  return picked;
}

export function composeClose(opening: PreparedScene, usage: PreparedScene): PreparedScene {
  const openIdx = takeDots(opening, new Set(['bg_lattice', 'map_zone_outline']));
  const useIdx = takeDots(usage, new Set(['bg_lattice']));
  const count = openIdx.length + useIdx.length;
  const x = new Float32Array(count);
  const y = new Float32Array(count);
  const alpha = new Float32Array(count);
  const group = new Uint8Array(count);
  const color = new Uint8Array(count);
  const tone = new Uint8Array(count);
  const person = new Int16Array(count).fill(-1);
  const groups = [
    ...opening.groups.map((name) => `open:${name}`),
    ...usage.groups.map((name) => `use:${name}`),
  ];
  const openOffset = 0;
  const useOffset = opening.groups.length;
  const place = (
    scene: PreparedScene,
    source: number,
    boxX: number,
    boxY: number,
    boxW: number,
    boxH: number,
  ) => {
    const scale = Math.min(boxW / scene.w, boxH / scene.h);
    const drawW = scene.w * scale;
    const drawH = scene.h * scale;
    const ox = boxX + (boxW - drawW) / 2;
    const oy = boxY + (boxH - drawH) / 2;
    return {
      x: (ox + scene.x[source] * drawW) / 1200,
      y: (oy + scene.y[source] * drawH) / 1000,
    };
  };
  openIdx.forEach((source, at) => {
    const point = place(opening, source, 0, 16, 1200, 460);
    x[at] = point.x;
    y[at] = point.y;
    alpha[at] = opening.alpha[source];
    group[at] = openOffset + opening.group[source];
    color[at] = opening.color[source];
    tone[at] = opening.tone[source];
  });
  useIdx.forEach((source, n) => {
    const at = openIdx.length + n;
    const point = place(usage, source, 0, 524, 1200, 460);
    x[at] = point.x;
    y[at] = point.y;
    alpha[at] = usage.alpha[source];
    group[at] = useOffset + usage.group[source];
    color[at] = usage.color[source];
    tone[at] = usage.tone[source];
    person[at] = usage.person[source];
  });
  return {
    id: 'close-map-crowd',
    w: 1200,
    h: 1000,
    count,
    x,
    y,
    alpha,
    group,
    color,
    tone,
    groups,
    anchors: {},
    person,
  };
}

export function sceneLabel(id: string, step: number) {
  if (id === '01-opening-stakeholders') return 'The finding belongs to the whole country, across government, telecoms and energy, universities, the private sector and civil society, and development partners.';
  if (id === '02-usage-gap') {
    return ['Coverage, electricity, and internet use are three different national figures.', 'About 82 percent of the population has at least 4G coverage.', 'About 36 percent of the population has electricity.', 'About 25 percent of the population uses the internet.'][step] ?? 'Usage gap.';
  }
  if (id === '03-foundations') return 'Responsible AI, context, connectivity, compute, and competency.';
  if (id === '04a-peers-internet') return 'Internet use is 25 percent in Sierra Leone, 34 percent in Benin, 72 percent in Ghana, 41 percent in Africa West and Central, and 92 percent in high-income countries.';
  if (id === '04b-peers-servers') return 'Sierra Leone has 11 secure internet servers per million people, against 87,824 in high-income countries.';
  if (id === '04c-peers-papers') return 'Sierra Leone published 22 AI research papers from 2000 to 2024, against 1.25 million in high-income countries.';
  if (id === '05-pathways') return 'Adopt and Adapt are open. Training large models from scratch is currently feasible in only a small number of countries.';
  if (id === '06a-usecase-farmer') return 'PlantVillage Nuru can diagnose crop disease from a leaf photo, including offline.';
  if (id === '06b-usecase-procurement') return 'Chile’s procurement observatory monitors published processes.';
  if (id === '06c-usecase-health') return 'RBC-Mbaza lets community health workers ask clinical questions by text or voice.';
  if (id === '07-roadmap') return 'Short-term, medium-term, and longer-term actions from the diagnostic.';
  if (id === 'close-map-crowd') return 'About 82 percent of the population has 4G coverage, and about 25 percent uses the internet.';
  return 'Illustrated scene.';
}
