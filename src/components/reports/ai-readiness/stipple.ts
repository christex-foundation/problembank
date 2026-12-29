import { SL_DISTRICTS } from '@/data/reports/sierra-leone-map';

export const INK = '#16130E';

export type Dot = {
  x: number;
  y: number;
  r: number;
  color: string;
  a: number;
};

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
