import script from '@/data/reports/ai-readiness-script.json';
import openingScene from '../../../../public/ai-readiness/scenes/01-opening-map.json';
import outlineSample from '@/data/reports/sierra-leone-outline-sample.json';

export const SCENE_IDS = script.beats.map((beat) => beat.id);

export type SceneId = (typeof SCENE_IDS)[number];

type RawScene = {
  id: string;
  version: number;
  w: number;
  h: number;
  count: number;
  colors: string[];
  groups: string[];
  anchors?: Record<string, [number, number]>;
  xy: string;
  a: string;
  g: string;
  c: string;
  t: string;
  u: string;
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
  unit: Uint8Array;
  groups: string[];
  colors: string[];
  anchors: Record<string, [number, number]>;
};

export type PaintDot = {
  x: number;
  y: number;
  a: number;
  r: number;
  rgb: [number, number, number];
};

const COLOR: Record<string, [number, number, number]> = {
  ink: [22, 19, 14],
  oxblood: [142, 47, 34],
  brass: [140, 98, 35],
  sage: [78, 94, 68],
  chalk: [207, 195, 176],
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
  const unit = b64ToBytes(raw.u);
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
    unit,
    groups: raw.groups,
    colors: raw.colors,
    anchors: raw.anchors ?? {},
  };
}

function omitGroup(scene: PreparedScene, name: string) {
  const id = scene.groups.indexOf(name);
  if (id < 0) return scene;
  let keep = 0;
  for (let i = 0; i < scene.count; i += 1) if (scene.group[i] !== id) keep += 1;
  const x = new Float32Array(keep);
  const y = new Float32Array(keep);
  const alpha = new Float32Array(keep);
  const group = new Uint8Array(keep);
  const color = new Uint8Array(keep);
  const tone = new Uint8Array(keep);
  const unit = new Uint8Array(keep);
  let at = 0;
  for (let i = 0; i < scene.count; i += 1) {
    if (scene.group[i] === id) continue;
    x[at] = scene.x[i];
    y[at] = scene.y[i];
    alpha[at] = scene.alpha[i];
    group[at] = scene.group[i];
    color[at] = scene.color[i];
    tone[at] = scene.tone[i];
    unit[at] = scene.unit[i];
    at += 1;
  }
  return { ...scene, count: keep, x, y, alpha, group, color, tone, unit };
}

function injectMap(scene: PreparedScene, slot: [number, number, number, number]) {
  const [x0, y0, x1, y1] = slot;
  const width = outlineSample.width;
  const height = outlineSample.height;
  const points = [
    ...outlineSample.outline.map(([x, y]) => ({ x, y, fill: false })),
    ...outlineSample.fill.map(([x, y]) => ({ x, y, fill: true })),
  ];
  if (!points.length) return scene;
  let minX = width;
  let minY = height;
  let maxX = 0;
  let maxY = 0;
  for (const point of points) {
    minX = Math.min(minX, point.x);
    minY = Math.min(minY, point.y);
    maxX = Math.max(maxX, point.x);
    maxY = Math.max(maxY, point.y);
  }
  const slotW = (x1 - x0) * scene.w;
  const slotH = (y1 - y0) * scene.h;
  const scale = Math.min(slotW / Math.max(1, maxX - minX), slotH / Math.max(1, maxY - minY));
  const drawW = (maxX - minX) * scale;
  const drawH = (maxY - minY) * scale;
  const ox = x0 * scene.w + (slotW - drawW) / 2;
  const oy = y0 * scene.h + (slotH - drawH) / 2;
  const extra = points.length;
  const count = scene.count + extra;
  const x = new Float32Array(count);
  const y = new Float32Array(count);
  const alpha = new Float32Array(count);
  const group = new Uint8Array(count);
  const color = new Uint8Array(count);
  const tone = new Uint8Array(count);
  const unit = new Uint8Array(count);
  x.set(scene.x);
  y.set(scene.y);
  alpha.set(scene.alpha);
  group.set(scene.group);
  color.set(scene.color);
  tone.set(scene.tone);
  unit.set(scene.unit);
  unit.fill(255, scene.count);
  const mapGroup = scene.groups.length;
  for (let i = 0; i < extra; i += 1) {
    const point = points[i];
    const at = scene.count + i;
    x[at] = (ox + (point.x - minX) * scale) / scene.w;
    y[at] = (oy + (point.y - minY) * scale) / scene.h;
    alpha[at] = point.fill ? 0.16 : 0.92;
    group[at] = mapGroup;
    color[at] = 0;
    tone[at] = point.fill ? 1 : 0;
  }
  return {
    ...scene,
    count,
    x,
    y,
    alpha,
    group,
    color,
    tone,
    unit,
    groups: [...scene.groups, 'map_geometry'],
  };
}

function prepare(raw: RawScene): PreparedScene {
  let scene = decode(raw);
  if (scene.id === '01-opening-map') {
    scene = omitGroup(scene, 'map_zone_outline');
    const beat = script.beats.find((item) => item.id === scene.id);
    const slot = (beat && 'mapSlot' in beat ? beat.mapSlot : [0.3, 0.17, 0.7, 0.7]) as [number, number, number, number];
    scene = injectMap(scene, slot);
  }
  return scene;
}

let openingReady: PreparedScene | null = null;

export function openingSceneNow() {
  if (!openingReady) openingReady = prepare(openingScene as unknown as RawScene);
  return openingReady;
}

export function loadScene(id: string) {
  const hit = cache.get(id);
  if (hit) return hit;
  if (id === '01-opening-map') {
    const pending = Promise.resolve(openingSceneNow());
    cache.set(id, pending);
    return pending;
  }
  const pending = fetch(`/ai-readiness/scenes/${id}.json`)
    .then((res) => {
      if (!res.ok) throw new Error(`Scene ${id} failed to load`);
      return res.json() as Promise<RawScene>;
    })
    .then(prepare);
  cache.set(id, pending);
  return pending;
}

const LABEL_PAD: Record<string, { top?: number; bottom?: number; right?: number }> = {
  '01-opening-map': { bottom: 26 },
  '02-gap-coverage': { top: 20, bottom: 22 },
  '03-gap-power': { top: 20, bottom: 22 },
  '04-gap-use': { top: 20 },
  '09-peers-internet': { bottom: 36 },
  '10-peers-servers': { bottom: 8, right: 1 },
  '11-peers-papers': { bottom: 26 },
};

export function fitScene(scene: PreparedScene, width: number, height: number) {
  const pad = Math.max(10, Math.round(Math.min(width, height) * 0.045));
  const extra = LABEL_PAD[scene.id] ?? {};
  const top = pad + (extra.top ?? 0);
  const bottom = pad + (extra.bottom ?? 0);
  const right = extra.right && width <= 480 ? 128 : 0;
  const scale = Math.min((width - pad * 2 - right) / scene.w, (height - top - bottom) / scene.h);
  return {
    scale,
    ox: right > 0 ? pad : (width - scene.w * scale) / 2,
    oy: top + (height - top - bottom - scene.h * scale) / 2,
  };
}

export function paintScene(scene: PreparedScene, width: number, height: number): PaintDot[] {
  const { scale, ox, oy } = fitScene(scene, width, height);
  const base = Math.max(1.05, Math.min(width, height) * (width <= 420 ? 0.0024 : 0.00215));
  const dots: PaintDot[] = [];
  for (let i = 0; i < scene.count; i += 1) {
    const name = scene.groups[scene.group[i]] ?? '';
    const tone = scene.tone[i];
    const radius = base * (tone === 2 ? 0.68 : tone === 0 ? 1.1 : 0.94);
    dots.push({
      x: ox + scene.x[i] * scene.w * scale,
      y: oy + scene.y[i] * scene.h * scale,
      a: scene.alpha[i],
      r: name === 'map_geometry' && tone === 0 ? radius * 1.05 : radius,
      rgb: COLOR[scene.colors[scene.color[i]] ?? 'ink'] ?? COLOR.ink,
    });
  }
  return dots;
}

export function sceneLabel(id: string) {
  return script.beats.find((beat) => beat.id === id)?.alt ?? 'Illustrated scene.';
}
