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
  const step = Math.max(2, density);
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
  const step = Math.max(2.2, density);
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
  } = {},
) {
  const color = opts.color ?? INK;
  const s = scale;
  fillEllipse(dots, x, y - 14.2 * s, 3.8 * s, 4.2 * s, color, 1.45, x + y, 0.82);
  ellipse(dots, x, y - 14.2 * s, 3.9 * s, 4.3 * s, color, 1.9, 0.94);
  fillRect(dots, x - 4.2 * s, y - 9.6 * s, 8.4 * s, 11.2 * s, color, 2, x * 3 + y, 0.5);
  line(dots, x - 4.4 * s, y - 8.6 * s, x + 4.4 * s, y - 8.6 * s, color, 1.9, 0.9);
  line(dots, x, y - 9.2 * s, x, y + 1.6 * s, color, 1.9, 0.94);
  if (opts.seated) {
    line(dots, x, y - 4.4 * s, x - 8 * s, y - 1.4 * s, color, 1.9, 0.9);
    line(dots, x, y - 4.4 * s, x + 8.2 * s, y - 2.6 * s, color, 1.9, 0.9);
    line(dots, x, y + 1.6 * s, x - 7 * s, y + 8.6 * s, color, 1.9, 0.9);
    line(dots, x, y + 1.6 * s, x + 7.2 * s, y + 8.6 * s, color, 1.9, 0.9);
  } else {
    line(dots, x, y - 5.8 * s, x - 7.2 * s, y + 1.8 * s, color, 1.9, 0.9);
    line(dots, x, y - 5.8 * s, x + 7.4 * s, y + (opts.phone ? -3.2 : 1.6) * s, color, 1.9, 0.9);
    line(dots, x, y + 1.6 * s, x - 4.6 * s, y + 13.4 * s, color, 1.9, 0.9);
    line(dots, x, y + 1.6 * s, x + 4.8 * s, y + 13.4 * s, color, 1.9, 0.9);
  }
  if (opts.phone) {
    const px = x + 7.6 * s;
    const py = y - 8.4 * s;
    rect(dots, px, py, 4.6 * s, 7.8 * s, opts.lit ? OXBLOOD : MUTED, 1.6, opts.lit ? 0.96 : 0.5);
    fillRect(dots, px + 0.5 * s, py + 0.6 * s, 3.6 * s, 6.4 * s, opts.lit ? OXBLOOD : MUTED, 1.7 * s, px, opts.lit ? 0.62 : 0.18);
  }
}

function house(dots: Dot[], x: number, y: number, s: number, lit: boolean) {
  const color = lit ? BRASS : MUTED;
  const a = lit ? 0.94 : 0.42;
  const roof = [
    { x: x - 11 * s, y },
    { x, y: y - 10 * s },
    { x: x + 11 * s, y },
  ];
  fillPoly(dots, roof, color, 2.4 * s, x + y, lit ? 0.34 : 0.12);
  stroke(dots, roof, color, 1.9, a);
  rect(dots, x - 9 * s, y, 18 * s, 12 * s, color, 1.9, a);
  fillRect(dots, x - 8.4 * s, y + 0.4 * s, 16.8 * s, 11.2 * s, color, 2.6 * s, x + y, lit ? 0.32 : 0.1);
  rect(dots, x - 2.4 * s, y + 4 * s, 4.8 * s, 5.2 * s, color, 1.6, lit ? 0.96 : 0.34);
  if (lit) fillRect(dots, x - 2 * s, y + 4.4 * s, 4 * s, 4.4 * s, BRASS, 1.8 * s, x, 0.45);
}

function mast(dots: Dot[], x: number, y: number, h: number) {
  line(dots, x, y, x, y - h, INK, 2, 0.94);
  line(dots, x - 16, y, x + 16, y, INK, 2, 0.9);
  for (let i = 1; i <= 5; i += 1) {
    const yy = y - (h * i) / 6;
    const w = 14 - i * 1.5;
    line(dots, x - w, yy, x + w, yy, INK, 2, 0.84);
    line(dots, x - w, yy, x, yy - h / 9, INK, 2.1, 0.72);
    line(dots, x + w, yy, x, yy - h / 9, INK, 2.1, 0.72);
  }
  line(dots, x, y - h, x - 13, y - h + 16, SAGE, 2, 0.92);
  line(dots, x, y - h, x + 13, y - h + 16, SAGE, 2, 0.92);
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
  line(dots, x, y, x, y - 28 * s, INK, 2, 0.88);
  fillEllipse(dots, x, y - 40 * s, 16 * s, 18 * s, INK, 2.6 * s, x + y, 0.28);
  ellipse(dots, x, y - 40 * s, 16 * s, 18 * s, INK, 2.1, 0.7);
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

export function mapScene(width: number, height: number, count = 3400): Dot[] {
  const dots: Dot[] = [];
  const points = sampleSierraLeone(width, height, count);
  for (const [index, point] of points.entries()) {
    push(dots, point.x, point.y, INK, 0.84, 1.15 + hash(index) * 0.2);
  }
  const groups = [
    { x: 0.13, y: 0.26 },
    { x: 0.87, y: 0.24 },
    { x: 0.14, y: 0.76 },
    { x: 0.86, y: 0.74 },
    { x: 0.5, y: 0.9 },
  ];
  const scale = Math.max(0.85, Math.min(width, height) / 480);
  groups.forEach((group) => {
    for (let i = 0; i < 5; i += 1) {
      person(dots, group.x * width + (i - 2) * 18 * scale, group.y * height, 1.05 * scale, { color: INK });
    }
  });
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
  mast(dots, width * 0.5, height * 0.24, height * 0.16);

  if (stage >= 0) {
    for (let ring = 1; ring <= 3; ring += 1) {
      ellipse(dots, width * 0.5, height * 0.1, width * 0.12 * ring, height * 0.04 * ring, SAGE, 2.4, 0.34 + ring * 0.12);
    }
  }

  const scale = Math.min(width, height) / 460;
  for (let i = 0; i < 100; i += 1) {
    const slot = crowdSlot(width, height, i);
    const covered = i < 82;
    const powered = i < 36;
    const online = i < 25;
    if (stage >= 1) house(dots, slot.x, slot.y + slot.cellH * 0.18, scale * 0.62, powered);
    person(dots, slot.x, slot.y, scale * 0.92, {
      color: covered && stage >= 0 ? INK : MUTED,
      phone: stage >= 2,
      lit: stage >= 2 && online,
    });
    if (stage >= 0 && covered) push(dots, slot.x, slot.y - slot.cellH * 0.42, SAGE, 0.55, 1.1);
  }

  if (stage >= 2) {
    priceTag(dots, width * 0.04, height * 0.9, s);
    line(dots, width * 0.78, height * 0.08, width * 0.94, height * 0.2, OXBLOOD, 2.1, 0.9);
    line(dots, width * 0.88, height * 0.06, width * 0.8, height * 0.22, OXBLOOD, 2.1, 0.9);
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
  fillPoly(dots, front, INK, 7.5, 11, 0.16);
  fillPoly(dots, side, INK, 8, 19, 0.22);
  fillPoly(dots, roofFace, INK, 6.5, 27, 0.2);
  stroke(dots, [...front, front[0]], INK, 2, 0.94);
  stroke(dots, side, INK, 2, 0.86);
  stroke(dots, roofFace, INK, 2, 0.94);
  line(dots, right, eave, right + depth, eave - height * 0.04, INK, 2, 0.8);
  line(dots, (left + right) / 2, roof, right + depth * 0.55, roof + height * 0.08, INK, 2, 0.78);
  line(dots, left, base, right + depth, base, INK, 2.1, 0.92);
  rect(dots, left + width * 0.28, base - height * 0.18, width * 0.1, height * 0.18, INK, 1.9, 0.9);
  fillRect(dots, left + width * 0.285, base - height * 0.175, width * 0.09, height * 0.17, INK, 5, 8, 0.16);
  for (let i = 0; i < 3; i += 1) {
    const wx = left + width * 0.05 + i * width * 0.18;
    rect(dots, wx, eave + height * 0.08, width * 0.1, height * 0.12, INK, 1.9, 0.84);
    line(dots, wx + width * 0.05, eave + height * 0.08, wx + width * 0.05, eave + height * 0.2, INK, 1.9, 0.7);
    line(dots, wx, eave + height * 0.14, wx + width * 0.1, eave + height * 0.14, INK, 1.9, 0.7);
  }
  if (stage >= 4) {
    rect(dots, left - 14, base, right - left + depth + 28, height * 0.1, NAVY, 2, 0.94);
    fillRect(dots, left - 14, base, right - left + depth + 28, height * 0.1, NAVY, 6, 40, 0.3);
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
    fillRect(dots, width * 0.165, height * 0.685, width * 0.19, height * 0.08, BRASS, 4.5, 21, 0.24);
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
    fillRect(dots, width * 0.425, height * 0.49, width * 0.13, height * 0.24, NAVY, 5, 33, 0.24);
    for (let i = 0; i < 6; i += 1) {
      line(dots, width * 0.44, height * 0.52 + i * 12 * s, width * 0.54, height * 0.52 + i * 12 * s, NAVY, 1.8, 0.8);
    }
  }

  if (stage >= 3) {
    rect(dots, width * 0.24, height * 0.6, width * 0.3, 12 * s, INK, 1.9, 0.9);
    fillRect(dots, width * 0.245, height * 0.6, width * 0.29, 10 * s, INK, 5, 17, 0.16);
    person(dots, width * 0.3, height * 0.58, 1.25 * s, { seated: true });
    person(dots, width * 0.4, height * 0.58, 1.25 * s, { seated: true, color: OXBLOOD });
    person(dots, width * 0.5, height * 0.58, 1.25 * s, { seated: true });
  }

  return dots;
}

function miniCrowd(dots: Dot[], x: number, y: number, total: number, lit: number, scale: number) {
  const cols = 5;
  for (let i = 0; i < total; i += 1) {
    const col = i % cols;
    const row = Math.floor(i / cols);
    person(dots, x + col * 18 * scale, y + row * 26 * scale, 0.82 * scale, {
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
      miniCrowd(dots, slot * width, height * 0.36, 25, lit[index], Math.min(width, height) / 620);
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
  stroke(dots, road, INK, 2, 0.92);
  stroke(
    dots,
    road.map((point) => ({ x: point.x, y: point.y + 28 * s })),
    INK,
    2,
    0.7,
  );
  fillRect(dots, width * 0.06, height * 0.78, width * 0.88, 22 * s, INK, 8, 6, 0.08);

  const stations = [0.18, 0.5, 0.82];
  stations.forEach((t, label) => {
    const x = width * (0.04 + t * 0.92);
    const y = height * (0.8 - Math.sin(t * Math.PI) * 0.14);
    const active = label === stage;
    if (label === 0) {
      house(dots, x - 6, y - 52 * s, 1.7 * s, true);
      person(dots, x + 28 * s, y - 8, 1.45 * s, { phone: true, lit: true, color: active ? OXBLOOD : INK });
    } else if (label === 1) {
      const wall = [
        { x: x - 52 * s, y: y - 78 * s },
        { x: x + 52 * s, y: y - 78 * s },
        { x: x + 52 * s, y: y - 18 * s },
        { x: x - 52 * s, y: y - 18 * s },
      ];
      fillPoly(dots, wall, active ? OXBLOOD : INK, 6, 15, 0.16);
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
      person(dots, x - 18 * s, y - 28 * s, 1.2 * s, { seated: true });
      person(dots, x + 18 * s, y - 28 * s, 1.2 * s, { seated: true, color: SAGE });
      page(dots, x - 12 * s, y - 70 * s, INK, s);
      page(dots, x + 8 * s, y - 68 * s, INK, s);
    } else {
      const hall = [
        { x: x - 54 * s, y: y - 132 * s },
        { x: x + 54 * s, y: y - 132 * s },
        { x: x + 54 * s, y: y - 28 * s },
        { x: x - 54 * s, y: y - 28 * s },
      ];
      fillPoly(dots, hall, NAVY, 6.5, 22, 0.18);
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
  person(dots, tx - 36 * s, ty + 42 * s, 1.35 * s, { color: OXBLOOD });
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
    fillPoly(dots, roof, INK, 5, 3, 0.22);
    stroke(dots, roof, INK, 1.8, 0.92);
    rect(dots, width * 0.08, height * 0.28, width * 0.18, height * 0.14, INK, 1.8, 0.92);
    fillRect(dots, width * 0.085, height * 0.285, width * 0.17, height * 0.13, INK, 6, 4, 0.12);
    rect(dots, width * 0.14, height * 0.34, width * 0.05, height * 0.08, INK, 1.6, 0.9);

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

    person(dots, width * 0.5, height * 0.78, figure, { phone: true, lit: true, color: OXBLOOD });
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
  const stage = horizon === 'short' ? 1 : horizon === 'medium' ? 3 : 4;
  const dots = foundationPlace(width, height, Math.max(stage, 1));
  const s = unit(width, height);
  rect(dots, width * 0.14, height * 0.12, width * 0.2, height * 0.1, OXBLOOD, 1.9, 0.9);
  fillRect(dots, width * 0.145, height * 0.125, width * 0.19, height * 0.09, OXBLOOD, 5, 3, 0.16);
  person(dots, width * 0.22, height * 0.2, 1.05 * s, { seated: true, color: OXBLOOD });
  rect(dots, width * 0.38, height * 0.12, width * 0.18, height * 0.1, INK, 1.9, 0.86);
  fillRect(dots, width * 0.385, height * 0.125, width * 0.17, height * 0.09, INK, 5, 9, 0.12);
  if (horizon === 'medium' || horizon === 'long') {
    house(dots, width * 0.3, height * 0.22, 1.2 * s, true);
    mast(dots, width * 0.88, height * 0.36, height * 0.16);
    person(dots, width * 0.6, height * 0.72, 1.15 * s, { seated: true });
    person(dots, width * 0.7, height * 0.72, 1.15 * s, { seated: true, color: SAGE });
  }
  if (horizon === 'long') {
    person(dots, width * 0.12, height * 0.72, 1.2 * s, { color: SAGE });
    person(dots, width * 0.9, height * 0.72, 1.2 * s, { color: SAGE });
    rect(dots, width * 0.6, height * 0.12, width * 0.18, height * 0.12, NAVY, 1.9, 0.9);
    fillRect(dots, width * 0.605, height * 0.125, width * 0.17, height * 0.11, NAVY, 5, 19, 0.18);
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
  const scale = Math.min(width, height) / 480;
  const groups = [
    { x: 0.1, y: 0.18 },
    { x: 0.9, y: 0.18 },
    { x: 0.12, y: 0.52 },
    { x: 0.88, y: 0.52 },
    { x: 0.5, y: 0.62 },
  ];
  groups.forEach((group) => {
    for (let i = 0; i < 5; i += 1) {
      person(dots, group.x * width + (i - 2) * 16 * scale, group.y * height, 0.95 * scale, { color: INK });
    }
  });
  for (let i = 0; i < 100; i += 1) {
    const col = i % 20;
    const row = Math.floor(i / 20);
    person(dots, width * 0.06 + col * width * 0.046, height * 0.74 + row * 22 * scale, 0.72 * scale, {
      color: i < 25 ? OXBLOOD : INK,
      phone: i < 25,
      lit: i < 25,
    });
  }
  return dots;
}
