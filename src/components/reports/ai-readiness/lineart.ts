import {
  BRASS,
  INK,
  MUTED,
  NAVY,
  OXBLOOD,
  SAGE,
  hash,
  sampleSierraLeone,
  type Dot,
} from './stipple';

type Point = { x: number; y: number };

function push(dots: Dot[], x: number, y: number, color: string, a = 0.88, r = 1.05) {
  dots.push({ x, y, r, color, a });
}

function unit(width: number, height: number) {
  return Math.min(width, height) / 420;
}

export function stroke(
  dots: Dot[],
  points: readonly Point[],
  color: string,
  step = 2.2,
  a = 0.88,
  r = 1.05,
) {
  if (points.length === 0) return;
  if (points.length === 1) {
    push(dots, points[0].x, points[0].y, color, a, r);
    return;
  }
  for (let i = 0; i < points.length - 1; i += 1) {
    const aPt = points[i];
    const bPt = points[i + 1];
    const dx = bPt.x - aPt.x;
    const dy = bPt.y - aPt.y;
    const len = Math.hypot(dx, dy);
    const n = Math.max(1, Math.round(len / step));
    for (let s = 0; s <= n; s += 1) {
      const t = s / n;
      push(dots, aPt.x + dx * t, aPt.y + dy * t, color, a, r);
    }
  }
}

export function line(
  dots: Dot[],
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color: string,
  step = 2.2,
  a = 0.88,
) {
  stroke(dots, [{ x: x1, y: y1 }, { x: x2, y: y2 }], color, step, a);
}

export function ellipse(
  dots: Dot[],
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  color: string,
  step = 2.2,
  a = 0.88,
) {
  const count = Math.max(16, Math.round((Math.PI * (rx + ry)) / step));
  const points: Point[] = [];
  for (let i = 0; i <= count; i += 1) {
    const t = (i / count) * Math.PI * 2;
    points.push({ x: cx + Math.cos(t) * rx, y: cy + Math.sin(t) * ry });
  }
  stroke(dots, points, color, step, a);
}

export function rect(
  dots: Dot[],
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
  step = 2.2,
  a = 0.88,
) {
  stroke(
    dots,
    [
      { x, y },
      { x: x + w, y },
      { x: x + w, y: y + h },
      { x, y: y + h },
      { x, y },
    ],
    color,
    step,
    a,
  );
}

function fillEllipse(
  dots: Dot[],
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  color: string,
  density: number,
  seed: number,
  a = 0.72,
) {
  const step = Math.max(1.3, density);
  for (let y = -ry; y <= ry; y += step) {
    for (let x = -rx; x <= rx; x += step) {
      if ((x * x) / (rx * rx) + (y * y) / (ry * ry) > 1) continue;
      const n = seed + x * 0.17 + y * 0.31;
      push(dots, cx + x + (hash(n) - 0.5) * 0.5, cy + y + (hash(n + 2) - 0.5) * 0.5, color, a, 0.95);
    }
  }
}

function fillRect(
  dots: Dot[],
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
  density: number,
  seed: number,
  a = 0.34,
) {
  const step = Math.max(1.45, density);
  const cols = Math.max(1, Math.round(w / step));
  const rows = Math.max(1, Math.round(h / step));
  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      const n = seed + row * 19 + col;
      push(
        dots,
        x + ((col + 0.5) / cols) * w + (hash(n) - 0.5) * 0.7,
        y + ((row + 0.5) / rows) * h + (hash(n + 4) - 0.5) * 0.7,
        color,
        a + hash(n + 6) * 0.1,
        0.9,
      );
    }
  }
}

function fillPoly(dots: Dot[], points: readonly Point[], color: string, density: number, seed: number, a = 0.28) {
  if (points.length < 3) return;
  let minX = points[0].x;
  let maxX = points[0].x;
  let minY = points[0].y;
  let maxY = points[0].y;
  for (const point of points) {
    minX = Math.min(minX, point.x);
    maxX = Math.max(maxX, point.x);
    minY = Math.min(minY, point.y);
    maxY = Math.max(maxY, point.y);
  }
  const step = Math.max(1.35, density);
  let n = 0;
  for (let y = minY; y <= maxY; y += step) {
    for (let x = minX; x <= maxX; x += step) {
      if (!inside(points, x, y)) continue;
      push(dots, x + (hash(seed + n) - 0.5) * 0.6, y + (hash(seed + n + 3) - 0.5) * 0.6, color, a, 0.9);
      n += 1;
    }
  }
}

function inside(points: readonly Point[], x: number, y: number) {
  let hit = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i, i += 1) {
    const yi = points[i].y;
    const yj = points[j].y;
    const xi = points[i].x;
    const xj = points[j].x;
    const crosses = yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi + 0.0001) + xi;
    if (crosses) hit = !hit;
  }
  return hit;
}

function capsule(
  dots: Dot[],
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  radius: number,
  color: string,
  a = 0.8,
) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const nx = (-dy / len) * radius;
  const ny = (dx / len) * radius;
  const body = [
    { x: x1 + nx, y: y1 + ny },
    { x: x2 + nx, y: y2 + ny },
    { x: x2 - nx, y: y2 - ny },
    { x: x1 - nx, y: y1 - ny },
  ];
  fillPoly(dots, body, color, 1.2, x1 * 3 + y2, a);
  fillEllipse(dots, x1, y1, radius, radius, color, 1.15, x1 + y1, a);
  fillEllipse(dots, x2, y2, radius * 0.92, radius * 0.92, color, 1.15, x2 + y2, a);
}

export function person(
  dots: Dot[],
  x: number,
  y: number,
  scale: number,
  opts: {
    color?: string;
    phone?: boolean;
    lit?: boolean;
    seated?: boolean;
    fade?: boolean;
    reach?: boolean;
  } = {},
) {
  const color = opts.color ?? INK;
  const fade = opts.fade ? 0.28 : 1;
  const s = Math.max(0.55, scale);
  const lean = (hash(x * 0.17 + y * 0.31) - 0.5) * 1.4 * s;
  const stride = (hash(x * 0.41 + y * 0.13) - 0.5) * 1.6 * s;
  const headY = y - (opts.seated ? 17.2 : 23.2) * s;
  const density = 1.15;
  fillEllipse(dots, x + lean * 0.25, headY, 3.7 * s, 4.3 * s, color, density, x + y, 0.96 * fade);
  fillEllipse(dots, x + lean * 0.25 + 1.1 * s, headY + 0.3 * s, 1.8 * s, 2.6 * s, color, density, x, 0.5 * fade);
  capsule(dots, x + lean * 0.15, headY + 3.8 * s, x + lean * 0.1, y - (opts.seated ? 13.2 : 18.2) * s, 1.35 * s, color, 0.9 * fade);

  const shoulder = y - (opts.seated ? 13.4 : 18.4) * s;
  const hip = y - (opts.seated ? 5.2 : 8.4) * s;
  const torso = [
    { x: x - 6.4 * s + lean, y: shoulder },
    { x: x + 6.2 * s + lean, y: shoulder + 0.3 * s },
    { x: x + 4.6 * s, y: hip },
    { x: x - 4.4 * s, y: hip + 0.2 * s },
  ];
  fillPoly(dots, torso, color, density, x * 5 + y, 0.94 * fade);
  fillPoly(
    dots,
    [
      { x: x + 1.4 * s, y: shoulder + 0.6 * s },
      { x: x + 5.6 * s + lean, y: shoulder + 0.8 * s },
      { x: x + 4.1 * s, y: hip - 0.2 * s },
      { x: x + 1.2 * s, y: hip },
    ],
    color,
    density,
    x + 9,
    0.48 * fade,
  );

  if (opts.seated) {
    capsule(dots, x - 5.2 * s, shoulder + 1.4 * s, x - 9.2 * s, y - 6.4 * s, 1.55 * s, color, 0.88 * fade);
    const handX = x + (opts.reach || opts.phone ? 8.6 : 9.4) * s;
    const handY = y - (opts.phone ? 12.4 : opts.reach ? 10.2 : 5.6) * s;
    capsule(dots, x + 5.4 * s, shoulder + 1.2 * s, handX, handY, 1.55 * s, color, 0.88 * fade);
    capsule(dots, x - 2.4 * s, hip, x - 8.2 * s, y + 1.6 * s, 1.8 * s, color, 0.9 * fade);
    capsule(dots, x + 2.6 * s, hip, x + 8.4 * s, y + 1.8 * s, 1.8 * s, color, 0.9 * fade);
    fillEllipse(dots, x - 8.4 * s, y + 2.6 * s, 2.4 * s, 1.3 * s, color, density, x, 0.86 * fade);
    fillEllipse(dots, x + 8.6 * s, y + 2.8 * s, 2.4 * s, 1.3 * s, color, density, y, 0.86 * fade);
  } else {
    capsule(dots, x - 5.4 * s + lean, shoulder + 1.2 * s, x - 8.2 * s, y - 8.4 * s, 1.5 * s, color, 0.88 * fade);
    const handX = x + (opts.phone || opts.reach ? 7.6 : 8.1) * s;
    const handY = y - (opts.phone ? 18.6 : opts.reach ? 14.2 : 8.2) * s;
    capsule(dots, x + 5.4 * s + lean, shoulder + 1.1 * s, handX, handY, 1.5 * s, color, 0.88 * fade);
    capsule(dots, x - 2.5 * s, hip, x - 3.8 * s + stride, y - 0.2 * s, 1.85 * s, color, 0.9 * fade);
    capsule(dots, x + 2.6 * s, hip, x + 4.4 * s - stride, y - 0.1 * s, 1.85 * s, color, 0.9 * fade);
    fillEllipse(dots, x - 4.1 * s + stride, y + 0.8 * s, 2.5 * s, 1.25 * s, color, density, x, 0.88 * fade);
    fillEllipse(dots, x + 4.6 * s - stride, y + 0.9 * s, 2.5 * s, 1.25 * s, color, density, y, 0.88 * fade);
  }

  if (opts.phone) {
    const px = x + 7.2 * s;
    const py = y - (opts.seated ? 16.8 : 23.4) * s;
    const phone = opts.lit ? OXBLOOD : MUTED;
    rect(dots, px, py, 6.4 * s, 10.4 * s, phone, 1.4, opts.lit ? 0.98 : 0.42);
    fillRect(dots, px + 0.45 * s, py + 0.5 * s, 5.5 * s, 8.8 * s, phone, Math.max(1.3, 1.15 * s), px, opts.lit ? 0.86 : 0.12);
  }
}

function block(
  dots: Dot[],
  x: number,
  y: number,
  w: number,
  h: number,
  dx: number,
  dy: number,
  color: string,
  fill = 0.3,
) {
  const front = [
    { x, y: y - h },
    { x: x + w, y: y - h },
    { x: x + w, y },
    { x, y },
  ];
  const side = [
    { x: x + w, y: y - h },
    { x: x + w + dx, y: y - h - dy },
    { x: x + w + dx, y: y - dy },
    { x: x + w, y },
  ];
  const top = [
    { x, y: y - h },
    { x: x + dx, y: y - h - dy },
    { x: x + w + dx, y: y - h - dy },
    { x: x + w, y: y - h },
  ];
  fillPoly(dots, front, color, 1.65, x + y, fill);
  fillPoly(dots, side, color, 1.6, x + 3, fill + 0.1);
  fillPoly(dots, top, color, 1.55, y, fill + 0.06);
  stroke(dots, [...front, front[0]], color, 1.8, 0.92);
  stroke(dots, side, color, 1.8, 0.86);
  stroke(dots, top, color, 1.8, 0.8);
}

function house(dots: Dot[], x: number, y: number, s: number, lit: boolean) {
  const wall = lit ? BRASS : MUTED;
  const a = lit ? 0.94 : 0.5;
  const front = [
    { x: x - 12 * s, y: y - 1 * s },
    { x: x + 8 * s, y: y - 1 * s },
    { x: x + 8 * s, y: y + 13 * s },
    { x: x - 12 * s, y: y + 13 * s },
  ];
  const side = [
    { x: x + 8 * s, y: y - 1 * s },
    { x: x + 15 * s, y: y - 5 * s },
    { x: x + 15 * s, y: y + 9 * s },
    { x: x + 8 * s, y: y + 13 * s },
  ];
  const roof = [
    { x: x - 14 * s, y: y - 1 * s },
    { x: x - 2 * s, y: y - 12 * s },
    { x: x + 10 * s, y: y - 1 * s },
  ];
  const roofSide = [
    { x: x - 2 * s, y: y - 12 * s },
    { x: x + 10 * s, y: y - 1 * s },
    { x: x + 16 * s, y: y - 5 * s },
    { x: x + 5 * s, y: y - 15 * s },
  ];
  fillPoly(dots, front, wall, Math.max(1.45, 1.35 * s), x + y, lit ? 0.42 : 0.16);
  fillPoly(dots, side, wall, Math.max(1.45, 1.35 * s), x + 4, lit ? 0.56 : 0.22);
  fillPoly(dots, roof, wall, Math.max(1.4, 1.3 * s), y, lit ? 0.5 : 0.18);
  fillPoly(dots, roofSide, wall, Math.max(1.4, 1.3 * s), x, lit ? 0.62 : 0.2);
  for (let course = 1; course <= 3; course += 1) {
    const t = course / 4;
    line(dots, x - 14 * s + 12 * s * t, y - 1 * s - 11 * s * t, x + 10 * s - 12 * s * t, y - 1 * s - 11 * s * t, wall, 1.6, a * 0.55);
  }
  rect(dots, x + 11.2 * s, y - 12.4 * s, 2.2 * s, 5.2 * s, wall, 1.5, a);
  stroke(dots, [...front, front[0]], wall, 1.6, a);
  stroke(dots, side, wall, 1.6, a);
  stroke(dots, roof, wall, 1.6, a);
  stroke(dots, roofSide, wall, 1.6, a * 0.9);
  rect(dots, x - 4.2 * s, y + 5.2 * s, 4.6 * s, 7.4 * s, wall, 1.5, a);
  rect(dots, x - 10 * s, y + 2.2 * s, 4.2 * s, 4.2 * s, lit ? BRASS : MUTED, 1.5, a);
  if (lit) fillRect(dots, x - 9.6 * s, y + 2.6 * s, 3.4 * s, 3.4 * s, BRASS, Math.max(1.5, 1.3 * s), x, 0.62);
  rect(dots, x + 1.2 * s, y + 2.4 * s, 4.4 * s, 4.2 * s, wall, 1.5, a);
}

function mast(dots: Dot[], x: number, y: number, h: number) {
  const base = 18;
  fillRect(dots, x - base, y - 4, base * 2, 6, INK, 1.6, x, 0.36);
  line(dots, x - base, y, x + base, y, INK, 1.7, 0.92);
  line(dots, x - 7, y, x - 2.2, y - h, INK, 1.7, 0.94);
  line(dots, x + 7, y, x + 2.2, y - h, INK, 1.7, 0.94);
  const steps = Math.max(5, Math.round(h / 16));
  for (let i = 1; i <= steps; i += 1) {
    const t = i / (steps + 1);
    const yy = y - h * t;
    const w = 7 - t * 4.4;
    line(dots, x - w, yy, x + w, yy, INK, 1.6, 0.88);
    line(dots, x - w, yy, x + w, yy - h / (steps + 2), INK, 1.7, 0.7);
    line(dots, x + w, yy, x - w, yy - h / (steps + 2), INK, 1.7, 0.7);
  }
  fillEllipse(dots, x - 8, y - h + 8, 5.5, 3.2, SAGE, 1.6, x, 0.45);
  fillEllipse(dots, x + 8, y - h + 8, 5.5, 3.2, SAGE, 1.6, y, 0.45);
  ellipse(dots, x - 8, y - h + 8, 5.6, 3.3, SAGE, 1.6, 0.92);
  ellipse(dots, x + 8, y - h + 8, 5.6, 3.3, SAGE, 1.6, 0.92);
  line(dots, x, y - h, x, y - h - 10, INK, 1.6, 0.9);
}

function priceTag(dots: Dot[], x: number, y: number, s: number) {
  stroke(
    dots,
    [
      { x, y },
      { x: x + 28 * s, y },
      { x: x + 36 * s, y: y + 12 * s },
      { x: x + 28 * s, y: y + 24 * s },
      { x, y: y + 24 * s },
      { x, y },
    ],
    OXBLOOD,
    1.9,
    0.94,
  );
  fillRect(dots, x + 2 * s, y + 2 * s, 24 * s, 20 * s, OXBLOOD, 3.2 * s, x, 0.16);
  ellipse(dots, x + 7 * s, y + 12 * s, 2.2 * s, 2.2 * s, OXBLOOD, 1.6, 0.94);
  line(dots, x + 14 * s, y + 8 * s, x + 26 * s, y + 8 * s, OXBLOOD, 1.8, 0.82);
  line(dots, x + 14 * s, y + 16 * s, x + 24 * s, y + 16 * s, OXBLOOD, 1.8, 0.82);
}

function leaf(dots: Dot[], x: number, y: number, s: number, diseased: boolean, tilt = 0) {
  const color = diseased ? OXBLOOD : SAGE;
  const rx = 7.4 * s;
  const ry = 13.5 * s;
  const points: Point[] = [];
  for (let i = 0; i <= 28; i += 1) {
    const t = (i / 28) * Math.PI * 2;
    const px = Math.cos(t) * rx;
    const py = Math.sin(t) * ry;
    points.push({
      x: x + px * Math.cos(tilt) - py * Math.sin(tilt),
      y: y + px * Math.sin(tilt) + py * Math.cos(tilt),
    });
  }
  fillPoly(dots, points, color, 2.1 * s, x + y, diseased ? 0.42 : 0.3);
  stroke(dots, points, color, 1.7, 0.92);
  line(dots, x, y - ry * Math.cos(tilt), x, y + ry * Math.cos(tilt), color, 1.7, 0.8);
  line(dots, x - 4.2 * s, y - 2 * s, x + 3.6 * s, y + 3.4 * s, color, 1.7, 0.62);
  if (diseased) fillEllipse(dots, x + 2.2 * s, y - 1.4 * s, 2.8 * s, 3.2 * s, OXBLOOD, 1.4 * s, x, 0.86);
}

function plant(dots: Dot[], x: number, y: number, s: number, diseased: boolean) {
  line(dots, x, y, x - 1.2 * s, y - 28 * s, SAGE, 1.8, 0.9);
  leaf(dots, x - 9 * s, y - 16 * s, 0.78 * s, false, -0.7);
  leaf(dots, x + 8 * s, y - 20 * s, 0.82 * s, diseased, 0.65);
  leaf(dots, x - 2 * s, y - 30 * s, 0.7 * s, false, -0.15);
  leaf(dots, x + 6 * s, y - 8 * s, 0.62 * s, false, 0.9);
}

function tree(dots: Dot[], x: number, y: number, s: number) {
  fillRect(dots, x - 1.6 * s, y - 28 * s, 3.2 * s, 28 * s, INK, 1.5, x, 0.34);
  line(dots, x, y, x, y - 28 * s, INK, 1.7, 0.9);
  fillEllipse(dots, x - 2 * s, y - 40 * s, 17 * s, 19 * s, INK, 1.7 * s, x + y, 0.42);
  fillEllipse(dots, x + 4 * s, y - 36 * s, 11 * s, 12 * s, INK, 1.6 * s, y, 0.28);
  ellipse(dots, x, y - 40 * s, 17 * s, 19 * s, INK, 1.8, 0.78);
}

function serverUnit(dots: Dot[], x: number, y: number, color: string, s = 1) {
  rect(dots, x, y, 14 * s, 9 * s, color, 1.7, 0.92);
  fillRect(dots, x + 0.6 * s, y + 0.6 * s, 12.6 * s, 7.6 * s, color, 2.4 * s, x + y, 0.3);
  push(dots, x + 11 * s, y + 4.5 * s, color, 0.95, 1.15);
}

function page(dots: Dot[], x: number, y: number, color: string, s = 1) {
  rect(dots, x, y, 15 * s, 19 * s, color, 1.7, 0.9);
  fillRect(dots, x + 1 * s, y + 1 * s, 13 * s, 17 * s, color, 3.2 * s, x + y, 0.12);
  line(dots, x + 3 * s, y + 6 * s, x + 12 * s, y + 6 * s, color, 1.8, 0.55);
  line(dots, x + 3 * s, y + 10 * s, x + 11 * s, y + 10 * s, color, 1.8, 0.5);
  line(dots, x + 3 * s, y + 14 * s, x + 10 * s, y + 14 * s, color, 1.8, 0.45);
}

function ground(dots: Dot[], width: number, height: number, y: number) {
  line(dots, width * 0.04, y, width * 0.96, y, INK, 2.1, 0.7);
  fillRect(dots, width * 0.04, y, width * 0.92, height - y - 4, INK, 12, 4, 0.06);
}

export function peopleFieldArt(width: number, height: number, count: number): Dot[] {
  const dots: Dot[] = [];
  fillPoly(
    dots,
    [
      { x: width * 0.04, y: height * 0.18 },
      { x: width * 0.96, y: height * 0.12 },
      { x: width * 0.98, y: height * 0.94 },
      { x: width * 0.02, y: height * 0.96 },
    ],
    INK,
    8,
    4,
    0.05,
  );
  line(dots, width * 0.06, height * 0.9, width * 0.94, height * 0.86, INK, 2, 0.45);
  tree(dots, width * 0.08, height * 0.42, Math.max(0.8, Math.min(width, height) / 520));
  tree(dots, width * 0.92, height * 0.38, Math.max(0.75, Math.min(width, height) / 560));
  const people = scatter(count, width * 0.1, width * 0.9, height * 0.28, height * 0.88, 19, 16);
  people.forEach((point, index) => {
    const depth = (point.y - height * 0.28) / Math.max(1, height * 0.6);
    person(dots, point.x, point.y, 0.85 + depth * 0.7, {
      color: hash(index + 3) > 0.92 ? OXBLOOD : INK,
      seated: hash(index + 6) > 0.84,
      reach: hash(index + 9) > 0.9,
    });
  });
  return dots;
}

function stakeholderMark(dots: Dot[], id: string, x: number, y: number, s: number) {
  if (id === 'government') {
    const hall = [
      { x: x - 16 * s, y: y - 4 * s },
      { x: x + 16 * s, y: y - 4 * s },
      { x: x + 16 * s, y: y + 12 * s },
      { x: x - 16 * s, y: y + 12 * s },
    ];
    fillPoly(dots, hall, INK, 1.45 * s, x, 0.32);
    stroke(dots, [...hall, hall[0]], INK, 1.6, 0.92);
    const roof = [
      { x: x - 18 * s, y: y - 4 * s },
      { x, y: y - 14 * s },
      { x: x + 18 * s, y: y - 4 * s },
    ];
    fillPoly(dots, roof, INK, 1.4 * s, y, 0.4);
    stroke(dots, roof, INK, 1.6, 0.92);
    for (let i = 0; i < 3; i += 1) {
      rect(dots, x - 12 * s + i * 9 * s, y, 4 * s, 8 * s, INK, 1.5, 0.86);
    }
    return;
  }
  if (id === 'telecoms') {
    mast(dots, x, y + 14 * s, 28 * s);
    house(dots, x + 18 * s, y + 6 * s, 0.72 * s, true);
    return;
  }
  if (id === 'universities') {
    const left = [
      { x: x - 16 * s, y: y - 8 * s },
      { x: x - 1 * s, y: y - 4 * s },
      { x: x - 1 * s, y: y + 10 * s },
      { x: x - 16 * s, y: y + 6 * s },
    ];
    const right = [
      { x: x + 1 * s, y: y - 4 * s },
      { x: x + 16 * s, y: y - 8 * s },
      { x: x + 16 * s, y: y + 6 * s },
      { x: x + 1 * s, y: y + 10 * s },
    ];
    fillPoly(dots, left, SAGE, 1.4 * s, x, 0.4);
    fillPoly(dots, right, SAGE, 1.4 * s, y, 0.32);
    stroke(dots, [...left, left[0]], INK, 1.6, 0.9);
    stroke(dots, [...right, right[0]], INK, 1.6, 0.9);
    line(dots, x, y - 4 * s, x, y + 10 * s, INK, 1.6, 0.9);
    return;
  }
  if (id === 'civic') {
    rect(dots, x - 16 * s, y - 2 * s, 32 * s, 14 * s, NAVY, 1.6, 0.9);
    fillRect(dots, x - 15 * s, y - 1 * s, 30 * s, 12 * s, NAVY, 1.5 * s, x, 0.28);
    const awning = [
      { x: x - 18 * s, y: y - 2 * s },
      { x: x + 18 * s, y: y - 2 * s },
      { x: x + 14 * s, y: y - 10 * s },
      { x: x - 14 * s, y: y - 10 * s },
    ];
    fillPoly(dots, awning, NAVY, 1.4 * s, y, 0.42);
    stroke(dots, [...awning, awning[0]], NAVY, 1.6, 0.92);
    rect(dots, x - 4 * s, y + 4 * s, 8 * s, 8 * s, NAVY, 1.5, 0.88);
    return;
  }
  rect(dots, x - 14 * s, y + 2 * s, 28 * s, 8 * s, OXBLOOD, 1.6, 0.9);
  fillRect(dots, x - 13 * s, y + 3 * s, 26 * s, 6 * s, OXBLOOD, 1.5 * s, x, 0.3);
  page(dots, x - 8 * s, y - 10 * s, OXBLOOD, 0.7 * s);
  page(dots, x + 1 * s, y - 11 * s, INK, 0.7 * s);
}

function gatherStakeholders(dots: Dot[], width: number, height: number, spots: ReadonlyArray<{ id: string; x: number; y: number }>) {
  const scale = Math.max(1.15, Math.min(width, height) / 380);
  spots.forEach((spot) => {
    const x = spot.x * width;
    const y = spot.y * height;
    stakeholderMark(dots, spot.id, x, y - 16 * scale, scale);
    person(dots, x - 18 * scale, y + 20 * scale, 1.35 * scale, { color: INK });
    person(dots, x + 2 * scale, y + 22 * scale, 1.4 * scale, { color: INK, seated: spot.id === 'partners' });
    person(dots, x + 20 * scale, y + 20 * scale, 1.3 * scale, { color: INK });
  });
}

export function mapScene(width: number, height: number, count = 3400): Dot[] {
  const dots: Dot[] = [];
  const points = sampleSierraLeone(width, height, count);
  for (const [index, point] of points.entries()) {
    push(dots, point.x, point.y, INK, 0.84, 1.15 + hash(index) * 0.2);
  }
  gatherStakeholders(dots, width, height, [
    { id: 'government', x: 0.13, y: 0.2 },
    { id: 'telecoms', x: 0.86, y: 0.18 },
    { id: 'universities', x: 0.14, y: 0.7 },
    { id: 'civic', x: 0.86, y: 0.68 },
    { id: 'partners', x: 0.5, y: 0.86 },
  ]);
  return dots;
}

function scatter(
  count: number,
  left: number,
  right: number,
  top: number,
  bottom: number,
  seed: number,
  gap = 14,
) {
  const points: Point[] = [];
  let guard = 0;
  const spanX = Math.max(1, right - left);
  const spanY = Math.max(1, bottom - top);
  while (points.length < count && guard < count * 80) {
    guard += 1;
    const n = seed + guard * 17;
    const x = left + hash(n) * spanX;
    const y = top + hash(n + 3) * spanY;
    const depth = (y - top) / spanY;
    const minGap = gap * (0.72 + depth * 0.45);
    if (points.some((point) => Math.hypot(point.x - x, point.y - y) < minGap)) continue;
    points.push({ x, y });
  }
  let shrink = gap;
  while (points.length < count && shrink > 4) {
    shrink *= 0.86;
    guard = 0;
    while (points.length < count && guard < count * 40) {
      guard += 1;
      const n = seed + guard * 29 + points.length * 11;
      const x = left + hash(n) * spanX;
      const y = top + hash(n + 7) * spanY;
      if (points.some((point) => Math.hypot(point.x - x, point.y - y) < shrink)) continue;
      points.push({ x, y });
    }
  }
  while (points.length < count) {
    const i = points.length;
    points.push({
      x: left + hash(seed + i * 13) * spanX,
      y: top + hash(seed + i * 17 + 4) * spanY,
    });
  }
  return points.sort((a, b) => a.y - b.y);
}

function compounds(
  count: number,
  centers: ReadonlyArray<readonly [number, number]>,
  width: number,
  height: number,
  seed: number,
  spread: number,
) {
  const points: Point[] = [];
  for (let i = 0; i < count; i += 1) {
    const center = centers[i % centers.length];
    const ring = Math.floor(i / centers.length);
    const angle = hash(seed + i * 3) * Math.PI * 2;
    const radius = spread * (0.18 + ring * 0.22 + hash(seed + i) * 0.12);
    points.push({
      x: center[0] * width + Math.cos(angle) * radius * width,
      y: center[1] * height + Math.sin(angle) * radius * height * 0.72,
    });
  }
  return points.sort((a, b) => a.y - b.y);
}

function villageLane(dots: Dot[], width: number, height: number) {
  const near = [
    { x: width * 0.04, y: height * 0.7 },
    { x: width * 0.26, y: height * 0.66 },
    { x: width * 0.5, y: height * 0.68 },
    { x: width * 0.74, y: height * 0.64 },
  ];
  const far = near.map((point) => ({ x: point.x + width * 0.015, y: point.y - height * 0.035 }));
  fillPoly(dots, [...far, ...near.slice().reverse()], INK, 3.2, 12, 0.08);
  stroke(dots, near, INK, 1.8, 0.55);
  stroke(dots, far, INK, 1.8, 0.4);
}

export function usageCrowd(width: number, height: number, stage = 2): Dot[] {
  const dots: Dot[] = [];
  const s = unit(width, height);
  const groundY = height * 0.94;
  fillPoly(
    dots,
    [
      { x: width * 0.02, y: height * 0.28 },
      { x: width * 0.98, y: height * 0.24 },
      { x: width * 0.99, y: groundY },
      { x: width * 0.01, y: groundY },
    ],
    INK,
    7,
    2,
    0.05,
  );
  line(dots, width * 0.02, groundY, width * 0.98, groundY, INK, 2, 0.7);
  villageLane(dots, width, height);
  tree(dots, width * 0.07, height * 0.36, 0.9 * s);
  tree(dots, width * 0.62, height * 0.32, 0.78 * s);
  tree(dots, width * 0.93, height * 0.4, 0.7 * s);
  mast(dots, width * 0.36, height * 0.26, height * 0.16);

  if (stage >= 0) {
    for (let ring = 1; ring <= 3; ring += 1) {
      ellipse(dots, width * 0.36, height * 0.1, width * 0.09 * ring, height * 0.026 * ring, SAGE, 2.1, 0.38 + ring * 0.12);
    }
    const signal = [
      { x: width * 0.03, y: height * 0.3 },
      { x: width * 0.76, y: height * 0.27 },
      { x: width * 0.78, y: height * 0.9 },
      { x: width * 0.02, y: height * 0.92 },
    ];
    fillPoly(dots, signal, SAGE, 6.5, 8, 0.07);
    stroke(dots, [signal[1], signal[2]], SAGE, 2.2, 0.5);
    line(dots, width * 0.84, height * 0.07, width * 0.95, height * 0.18, OXBLOOD, 2, 0.92);
    line(dots, width * 0.95, height * 0.07, width * 0.84, height * 0.18, OXBLOOD, 2, 0.92);
  }

  const darkHomes = compounds(
    64,
    [
      [0.12, 0.34],
      [0.28, 0.32],
      [0.46, 0.35],
      [0.62, 0.33],
      [0.18, 0.44],
      [0.36, 0.46],
      [0.54, 0.43],
      [0.68, 0.45],
    ],
    width,
    height,
    57,
    0.07,
  );
  const litHomes = compounds(
    36,
    [
      [0.14, 0.54],
      [0.32, 0.56],
      [0.5, 0.53],
      [0.66, 0.55],
      [0.24, 0.63],
      [0.46, 0.64],
    ],
    width,
    height,
    41,
    0.075,
  );
  darkHomes.forEach((home, index) => {
    const depth = (home.y - height * 0.3) / (height * 0.18);
    house(dots, home.x, home.y, 0.52 + depth * 0.12 + hash(index + 4) * 0.05, false);
  });
  litHomes.forEach((home, index) => {
    const depth = (home.y - height * 0.5) / (height * 0.16);
    house(dots, home.x, home.y, 0.78 + depth * 0.1 + hash(index) * 0.05, stage >= 1);
  });

  const behind = scatter(57, width * 0.05, width * 0.74, height * 0.68, height * 0.84, 11, 22);
  const front = scatter(25, width * 0.08, width * 0.7, height * 0.82, height * 0.93, 23, 26);
  const outside = scatter(18, width * 0.81, width * 0.97, height * 0.42, height * 0.9, 29, 22);
  behind.forEach((point, index) => {
    const depth = (point.y - height * 0.66) / (height * 0.16);
    person(dots, point.x, point.y, 0.86 + depth * 0.18, {
      seated: hash(index + 2) > 0.76,
      reach: hash(index + 4) > 0.82,
    });
  });
  front.forEach((point, index) => {
    const depth = (point.y - height * 0.8) / (height * 0.13);
    person(dots, point.x, point.y, 1.08 + depth * 0.14, {
      phone: stage >= 2,
      lit: stage >= 2,
      color: stage >= 2 ? OXBLOOD : INK,
      seated: hash(index + 7) > 0.82,
      reach: stage < 2 && hash(index + 3) > 0.68,
    });
  });
  outside.forEach((point, index) => {
    const depth = (point.y - height * 0.42) / (height * 0.48);
    person(dots, point.x, point.y, 0.74 + depth * 0.22, {
      color: stage >= 0 ? MUTED : INK,
      fade: stage >= 0,
      seated: hash(index + 8) > 0.66,
      reach: hash(index + 1) > 0.78,
    });
  });

  if (stage >= 2) {
    priceTag(dots, width * 0.03, height * 0.86, Math.max(1.15, s));
    rect(dots, width * 0.18, height * 0.86, 18 * s, 26 * s, OXBLOOD, 1.5, 0.94);
    fillRect(dots, width * 0.186, height * 0.868, 15 * s, 22 * s, MUTED, 1.7, 4, 0.16);
    line(dots, width * 0.19, height * 0.88, width * 0.26, height * 0.94, OXBLOOD, 1.7, 0.9);
    house(dots, width * 0.9, height * 0.88, Math.max(1.15, s), false);
    ellipse(dots, width * 0.9, height * 0.8, 7 * s, 8 * s, MUTED, 1.5, 0.86);
    line(dots, width * 0.86, height * 0.76, width * 0.94, height * 0.84, OXBLOOD, 1.8, 0.92);
  }
  return dots;
}

function buildingShell(dots: Dot[], width: number, height: number, stage: number) {
  const left = width * 0.08;
  const frontW = width * 0.58;
  const base = height * 0.7;
  const wallH = height * 0.36;
  const dx = width * 0.16;
  const dy = height * 0.08;
  const eave = base - wallH;
  block(dots, left, base, frontW, wallH, dx, dy, INK, 0.26);

  const roof = [
    { x: left - width * 0.02, y: eave },
    { x: left + frontW * 0.42, y: eave - height * 0.16 },
    { x: left + frontW + width * 0.02, y: eave },
    { x: left + frontW + dx, y: eave - dy },
    { x: left + frontW * 0.42 + dx * 0.7, y: eave - height * 0.16 - dy * 0.55 },
    { x: left + dx * 0.15, y: eave - dy * 0.7 },
  ];
  fillPoly(dots, [roof[0], roof[1], roof[2]], INK, 1.55, 21, 0.34);
  fillPoly(dots, [roof[1], roof[4], roof[3], roof[2]], INK, 1.5, 24, 0.42);
  stroke(dots, [roof[0], roof[1], roof[2]], INK, 1.9, 0.94);
  stroke(dots, [roof[1], roof[4], roof[3]], INK, 1.9, 0.88);
  for (let course = 1; course <= 4; course += 1) {
    const t = course / 5;
    line(
      dots,
      left - width * 0.02 + (frontW * 0.44) * t,
      eave - height * 0.16 * t,
      left + frontW + width * 0.02 - (frontW * 0.56) * t,
      eave - height * 0.16 * t,
      INK,
      2.2,
      0.4,
    );
  }

  const doorX = left + frontW * 0.42;
  rect(dots, doorX, base - height * 0.16, width * 0.09, height * 0.16, INK, 1.8, 0.92);
  fillRect(dots, doorX + 2, base - height * 0.155, width * 0.08, height * 0.15, INK, 1.8, 8, 0.22);
  for (let i = 0; i < 2; i += 1) {
    const wx = left + width * 0.04 + i * width * 0.16;
    rect(dots, wx, eave + height * 0.06, width * 0.1, height * 0.1, INK, 1.8, 0.86);
    line(dots, wx + width * 0.05, eave + height * 0.06, wx + width * 0.05, eave + height * 0.16, INK, 1.8, 0.7);
    line(dots, wx, eave + height * 0.11, wx + width * 0.1, eave + height * 0.11, INK, 1.8, 0.7);
  }
  rect(dots, left + frontW + dx * 0.28, eave - dy * 0.35 + height * 0.08, width * 0.07, height * 0.09, INK, 1.7, 0.8);

  const yard = [
    { x: left - width * 0.02, y: base },
    { x: left + frontW + dx, y: base - dy },
    { x: left + frontW + dx + width * 0.04, y: height * 0.9 },
    { x: width * 0.04, y: height * 0.92 },
  ];
  fillPoly(dots, yard, INK, 7, 5, 0.05);
  stroke(dots, yard, INK, 1.8, 0.45);

  if (stage >= 4) {
    rect(dots, left - 8, base, frontW + dx + 16, height * 0.08, NAVY, 1.9, 0.92);
    fillRect(dots, left - 8, base, frontW + dx + 16, height * 0.08, NAVY, 2, 40, 0.32);
    page(dots, width * 0.38, height * 0.78, NAVY, 1.2);
    page(dots, width * 0.46, height * 0.775, NAVY, 1.2);
  }
}

export function foundationPlace(width: number, height: number, stage = 0): Dot[] {
  const dots: Dot[] = [];
  const figure = Math.max(2.15, Math.min(width, height) / 168);
  fillPoly(
    dots,
    [
      { x: width * 0.04, y: height * 0.68 },
      { x: width * 0.94, y: height * 0.62 },
      { x: width * 0.98, y: height * 0.94 },
      { x: width * 0.02, y: height * 0.96 },
    ],
    INK,
    8,
    3,
    0.05,
  );
  tree(dots, width * 0.9, height * 0.58, Math.max(0.9, figure * 0.35));
  buildingShell(dots, width, height, stage);

  if (stage >= 0) {
    const shelfX = width * 0.12;
    const shelfY = height * 0.4;
    for (let i = 0; i < 4; i += 1) {
      rect(dots, shelfX, shelfY + i * height * 0.045, width * 0.2, height * 0.038, INK, 1.7, 0.9);
      if (i === 1 || i === 3) {
        rect(dots, shelfX + width * 0.03, shelfY + i * height * 0.045 + 2, width * 0.022, height * 0.03, i === 1 ? OXBLOOD : INK, 1.5, 0.78);
      }
    }
    rect(dots, width * 0.12, height * 0.6, width * 0.18, height * 0.07, BRASS, 1.8, 0.92);
    fillRect(dots, width * 0.125, height * 0.605, width * 0.17, height * 0.06, BRASS, 1.8, 21, 0.34);
    page(dots, width * 0.16, height * 0.575, OXBLOOD, 1.15);
    person(dots, width * 0.2, height * 0.64, figure * 0.9, { reach: true });
    page(dots, width * 0.26, height * 0.5, OXBLOOD, 1.05);
    person(dots, width * 0.42, height * 0.9, figure * 0.88, { seated: true });
  }

  if (stage >= 1) {
    mast(dots, width * 0.78, height * 0.42, height * 0.2);
    line(dots, width * 0.78, height * 0.28, width * 0.56, height * 0.4, SAGE, 2, 0.86);
    house(dots, width * 0.84, height * 0.64, 1.2, true);
    house(dots, width * 0.93, height * 0.68, 1.05, false);
    person(dots, width * 0.72, height * 0.9, figure * 0.9, { phone: true, lit: false, reach: true });
  }

  if (stage >= 2) {
    block(dots, width * 0.46, height * 0.66, width * 0.12, height * 0.22, width * 0.04, height * 0.025, NAVY, 0.34);
    for (let i = 0; i < 5; i += 1) {
      line(dots, width * 0.48, height * 0.48 + i * height * 0.03, width * 0.56, height * 0.48 + i * height * 0.03, NAVY, 1.7, 0.8);
    }
    person(dots, width * 0.58, height * 0.9, figure * 0.88, { reach: true, color: NAVY });
  }

  if (stage >= 3) {
    rect(dots, width * 0.18, height * 0.72, width * 0.3, height * 0.035, INK, 1.8, 0.9);
    fillRect(dots, width * 0.185, height * 0.722, width * 0.29, height * 0.028, INK, 1.8, 17, 0.24);
    person(dots, width * 0.16, height * 0.84, figure * 0.76, { seated: true, reach: true });
    person(dots, width * 0.32, height * 0.84, figure * 0.76, { seated: true, color: OXBLOOD, phone: true, lit: true });
    person(dots, width * 0.48, height * 0.84, figure * 0.74, { seated: true, reach: true });
  }

  if (stage >= 4) {
    person(dots, width * 0.07, height * 0.93, figure * 0.72, { reach: true, color: NAVY });
    page(dots, width * 0.13, height * 0.82, NAVY, 1.15);
    person(dots, width * 0.78, height * 0.93, figure * 0.7, { seated: true });
  }

  return dots;
}

function miniCrowd(dots: Dot[], x: number, y: number, w: number, h: number, total: number, lit: number) {
  const patch = [
    { x: x + w * 0.08, y: y + h * 0.22 },
    { x: x + w * 0.7, y: y + h * 0.1 },
    { x: x + w * 0.96, y: y + h * 0.34 },
    { x: x + w * 0.88, y: y + h * 0.9 },
    { x: x + w * 0.18, y: y + h * 0.96 },
    { x: x + w * 0.02, y: y + h * 0.58 },
  ];
  fillPoly(dots, patch, INK, 7, x + y, 0.05);
  const people = scatter(total, x + w * 0.14, x + w * 0.84, y + h * 0.24, y + h * 0.84, x * 3 + lit, Math.max(12, w / 5.6));
  const order = people
    .map((point, index) => ({ index, rank: hash(point.x * 0.13 + point.y * 0.07 + lit) }))
    .sort((a, b) => a.rank - b.rank);
  const online = new Set(order.slice(0, lit).map((item) => item.index));
  people.forEach((point, index) => {
    const depth = (point.y - y) / Math.max(1, h);
    const on = online.has(index);
    person(dots, point.x, point.y, 0.86 + depth * 0.28 + hash(index + 2) * 0.08, {
      color: on ? OXBLOOD : INK,
      phone: on,
      lit: on,
      seated: hash(index + 5) > 0.74,
      reach: !on && hash(index + 8) > 0.78,
    });
  });
}

function peerPlaza(index: number, width: number, height: number, top: number) {
  const spots = [
    { x: 0.04, y: 0.08 },
    { x: 0.36, y: 0.04 },
    { x: 0.68, y: 0.1 },
    { x: 0.16, y: 0.5 },
    { x: 0.54, y: 0.52 },
  ];
  const spot = spots[index] ?? spots[0];
  return {
    x: spot.x * width,
    y: top + spot.y * height,
    w: width * 0.3,
    h: height * 0.38,
  };
}

export function peerScene(width: number, height: number, kind: 'internet' | 'g4' | 'servers' | 'papers'): Dot[] {
  const dots: Dot[] = [];
  const s = unit(width, height);
  ground(dots, width, height, height * 0.94);
  if (kind === 'internet' || kind === 'g4') {
    const lit = kind === 'internet' ? [6, 9, 18, 10, 23] : [21, 21, 25, 19, 24];
    const top = height * (kind === 'g4' ? 0.16 : 0.08);
    for (let index = 0; index < 5; index += 1) {
      const plaza = peerPlaza(index, width, height, top);
      if (kind === 'g4') {
        ellipse(dots, plaza.x + plaza.w * 0.5, plaza.y - height * 0.02, 28 * s, 10 * s, SAGE, 2.1, 0.8);
        mast(dots, plaza.x + plaza.w * 0.5, plaza.y + height * 0.02, height * 0.08);
      }
      miniCrowd(dots, plaza.x, plaza.y, plaza.w, plaza.h, 25, lit[index]);
    }
    return dots;
  }
  if (kind === 'servers') {
    const counts = [11, 20, 49, 64];
    counts.forEach((count, index) => {
      const plaza = peerPlaza(index, width, height, height * 0.1);
      const color = index === 0 ? OXBLOOD : INK;
      const roomW = plaza.w * 0.72;
      const roomH = plaza.h * 0.62;
      block(dots, plaza.x + plaza.w * 0.08, plaza.y + plaza.h * 0.78, roomW, roomH, plaza.w * 0.16, plaza.h * 0.1, color, 0.14);
      const cols = count > 24 ? 4 : 3;
      const rows = Math.ceil(count / cols);
      for (let i = 0; i < count; i += 1) {
        const col = i % cols;
        const row = Math.floor(i / cols);
        const unitW = Math.min(11 * s, (roomW - 10) / cols);
        serverUnit(
          dots,
          plaza.x + plaza.w * 0.12 + col * unitW,
          plaza.y + plaza.h * 0.7 - (row + 1) * Math.min(9 * s, (roomH - 12) / rows),
          color,
          Math.max(0.55, unitW / 14),
        );
      }
    });
    const hall = peerPlaza(4, width, height, height * 0.1);
    block(dots, hall.x, hall.y + hall.h * 0.86, hall.w * 0.78, hall.h * 0.7, hall.w * 0.16, hall.h * 0.1, NAVY, 0.26);
    for (let row = 0; row < 5; row += 1) {
      for (let col = 0; col < 4; col += 1) {
        serverUnit(dots, hall.x + 10 + col * 12 * s, hall.y + hall.h * 0.28 + row * 10 * s, NAVY, 0.72 * s);
      }
    }
    return dots;
  }
  for (let index = 0; index < 5; index += 1) {
    const plaza = peerPlaza(index, width, height, height * 0.12);
    const tableY = plaza.y + plaza.h * 0.78;
    rect(dots, plaza.x + 4, tableY, plaza.w * 0.78, plaza.h * 0.08, INK, 1.8, 0.7);
    fillRect(dots, plaza.x + 6, tableY + 2, plaza.w * 0.76, plaza.h * 0.06, INK, 4, index, 0.1);
    if (index === 0) {
      for (let i = 0; i < 22; i += 1) {
        const col = i % 6;
        const row = Math.floor(i / 6);
        page(dots, plaza.x + 10 + col * 12 * s, tableY - 16 * s - row * 8 * s, OXBLOOD, 0.58 * s);
      }
    } else if (index === 1) {
      for (let pile = 0; pile < 4; pile += 1) {
        for (let i = 0; i < 8; i += 1) {
          page(
            dots,
            plaza.x + 12 + pile * 16 * s + (hash(i + pile) - 0.5) * 3,
            tableY - 14 * s - i * 3.2 * s,
            INK,
            0.62 * s,
          );
        }
      }
    } else if (index === 2) {
      block(dots, plaza.x + 8, tableY, plaza.w * 0.62, plaza.h * 0.42, plaza.w * 0.12, plaza.h * 0.08, INK, 0.16);
      for (let shelf = 0; shelf < 3; shelf += 1) {
        for (let book = 0; book < 5; book += 1) {
          rect(
            dots,
            plaza.x + 14 + book * 10 * s,
            tableY - plaza.h * 0.34 + shelf * plaza.h * 0.1,
            7 * s,
            plaza.h * 0.08,
            INK,
            1.5,
            0.86,
          );
        }
      }
    } else if (index === 3) {
      block(dots, plaza.x + 6, tableY, plaza.w * 0.66, plaza.h * 0.5, plaza.w * 0.12, plaza.h * 0.08, MUTED, 0.18);
      for (let shelf = 0; shelf < 4; shelf += 1) {
        line(dots, plaza.x + 12, tableY - plaza.h * 0.42 + shelf * plaza.h * 0.1, plaza.x + plaza.w * 0.62, tableY - plaza.h * 0.42 + shelf * plaza.h * 0.1, MUTED, 1.6, 0.7);
        for (let book = 0; book < 6; book += 1) {
          rect(
            dots,
            plaza.x + 14 + book * 9 * s,
            tableY - plaza.h * 0.4 + shelf * plaza.h * 0.1,
            6.5 * s,
            plaza.h * 0.08,
            MUTED,
            1.5,
            0.8,
          );
        }
      }
    } else {
      block(dots, plaza.x + 4, tableY + 4, plaza.w * 0.7, plaza.h * 0.58, plaza.w * 0.14, plaza.h * 0.1, NAVY, 0.22);
      for (let shelf = 0; shelf < 4; shelf += 1) {
        for (let book = 0; book < 7; book += 1) {
          rect(
            dots,
            plaza.x + 12 + book * 8 * s,
            tableY - plaza.h * 0.46 + shelf * plaza.h * 0.1,
            6 * s,
            plaza.h * 0.08,
            NAVY,
            1.5,
            0.82,
          );
        }
      }
      person(dots, plaza.x + plaza.w * 0.28, tableY + plaza.h * 0.16, Math.max(1.3, s * 1.4), { reach: true, color: NAVY });
    }
  }
  return dots;
}

export function pathwayRoad(width: number, height: number, stage: number): Dot[] {
  const dots: Dot[] = [];
  const figure = Math.max(2.15, Math.min(width, height) / 168);
  fillPoly(
    dots,
    [
      { x: width * 0.02, y: height * 0.42 },
      { x: width * 0.98, y: height * 0.34 },
      { x: width * 0.98, y: height * 0.94 },
      { x: width * 0.02, y: height * 0.96 },
    ],
    INK,
    8,
    4,
    0.05,
  );
  tree(dots, width * 0.08, height * 0.5, 1.05);
  tree(dots, width * 0.94, height * 0.46, 0.95);

  const road: Point[] = [];
  for (let i = 0; i <= 64; i += 1) {
    const t = i / 64;
    road.push({
      x: width * (0.02 + t * 0.96),
      y: height * (0.78 - t * 0.16 - Math.sin(t * Math.PI) * 0.04),
    });
  }
  const near = road.map((point, index) => {
    const t = index / 64;
    return { x: point.x, y: point.y + height * (0.08 + t * 0.02) };
  });
  fillPoly(dots, [...road, ...near.slice().reverse()], INK, 2.1, 6, 0.26);
  stroke(dots, road, INK, 1.8, 0.92);
  stroke(dots, near, INK, 1.8, 0.78);

  const stations = [0.16, 0.5, 0.84];
  stations.forEach((t, label) => {
    const x = width * (0.02 + t * 0.96);
    const y = height * (0.78 - t * 0.16 - Math.sin(t * Math.PI) * 0.04);
    const active = label === stage;
    const fadeIdle = !active;
    if (label === 0) {
      house(dots, x - width * 0.02, y - height * 0.18, 1.55, true);
      person(dots, x - width * 0.08, y + height * 0.16, figure * (active ? 1.02 : 0.8), {
        phone: true,
        lit: true,
        color: active ? OXBLOOD : INK,
        fade: fadeIdle,
        reach: true,
      });
      person(dots, x + width * 0.1, y + height * 0.18, figure * (active ? 0.92 : 0.74), {
        phone: true,
        lit: true,
        seated: true,
        fade: fadeIdle,
      });
    } else if (label === 1) {
      const color = active ? OXBLOOD : INK;
      block(dots, x - width * 0.1, y - height * 0.02, width * 0.16, height * 0.2, width * 0.05, height * 0.035, color, 0.3);
      const roof = [
        { x: x - width * 0.12, y: y - height * 0.22 },
        { x: x - width * 0.02, y: y - height * 0.32 },
        { x: x + width * 0.08, y: y - height * 0.22 },
      ];
      fillPoly(dots, roof, color, 1.6, 15, 0.34);
      stroke(dots, roof, color, 1.9, 0.92);
      rect(dots, x - width * 0.09, y + height * 0.06, width * 0.16, height * 0.03, INK, 1.7, 0.9);
      fillRect(dots, x - width * 0.086, y + height * 0.064, width * 0.15, height * 0.022, INK, 1.7, 9, 0.16);
      rect(dots, x - width * 0.035, y + height * 0.02, width * 0.07, height * 0.042, SAGE, 1.6, 0.96);
      fillRect(dots, x - width * 0.032, y + height * 0.023, width * 0.064, height * 0.036, SAGE, 1.6, 9, 0.5);
      person(dots, x - width * 0.16, y + height * 0.2, figure * (active ? 1.02 : 0.74), { reach: true, fade: fadeIdle });
      person(dots, x + width * 0.12, y + height * 0.2, figure * (active ? 0.98 : 0.72), {
        color: SAGE,
        reach: true,
        fade: fadeIdle,
      });
      page(dots, x - width * 0.06, y - height * 0.14, INK, 1.05);
    } else {
      block(dots, x - width * 0.1, y - height * 0.04, width * 0.16, height * 0.28, width * 0.05, height * 0.04, NAVY, 0.32);
      rect(dots, x - width * 0.12, y - height * 0.08, width * 0.03, height * 0.12, NAVY, 1.8, 0.92);
      rect(dots, x + width * 0.08, y - height * 0.08, width * 0.03, height * 0.12, NAVY, 1.8, 0.92);
      line(dots, x - width * 0.12, y - height * 0.02, x + width * 0.11, y - height * 0.02, NAVY, 2.4, 0.96);
      line(dots, x - width * 0.02, y - height * 0.2, x + width * 0.02, y - height * 0.2, NAVY, 2.4, 0.96);
      line(dots, x, y - height * 0.24, x, y - height * 0.16, NAVY, 2.4, 0.96);
    }
  });

  person(dots, width * 0.46, height * 0.94, figure * 0.55, { color: OXBLOOD });
  return dots;
}

function phoneScan(dots: Dot[], x: number, y: number, w: number, h: number) {
  rect(dots, x, y, w, h, INK, 1.8, 0.94);
  fillRect(dots, x + 2, y + 2, w - 4, h - 4, INK, 6.5, x, 0.08);
  rect(dots, x + w * 0.08, y + h * 0.08, w * 0.84, h * 0.72, INK, 1.7, 0.8);
  leaf(dots, x + w * 0.5, y + h * 0.42, Math.min(w, h) / 28, true, 0.2);
  line(dots, x + w * 0.22, y + h * 0.86, x + w * 0.78, y + h * 0.86, MUTED, 1.8, 0.7);
  ellipse(dots, x + w * 0.5, y + h * 0.93, 3.2, 3.2, INK, 1.6, 0.8);
}

export function useCaseArt(width: number, height: number, kind: 'nuru' | 'chilecompra' | 'mbaza'): Dot[] {
  const dots: Dot[] = [];
  const figure = Math.max(3.1, Math.min(width, height) / 112);
  if (kind === 'nuru') {
    const horizon = height * 0.28;
    line(dots, width * 0.03, horizon, width * 0.7, horizon, INK, 2, 0.45);
    fillPoly(
      dots,
      [
        { x: width * 0.03, y: horizon },
        { x: width * 0.7, y: horizon },
        { x: width * 0.66, y: height * 0.94 },
        { x: width * 0.02, y: height * 0.96 },
      ],
      SAGE,
      8,
      5,
      0.08,
    );
    house(dots, width * 0.16, height * 0.3, 1.55, true);
    tree(dots, width * 0.4, height * 0.3, 1.05);

    for (let row = 0; row < 4; row += 1) {
      const t = row / 3;
      const y = height * (0.42 + t * 0.16);
      const left = width * (0.06 + t * 0.02);
      const right = width * (0.58 - t * 0.02);
      line(dots, left, y, right, y + height * 0.02, SAGE, 1.9, 0.45);
      const plants = 4;
      for (let i = 0; i < plants; i += 1) {
        const x = left + ((i + 0.5) / plants) * (right - left);
        plant(dots, x, y + height * 0.02, 0.95 + t * 0.45, row === 2 && i === 2);
      }
    }

    const leafX = width * 0.42;
    const leafY = height * 0.62;
    plant(dots, leafX, leafY + height * 0.08, 1.7, true);
    leaf(dots, leafX + width * 0.04, leafY, 1.7, true, 0.25);
    person(dots, width * 0.28, height * 0.9, figure * 1.25, {
      phone: true,
      lit: true,
      color: OXBLOOD,
      reach: true,
    });
    leaf(dots, width * 0.4, height * 0.68, 2.05, true, 0.15);
    phoneScan(dots, width * 0.72, height * 0.16, width * 0.22, height * 0.58);
    return dots;
  }
  if (kind === 'chilecompra') {
    const room = [
      { x: width * 0.06, y: height * 0.1 },
      { x: width * 0.78, y: height * 0.08 },
      { x: width * 0.94, y: height * 0.22 },
      { x: width * 0.94, y: height * 0.9 },
      { x: width * 0.06, y: height * 0.92 },
    ];
    fillPoly(dots, room, INK, 8, 7, 0.05);
    stroke(dots, [...room, room[0]], INK, 2, 0.9);
    const floor = [
      { x: width * 0.06, y: height * 0.62 },
      { x: width * 0.78, y: height * 0.58 },
      { x: width * 0.94, y: height * 0.7 },
      { x: width * 0.94, y: height * 0.9 },
      { x: width * 0.06, y: height * 0.92 },
    ];
    fillPoly(dots, floor, INK, 7, 3, 0.06);
    stroke(dots, floor, INK, 1.8, 0.55);

    rect(dots, width * 0.1, height * 0.16, width * 0.18, height * 0.22, INK, 1.8, 0.86);
    line(dots, width * 0.19, height * 0.16, width * 0.19, height * 0.38, INK, 1.7, 0.7);
    line(dots, width * 0.1, height * 0.27, width * 0.28, height * 0.27, INK, 1.7, 0.7);

    block(dots, width * 0.34, height * 0.52, width * 0.16, height * 0.32, width * 0.04, height * 0.03, INK, 0.2);
    for (let shelf = 0; shelf < 3; shelf += 1) {
      page(dots, width * 0.36, height * (0.26 + shelf * 0.08), INK, 1.05);
      page(dots, width * 0.42, height * (0.255 + shelf * 0.08), INK, 1.05);
    }

    rect(dots, width * 0.1, height * 0.58, width * 0.34, height * 0.045, INK, 1.8, 0.92);
    fillRect(dots, width * 0.105, height * 0.585, width * 0.33, height * 0.035, INK, 4.5, 4, 0.14);
    block(dots, width * 0.32, height * 0.56, width * 0.1, height * 0.12, width * 0.025, height * 0.02, NAVY, 0.28);
    person(dots, width * 0.22, height * 0.62, figure * 1.05, { seated: true, reach: true });

    for (let i = 0; i < 4; i += 1) {
      const flagged = i === 1;
      const y = height * (0.18 + i * 0.12);
      rect(dots, width * 0.58, y, width * 0.28, height * 0.09, flagged ? OXBLOOD : INK, 1.7, flagged ? 0.96 : 0.7);
      fillRect(dots, width * 0.585, y + 3, width * 0.27, height * 0.08, flagged ? OXBLOOD : INK, 4.4, i, flagged ? 0.3 : 0.1);
      if (flagged) {
        line(dots, width * 0.8, y + height * 0.03, width * 0.83, y + height * 0.06, OXBLOOD, 2, 0.96);
        line(dots, width * 0.83, y + height * 0.06, width * 0.88, y + height * 0.02, OXBLOOD, 2, 0.96);
      }
    }
    person(dots, width * 0.68, height * 0.86, figure * 1.12, { reach: true, color: OXBLOOD });
    page(dots, width * 0.74, height * 0.58, OXBLOOD, 1.55);
    line(dots, width * 0.8, height * 0.62, width * 0.83, height * 0.66, OXBLOOD, 2, 0.96);
    line(dots, width * 0.83, height * 0.66, width * 0.88, height * 0.6, OXBLOOD, 2, 0.96);
    return dots;
  }

  const clinic = [
    { x: width * 0.05, y: height * 0.1 },
    { x: width * 0.7, y: height * 0.08 },
    { x: width * 0.86, y: height * 0.2 },
    { x: width * 0.86, y: height * 0.9 },
    { x: width * 0.05, y: height * 0.92 },
  ];
  fillPoly(dots, clinic, INK, 8, 9, 0.05);
  stroke(dots, [...clinic, clinic[0]], INK, 2, 0.9);
  const floor = [
    { x: width * 0.05, y: height * 0.6 },
    { x: width * 0.7, y: height * 0.56 },
    { x: width * 0.86, y: height * 0.68 },
    { x: width * 0.86, y: height * 0.9 },
    { x: width * 0.05, y: height * 0.92 },
  ];
  fillPoly(dots, floor, INK, 7, 4, 0.06);
  rect(dots, width * 0.1, height * 0.16, width * 0.16, height * 0.16, INK, 1.8, 0.84);
  line(dots, width * 0.18, height * 0.16, width * 0.18, height * 0.32, INK, 1.7, 0.7);
  line(dots, width * 0.1, height * 0.24, width * 0.26, height * 0.24, INK, 1.7, 0.7);

  rect(dots, width * 0.1, height * 0.56, width * 0.26, height * 0.08, INK, 1.8, 0.9);
  fillRect(dots, width * 0.105, height * 0.565, width * 0.25, height * 0.07, INK, 4.5, 3, 0.12);
  person(dots, width * 0.22, height * 0.56, figure * 0.95, { seated: true });

  person(dots, width * 0.42, height * 0.84, figure * 1.15, { phone: true, lit: true, color: OXBLOOD, reach: true });
  person(dots, width * 0.58, height * 0.86, figure * 1.05, { seated: true });

  block(dots, width * 0.54, height * 0.52, width * 0.16, height * 0.34, width * 0.04, height * 0.03, NAVY, 0.22);
  ellipse(dots, width * 0.62, height * 0.28, width * 0.04, height * 0.028, NAVY, 1.7, 0.9);
  line(dots, width * 0.58, height * 0.36, width * 0.68, height * 0.36, NAVY, 1.7, 0.75);
  line(dots, width * 0.58, height * 0.42, width * 0.66, height * 0.42, NAVY, 1.7, 0.7);
  ellipse(dots, width * 0.64, height * 0.48, width * 0.03, height * 0.022, OXBLOOD, 1.7, 0.9);
  mast(dots, width * 0.92, height * 0.82, height * 0.46);
  return dots;
}

export function roadmapPlace(width: number, height: number, horizon: 'short' | 'medium' | 'long'): Dot[] {
  const stage = horizon === 'short' ? 1 : horizon === 'medium' ? 3 : 4;
  const dots = foundationPlace(width, height, stage);
  const figure = Math.max(2.6, Math.min(width, height) / 130);
  if (horizon === 'short') {
    person(dots, width * 0.9, height * 0.9, figure * 0.8, { seated: true, color: OXBLOOD, reach: true });
    page(dots, width * 0.84, height * 0.8, OXBLOOD, 1.15);
  }
  if (horizon === 'medium') {
    person(dots, width * 0.9, height * 0.92, figure * 0.78, { phone: true, lit: true });
  }
  if (horizon === 'long') {
    person(dots, width * 0.94, height * 0.9, figure * 0.74, { reach: true, color: SAGE });
    page(dots, width * 0.88, height * 0.78, NAVY, 1.15);
  }
  return dots;
}

export function closeScene(width: number, height: number): Dot[] {
  const dots: Dot[] = [];
  const crowdH = Math.max(1, Math.round(height * 0.3));
  const crowd = peopleFieldArt(width, crowdH, 64);
  for (const dot of crowd) dots.push(dot);
  const mapH = Math.max(1, Math.round(height * 0.68));
  const mapW = Math.max(1, Math.round(Math.min(width, mapH * 1.15)));
  const ox = (width - mapW) / 2;
  const oy = height * 0.3;
  const points = sampleSierraLeone(mapW, mapH, 2200);
  for (const [index, point] of points.entries()) {
    push(dots, point.x + ox, point.y + oy, INK, 0.84, 1.15 + hash(index) * 0.18);
  }
  gatherStakeholders(dots, width, height, [
    { id: 'government', x: 0.12, y: 0.42 },
    { id: 'telecoms', x: 0.88, y: 0.4 },
    { id: 'universities', x: 0.12, y: 0.74 },
    { id: 'civic', x: 0.88, y: 0.72 },
    { id: 'partners', x: 0.5, y: 0.92 },
  ]);
  return dots;
}
