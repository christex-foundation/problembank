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
  fillPoly(dots, body, color, Math.max(1.45, radius * 0.85), x1 * 3 + y2, a);
  fillEllipse(dots, x1, y1, radius, radius, color, Math.max(1.4, radius * 0.75), x1 + y1, a);
  fillEllipse(dots, x2, y2, radius * 0.92, radius * 0.92, color, Math.max(1.4, radius * 0.75), x2 + y2, a);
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
  } = {},
) {
  const color = opts.color ?? INK;
  const fade = opts.fade ? 0.28 : 1;
  const s = Math.max(0.55, scale);
  const lean = (hash(x * 0.17 + y * 0.31) - 0.5) * 1.4 * s;
  const stride = (hash(x * 0.41 + y * 0.13) - 0.5) * 1.6 * s;
  const headY = y - (opts.seated ? 17.2 : 23.2) * s;
  const density = Math.max(1.15, 1.05 * s);
  fillEllipse(dots, x + lean * 0.25, headY, 3.7 * s, 4.3 * s, color, density, x + y, 0.92 * fade);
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
  fillPoly(dots, torso, color, density, x * 5 + y, 0.86 * fade);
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
    capsule(dots, x + 5.4 * s, shoulder + 1.2 * s, x + 9.4 * s, y - 5.6 * s, 1.55 * s, color, 0.88 * fade);
    capsule(dots, x - 2.4 * s, hip, x - 8.2 * s, y + 1.6 * s, 1.8 * s, color, 0.9 * fade);
    capsule(dots, x + 2.6 * s, hip, x + 8.4 * s, y + 1.8 * s, 1.8 * s, color, 0.9 * fade);
    fillEllipse(dots, x - 8.4 * s, y + 2.6 * s, 2.4 * s, 1.3 * s, color, density, x, 0.86 * fade);
    fillEllipse(dots, x + 8.6 * s, y + 2.8 * s, 2.4 * s, 1.3 * s, color, density, y, 0.86 * fade);
  } else {
    capsule(dots, x - 5.4 * s + lean, shoulder + 1.2 * s, x - 8.2 * s, y - 8.4 * s, 1.5 * s, color, 0.88 * fade);
    const handX = x + (opts.phone ? 7.6 : 8.1) * s;
    const handY = y - (opts.phone ? 18.6 : 8.2) * s;
    capsule(dots, x + 5.4 * s + lean, shoulder + 1.1 * s, handX, handY, 1.5 * s, color, 0.88 * fade);
    capsule(dots, x - 2.5 * s, hip, x - 3.8 * s + stride, y - 0.2 * s, 1.85 * s, color, 0.9 * fade);
    capsule(dots, x + 2.6 * s, hip, x + 4.4 * s - stride, y - 0.1 * s, 1.85 * s, color, 0.9 * fade);
    fillEllipse(dots, x - 4.1 * s + stride, y + 0.8 * s, 2.5 * s, 1.25 * s, color, density, x, 0.88 * fade);
    fillEllipse(dots, x + 4.6 * s - stride, y + 0.9 * s, 2.5 * s, 1.25 * s, color, density, y, 0.88 * fade);
  }

  if (opts.phone) {
    const px = x + 7.4 * s;
    const py = y - 22.2 * s;
    const phone = opts.lit ? OXBLOOD : MUTED;
    rect(dots, px, py, 5.6 * s, 9.2 * s, phone, 1.45, opts.lit ? 0.96 : 0.42);
    fillRect(dots, px + 0.4 * s, py + 0.5 * s, 4.8 * s, 7.8 * s, phone, Math.max(1.35, 1.2 * s), px, opts.lit ? 0.78 : 0.12);
  }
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
  const cols = Math.max(6, Math.round(Math.sqrt(count * (width / Math.max(height, 1))) * 0.78));
  const rows = Math.max(4, Math.ceil(count / cols));
  const scale = Math.min(width / cols, height / rows) / 28;
  let drawn = 0;
  for (let row = 0; row < rows && drawn < count; row += 1) {
    for (let col = 0; col < cols && drawn < count; col += 1) {
      const x = ((col + 0.5) / cols) * width + (hash(drawn + 2) - 0.5) * 18;
      const y = ((row + 0.62) / rows) * height + (hash(drawn + 7) - 0.5) * 14;
      person(dots, x, y, scale, { color: hash(drawn) > 0.9 ? OXBLOOD : INK });
      drawn += 1;
    }
  }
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

function crowdSlot(width: number, height: number, index: number) {
  const cols = 10;
  const col = index % cols;
  const row = Math.floor(index / cols);
  const left = width * 0.06;
  const top = height * 0.28;
  const cellW = (width * 0.88) / cols;
  const cellH = (height * 0.64) / 10;
  const x = left + (col + 0.5) * cellW + (hash(index + 3) - 0.5) * cellW * 0.12;
  const y = top + (row + 0.72) * cellH + (hash(index + 9) - 0.5) * cellH * 0.08;
  return { x, y, cellW, cellH };
}

export function usageCrowd(width: number, height: number, stage = 2): Dot[] {
  const dots: Dot[] = [];
  const s = unit(width, height);
  mast(dots, width * 0.5, height * 0.22, height * 0.16);

  if (stage >= 0) {
    for (let ring = 1; ring <= 3; ring += 1) {
      ellipse(dots, width * 0.5, height * 0.08, width * 0.1 * ring, height * 0.035 * ring, SAGE, 2.1, 0.4 + ring * 0.12);
    }
    line(dots, width * 0.78, height * 0.06, width * 0.9, height * 0.16, OXBLOOD, 2, 0.92);
    line(dots, width * 0.9, height * 0.06, width * 0.78, height * 0.16, OXBLOOD, 2, 0.92);
    ellipse(dots, width * 0.84, height * 0.11, width * 0.07, height * 0.045, OXBLOOD, 1.8, 0.35);
  }

  const scale = Math.min(width / 10, height / 12) / 26;
  for (let i = 0; i < 100; i += 1) {
    const slot = crowdSlot(width, height, i);
    const covered = i < 82;
    const powered = i < 36;
    const online = i < 25;
    if (stage >= 1) house(dots, slot.x + slot.cellW * 0.3, slot.y + slot.cellH * 0.02, Math.max(0.58, scale * 0.7), powered);
    person(dots, slot.x - slot.cellW * 0.22, slot.y, Math.max(0.78, scale), {
      color: stage >= 0 && !covered ? MUTED : INK,
      phone: stage >= 2,
      lit: stage >= 2 && online,
      fade: stage >= 0 && !covered,
    });
    if (stage >= 0 && covered) {
      fillEllipse(dots, slot.x - slot.cellW * 0.02, slot.y - slot.cellH * 0.5, 2.8, 2.8, SAGE, 1.3, i, 0.88);
    }
  }

  if (stage >= 2) {
    priceTag(dots, width * 0.04, height * 0.86, Math.max(1.15, s * 1.15));
    rect(dots, width * 0.2, height * 0.86, 18 * s, 28 * s, OXBLOOD, 1.5, 0.94);
    fillRect(dots, width * 0.205, height * 0.87, 16 * s, 24 * s, MUTED, 1.7, 4, 0.18);
    line(dots, width * 0.21, height * 0.88, width * 0.27, height * 0.96, OXBLOOD, 1.7, 0.9);
    house(dots, width * 0.88, height * 0.88, Math.max(1.15, s * 1.2), false);
    ellipse(dots, width * 0.88, height * 0.8, 6.5 * s, 7.5 * s, MUTED, 1.5, 0.86);
    line(dots, width * 0.88, height * 0.87, width * 0.88, height * 0.91, MUTED, 1.6, 0.7);
    line(dots, width * 0.84, height * 0.76, width * 0.92, height * 0.84, OXBLOOD, 1.8, 0.92);
  }
  return dots;
}

function buildingShell(dots: Dot[], width: number, height: number, stage: number) {
  const left = width * 0.1;
  const right = width * 0.74;
  const base = height * 0.78;
  const eave = height * 0.34;
  const roof = height * 0.16;
  const depth = width * 0.12;
  const front = [
    { x: left, y: eave },
    { x: right, y: eave },
    { x: right, y: base },
    { x: left, y: base },
  ];
  const side = [
    { x: right, y: eave },
    { x: right + depth, y: eave - height * 0.04 },
    { x: right + depth, y: base - height * 0.04 },
    { x: right, y: base },
  ];
  const roofFace = [
    { x: left - width * 0.03, y: eave },
    { x: (left + right) / 2, y: roof },
    { x: right + width * 0.03, y: eave },
  ];
  fillPoly(dots, front, INK, 1.7, 11, 0.28);
  fillPoly(dots, side, INK, 1.65, 19, 0.4);
  fillPoly(dots, roofFace, INK, 1.6, 27, 0.36);
  for (let row = 0; row < 5; row += 1) {
    const t = (row + 1) / 6;
    const y = roof + (eave - roof) * t;
    const half = ((right - left) / 2 + width * 0.03) * t;
    line(dots, (left + right) / 2 - half, y, (left + right) / 2 + half, y, INK, 2.4, 0.45);
  }
  stroke(dots, [...front, front[0]], INK, 2, 0.94);
  stroke(dots, side, INK, 2, 0.86);
  stroke(dots, roofFace, INK, 2, 0.94);
  line(dots, right, eave, right + depth, eave - height * 0.04, INK, 2, 0.8);
  line(dots, (left + right) / 2, roof, right + depth * 0.55, roof + height * 0.08, INK, 2, 0.78);
  line(dots, left, base, right + depth, base, INK, 2.1, 0.92);
  rect(dots, left + width * 0.28, base - height * 0.18, width * 0.1, height * 0.18, INK, 1.9, 0.9);
  fillRect(dots, left + width * 0.285, base - height * 0.175, width * 0.09, height * 0.17, INK, 1.8, 8, 0.28);
  for (let i = 0; i < 3; i += 1) {
    const wx = left + width * 0.05 + i * width * 0.18;
    rect(dots, wx, eave + height * 0.08, width * 0.1, height * 0.12, INK, 1.9, 0.84);
    line(dots, wx + width * 0.05, eave + height * 0.08, wx + width * 0.05, eave + height * 0.2, INK, 1.9, 0.7);
    line(dots, wx, eave + height * 0.14, wx + width * 0.1, eave + height * 0.14, INK, 1.9, 0.7);
  }
  if (stage >= 4) {
    rect(dots, left - 14, base, right - left + depth + 28, height * 0.1, NAVY, 2, 0.94);
    fillRect(dots, left - 14, base, right - left + depth + 28, height * 0.1, NAVY, 2, 40, 0.36);
    page(dots, width * 0.4, height * 0.84, NAVY, 1.15);
    page(dots, width * 0.48, height * 0.835, NAVY, 1.15);
  }
}

export function foundationPlace(width: number, height: number, stage = 0): Dot[] {
  const dots: Dot[] = [];
  const s = unit(width, height);
  ground(dots, width, height, height * 0.8);
  buildingShell(dots, width, height, stage);

  if (stage >= 0) {
    const shelfX = width * 0.16;
    const shelfY = height * 0.46;
    for (let i = 0; i < 4; i += 1) {
      rect(dots, shelfX, shelfY + i * 16 * s, width * 0.22, 13 * s, INK, 1.8, 0.9);
      for (let p = 0; p < 7; p += 1) {
        rect(dots, shelfX + 4 + p * 11 * s, shelfY + i * 16 * s + 2, 8 * s, 10 * s, i < 2 ? OXBLOOD : INK, 1.6, 0.78);
      }
    }
    rect(dots, width * 0.16, height * 0.68, width * 0.2, height * 0.09, BRASS, 1.9, 0.92);
    fillRect(dots, width * 0.165, height * 0.685, width * 0.19, height * 0.08, BRASS, 1.8, 21, 0.34);
    line(dots, width * 0.18, height * 0.71, width * 0.32, height * 0.71, OXBLOOD, 1.9, 0.84);
    line(dots, width * 0.18, height * 0.735, width * 0.3, height * 0.735, OXBLOOD, 1.9, 0.74);
  }

  if (stage >= 1) {
    mast(dots, width * 0.62, height * 0.42, height * 0.2);
    line(dots, width * 0.62, height * 0.28, width * 0.42, height * 0.4, SAGE, 2, 0.86);
    house(dots, width * 0.5, height * 0.7, 1.25 * s, true);
    house(dots, width * 0.68, height * 0.7, 1.25 * s, false);
  }

  if (stage >= 2) {
    rect(dots, width * 0.42, height * 0.48, width * 0.14, height * 0.26, NAVY, 1.9, 0.94);
    fillRect(dots, width * 0.425, height * 0.49, width * 0.13, height * 0.24, NAVY, 1.8, 33, 0.34);
    for (let i = 0; i < 6; i += 1) {
      line(dots, width * 0.44, height * 0.52 + i * 12 * s, width * 0.54, height * 0.52 + i * 12 * s, NAVY, 1.8, 0.8);
    }
  }

  if (stage >= 3) {
    rect(dots, width * 0.24, height * 0.6, width * 0.3, 12 * s, INK, 1.9, 0.9);
    fillRect(dots, width * 0.245, height * 0.6, width * 0.29, 10 * s, INK, 1.8, 17, 0.26);
    person(dots, width * 0.3, height * 0.6, 1.7 * s, { seated: true });
    person(dots, width * 0.4, height * 0.6, 1.7 * s, { seated: true, color: OXBLOOD });
    person(dots, width * 0.5, height * 0.6, 1.7 * s, { seated: true });
  }

  return dots;
}

function miniCrowd(dots: Dot[], x: number, y: number, total: number, lit: number, scale: number) {
  const cols = 5;
  for (let i = 0; i < total; i += 1) {
    const col = i % cols;
    const row = Math.floor(i / cols);
    person(dots, x + col * 18 * scale, y + row * 30 * scale, 1.28 * scale, {
      color: i < lit ? OXBLOOD : INK,
      phone: i < lit,
      lit: i < lit,
    });
  }
}

export function peerScene(width: number, height: number, kind: 'internet' | 'g4' | 'servers' | 'papers'): Dot[] {
  const dots: Dot[] = [];
  const s = unit(width, height);
  const slots = [0.08, 0.27, 0.46, 0.65, 0.84];
  ground(dots, width, height, height * 0.9);
  if (kind === 'internet' || kind === 'g4') {
    const lit = kind === 'internet' ? [6, 9, 18, 10, 23] : [21, 21, 25, 19, 24];
    slots.forEach((slot, index) => {
      if (kind === 'g4') {
        ellipse(dots, slot * width + 36 * s, height * 0.16, 42 * s, 16 * s, SAGE, 2.1, 0.8);
        mast(dots, slot * width + 36 * s, height * 0.28, height * 0.12);
      }
      miniCrowd(dots, slot * width - width * 0.055, height * 0.36, 25, lit[index], Math.min(width * 0.145, height * 0.42) / 92);
    });
    return dots;
  }
  if (kind === 'servers') {
    const counts = [11, 20, 49, 64];
    counts.forEach((count, index) => {
      const x = slots[index] * width;
      rect(dots, x - 4, height * 0.22, 62 * s, height * 0.62, INK, 2, 0.55);
      for (let i = 0; i < count; i += 1) {
        const col = i % 4;
        const row = Math.floor(i / 4);
        serverUnit(dots, x + col * 14 * s, height * 0.78 - row * 12 * s, index === 0 ? OXBLOOD : INK, s);
      }
    });
    rect(dots, slots[4] * width, height * 0.28, 70 * s, height * 0.5, NAVY, 2, 0.88);
    fillRect(dots, slots[4] * width + 4, height * 0.3, 62 * s, height * 0.46, NAVY, 6, 90, 0.18);
    rect(dots, slots[4] * width + 18 * s, height * 0.62, 28 * s, height * 0.16, NAVY, 1.9, 0.9);
    return dots;
  }
  const stacks = [22, 128];
  stacks.forEach((count, index) => {
    const x = slots[index] * width;
    const cols = index === 0 ? 6 : 8;
    for (let i = 0; i < count; i += 1) {
      const col = i % cols;
      const row = Math.floor(i / cols);
      page(dots, x + col * 12 * s, height * 0.78 - row * 8 * s, index === 0 ? OXBLOOD : INK, 0.72 * s);
    }
  });
  const volumes = [
    { slot: 2, color: INK },
    { slot: 3, color: MUTED },
    { slot: 4, color: MUTED },
  ];
  volumes.forEach((volume, index) => {
    const x = slots[volume.slot] * width;
    const y = height * 0.58;
    rect(dots, x, y, 54 * s, 36 * s, volume.color, 1.9, 0.9);
    fillRect(dots, x + 2, y + 2, 50 * s, 32 * s, volume.color, 4.5, 18 + index, 0.16);
    line(dots, x + 8 * s, y + 12 * s, x + 44 * s, y + 12 * s, volume.color, 1.8, 0.55);
    line(dots, x + 8 * s, y + 20 * s, x + 40 * s, y + 20 * s, volume.color, 1.8, 0.5);
  });
  return dots;
}

export function pathwayRoad(width: number, height: number, stage: number): Dot[] {
  const dots: Dot[] = [];
  const s = unit(width, height);
  ground(dots, width, height, height * 0.72);
  tree(dots, width * 0.08, height * 0.7, s);
  tree(dots, width * 0.92, height * 0.68, 0.9 * s);

  const road: Point[] = [];
  for (let i = 0; i <= 64; i += 1) {
    const t = i / 64;
    road.push({
      x: width * (0.04 + t * 0.92),
      y: height * (0.8 - Math.sin(t * Math.PI) * 0.14),
    });
  }
  const near = road.map((point, index) => {
    const t = index / 64;
    return { x: point.x, y: point.y + (18 + t * 22) * s };
  });
  fillPoly(dots, [...road, ...near.slice().reverse()], INK, 2.1, 6, 0.28);
  stroke(dots, road, INK, 1.8, 0.92);
  stroke(dots, near, INK, 1.8, 0.78);
  for (let i = 4; i < 60; i += 6) {
    const a = road[i];
    const b = near[i];
    line(dots, a.x, (a.y + b.y) / 2, a.x + 10 * s, (a.y + b.y) / 2, INK, 2, 0.45);
  }

  const stations = [0.18, 0.5, 0.82];
  stations.forEach((t, label) => {
    const x = width * (0.04 + t * 0.92);
    const y = height * (0.8 - Math.sin(t * Math.PI) * 0.14);
    const active = label === stage;
    if (label === 0) {
      house(dots, x - 6, y - 58 * s, 2.4 * s, true);
      person(dots, x + 36 * s, y - 4, 2.1 * s, { phone: true, lit: true, color: active ? OXBLOOD : INK });
    } else if (label === 1) {
      const wall = [
        { x: x - 52 * s, y: y - 78 * s },
        { x: x + 52 * s, y: y - 78 * s },
        { x: x + 52 * s, y: y - 18 * s },
        { x: x - 52 * s, y: y - 18 * s },
      ];
      fillPoly(dots, wall, active ? OXBLOOD : INK, 1.7, 15, 0.34);
      stroke(dots, [...wall, wall[0]], active ? OXBLOOD : INK, 2, 0.94);
      stroke(
        dots,
        [
          { x: x - 60 * s, y: y - 78 * s },
          { x, y: y - 108 * s },
          { x: x + 60 * s, y: y - 78 * s },
        ],
        active ? OXBLOOD : INK,
        2,
        0.92,
      );
      person(dots, x - 18 * s, y - 24 * s, 1.8 * s, { seated: true });
      person(dots, x + 18 * s, y - 24 * s, 1.8 * s, { seated: true, color: SAGE });
      page(dots, x - 12 * s, y - 70 * s, INK, s);
      page(dots, x + 8 * s, y - 68 * s, INK, s);
    } else {
      const hall = [
        { x: x - 54 * s, y: y - 132 * s },
        { x: x + 54 * s, y: y - 132 * s },
        { x: x + 54 * s, y: y - 28 * s },
        { x: x - 54 * s, y: y - 28 * s },
      ];
      fillPoly(dots, hall, NAVY, 1.7, 22, 0.36);
      stroke(dots, [...hall, hall[0]], NAVY, 2, 0.92);
      rect(dots, x - 64 * s, y - 48 * s, 18 * s, 48 * s, NAVY, 1.9, 0.92);
      rect(dots, x + 46 * s, y - 48 * s, 18 * s, 48 * s, NAVY, 1.9, 0.92);
      line(dots, x - 64 * s, y - 22 * s, x + 64 * s, y - 22 * s, NAVY, 2.6, 0.96);
      line(dots, x - 14 * s, y - 86 * s, x + 14 * s, y - 86 * s, NAVY, 2.6, 0.96);
      line(dots, x, y - 102 * s, x, y - 70 * s, NAVY, 2.6, 0.96);
      rect(dots, x - 12 * s, y - 48 * s, 24 * s, 32 * s, NAVY, 1.9, 0.9);
    }
  });

  const travelT = stations[Math.min(stage, 2)];
  const tx = width * (0.04 + travelT * 0.92);
  const ty = height * (0.8 - Math.sin(travelT * Math.PI) * 0.14);
  person(dots, tx - 28 * s, ty + 48 * s, 2.05 * s, { color: OXBLOOD });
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
  const figure = Math.max(2.4, Math.min(width, height) / 150);
  if (kind === 'nuru') {
    const horizon = height * 0.34;
    line(dots, width * 0.03, horizon, width * 0.68, horizon, INK, 2, 0.5);
    fillRect(dots, width * 0.03, horizon, width * 0.66, height * 0.56, SAGE, 12, 5, 0.08);
    ground(dots, width, height, height * 0.92);

    const roof = [
      { x: width * 0.06, y: height * 0.28 },
      { x: width * 0.16, y: height * 0.16 },
      { x: width * 0.28, y: height * 0.28 },
    ];
    house(dots, width * 0.18, height * 0.3, Math.max(1.6, figure * 0.7), true);

    line(dots, width * 0.36, height * 0.34, width * 0.36, height * 0.2, INK, 2, 0.9);
    fillEllipse(dots, width * 0.36, height * 0.16, width * 0.055, height * 0.07, INK, 3.2, 8, 0.28);
    ellipse(dots, width * 0.36, height * 0.16, width * 0.055, height * 0.07, INK, 1.8, 0.8);

    for (let row = 0; row < 3; row += 1) {
      const y = height * (0.5 + row * 0.14);
      const scale = 1.15 + row * 0.28;
      line(dots, width * 0.05, y + 8, width * 0.58, y + 14, SAGE, 2, 0.5);
      for (let i = 0; i < 4; i += 1) {
        plant(dots, width * (0.1 + i * 0.12), y, scale, row === 1 && i === 2);
      }
    }

    person(dots, width * 0.46, height * 0.86, figure * 1.15, { phone: true, lit: true, color: OXBLOOD });
    phoneScan(dots, width * 0.7, height * 0.1, width * 0.24, height * 0.7);

    page(dots, width * 0.06, height * 0.8, SAGE, 1.6);
    page(dots, width * 0.12, height * 0.82, SAGE, 1.45);
    page(dots, width * 0.18, height * 0.8, OXBLOOD, 1.5);
    return dots;
  }
  if (kind === 'chilecompra') {
    const room = [
      { x: width * 0.05, y: height * 0.08 },
      { x: width * 0.95, y: height * 0.08 },
      { x: width * 0.95, y: height * 0.9 },
      { x: width * 0.05, y: height * 0.9 },
    ];
    fillPoly(dots, room, INK, 8, 7, 0.06);
    stroke(dots, [...room, room[0]], INK, 2, 0.92);
    line(dots, width * 0.05, height * 0.8, width * 0.95, height * 0.8, INK, 2, 0.72);

    rect(dots, width * 0.1, height * 0.14, width * 0.2, height * 0.26, INK, 1.8, 0.88);
    line(dots, width * 0.2, height * 0.14, width * 0.2, height * 0.4, INK, 1.8, 0.72);
    line(dots, width * 0.1, height * 0.27, width * 0.3, height * 0.27, INK, 1.8, 0.72);
    fillRect(dots, width * 0.11, height * 0.15, width * 0.08, height * 0.11, INK, 5, 2, 0.08);

    rect(dots, width * 0.34, height * 0.14, width * 0.18, height * 0.4, INK, 1.8, 0.88);
    for (let shelf = 0; shelf < 4; shelf += 1) {
      const y = height * (0.2 + shelf * 0.08);
      line(dots, width * 0.35, y, width * 0.51, y, INK, 1.7, 0.75);
      page(dots, width * 0.37, y - height * 0.055, INK, 1.15);
      page(dots, width * 0.44, y - height * 0.055, INK, 1.15);
    }

    rect(dots, width * 0.1, height * 0.62, width * 0.4, height * 0.06, INK, 1.8, 0.92);
    fillRect(dots, width * 0.105, height * 0.625, width * 0.39, height * 0.05, INK, 5, 4, 0.14);
    person(dots, width * 0.24, height * 0.6, figure * 0.92, { seated: true });
    rect(dots, width * 0.36, height * 0.46, width * 0.12, height * 0.14, NAVY, 1.8, 0.92);
    fillRect(dots, width * 0.365, height * 0.47, width * 0.11, height * 0.12, NAVY, 4.4, 8, 0.22);
    line(dots, width * 0.42, height * 0.6, width * 0.42, height * 0.62, NAVY, 1.8, 0.8);

    for (let i = 0; i < 5; i += 1) {
      const flagged = i === 2;
      const y = height * (0.14 + i * 0.12);
      rect(dots, width * 0.58, y, width * 0.3, height * 0.09, flagged ? OXBLOOD : INK, 1.7, flagged ? 0.96 : 0.74);
      fillRect(dots, width * 0.585, y + 3, width * 0.29, height * 0.08, flagged ? OXBLOOD : INK, 4.4, i, flagged ? 0.32 : 0.1);
      line(dots, width * 0.61, y + height * 0.035, width * 0.8, y + height * 0.035, flagged ? OXBLOOD : MUTED, 1.7, 0.6);
      if (flagged) {
        line(dots, width * 0.82, y + height * 0.025, width * 0.85, y + height * 0.06, OXBLOOD, 2, 0.96);
        line(dots, width * 0.85, y + height * 0.06, width * 0.9, y + height * 0.02, OXBLOOD, 2, 0.96);
      }
    }
    return dots;
  }

  const clinic = [
    { x: width * 0.05, y: height * 0.08 },
    { x: width * 0.76, y: height * 0.08 },
    { x: width * 0.76, y: height * 0.9 },
    { x: width * 0.05, y: height * 0.9 },
  ];
  fillPoly(dots, clinic, INK, 8, 9, 0.06);
  stroke(dots, [...clinic, clinic[0]], INK, 2, 0.92);
  line(dots, width * 0.05, height * 0.8, width * 0.76, height * 0.8, INK, 2, 0.7);
  rect(dots, width * 0.1, height * 0.14, width * 0.16, height * 0.18, INK, 1.8, 0.84);
  line(dots, width * 0.18, height * 0.14, width * 0.18, height * 0.32, INK, 1.7, 0.7);
  line(dots, width * 0.1, height * 0.23, width * 0.26, height * 0.23, INK, 1.7, 0.7);

  rect(dots, width * 0.1, height * 0.58, width * 0.28, height * 0.12, INK, 1.8, 0.9);
  fillRect(dots, width * 0.105, height * 0.585, width * 0.27, height * 0.1, INK, 5, 3, 0.12);
  line(dots, width * 0.1, height * 0.7, width * 0.1, height * 0.8, INK, 1.8, 0.8);
  line(dots, width * 0.38, height * 0.7, width * 0.38, height * 0.8, INK, 1.8, 0.8);
  person(dots, width * 0.24, height * 0.56, figure * 0.85, { seated: true });

  person(dots, width * 0.48, height * 0.72, figure, { phone: true, lit: true, color: OXBLOOD });

  rect(dots, width * 0.54, height * 0.16, width * 0.18, height * 0.46, NAVY, 1.8, 0.94);
  fillRect(dots, width * 0.545, height * 0.18, width * 0.17, height * 0.42, NAVY, 5, 14, 0.14);
  ellipse(dots, width * 0.6, height * 0.28, width * 0.045, height * 0.03, NAVY, 1.7, 0.9);
  line(dots, width * 0.57, height * 0.38, width * 0.68, height * 0.38, NAVY, 1.7, 0.75);
  line(dots, width * 0.57, height * 0.44, width * 0.66, height * 0.44, NAVY, 1.7, 0.7);
  ellipse(dots, width * 0.64, height * 0.52, width * 0.035, height * 0.025, OXBLOOD, 1.7, 0.9);
  mast(dots, width * 0.88, height * 0.8, height * 0.48);
  return dots;
}

export function roadmapPlace(width: number, height: number, horizon: 'short' | 'medium' | 'long'): Dot[] {
  const dots: Dot[] = [];
  const s = unit(width, height);
  ground(dots, width, height, height * 0.82);

  const hall = [
    { x: width * 0.08, y: height * 0.42 },
    { x: width * 0.46, y: height * 0.42 },
    { x: width * 0.46, y: height * 0.78 },
    { x: width * 0.08, y: height * 0.78 },
  ];
  const hallSide = [
    { x: width * 0.46, y: height * 0.42 },
    { x: width * 0.56, y: height * 0.36 },
    { x: width * 0.56, y: height * 0.72 },
    { x: width * 0.46, y: height * 0.78 },
  ];
  fillPoly(dots, hall, INK, 1.7, 4, 0.26);
  fillPoly(dots, hallSide, INK, 1.65, 8, 0.38);
  stroke(dots, [...hall, hall[0]], INK, 1.8, 0.94);
  stroke(dots, hallSide, INK, 1.8, 0.86);
  stroke(
    dots,
    [
      { x: width * 0.06, y: height * 0.42 },
      { x: width * 0.27, y: height * 0.26 },
      { x: width * 0.48, y: height * 0.42 },
    ],
    INK,
    1.8,
    0.94,
  );
  fillPoly(
    dots,
    [
      { x: width * 0.06, y: height * 0.42 },
      { x: width * 0.27, y: height * 0.26 },
      { x: width * 0.48, y: height * 0.42 },
    ],
    INK,
    1.6,
    12,
    0.34,
  );
  rect(dots, width * 0.14, height * 0.5, width * 0.1, height * 0.12, INK, 1.7, 0.86);
  rect(dots, width * 0.3, height * 0.5, width * 0.1, height * 0.12, INK, 1.7, 0.86);
  rect(dots, width * 0.22, height * 0.64, width * 0.08, height * 0.14, INK, 1.7, 0.9);

  rect(dots, width * 0.12, height * 0.16, width * 0.22, height * 0.12, OXBLOOD, 1.7, 0.92);
  fillRect(dots, width * 0.125, height * 0.17, width * 0.21, height * 0.1, OXBLOOD, 1.8, 3, 0.22);
  person(dots, width * 0.2, height * 0.28, 1.15 * s, { seated: true, color: OXBLOOD });
  page(dots, width * 0.36, height * 0.18, INK, 1.1 * s);

  if (horizon === 'medium' || horizon === 'long') {
    rect(dots, width * 0.62, height * 0.46, width * 0.16, height * 0.3, NAVY, 1.7, 0.94);
    fillRect(dots, width * 0.625, height * 0.47, width * 0.15, height * 0.28, NAVY, 1.8, 21, 0.28);
    for (let i = 0; i < 5; i += 1) {
      line(dots, width * 0.64, height * 0.52 + i * height * 0.04, width * 0.76, height * 0.52 + i * height * 0.04, NAVY, 1.6, 0.78);
    }
    house(dots, width * 0.78, height * 0.62, 1.45 * s, true);
    mast(dots, width * 0.9, height * 0.4, height * 0.18);
    person(dots, width * 0.58, height * 0.76, 1.25 * s, { seated: true });
    person(dots, width * 0.68, height * 0.76, 1.25 * s, { seated: true, color: SAGE });
  }

  if (horizon === 'long') {
    house(dots, width * 0.7, height * 0.28, 1.2 * s, true);
    person(dots, width * 0.1, height * 0.76, 1.3 * s, { color: SAGE });
    person(dots, width * 0.9, height * 0.76, 1.3 * s, { color: SAGE, phone: true, lit: true });
    rect(dots, width * 0.6, height * 0.14, width * 0.16, height * 0.12, NAVY, 1.7, 0.9);
    fillRect(dots, width * 0.605, height * 0.15, width * 0.15, height * 0.1, NAVY, 1.8, 19, 0.22);
  }
  return dots;
}

export function closeScene(width: number, height: number): Dot[] {
  const dots: Dot[] = [];
  const mapH = Math.max(1, Math.round(height * 0.68));
  const mapW = Math.max(1, Math.round(Math.min(width, mapH * 1.15)));
  const ox = (width - mapW) / 2;
  const points = sampleSierraLeone(mapW, mapH, 2200);
  for (const [index, point] of points.entries()) {
    push(dots, point.x + ox, point.y + height * 0.02, INK, 0.84, 1.15 + hash(index) * 0.18);
  }
  gatherStakeholders(dots, width, height, [
    { id: 'government', x: 0.12, y: 0.14 },
    { id: 'telecoms', x: 0.88, y: 0.14 },
    { id: 'universities', x: 0.12, y: 0.46 },
    { id: 'civic', x: 0.88, y: 0.46 },
    { id: 'partners', x: 0.5, y: 0.64 },
  ]);
  const crowdScale = Math.max(0.72, Math.min(width, height) / 540);
  for (let i = 0; i < 100; i += 1) {
    const col = i % 20;
    const row = Math.floor(i / 20);
    person(dots, width * 0.05 + col * width * 0.047, height * 0.78 + row * 26 * crowdScale, crowdScale, {
      color: i < 25 ? OXBLOOD : INK,
      phone: i < 25,
      lit: i < 25,
    });
  }
  return dots;
}
