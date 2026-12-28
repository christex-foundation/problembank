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

export function sampleSierraLeone(width: number, height: number, count: number) {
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
  { id: 'government', label: 'MoCTI and government', short: 'MoCTI', color: OXBLOOD, mx: 48, my: 198, lx: -78, ly: 8 },
  { id: 'telecoms', label: 'Telecoms, connectivity and energy', short: 'Telecoms and energy', color: BRASS, mx: 118, my: 168, lx: -8, ly: -42 },
  { id: 'universities', label: 'Universities and research', short: 'Universities', color: SAGE, mx: 188, my: 150, lx: 36, ly: -48 },
  { id: 'civic', label: 'Private sector and civil society', short: 'Private sector', color: NAVY, mx: 250, my: 268, lx: 8, ly: 46 },
  { id: 'partners', label: 'Development partners', short: 'Partners', color: OXBLOOD, mx: 300, my: 300, lx: 62, ly: 18 },
] as const;

export function stakeholderLabels(width: number, height: number): MapLabel[] {
  const frameScale = projectMapPoint(width, height, 1, 0).x - projectMapPoint(width, height, 0, 0).x;
  return STAKEHOLDER_MARKS.map((mark) => {
    const point = projectMapPoint(width, height, mark.mx, mark.my);
    return {
      id: mark.id,
      label: mark.label,
      short: mark.short,
      x: point.x + mark.lx * frameScale,
      y: point.y + mark.ly * frameScale,
      color: mark.color,
    };
  });
}

export function mapDots(width: number, height: number, count: number): Dot[] {
  const mapCount = Math.round(count * 0.78);
  const points = sampleSierraLeone(width, height, mapCount);
  const anchors = STAKEHOLDER_MARKS.map((mark) => projectMapPoint(width, height, mark.mx, mark.my));
  const dots: Dot[] = points.map((point, i) => {
    let nearest = 0;
    let best = Infinity;
    anchors.forEach((anchor, index) => {
      const dx = point.x - anchor.x;
      const dy = point.y - anchor.y;
      const dist = dx * dx + dy * dy;
      if (dist < best) {
        best = dist;
        nearest = index;
      }
    });
    const mark = STAKEHOLDER_MARKS[nearest];
    return {
      x: point.x + (hash(i + 11) - 0.5) * 0.7,
      y: point.y + (hash(i + 19) - 0.5) * 0.7,
      r: 1.25 + hash(i) * 0.35,
      color: mark.color,
      a: 0.78,
    };
  });
  return dots;
}

function stippleColumn(
  dots: Dot[],
  x: number,
  base: number,
  height: number,
  value: number,
  max: number,
  color: string,
  seed: number,
  cols = 8,
) {
  const colH = (value / max) * height;
  const rows = Math.max(3, Math.round(colH / 5.2));
  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      const n = seed * 300 + row * cols + col;
      dots.push({
        x: x + (col - (cols - 1) / 2) * 5.4 + (hash(n) - 0.5) * 1.8,
        y: base - (row / Math.max(rows - 1, 1)) * colH + (hash(n + 5) - 0.5) * 1.6,
        r: 1.35 + hash(n) * 0.25,
        color,
        a: 0.9,
      });
    }
  }
}

export function usagePosts(width: number, height: number, stage = 3): Dot[] {
  const dots: Dot[] = [];
  const topBase = height * 0.42;
  const topH = height * 0.32;
  const national = [
    { value: 82, color: INK, x: 0.22 },
    { value: 36, color: SAGE, x: 0.5 },
    { value: 25, color: OXBLOOD, x: 0.78 },
  ];
  national.forEach((item, index) => {
    const shown = stage >= index;
    const focus = stage === index || (stage >= 3 && index === 2);
    const start = dots.length;
    stippleColumn(
      dots,
      item.x * width,
      topBase,
      topH,
      shown ? item.value : Math.max(8, item.value * 0.16),
      82,
      focus ? OXBLOOD : item.color,
      index + 1,
      9,
    );
    if (!shown) {
      for (let i = start; i < dots.length; i += 1) dots[i] = { ...dots[i], a: 0.16 };
    }
  });
  const peers = [
    { value: 25.1, color: OXBLOOD },
    { value: 34.0, color: INK },
    { value: 72.2, color: INK },
    { value: 41.4, color: INK },
    { value: 91.7, color: INK },
  ];
  peers.forEach((item, index) => {
    const x = ((index + 0.7) / (peers.length + 0.4)) * width;
    const shown = stage >= 3;
    const start = dots.length;
    stippleColumn(
      dots,
      x,
      height * 0.84,
      height * 0.22,
      shown ? item.value : Math.max(6, item.value * 0.1),
      91.7,
      item.color,
      index + 8,
      6,
    );
    if (!shown) {
      for (let i = start; i < dots.length; i += 1) dots[i] = { ...dots[i], a: 0.12 };
    }
  });
  return dots;
}

export function roadmapScene(
  width: number,
  height: number,
  counts: ReadonlyArray<{ short: number; medium: number; long: number }>,
  active: 'short' | 'medium' | 'long' | null = null,
): Dot[] {
  const dots: Dot[] = [];
  const horizons = [
    { key: 'short' as const, x: 0.2, color: OXBLOOD },
    { key: 'medium' as const, x: 0.5, color: BRASS },
    { key: 'long' as const, x: 0.8, color: NAVY },
  ];
  const max = Math.max(...counts.flatMap((row) => [row.short, row.medium, row.long]), 1);
  const colW = Math.min(width * 0.16, 92);
  const rowH = height * 0.16;
  const pitch = Math.max(4.2, Math.min(width, height) / 92);

  for (let i = 0; i < 48; i += 1) {
    const t = i / 47;
    dots.push({
      x: width * (0.12 + t * 0.76),
      y: height * 0.08 + (hash(i + 4) - 0.5) * 3,
      r: 1.15,
      color: i < 16 ? OXBLOOD : i < 32 ? BRASS : NAVY,
      a: 0.55,
    });
  }

  horizons.forEach((horizon, horizonIndex) => {
    counts.forEach((row, objectiveIndex) => {
      const value = row[horizon.key];
      const cx = horizon.x * width;
      const cy = height * (0.24 + objectiveIndex * 0.17);
      const fill = value / max;
      const selected = active === null || active === horizon.key;
      const cols = Math.max(4, Math.round(colW / pitch));
      const rows = Math.max(3, Math.round((rowH * (0.38 + fill * 0.62)) / pitch));
      for (let r = 0; r < rows; r += 1) {
        for (let c = 0; c < cols; c += 1) {
          const n = horizonIndex * 800 + objectiveIndex * 160 + r * cols + c;
          dots.push({
            x: cx + (c - (cols - 1) / 2) * pitch + (hash(n) - 0.5) * 1.4,
            y: cy + (r - (rows - 1) / 2) * pitch + (hash(n + 2) - 0.5) * 1.4,
            r: selected ? 1.45 + hash(n) * 0.25 : 1.2 + hash(n) * 0.2,
            color: selected ? horizon.color : MUTED,
            a: selected ? (value === 0 ? 0.28 : 0.62 + fill * 0.34) : 0.22,
          });
        }
      }
    });
  });
  return dots;
}

export function foundationTown(width: number, height: number, active = 0): Dot[] {
  const dots: Dot[] = [];
  const buildings = [
    { x: 0.18, h: 0.28, color: NAVY },
    { x: 0.34, h: 0.36, color: INK },
    { x: 0.5, h: 0.42, color: OXBLOOD },
    { x: 0.66, h: 0.24, color: BRASS },
    { x: 0.82, h: 0.32, color: SAGE },
  ];
  buildings.forEach((building, index) => {
    const selected = index === active;
    const w = width * 0.1;
    const h = height * building.h;
    const left = building.x * width - w / 2;
    const top = height * 0.72 - h;
    const step = selected ? 5 : 6.5;
    for (let y = top; y < top + h; y += step) {
      for (let x = left; x < left + w; x += step) {
        const i = index * 200 + y + x;
        dots.push({
          x: x + (hash(i) - 0.5) * 2.4,
          y: y + (hash(i + 2) - 0.5) * 2.4,
          r: selected ? 1.55 : 1.2,
          color: selected ? OXBLOOD : building.color,
          a: selected ? 0.92 : 0.55,
        });
      }
    }
  });
  return dots;
}

export function peerColumns(width: number, height: number, values: number[], highlight = 0): Dot[] {
  const max = Math.max(...values.filter((value) => Number.isFinite(value) && value > 0), 1);
  const dots: Dot[] = [];
  values.forEach((value, index) => {
    const capped = Math.min(value, max);
    const rows = Math.max(2, Math.round((capped / max) * 28));
    const x = ((index + 0.7) / (values.length + 0.4)) * width;
    for (let row = 0; row < rows; row += 1) {
      for (let col = 0; col < 5; col += 1) {
        const i = index * 200 + row * 5 + col;
        dots.push({
          x: x + (col - 2) * 6 + (hash(i) - 0.5) * 2.2,
          y: height * 0.82 - row * 8 + (hash(i + 3) - 0.5) * 2.2,
          r: 1.25 + hash(i) * 0.3,
          color: index === highlight ? OXBLOOD : INK,
          a: index === highlight ? 0.92 : 0.45,
        });
      }
    }
  });
  return dots;
}

export function pathwayScene(width: number, height: number, stage: number): Dot[] {
  const dots: Dot[] = [];
  for (let i = 0; i < 90; i += 1) {
    const t = i / 89;
    dots.push({
      x: width * (0.12 + t * 0.76),
      y: height * (0.62 - Math.sin(t * Math.PI) * 0.18) + (hash(i) - 0.5) * 4,
      r: 1.2,
      color: INK,
      a: 0.4,
    });
  }
  const stages = [
    { x: 0.22, color: OXBLOOD },
    { x: 0.5, color: BRASS },
    { x: 0.78, color: NAVY },
  ];
  stages.forEach((item, index) => {
    const selected = index === stage;
    for (let i = 0; i < 70; i += 1) {
      const angle = (i / 70) * Math.PI * 2;
      const radius = selected ? 34 : 26;
      dots.push({
        x: item.x * width + Math.cos(angle) * radius,
        y: height * 0.48 + Math.sin(angle) * radius * 0.72,
        r: selected ? 1.5 : 1.15,
        color: selected ? OXBLOOD : item.color,
        a: selected ? 0.9 : 0.45,
      });
    }
  });
  return dots;
}

export function useCaseScene(width: number, height: number, kind: 'nuru' | 'chilecompra' | 'mbaza'): Dot[] {
  const dots: Dot[] = [];
  if (kind === 'nuru') {
    for (let row = 0; row < 8; row += 1) {
      for (let col = 0; col < 12; col += 1) {
        const i = row * 12 + col;
        dots.push({
          x: width * 0.18 + col * 18 + (hash(i) - 0.5) * 3,
          y: height * 0.42 + row * 14,
          r: 1.25,
          color: SAGE,
          a: 0.7,
        });
      }
    }
    for (let i = 0; i < 40; i += 1) {
      dots.push({
        x: width * 0.72 + (hash(i) - 0.5) * 28,
        y: height * 0.38 + i * 2.4,
        r: 1.3,
        color: OXBLOOD,
        a: 0.85,
      });
    }
  } else if (kind === 'chilecompra') {
    for (let i = 0; i < 160; i += 1) {
      const col = i % 10;
      const row = Math.floor(i / 10);
      dots.push({
        x: width * 0.28 + col * 16,
        y: height * 0.28 + row * 16,
        r: 1.25,
        color: row < 4 ? INK : BRASS,
        a: 0.75,
      });
    }
  } else {
    for (let i = 0; i < 120; i += 1) {
      const angle = hash(i) * Math.PI * 2;
      const radius = 20 + hash(i + 3) * 70;
      dots.push({
        x: width * 0.5 + Math.cos(angle) * radius,
        y: height * 0.5 + Math.sin(angle) * radius * 0.7,
        r: 1.3,
        color: i % 5 === 0 ? OXBLOOD : INK,
        a: 0.7,
      });
    }
  }
  return dots;
}

export function crowdScene(width: number, height: number): Dot[] {
  const dots: Dot[] = [];
  const cols = 28;
  const rows = 6;
  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      const i = row * cols + col;
      const cx = ((col + 0.5) / cols) * width;
      const cy = height * 0.28 + row * (height * 0.11);
      dots.push({ x: cx, y: cy - 7, r: 1.5, color: INK, a: 0.8 });
      dots.push({ x: cx, y: cy + 2, r: 1.3, color: row % 2 === 0 ? INK : MUTED, a: 0.7 });
      dots.push({ x: cx - 3, y: cy + 8, r: 1.1, color: INK, a: 0.55 });
      dots.push({ x: cx + 3, y: cy + 8, r: 1.1, color: INK, a: 0.55 });
    }
  }
  return dots;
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
