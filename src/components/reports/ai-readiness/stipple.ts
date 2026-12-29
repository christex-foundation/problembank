import { SL_DISTRICTS } from '@/data/reports/sierra-leone-map';

export const INK = '#16130E';
export const MUTED = '#6E6A62';
export const HAIRLINE = '#D9CEBE';
export const OXBLOOD = '#8E2F22';
export const BRASS = '#B08A4F';
export const SAGE = '#77806B';
export const NAVY = '#0A1F2B';
export const PAPER = '#F4EDE0';
export const CHALK = '#CFC3B0';

export type Dot = {
  x: number;
  y: number;
  r: number;
  color: string;
  a: number;
};

export function clamp(value: number, min = 0, max = 1) {
  return Math.min(max, Math.max(min, value));
}

export function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

export function ease(t: number) {
  const x = clamp(t);
  return x * x * (3 - 2 * x);
}

export function hash(n: number) {
  const x = Math.sin(n * 127.1) * 43758.5453;
  return x - Math.floor(x);
}

function subsample(points: Array<{ x: number; y: number }>, count: number) {
  if (points.length <= count) return points;
  const ranked = points
    .map((point, index) => ({ point, rank: hash(index + point.x * 0.17 + point.y * 0.31) }))
    .sort((a, b) => a.rank - b.rank)
    .slice(0, count)
    .map((item) => item.point);
  return ranked;
}

export type MapLabel = {
  id: string;
  label: string;
  short: string;
  x: number;
  y: number;
  color: string;
};

function mapFrame(width: number, height: number) {
  const hero = width / Math.max(height, 1) > 1.25;
  const padX = width * (hero ? 0.2 : 0.16);
  const padTop = height * (hero ? 0.1 : 0.14);
  const padBottom = height * (hero ? 0.16 : 0.14);
  const availW = Math.max(1, width - padX * 2);
  const availH = Math.max(1, height - padTop - padBottom);
  const scale = Math.min(availW, availH) / 440;
  return {
    scale,
    ox: (width - 440 * scale) / 2,
    oy: padTop + (availH - 440 * scale) / 2,
    mapW: 440 * scale,
    mapH: 440 * scale,
  };
}

export function projectMapPoint(width: number, height: number, x: number, y: number) {
  const frame = mapFrame(width, height);
  return { x: frame.ox + x * frame.scale, y: frame.oy + y * frame.scale };
}

export function sampleSierraLeoneOutline(width: number, height: number) {
  width = Math.max(1, Math.round(width));
  height = Math.max(1, Math.round(height));
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return { outline: [] as Array<{ x: number; y: number }>, fill: [] as Array<{ x: number; y: number }> };
  const { scale, ox, oy } = mapFrame(width, height);
  ctx.setTransform(scale, 0, 0, scale, ox, oy);
  ctx.fillStyle = '#000';
  for (const district of SL_DISTRICTS) {
    ctx.fill(new Path2D(district.d));
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const image = ctx.getImageData(0, 0, width, height).data;
  const filled = (x: number, y: number) =>
    x >= 0 && y >= 0 && x < width && y < height && image[(y * width + x) * 4 + 3] > 40;
  const outline: Array<{ x: number; y: number }> = [];
  const fill: Array<{ x: number; y: number }> = [];
  const stride = Math.max(1, Math.round(Math.min(width, height) / 280));
  const fillStride = stride * 3;
  for (let y = 0; y < height; y += stride) {
    for (let x = 0; x < width; x += stride) {
      if (!filled(x, y)) continue;
      const border =
        !filled(x - stride, y) || !filled(x + stride, y) || !filled(x, y - stride) || !filled(x, y + stride);
      if (border) outline.push({ x, y });
      else if (x % fillStride < stride && y % fillStride < stride) fill.push({ x, y });
    }
  }
  return { outline, fill };
}

export function sampleSierraLeone(width: number, height: number, count: number) {
  width = Math.max(1, Math.round(width));
  height = Math.max(1, Math.round(height));
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return [];
  const { scale, ox, oy } = mapFrame(width, height);
  ctx.setTransform(scale, 0, 0, scale, ox, oy);
  ctx.fillStyle = '#000';
  for (const district of SL_DISTRICTS) {
    ctx.fill(new Path2D(district.d));
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const image = ctx.getImageData(0, 0, width, height).data;
  const filled = (x: number, y: number) =>
    x >= 0 && y >= 0 && x < width && y < height && image[(y * width + x) * 4 + 3] > 40;
  const edge: Array<{ x: number; y: number }> = [];
  const interior: Array<{ x: number; y: number }> = [];
  const stride = Math.max(1, Math.round(Math.min(width, height) / 460));
  for (let y = 0; y < height; y += stride) {
    for (let x = 0; x < width; x += stride) {
      if (!filled(x, y)) continue;
      const border =
        !filled(x - stride, y) || !filled(x + stride, y) || !filled(x, y - stride) || !filled(x, y + stride);
      (border ? edge : interior).push({ x, y });
    }
  }
  if (edge.length + interior.length <= count) return [...edge, ...interior];
  const edgeKeep = Math.min(edge.length, Math.round(count * 0.42));
  return [...subsample(edge, edgeKeep), ...subsample(interior, count - edgeKeep)];
}

export function peopleField(width: number, height: number, count: number): Dot[] {
  const dots: Dot[] = [];
  const figures = Math.ceil(count / 6);
  const cols = Math.ceil(Math.sqrt(figures * (width / Math.max(height, 1))));
  const rows = Math.ceil(figures / cols);
  for (let i = 0; i < figures; i += 1) {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const cx = ((col + 0.5) / cols) * width + (hash(i + 3) - 0.5) * 8;
    const cy = ((row + 0.5) / rows) * height + (hash(i + 9) - 0.5) * 8;
    const ink = hash(i + 1) > 0.86 ? OXBLOOD : INK;
    const parts = [
      [0, -11],
      [0, -4],
      [0, 2],
      [-5.2, 10],
      [5.2, 10],
      [0, 7],
    ];
    for (const [dx, dy] of parts) {
      if (dots.length >= count) break;
      dots.push({
        x: cx + dx,
        y: cy + dy,
        r: 1.7 + hash(i + dx) * 0.45,
        color: ink,
        a: 0.78 + hash(i + 2) * 0.18,
      });
    }
  }
  return dots;
}

const STAKEHOLDER_MARKS = [
  { id: 'government', label: 'MoCTI and government', short: 'MoCTI', color: OXBLOOD, x: 0.13, y: 0.34 },
  { id: 'telecoms', label: 'Telecoms, connectivity and energy', short: 'Telecoms and energy', color: BRASS, x: 0.8, y: 0.33 },
  { id: 'universities', label: 'Universities and research', short: 'Universities', color: SAGE, x: 0.14, y: 0.84 },
  { id: 'civic', label: 'Private sector and civil society', short: 'Private sector', color: NAVY, x: 0.8, y: 0.82 },
  { id: 'partners', label: 'Development partners', short: 'Partners', color: OXBLOOD, x: 0.68, y: 0.9 },
] as const;

export function stakeholderLabels(width: number, height: number): MapLabel[] {
  return STAKEHOLDER_MARKS.map((mark) => ({
    id: mark.id,
    label: mark.label,
    short: mark.short,
    x: mark.x * width,
    y: mark.y * height,
    color: mark.color,
  }));
}

export function mapDots(width: number, height: number, count: number): Dot[] {
  const points = sampleSierraLeone(width, height, count);
  return points.map((point, i) => ({
    x: point.x + (hash(i + 11) - 0.5) * 0.7,
    y: point.y + (hash(i + 19) - 0.5) * 0.7,
    r: 1.25 + hash(i) * 0.35,
    color: INK,
    a: 0.78,
  }));
}

export function drawDots(ctx: CanvasRenderingContext2D, dots: readonly Dot[]) {
  for (const dot of dots) {
    ctx.globalAlpha = dot.a;
    ctx.fillStyle = dot.color;
    ctx.beginPath();
    ctx.arc(dot.x, dot.y, dot.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

export function fitDots(from: readonly Dot[], to: readonly Dot[]): Dot[] {
  const count = Math.max(from.length, to.length);
  const out: Dot[] = [];
  for (let i = 0; i < count; i += 1) {
    const b = to[i % Math.max(to.length, 1)] ?? from[i % Math.max(from.length, 1)];
    out.push({
      x: b.x,
      y: b.y,
      r: b.r,
      color: b.color,
      a: b.a,
    });
  }
  return out;
}

export function alignDots(from: readonly Dot[], to: readonly Dot[]): Dot[] {
  if (from.length === 0 || to.length === 0) return fitDots(from, to);
  const ranked = from
    .map((dot, index) => ({ dot, index }))
    .sort((a, b) => a.dot.y - b.dot.y || a.dot.x - b.dot.x);
  const order = to
    .map((dot, index) => ({ dot, index }))
    .sort((a, b) => a.dot.y - b.dot.y || a.dot.x - b.dot.x);
  const aligned = new Array<Dot>(to.length);
  for (let i = 0; i < to.length; i += 1) {
    const source = ranked[Math.round((i / Math.max(1, to.length - 1)) * (ranked.length - 1))];
    aligned[order[i].index] = { ...source.dot };
  }
  return aligned;
}
