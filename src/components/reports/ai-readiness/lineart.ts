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

function fillBody(
  dots: Dot[],
  points: readonly Point[],
  color: string,
  seed: number,
  a: number,
  step = 1.12,
  radius = 0.54,
) {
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
  let n = 0;
  for (let y = minY; y <= maxY; y += step) {
    for (let x = minX; x <= maxX; x += step) {
      if (!inside(points, x, y)) continue;
      push(dots, x + (hash(seed + n) - 0.5) * 0.42, y + (hash(seed + n + 3) - 0.5) * 0.42, color, a, radius);
      n += 1;
    }
  }
}

function fillHead(
  dots: Dot[],
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  color: string,
  seed: number,
  a: number,
  step = 1.08,
  radius = 0.52,
) {
  for (let y = -ry; y <= ry; y += step) {
    for (let x = -rx; x <= rx; x += step) {
      if ((x * x) / (rx * rx) + (y * y) / (ry * ry) > 1) continue;
      const n = seed + x * 0.17 + y * 0.31;
      push(dots, cx + x + (hash(n) - 0.5) * 0.38, cy + y + (hash(n + 2) - 0.5) * 0.38, color, a, radius);
    }
  }
}

function limb(
  dots: Dot[],
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  radius: number,
  color: string,
  a: number,
  step = 1.12,
  grain = 0.54,
) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const nx = (-dy / len) * radius;
  const ny = (dx / len) * radius;
  const body = [
    { x: x1 + nx, y: y1 + ny },
    { x: x2 + nx * 0.78, y: y2 + ny * 0.78 },
    { x: x2 - nx * 0.78, y: y2 - ny * 0.78 },
    { x: x1 - nx, y: y1 - ny },
  ];
  fillBody(dots, body, color, x1 * 3 + y2, a, step, grain);
}

function trouser(
  dots: Dot[],
  hipX: number,
  hipY: number,
  ankleX: number,
  ankleY: number,
  thigh: number,
  cuff: number,
  color: string,
  a: number,
  step: number,
  grain: number,
) {
  const dx = ankleX - hipX;
  const dy = ankleY - hipY;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  fillBody(
    dots,
    [
      { x: hipX + nx * thigh, y: hipY + ny * thigh },
      { x: ankleX + nx * cuff, y: ankleY + ny * cuff },
      { x: ankleX - nx * cuff, y: ankleY - ny * cuff },
      { x: hipX - nx * thigh, y: hipY - ny * thigh },
    ],
    color,
    hipX * 5 + ankleY,
    a,
    step,
    grain,
  );
}

function shoe(
  dots: Dot[],
  ankleX: number,
  ankleY: number,
  facing: number,
  s: number,
  color: string,
  a: number,
  step: number,
  grain: number,
) {
  const toeX = ankleX + facing * 2.15 * s;
  const sole = [
    { x: ankleX - facing * 0.95 * s, y: ankleY - 2.15 * s },
    { x: ankleX + facing * 0.85 * s, y: ankleY - 1.95 * s },
    { x: toeX + facing * 1.35 * s, y: ankleY - 0.15 * s },
    { x: toeX + facing * 0.95 * s, y: ankleY + 0.85 * s },
    { x: ankleX - facing * 1.25 * s, y: ankleY + 0.72 * s },
  ];
  fillBody(dots, sole, color, ankleX + ankleY, a, step, grain);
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
    cover?: boolean;
    role?: 'farmer' | 'clerk' | 'health';
    listen?: boolean;
  } = {},
) {
  const color = opts.color === MUTED ? MUTED : INK;
  const fade = opts.fade ? 0.7 : 1;
  const s = Math.max(0.55, scale);
  const farmer = opts.role === 'farmer';
  const clerk = opts.role === 'clerk';
  const health = opts.role === 'health';
  const lean = farmer ? 4.4 * s : clerk ? 0.2 * s : health ? -0.4 * s : (hash(x * 0.17 + y * 0.31) - 0.5) * 1.55 * s;
  const stride = farmer ? 0.4 * s : (hash(x * 0.41 + y * 0.13) - 0.5) * 1.7 * s;
  const turn = farmer || health ? 1 : hash(x * 0.29 + y * 0.11) > 0.5 ? 1 : -1;
  const coat = clerk || (!farmer && !health && hash(x * 0.23 + y * 0.19) > 0.46);
  const wrap = health || (!farmer && !clerk && hash(x * 0.37 + y * 0.29) > 0.64);
  const step = s < 1.05 ? 1.2 : s < 1.7 ? 1.1 : 1.02;
  const grain = s < 1.05 ? 0.62 : s < 1.7 ? 0.54 : 0.48;
  const headX = x + lean * 0.22 + turn * 0.35 * s;
  const headY = y - (opts.seated ? 17.4 : farmer ? 20.6 : 23.4) * s;
  const headRx = 2.15 * s;
  const headRy = 2.72 * s;
  const cloth = (s < 1.05 ? 0.9 : 0.84) * fade;
  const hair = Math.min(0.94, cloth + 0.08);
  const face = cloth * 0.78;
  const shoulder = y - (opts.seated ? 13.5 : farmer ? 16.1 : 18.15) * s;
  const waist = y - (opts.seated ? 7.6 : farmer ? 10.4 : 11.55) * s;
  const hem = health
    ? y - (opts.seated ? 3.4 : 6.4) * s
    : coat
      ? y - (opts.seated ? 4.8 : 8.55) * s
      : y - (opts.seated ? 5.7 : farmer ? 8.9 : 9.85) * s;
  const hip = y - (opts.seated ? 5.15 : 10.55) * s;

  if (opts.seated) {
    const leftKneeX = x - 4.55 * s;
    const leftKneeY = y - 1.35 * s;
    const rightKneeX = x + 4.7 * s;
    const rightKneeY = y - 1.15 * s;
    const leftAnkleX = x - 4.05 * s;
    const leftAnkleY = y + 1.35 * s;
    const rightAnkleX = x + 4.25 * s;
    const rightAnkleY = y + 1.45 * s;
    fillBody(
      dots,
      [
        { x: x - 4.7 * s, y: hip },
        { x: x + 4.85 * s, y: hip + 0.1 * s },
        { x: x + 5.1 * s, y: hem + 1.4 * s },
        { x: x - 4.95 * s, y: hem + 1.5 * s },
      ],
      color,
      x + 11,
      cloth,
      step,
      grain,
    );
    trouser(dots, x - 2.35 * s, hem + 0.2 * s, leftKneeX, leftKneeY, 1.85 * s, 1.55 * s, color, cloth, step, grain);
    trouser(dots, leftKneeX, leftKneeY, leftAnkleX, leftAnkleY, 1.5 * s, 1.22 * s, color, cloth, step, grain);
    trouser(dots, x + 2.45 * s, hem + 0.15 * s, rightKneeX, rightKneeY, 1.85 * s, 1.55 * s, color, cloth, step, grain);
    trouser(dots, rightKneeX, rightKneeY, rightAnkleX, rightAnkleY, 1.5 * s, 1.22 * s, color, cloth, step, grain);
    shoe(dots, leftAnkleX, leftAnkleY, -1, s, color, cloth, step, grain);
    shoe(dots, rightAnkleX, rightAnkleY, 1, s, color, cloth, step, grain);
  } else {
    const leftAnkleX = x - 2.85 * s + stride;
    const leftAnkleY = y + 0.08 * s;
    const rightAnkleX = x + 3.15 * s - stride;
    const rightAnkleY = y + 0.16 * s;
    fillBody(
      dots,
      [
        { x: x - 4.55 * s, y: hip },
        { x: x + 4.7 * s, y: hip + 0.08 * s },
        { x: x + 4.35 * s, y: hem + 1.55 * s },
        { x: x - 4.4 * s, y: hem + 1.65 * s },
      ],
      color,
      x + 11,
      cloth,
      step,
      grain,
    );
    trouser(dots, x - 2.05 * s, hip + 0.35 * s, leftAnkleX, leftAnkleY, 1.95 * s, 1.28 * s, color, cloth, step, grain);
    trouser(dots, x + 2.2 * s, hip + 0.28 * s, rightAnkleX, rightAnkleY, 1.95 * s, 1.28 * s, color, cloth, step, grain);
    shoe(dots, leftAnkleX, leftAnkleY, -1, s, color, cloth, step, grain);
    shoe(dots, rightAnkleX, rightAnkleY, 1, s, color, cloth, step, grain);
  }

  const torso = [
    { x: x - 6.55 * s + lean, y: shoulder + 0.55 * s },
    { x: x - 2.15 * s + lean, y: shoulder - 0.85 * s },
    { x: x + 2.2 * s + lean, y: shoulder - 0.7 * s },
    { x: x + 6.45 * s + lean, y: shoulder + 0.7 * s },
    { x: x + 5.15 * s, y: shoulder + 3.4 * s },
    { x: x + 4.15 * s, y: waist },
    { x: x + (coat ? 5.15 : 4.35) * s, y: hem },
    { x: x - (coat ? 5.05 : 4.25) * s, y: hem + 0.12 * s },
    { x: x - 4.05 * s, y: waist + 0.08 * s },
    { x: x - 5.05 * s, y: shoulder + 3.25 * s },
  ];
  fillBody(dots, torso, color, x * 5 + y, cloth, step, grain);
  fillBody(
    dots,
    [
      { x: x + 0.85 * s, y: shoulder + 0.7 * s },
      { x: x + 5.85 * s + lean, y: shoulder + 1.05 * s },
      { x: x + 4.05 * s, y: hem - 0.15 * s },
      { x: x + 0.7 * s, y: hem },
    ],
    color,
    x + 9,
    Math.min(0.92, cloth + 0.07),
    step,
    grain,
  );
  if (s >= 1.15) {
    line(dots, x - 1.35 * s + lean, shoulder - 0.15 * s, x + lean * 0.12, shoulder + 1.85 * s, color, 1.35, 0.5 * fade);
    line(dots, x + 1.45 * s + lean, shoulder - 0.05 * s, x + lean * 0.12, shoulder + 1.85 * s, color, 1.35, 0.5 * fade);
  }
  if (coat) {
    line(dots, x + lean * 0.08, shoulder + 2.35 * s, x + 0.1 * s, hem - 0.25 * s, color, 1.4, 0.42 * fade);
  }

  if (opts.seated) {
    const leftElbowX = x - 5.15 * s;
    const leftElbowY = y - 8.55 * s;
    const leftHandX = x - 4.35 * s;
    const leftHandY = y - 5.35 * s;
    limb(dots, x - 5.15 * s, shoulder + 1.35 * s, leftElbowX, leftElbowY, 1.42 * s, color, cloth, step, grain);
    limb(dots, leftElbowX, leftElbowY, leftHandX, leftHandY, 1.18 * s, color, cloth, step, grain);
    const handX = x + (opts.reach || opts.phone ? 6.9 : 4.55) * s;
    const handY = y - (opts.phone ? 12.2 : opts.reach ? 10.1 : 5.15) * s;
    const rightElbowX = x + (opts.reach || opts.phone ? 6.35 : 5.25) * s;
    const rightElbowY = y - (opts.phone || opts.reach ? 10.5 : 8.35) * s;
    limb(dots, x + 5.15 * s, shoulder + 1.25 * s, rightElbowX, rightElbowY, 1.42 * s, color, cloth, step, grain);
    limb(dots, rightElbowX, rightElbowY, handX, handY, 1.18 * s, color, cloth, step, grain);
    fillHead(dots, leftHandX, leftHandY, 0.78 * s, 0.98 * s, color, x, cloth, step, grain);
    fillHead(dots, handX, handY, 0.78 * s, 0.98 * s, color, x, cloth, step, grain);
  } else {
    const leftElbowX = x - 5.05 * s + lean;
    const leftElbowY = y - 13.35 * s;
    const leftHandX = x - 4.35 * s;
    const leftHandY = y - 9.05 * s;
    limb(dots, x - 5.25 * s + lean, shoulder + 1.25 * s, leftElbowX, leftElbowY, 1.4 * s, color, cloth, step, grain);
    limb(dots, leftElbowX, leftElbowY, leftHandX, leftHandY, 1.14 * s, color, cloth, step, grain);
    const acting = Boolean(opts.phone || opts.reach);
    const handX = x + (opts.listen ? 3.4 : acting ? 6.55 : 4.45) * s;
    const handY = y - (opts.listen ? 22.4 : farmer && opts.phone ? 14.6 : opts.phone ? 17.9 : opts.reach ? 14.1 : 8.95) * s;
    const rightElbowX = x + (opts.listen ? 4.6 : acting ? 6.35 : 5.15) * s + lean;
    const rightElbowY = y - (opts.listen ? 18.6 : farmer && opts.phone ? 13.2 : opts.phone ? 15.8 : opts.reach ? 14.5 : 13.15) * s;
    limb(dots, x + 5.25 * s + lean, shoulder + 1.15 * s, rightElbowX, rightElbowY, 1.4 * s, color, cloth, step, grain);
    limb(dots, rightElbowX, rightElbowY, handX, handY, 1.14 * s, color, cloth, step, grain);
    fillHead(dots, leftHandX, leftHandY, 0.78 * s, 0.98 * s, color, x, cloth, step, grain);
    fillHead(dots, handX, handY, 0.78 * s, 0.98 * s, color, x, cloth, step, grain);
  }

  const neckTop = headY + headRy * 0.62;
  fillBody(
    dots,
    [
      { x: headX - 0.95 * s, y: neckTop },
      { x: headX + 1.0 * s, y: neckTop },
      { x: x + 1.7 * s + lean * 0.15, y: shoulder + 0.15 * s },
      { x: x - 1.65 * s + lean * 0.15, y: shoulder + 0.15 * s },
    ],
    color,
    x + 3,
    cloth,
    step,
    grain,
  );

  fillHead(dots, headX + turn * 0.28 * s, headY + 0.32 * s, headRx * 0.86, headRy * 0.92, color, x, face, step, grain);
  fillHead(dots, headX - turn * 0.18 * s, headY - 1.22 * s, headRx * 1.22, headRy * 0.74, color, x + y, hair, step, grain);
  fillHead(dots, headX - turn * 1.55 * s, headY + 0.08 * s, headRx * 0.7, headRy * 0.82, color, y, hair * 0.9, step, grain);
  fillHead(dots, headX + turn * 1.22 * s, headY - 0.05 * s, headRx * 0.42, headRy * 0.58, color, y + 2, hair * 0.82, step, grain);
  if (wrap) {
    fillHead(dots, headX + 0.1 * s, headY - 1.55 * s, headRx * 1.28, headRy * 0.58, color, y + 4, hair, step, grain);
    fillBody(
      dots,
      [
        { x: headX - 2.45 * s, y: headY - 0.25 * s },
        { x: headX + 2.5 * s, y: headY - 0.4 * s },
        { x: headX + 2.05 * s, y: headY + 2.15 * s },
        { x: headX - 2.15 * s, y: headY + 2.05 * s },
      ],
      color,
      x + 2,
      cloth,
      step,
      grain,
    );
  }
  if (s >= 1.2) {
    push(dots, headX - 0.7 * s, headY + 0.28 * s, color, 0.62 * fade, 0.4);
    push(dots, headX + 0.82 * s, headY + 0.32 * s, color, 0.62 * fade, 0.4);
  }

  if (opts.cover) {
    ellipse(dots, x, y - (opts.seated ? 20.8 : 27.1) * s, 5.4 * s, 2.1 * s, SAGE, 1.4, 0.88 * fade);
  }

  if (farmer) {
    const hatY = headY - 1.35 * s;
    const brim = [
      { x: headX - 8.1 * s, y: hatY + 0.45 * s },
      { x: headX + 8.2 * s, y: hatY + 0.2 * s },
      { x: headX + 7.1 * s, y: hatY + 1.45 * s },
      { x: headX - 7.2 * s, y: hatY + 1.55 * s },
    ];
    const crown = [
      { x: headX - 3.6 * s, y: hatY },
      { x: headX - 2.8 * s, y: hatY - 4.1 * s },
      { x: headX + 2.9 * s, y: hatY - 4.1 * s },
      { x: headX + 3.7 * s, y: hatY },
    ];
    fillBody(dots, brim, color, x + 11, cloth, step, grain);
    fillBody(dots, crown, color, x + 13, Math.min(0.94, cloth + 0.06), step, grain);
    stroke(dots, [...brim, brim[0]], color, 1.25, 0.96 * fade);
    stroke(dots, crown, color, 1.25, 0.94 * fade);
    line(dots, headX - 7.4 * s, hatY + 1.15 * s, headX + 7.5 * s, hatY + 0.95 * s, color, 1.3, 0.9 * fade);
    fillBody(
      dots,
      [
        { x: x - 3.6 * s, y: waist },
        { x: x + 3.7 * s, y: waist },
        { x: x + 4.1 * s, y: hem + 1.4 * s },
        { x: x - 4.0 * s, y: hem + 1.5 * s },
      ],
      color,
      x + 17,
      Math.min(0.92, cloth + 0.05),
      step,
      grain,
    );
  }
  if (clerk) {
    line(dots, x - 2.4 * s + lean, shoulder + 0.2 * s, x + lean * 0.1, shoulder + 3.1 * s, color, 1.3, 0.92 * fade);
    line(dots, x + 2.5 * s + lean, shoulder + 0.15 * s, x + lean * 0.1, shoulder + 3.1 * s, color, 1.3, 0.92 * fade);
    line(dots, x + lean * 0.1, shoulder + 3 * s, x + 0.15 * s, waist + 1.6 * s, color, 1.35, 0.9 * fade);
    line(dots, x - 4.8 * s, hem, x + 4.9 * s, hem, color, 1.3, 0.7 * fade);
  }
  if (health) {
    fillBody(
      dots,
      [
        { x: x - 5.4 * s, y: shoulder + 1.4 * s },
        { x: x + 5.5 * s, y: shoulder + 1.5 * s },
        { x: x + 5.8 * s, y: hem + 2.2 * s },
        { x: x - 5.6 * s, y: hem + 2.3 * s },
      ],
      color,
      x + 19,
      Math.min(0.9, cloth + 0.04),
      step,
      grain,
    );
    line(dots, x - 5.2 * s, waist - 0.2 * s, x + 5.3 * s, waist, color, 1.35, 0.88 * fade);
    line(dots, x - 5.4 * s, hem + 2.1 * s, x + 5.5 * s, hem + 2.2 * s, color, 1.35, 0.86 * fade);
    stroke(
      dots,
      [
        { x: headX - 3.3 * s, y: headY - 0.2 * s },
        { x: headX - 2.6 * s, y: headY - 3.4 * s },
        { x: headX + 2.8 * s, y: headY - 3.5 * s },
        { x: headX + 3.4 * s, y: headY - 0.1 * s },
      ],
      color,
      1.3,
      0.94 * fade,
    );
  }

  if (opts.phone) {
    const px = opts.listen ? headX + 2.6 * s : farmer ? x + 6.4 * s : x + 7.1 * s;
    const py = opts.listen ? headY - 2.4 * s : farmer ? y - 16.2 * s : y - (opts.seated ? 17 : 23.6) * s;
    const phone = opts.lit ? OXBLOOD : MUTED;
    rect(dots, px, py, 6.2 * s, 10.2 * s, phone, 1.35, opts.lit ? 0.98 : 0.42);
    fillRect(dots, px + 0.45 * s, py + 0.5 * s, 5.3 * s, 8.6 * s, phone, Math.max(1.45, 1.25 * s), px, opts.lit ? 0.72 : 0.1);
    line(dots, px + 1.4 * s, py + 8.6 * s, px + 4.8 * s, py + 8.6 * s, phone, 1.4, opts.lit ? 0.8 : 0.3);
  }
}

const DIGIT: Record<string, readonly string[]> = {
  '0': ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  '1': ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
  '2': ['01110', '10001', '00001', '00010', '00100', '01000', '11111'],
  '3': ['11110', '00001', '00001', '01110', '00001', '00001', '11110'],
  '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
  '5': ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
  '6': ['01110', '10000', '10000', '11110', '10001', '10001', '01110'],
  '7': ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
  '8': ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
  '9': ['01110', '10001', '10001', '01111', '00001', '00001', '01110'],
};

function quietCount(dots: Dot[], text: string, x: number, y: number, cell: number, color: string) {
  let cursor = x;
  for (const ch of text) {
    const rows = DIGIT[ch];
    if (!rows) {
      cursor += cell * 3.2;
      continue;
    }
    rows.forEach((row, ry) => {
      [...row].forEach((bit, rx) => {
        if (bit !== '1') return;
        const px = cursor + rx * cell;
        const py = y + ry * cell;
        push(dots, px, py, color, 0.96, Math.max(1.15, cell * 0.5));
        push(dots, px + cell * 0.34, py + cell * 0.16, color, 0.88, Math.max(1.0, cell * 0.4));
        push(dots, px + cell * 0.12, py + cell * 0.34, color, 0.82, Math.max(0.92, cell * 0.34));
      });
    });
    cursor += cell * 6.1;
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
      { x: width * 0.74, y: height * 0.27 },
      { x: width * 0.76, y: height * 0.9 },
      { x: width * 0.02, y: height * 0.92 },
    ];
    fillPoly(dots, signal, SAGE, 6.5, 8, 0.08);
    stroke(dots, [signal[0], signal[1], signal[2], signal[3]], SAGE, 1.8, 0.78);
    line(dots, width * 0.84, height * 0.07, width * 0.95, height * 0.18, OXBLOOD, 2, 0.92);
    line(dots, width * 0.95, height * 0.07, width * 0.84, height * 0.18, OXBLOOD, 2, 0.92);
  }

  const darkHomes = compounds(
    64,
    [
      [0.11, 0.33],
      [0.26, 0.31],
      [0.42, 0.34],
      [0.58, 0.32],
      [0.16, 0.42],
      [0.34, 0.43],
      [0.5, 0.41],
      [0.64, 0.43],
    ],
    width,
    height,
    57,
    0.062,
  );
  const litHomes = compounds(
    36,
    [
      [0.13, 0.54],
      [0.3, 0.56],
      [0.48, 0.53],
      [0.64, 0.55],
    ],
    width,
    height,
    41,
    0.068,
  );
  darkHomes.forEach((home, index) => {
    const depth = (home.y - height * 0.28) / (height * 0.18);
    house(dots, home.x, home.y, 0.48 + depth * 0.1 + hash(index + 4) * 0.04, false);
  });
  litHomes.forEach((home, index) => {
    const depth = (home.y - height * 0.5) / (height * 0.14);
    house(dots, home.x, home.y, 0.86 + depth * 0.1 + hash(index) * 0.04, stage >= 1);
  });

  const behind = scatter(57, width * 0.05, width * 0.7, height * 0.68, height * 0.82, 11, 24);
  const front = scatter(25, width * 0.07, width * 0.68, height * 0.8, height * 0.88, 23, 28);
  const outside = scatter(18, width * 0.82, width * 0.97, height * 0.4, height * 0.88, 29, 24);
  behind.forEach((point, index) => {
    const depth = (point.y - height * 0.66) / (height * 0.16);
    person(dots, point.x, point.y, 1.02 + depth * 0.16, {
      seated: hash(index + 2) > 0.76,
      reach: hash(index + 4) > 0.82,
    });
  });
  front.forEach((point, index) => {
    const depth = (point.y - height * 0.8) / (height * 0.13);
    person(dots, point.x, point.y, 1.28 + depth * 0.14, {
      phone: stage >= 2,
      lit: stage >= 2,
      seated: hash(index + 7) > 0.82,
      reach: stage < 2 && hash(index + 3) > 0.68,
    });
  });
  outside.forEach((point, index) => {
    const depth = (point.y - height * 0.4) / (height * 0.48);
    person(dots, point.x, point.y, 0.86 + depth * 0.18, {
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

  const mark = Math.max(3.4, Math.min(width, height) / 108);
  quietCount(dots, '82', width * 0.6, height * 0.13, mark, SAGE);
  quietCount(dots, '36', width * 0.78, height * 0.34, mark, BRASS);
  quietCount(dots, '25', width * 0.68, height * 0.7, mark, OXBLOOD);
  return dots;
}

function buildingShell(dots: Dot[], width: number, height: number, stage: number) {
  const left = width * 0.07;
  const frontW = width * 0.58;
  const base = height * 0.68;
  const wallH = height * 0.4;
  const dx = width * 0.15;
  const dy = height * 0.075;
  const eave = base - wallH;
  const backLeft = left + dx * 0.55;
  const backRight = left + frontW + dx * 0.55;
  const backEave = eave - dy * 0.7;
  const backBase = base - dy * 0.7;

  const floor = [
    { x: left, y: base },
    { x: left + frontW, y: base },
    { x: backRight, y: backBase },
    { x: backLeft, y: backBase },
  ];
  fillPoly(dots, floor, INK, 5.4, 11, 0.08);
  stroke(dots, [...floor, floor[0]], INK, 1.7, 0.7);

  const backWall = [
    { x: backLeft, y: backEave },
    { x: backRight, y: backEave },
    { x: backRight, y: backBase },
    { x: backLeft, y: backBase },
  ];
  fillPoly(dots, backWall, INK, 2.4, 13, 0.1);
  stroke(dots, [...backWall, backWall[0]], INK, 1.7, 0.82);

  const leftWall = [
    { x: left, y: eave },
    { x: backLeft, y: backEave },
    { x: backLeft, y: backBase },
    { x: left, y: base },
  ];
  fillPoly(dots, leftWall, INK, 2.2, 17, 0.16);
  stroke(dots, [...leftWall, leftWall[0]], INK, 1.8, 0.9);

  const rightWall = [
    { x: left + frontW, y: eave },
    { x: backRight, y: backEave },
    { x: backRight, y: backBase },
    { x: left + frontW, y: base },
  ];
  fillPoly(dots, rightWall, INK, 2.1, 19, 0.2);
  stroke(dots, [...rightWall, rightWall[0]], INK, 1.8, 0.88);
  rect(dots, left + frontW + dx * 0.18, eave - dy * 0.15 + height * 0.08, width * 0.055, height * 0.08, INK, 1.6, 0.78);
  line(dots, left + frontW + dx * 0.18 + width * 0.027, eave - dy * 0.15 + height * 0.08, left + frontW + dx * 0.18 + width * 0.027, eave - dy * 0.15 + height * 0.16, INK, 1.6, 0.62);

  const roofFront = [
    { x: left - width * 0.02, y: eave },
    { x: left + frontW * 0.46, y: eave - height * 0.14 },
    { x: left + frontW + width * 0.02, y: eave },
  ];
  const roofBack = [
    { x: backLeft - width * 0.01, y: backEave },
    { x: backLeft + frontW * 0.46, y: backEave - height * 0.12 },
    { x: backRight + width * 0.01, y: backEave },
  ];
  fillPoly(dots, [roofFront[0], roofFront[1], roofBack[1], roofBack[0]], INK, 1.55, 21, 0.28);
  fillPoly(dots, [roofFront[1], roofFront[2], roofBack[2], roofBack[1]], INK, 1.5, 24, 0.38);
  stroke(dots, roofFront, INK, 1.8, 0.94);
  stroke(dots, [roofFront[1], roofBack[1], roofBack[2]], INK, 1.8, 0.86);
  stroke(dots, [roofFront[0], roofBack[0]], INK, 1.7, 0.78);
  stroke(dots, [roofFront[2], roofBack[2]], INK, 1.7, 0.78);
  for (let course = 1; course <= 4; course += 1) {
    const t = course / 5;
    line(
      dots,
      left - width * 0.02 + frontW * 0.48 * t,
      eave - height * 0.14 * t,
      left + frontW + width * 0.02 - frontW * 0.52 * t,
      eave - height * 0.14 * t,
      INK,
      2.1,
      0.38,
    );
  }

  line(dots, left, eave, left, base, INK, 1.8, 0.94);
  line(dots, left + frontW, eave, left + frontW, base, INK, 1.8, 0.94);
  line(dots, left, base, left + frontW, base, INK, 1.8, 0.9);
  line(dots, left, eave, left + frontW, eave, INK, 1.7, 0.72);

  if (stage >= 1) {
    line(dots, left + frontW * 0.34, eave + height * 0.02, left + frontW * 0.34, base, INK, 1.6, 0.62);
  }
  if (stage >= 2) {
    line(dots, left + frontW * 0.62, eave + height * 0.02, left + frontW * 0.62, base, INK, 1.6, 0.62);
  }

  const yard = [
    { x: left - width * 0.03, y: base },
    { x: left + frontW + dx, y: base - dy * 0.4 },
    { x: left + frontW + dx + width * 0.06, y: height * 0.9 },
    { x: width * 0.03, y: height * 0.93 },
  ];
  fillPoly(dots, yard, INK, 7, 5, 0.05);
  stroke(dots, yard, INK, 1.8, 0.42);

  if (stage >= 4) {
    rect(dots, left - 6, base + height * 0.01, frontW + dx + 10, height * 0.1, NAVY, 1.8, 0.92);
    fillRect(dots, left - 4, base + height * 0.015, frontW + dx + 6, height * 0.09, NAVY, 2.4, 40, 0.22);
    page(dots, width * 0.28, height * 0.78, NAVY, 1.15);
    page(dots, width * 0.36, height * 0.785, NAVY, 1.15);
    page(dots, width * 0.44, height * 0.778, NAVY, 1.1);
  }
}

export function foundationPlace(width: number, height: number, stage = 0): Dot[] {
  const dots: Dot[] = [];
  const figure = Math.max(2.85, Math.min(width, height) / 118);
  fillPoly(
    dots,
    [
      { x: width * 0.03, y: height * 0.62 },
      { x: width * 0.96, y: height * 0.56 },
      { x: width * 0.98, y: height * 0.96 },
      { x: width * 0.02, y: height * 0.97 },
    ],
    INK,
    8,
    3,
    0.05,
  );
  tree(dots, width * 0.92, height * 0.52, Math.max(0.85, figure * 0.32));
  buildingShell(dots, width, height, stage);

  const shelfX = width * 0.1;
  const shelfY = height * 0.3;
  for (let i = 0; i < 5; i += 1) {
    rect(dots, shelfX, shelfY + i * height * 0.046, width * 0.22, height * 0.038, INK, 1.55, 0.92);
    for (let book = 0; book < 6; book += 1) {
      const missing = (i === 1 && book === 3) || (i === 3 && book === 1);
      rect(
        dots,
        shelfX + width * 0.01 + book * width * 0.034,
        shelfY + i * height * 0.046 + 2,
        width * 0.028,
        height * 0.03,
        missing ? OXBLOOD : INK,
        1.4,
        missing ? 0.92 : 0.74,
      );
    }
  }
  for (let i = 0; i < 3; i += 1) {
    rect(dots, width * 0.36, height * 0.33 + i * height * 0.042, width * 0.16, height * 0.034, INK, 1.55, 0.82);
    for (let book = 0; book < 4; book += 1) {
      rect(
        dots,
        width * 0.368 + book * width * 0.036,
        height * 0.336 + i * height * 0.042,
        width * 0.028,
        height * 0.026,
        INK,
        1.4,
        0.68,
      );
    }
  }
  const desk = [
    { x: width * 0.28, y: height * 0.58 },
    { x: width * 0.54, y: height * 0.565 },
    { x: width * 0.56, y: height * 0.62 },
    { x: width * 0.29, y: height * 0.635 },
  ];
  fillPoly(dots, desk, BRASS, 2.1, 21, 0.26);
  stroke(dots, [...desk, desk[0]], BRASS, 1.65, 0.92);
  line(dots, width * 0.31, height * 0.63, width * 0.3, height * 0.7, INK, 1.55, 0.78);
  line(dots, width * 0.53, height * 0.615, width * 0.545, height * 0.69, INK, 1.55, 0.78);
  page(dots, width * 0.31, height * 0.545, INK, 0.92);
  page(dots, width * 0.38, height * 0.54, OXBLOOD, 0.88);
  page(dots, width * 0.45, height * 0.548, INK, 0.84);
  page(dots, width * 0.12, height * 0.7, INK, 0.78);
  page(dots, width * 0.16, height * 0.715, INK, 0.72);
  person(dots, width * 0.2, height * 0.64, figure * 0.96, { reach: true });
  person(dots, width * 0.36, height * 0.74, figure * 0.88, { seated: true, reach: true });
  person(dots, width * 0.5, height * 0.66, figure * 0.9, { reach: true });

  if (stage >= 1) {
    mast(dots, width * 0.78, height * 0.4, height * 0.22);
    line(dots, width * 0.78, height * 0.2, width * 0.58, height * 0.32, SAGE, 1.9, 0.88);
    line(dots, width * 0.78, height * 0.22, width * 0.86, height * 0.5, SAGE, 1.8, 0.8);
    line(dots, width * 0.78, height * 0.22, width * 0.93, height * 0.54, SAGE, 1.8, 0.72);
    house(dots, width * 0.86, height * 0.62, 1.05, true);
    house(dots, width * 0.94, height * 0.66, 0.92, false);
    person(dots, width * 0.7, height * 0.64, figure * 0.86, { phone: true, lit: false, reach: true });
  }

  if (stage >= 2) {
    block(dots, width * 0.4, height * 0.6, width * 0.1, height * 0.2, width * 0.035, height * 0.022, NAVY, 0.28);
    for (let i = 0; i < 5; i += 1) {
      line(dots, width * 0.415, height * 0.43 + i * height * 0.028, width * 0.485, height * 0.43 + i * height * 0.028, NAVY, 1.6, 0.82);
      push(dots, width * 0.475, height * 0.438 + i * height * 0.028, NAVY, 0.9, 1.05);
    }
    person(dots, width * 0.52, height * 0.64, figure * 0.84, { reach: true });
  }

  if (stage >= 3) {
    const table = [
      { x: width * 0.12, y: height * 0.7 },
      { x: width * 0.46, y: height * 0.69 },
      { x: width * 0.48, y: height * 0.74 },
      { x: width * 0.13, y: height * 0.75 },
    ];
    fillPoly(dots, table, INK, 2.4, 17, 0.16);
    stroke(dots, [...table, table[0]], INK, 1.7, 0.9);
    line(dots, width * 0.16, height * 0.75, width * 0.15, height * 0.82, INK, 1.6, 0.8);
    line(dots, width * 0.44, height * 0.74, width * 0.45, height * 0.81, INK, 1.6, 0.8);
    person(dots, width * 0.16, height * 0.8, figure * 0.74, { seated: true, reach: true });
    person(dots, width * 0.28, height * 0.81, figure * 0.74, { seated: true, phone: true, lit: true });
    person(dots, width * 0.4, height * 0.8, figure * 0.72, { seated: true, reach: true });
  }

  if (stage >= 4) {
    person(dots, width * 0.1, height * 0.94, figure * 0.7, { reach: true });
    person(dots, width * 0.72, height * 0.92, figure * 0.68, { seated: true });
  }

  return dots;
}

function miniCrowd(
  dots: Dot[],
  x: number,
  y: number,
  w: number,
  h: number,
  total: number,
  lit: number,
  mark: 'phone' | 'cover' = 'phone',
) {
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
    person(dots, point.x, point.y, 0.92 + depth * 0.26 + hash(index + 2) * 0.08, {
      phone: on && mark === 'phone',
      lit: on && mark === 'phone',
      cover: on && mark === 'cover',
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
      miniCrowd(dots, plaza.x, plaza.y, plaza.w, plaza.h, 25, lit[index], kind === 'g4' ? 'cover' : 'phone');
    }
    return dots;
  }
  if (kind === 'servers') {
    const counts = [11, 20, 49, 64, 0];
    counts.forEach((count, index) => {
      const plaza = peerPlaza(index, width, height, height * 0.1);
      const color = index === 0 ? OXBLOOD : index === 4 ? NAVY : INK;
      const roomW = plaza.w * 0.72;
      const roomH = plaza.h * 0.58;
      const base = plaza.y + plaza.h * 0.78;
      const left = plaza.x + plaza.w * 0.05;
      block(dots, left, base, roomW, roomH, plaza.w * 0.12, plaza.h * 0.07, color, 0.12);
      const shelves = index < 2 ? 4 : 5;
      const cols = index === 0 ? 4 : index === 1 ? 5 : index === 2 ? 10 : 13;
      const drawn = index === 4 ? shelves * cols : count;
      const unitW = (roomW * 0.8) / cols;
      const unitScale = Math.max(0.22, Math.min(0.72, unitW / 14));
      for (let shelf = 0; shelf < shelves; shelf += 1) {
        const shelfY = base - roomH * (0.12 + shelf * (index < 2 ? 0.2 : 0.16));
        line(dots, left + roomW * 0.06, shelfY, left + roomW * 0.9, shelfY, color, 1.45, 0.55);
        for (let col = 0; col < cols; col += 1) {
          const slot = shelf * cols + col;
          if (slot >= drawn) continue;
          serverUnit(dots, left + roomW * 0.08 + col * unitW, shelfY - 9.4 * unitScale, color, unitScale);
          if (index === 4) {
            serverUnit(
              dots,
              left + roomW * 0.1 + col * unitW,
              shelfY - 14.2 * unitScale,
              color,
              unitScale * 0.78,
            );
          }
        }
      }
      person(dots, plaza.x + plaza.w * 0.8, base + plaza.h * 0.08, Math.max(1.15, s * 1.25), {
        reach: index < 4,
        seated: index === 4,
      });
    });
    return dots;
  }
  for (let index = 0; index < 5; index += 1) {
    const plaza = peerPlaza(index, width, height, height * 0.12);
    const color = index === 0 ? OXBLOOD : index === 4 ? NAVY : INK;
    const roomW = plaza.w * 0.72;
    const roomH = plaza.h * 0.56;
    const base = plaza.y + plaza.h * 0.78;
    const left = plaza.x + plaza.w * 0.05;
    block(dots, left, base, roomW, roomH, plaza.w * 0.12, plaza.h * 0.07, color, 0.12);
    const shelves = 4;
    const perShelf = index === 0 ? [8, 7, 5, 2] : index === 1 ? [12, 11, 10, 6] : index === 2 ? [13, 12, 11, 9] : index === 3 ? [14, 14, 13, 12] : [14, 14, 14, 14];
    for (let shelf = 0; shelf < shelves; shelf += 1) {
      const shelfY = base - roomH * (0.16 + shelf * 0.19);
      line(dots, left + roomW * 0.06, shelfY, left + roomW * 0.9, shelfY, color, 1.45, 0.6);
      const books = perShelf[shelf] ?? 0;
      const bookW = (roomW * 0.78) / 14;
      for (let book = 0; book < books; book += 1) {
        rect(
          dots,
          left + roomW * 0.08 + book * bookW,
          shelfY - roomH * 0.15,
          bookW * 0.78,
          roomH * 0.14,
          color,
          1.3,
          0.84,
        );
      }
    }
    if (index === 4) {
      for (let row = 0; row < 3; row += 1) {
        rect(dots, left + roomW * 0.12, base - roomH * (0.08 + row * 0.045), roomW * 0.62, roomH * 0.03, color, 1.2, 0.7);
      }
    }
    person(dots, plaza.x + plaza.w * 0.8, base + plaza.h * 0.08, Math.max(1.15, s * 1.25), {
      seated: index > 1,
      reach: true,
    });
  }
  return dots;
}

export function pathwayRoad(width: number, height: number, stage: number): Dot[] {
  const dots: Dot[] = [];
  const figure = Math.max(2.85, Math.min(width, height) / 128);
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
      x: width * (0.04 + t * 0.9),
      y: height * (0.68 - t * 0.14 - Math.sin(t * Math.PI) * 0.03),
    });
  }
  const near = road.map((point, index) => {
    const t = index / 64;
    return { x: point.x, y: point.y + height * (0.08 + t * 0.02) };
  });
  fillPoly(dots, [...road, ...near.slice().reverse()], INK, 2.1, 6, 0.26);
  stroke(dots, road, INK, 1.8, 0.92);
  stroke(dots, near, INK, 1.8, 0.78);

  const stations = [0.18, 0.48, 0.78];
  stations.forEach((t, label) => {
    const x = width * (0.04 + t * 0.9);
    const y = height * (0.68 - t * 0.14 - Math.sin(t * Math.PI) * 0.03);
    const active = label === stage;
    const fadeIdle = !active;
    if (label === 0) {
      house(dots, x - width * 0.02, y - height * 0.18, 1.55, true);
      person(dots, x - width * 0.08, y + height * 0.12, figure * (active ? 1.08 : 0.84), {
        phone: true,
        lit: true,
        fade: fadeIdle,
        reach: true,
      });
      person(dots, x + width * 0.1, y + height * 0.13, figure * (active ? 0.98 : 0.78), {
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
      person(dots, x - width * 0.16, y + height * 0.14, figure * (active ? 1.08 : 0.78), { reach: true, fade: fadeIdle });
      person(dots, x + width * 0.12, y + height * 0.14, figure * (active ? 1.02 : 0.76), {
        reach: true,
        fade: fadeIdle,
      });
      page(dots, x - width * 0.06, y - height * 0.14, INK, 1.05);
    } else {
      const gateA = active ? 0.98 : 0.8;
      block(dots, x - width * 0.07, y - height * 0.22, width * 0.14, height * 0.2, width * 0.04, height * 0.03, NAVY, 0.34);
      const gateTop = y - height * 0.18;
      const gateBot = y + height * 0.1;
      rect(dots, x - width * 0.13, gateTop, width * 0.03, gateBot - gateTop, NAVY, 1.6, gateA);
      rect(dots, x + width * 0.1, gateTop, width * 0.03, gateBot - gateTop, NAVY, 1.6, gateA);
      fillRect(dots, x - width * 0.126, gateTop + 2, width * 0.022, gateBot - gateTop - 4, NAVY, 1.5, 3, 0.5);
      fillRect(dots, x + width * 0.104, gateTop + 2, width * 0.022, gateBot - gateTop - 4, NAVY, 1.5, 5, 0.5);
      for (let bar = 0; bar < 6; bar += 1) {
        const gy = gateTop + 8 + bar * ((gateBot - gateTop - 16) / 5);
        line(dots, x - width * 0.13, gy, x + width * 0.13, gy, NAVY, 1.7, gateA);
      }
      rect(dots, x - width * 0.02, y - height * 0.04, width * 0.04, height * 0.055, NAVY, 1.6, gateA);
      fillRect(dots, x - width * 0.016, y - height * 0.036, width * 0.032, height * 0.046, NAVY, 1.45, 8, 0.62);
      line(dots, x - width * 0.012, y - height * 0.062, x + width * 0.012, y - height * 0.062, NAVY, 1.8, gateA);
      person(dots, x - width * 0.22, y + height * 0.13, figure * (active ? 1.05 : 0.76), {
        fade: fadeIdle,
        reach: true,
      });
    }
  });

  person(dots, stage === 2 ? width * 0.52 : width * 0.38, height * 0.84, figure * 0.78, { reach: true });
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
  const figure = Math.max(3.4, Math.min(width, height) / 96);
  const u = Math.min(width, height) / 420;
  if (kind === 'nuru') {
    const horizon = height * 0.22;
    line(dots, width * 0.02, horizon, width * 0.98, horizon, INK, 2, 0.4);
    fillPoly(
      dots,
      [
        { x: width * 0.02, y: horizon },
        { x: width * 0.98, y: horizon },
        { x: width * 0.98, y: height * 0.96 },
        { x: width * 0.02, y: height * 0.97 },
      ],
      SAGE,
      6,
      5,
      0.1,
    );
    house(dots, width * 0.12, height * 0.2, 2.3 * u, true);
    house(dots, width * 0.28, height * 0.22, 1.7 * u, false);
    house(dots, width * 0.42, height * 0.21, 1.35 * u, false);
    tree(dots, width * 0.54, height * 0.22, 1.35 * u);
    tree(dots, width * 0.66, height * 0.23, 1.1 * u);
    for (let post = 0; post < 7; post += 1) {
      const x = width * (0.04 + post * 0.08);
      line(dots, x, height * 0.28, x, height * 0.34, INK, 1.6, 0.7);
    }
    line(dots, width * 0.04, height * 0.3, width * 0.54, height * 0.3, INK, 1.6, 0.62);

    for (let row = 0; row < 4; row += 1) {
      const t = row / 3;
      const y = height * (0.4 + t * 0.11);
      const left = width * (0.04 + t * 0.015);
      const right = width * (0.68 - t * 0.015);
      line(dots, left, y, right, y + height * 0.006, SAGE, 1.7, 0.5);
      const plants = 5;
      for (let i = 0; i < plants; i += 1) {
        const x = left + ((i + 0.5) / plants) * (right - left);
        plant(dots, x, y + height * 0.008, (0.62 + t * 0.16) * u, row === 2 && i === 2);
      }
    }

    const path = [
      { x: width * 0.3, y: height * 0.52 },
      { x: width * 0.42, y: height * 0.52 },
      { x: width * 0.5, y: height * 0.94 },
      { x: width * 0.24, y: height * 0.94 },
    ];
    fillPoly(dots, path, INK, 3, 9, 0.12);
    stroke(dots, path, INK, 1.7, 0.5);

    leaf(dots, width * 0.46, height * 0.66, 2.4 * u, true, 0.15);
    person(dots, width * 0.34, height * 0.88, figure * 1.15, {
      role: 'farmer',
      phone: true,
      lit: true,
      reach: true,
    });
    person(dots, width * 0.58, height * 0.9, figure * 0.95, { role: 'farmer', reach: true });
    rect(dots, width * 0.62, height * 0.84, width * 0.1, height * 0.06, INK, 1.6, 0.88);
    fillRect(dots, width * 0.626, height * 0.846, width * 0.088, height * 0.048, SAGE, 2.2, 4, 0.3);
    leaf(dots, width * 0.65, height * 0.85, 0.7 * u, true, -0.3);
    leaf(dots, width * 0.69, height * 0.852, 0.62 * u, false, 0.35);

    phoneScan(dots, width * 0.74, height * 0.28, width * 0.22, height * 0.46);
    line(dots, width * 0.76, height * 0.8, width * 0.94, height * 0.8, MUTED, 1.7, 0.7);
    ellipse(dots, width * 0.85, height * 0.86, width * 0.032, height * 0.024, MUTED, 1.6, 0.8);
    line(dots, width * 0.82, height * 0.83, width * 0.88, height * 0.89, OXBLOOD, 1.8, 0.92);
    line(dots, width * 0.88, height * 0.83, width * 0.82, height * 0.89, OXBLOOD, 1.8, 0.92);
    return dots;
  }
  if (kind === 'chilecompra') {
    const room = [
      { x: width * 0.03, y: height * 0.05 },
      { x: width * 0.97, y: height * 0.05 },
      { x: width * 0.97, y: height * 0.95 },
      { x: width * 0.03, y: height * 0.95 },
    ];
    fillPoly(dots, room, INK, 6.5, 7, 0.05);
    stroke(dots, [...room, room[0]], INK, 2, 0.9);
    fillPoly(
      dots,
      [
        { x: width * 0.03, y: height * 0.62 },
        { x: width * 0.97, y: height * 0.62 },
        { x: width * 0.97, y: height * 0.95 },
        { x: width * 0.03, y: height * 0.95 },
      ],
      INK,
      6,
      3,
      0.07,
    );

    rect(dots, width * 0.06, height * 0.1, width * 0.18, height * 0.22, INK, 1.8, 0.88);
    line(dots, width * 0.15, height * 0.1, width * 0.15, height * 0.32, INK, 1.7, 0.72);
    line(dots, width * 0.06, height * 0.21, width * 0.24, height * 0.21, INK, 1.7, 0.72);
    fillRect(dots, width * 0.066, height * 0.106, width * 0.168, height * 0.208, BRASS, 4.2, 2, 0.14);

    for (let shelf = 0; shelf < 5; shelf += 1) {
      rect(dots, width * 0.28, height * (0.1 + shelf * 0.09), width * 0.28, height * 0.07, INK, 1.5, 0.88);
      for (let book = 0; book < 7; book += 1) {
        rect(
          dots,
          width * 0.29 + book * width * 0.036,
          height * (0.108 + shelf * 0.09),
          width * 0.03,
          height * 0.054,
          INK,
          1.35,
          0.74,
        );
      }
    }

    block(dots, width * 0.6, height * 0.52, width * 0.16, height * 0.4, width * 0.03, height * 0.024, INK, 0.2);
    for (let drawer = 0; drawer < 5; drawer += 1) {
      rect(dots, width * 0.615, height * (0.14 + drawer * 0.07), width * 0.13, height * 0.055, INK, 1.5, 0.84);
      line(dots, width * 0.66, height * (0.166 + drawer * 0.07), width * 0.7, height * (0.166 + drawer * 0.07), INK, 1.5, 0.72);
    }

    rect(dots, width * 0.06, height * 0.58, width * 0.42, height * 0.045, INK, 1.8, 0.94);
    fillRect(dots, width * 0.066, height * 0.586, width * 0.408, height * 0.034, INK, 4, 4, 0.16);
    line(dots, width * 0.09, height * 0.625, width * 0.09, height * 0.74, INK, 1.6, 0.8);
    line(dots, width * 0.44, height * 0.625, width * 0.44, height * 0.74, INK, 1.6, 0.8);
    rect(dots, width * 0.3, height * 0.42, width * 0.12, height * 0.14, NAVY, 1.6, 0.92);
    fillRect(dots, width * 0.306, height * 0.428, width * 0.108, height * 0.124, NAVY, 2.3, 6, 0.3);
    line(dots, width * 0.34, height * 0.56, width * 0.38, height * 0.58, NAVY, 1.6, 0.82);
    person(dots, width * 0.18, height * 0.7, figure * 1.05, { role: 'clerk', seated: true, reach: true });
    page(dots, width * 0.1, height * 0.52, INK, 1.05 * u);
    page(dots, width * 0.18, height * 0.525, INK, 1 * u);
    page(dots, width * 0.25, height * 0.53, INK, 0.95 * u);

    rect(dots, width * 0.52, height * 0.58, width * 0.28, height * 0.04, INK, 1.7, 0.9);
    line(dots, width * 0.54, height * 0.62, width * 0.54, height * 0.74, INK, 1.5, 0.75);
    line(dots, width * 0.76, height * 0.62, width * 0.76, height * 0.74, INK, 1.5, 0.75);
    person(dots, width * 0.64, height * 0.7, figure * 0.98, { role: 'clerk', seated: true, reach: true });

    for (let i = 0; i < 6; i += 1) {
      const flagged = i === 3;
      const y = height * (0.1 + i * 0.12);
      rect(dots, width * 0.8, y, width * 0.14, height * 0.09, flagged ? OXBLOOD : INK, 1.6, flagged ? 0.96 : 0.72);
      fillRect(dots, width * 0.806, y + 3, width * 0.128, height * 0.078, flagged ? OXBLOOD : INK, 4, i, flagged ? 0.34 : 0.1);
      if (flagged) {
        line(dots, width * 0.88, y + height * 0.03, width * 0.9, y + height * 0.055, OXBLOOD, 2, 0.96);
        line(dots, width * 0.9, y + height * 0.055, width * 0.925, y + height * 0.022, OXBLOOD, 2, 0.96);
      }
    }
    person(dots, width * 0.84, height * 0.9, figure * 1.08, { role: 'clerk', reach: true });
    page(dots, width * 0.78, height * 0.7, OXBLOOD, 1.35 * u);
    line(dots, width * 0.84, height * 0.74, width * 0.86, height * 0.77, OXBLOOD, 2, 0.96);
    line(dots, width * 0.86, height * 0.77, width * 0.9, height * 0.72, OXBLOOD, 2, 0.96);
    return dots;
  }

  const clinic = [
    { x: width * 0.03, y: height * 0.05 },
    { x: width * 0.97, y: height * 0.05 },
    { x: width * 0.97, y: height * 0.95 },
    { x: width * 0.03, y: height * 0.95 },
  ];
  fillPoly(dots, clinic, INK, 6.5, 9, 0.05);
  stroke(dots, [...clinic, clinic[0]], INK, 2, 0.9);
  fillPoly(
    dots,
    [
      { x: width * 0.03, y: height * 0.58 },
      { x: width * 0.97, y: height * 0.58 },
      { x: width * 0.97, y: height * 0.95 },
      { x: width * 0.03, y: height * 0.95 },
    ],
    INK,
    6,
    4,
    0.07,
  );
  rect(dots, width * 0.05, height * 0.09, width * 0.14, height * 0.18, INK, 1.8, 0.86);
  line(dots, width * 0.12, height * 0.09, width * 0.12, height * 0.27, INK, 1.7, 0.72);
  line(dots, width * 0.05, height * 0.18, width * 0.19, height * 0.18, INK, 1.7, 0.72);
  fillRect(dots, width * 0.056, height * 0.096, width * 0.128, height * 0.168, BRASS, 4.2, 3, 0.12);

  rect(dots, width * 0.22, height * 0.09, width * 0.2, height * 0.26, INK, 1.6, 0.86);
  for (let shelf = 0; shelf < 4; shelf += 1) {
    line(dots, width * 0.23, height * (0.145 + shelf * 0.05), width * 0.41, height * (0.145 + shelf * 0.05), INK, 1.5, 0.72);
    rect(dots, width * 0.235, height * (0.112 + shelf * 0.05), width * 0.032, height * 0.03, SAGE, 1.3, 0.82);
    rect(dots, width * 0.275, height * (0.112 + shelf * 0.05), width * 0.032, height * 0.03, INK, 1.3, 0.72);
    rect(dots, width * 0.315, height * (0.112 + shelf * 0.05), width * 0.032, height * 0.03, OXBLOOD, 1.3, 0.78);
    rect(dots, width * 0.355, height * (0.112 + shelf * 0.05), width * 0.028, height * 0.03, SAGE, 1.3, 0.7);
  }

  rect(dots, width * 0.45, height * 0.09, width * 0.16, height * 0.16, INK, 1.5, 0.84);
  line(dots, width * 0.47, height * 0.13, width * 0.59, height * 0.13, INK, 1.4, 0.7);
  line(dots, width * 0.47, height * 0.17, width * 0.57, height * 0.17, INK, 1.4, 0.62);
  line(dots, width * 0.47, height * 0.21, width * 0.55, height * 0.21, OXBLOOD, 1.4, 0.8);

  const bed = [
    { x: width * 0.05, y: height * 0.46 },
    { x: width * 0.32, y: height * 0.44 },
    { x: width * 0.34, y: height * 0.56 },
    { x: width * 0.05, y: height * 0.58 },
  ];
  fillPoly(dots, bed, INK, 2.1, 11, 0.18);
  stroke(dots, [...bed, bed[0]], INK, 1.7, 0.92);
  rect(dots, width * 0.06, height * 0.4, width * 0.08, height * 0.055, INK, 1.5, 0.82);
  line(dots, width * 0.05, height * 0.58, width * 0.05, height * 0.66, INK, 1.5, 0.8);
  line(dots, width * 0.32, height * 0.56, width * 0.32, height * 0.64, INK, 1.5, 0.8);
  person(dots, width * 0.18, height * 0.5, figure * 0.82, { seated: true });
  line(dots, width * 0.36, height * 0.34, width * 0.36, height * 0.62, INK, 1.6, 0.86);
  line(dots, width * 0.34, height * 0.34, width * 0.4, height * 0.34, INK, 1.6, 0.86);
  rect(dots, width * 0.375, height * 0.35, width * 0.035, height * 0.07, SAGE, 1.3, 0.8);
  line(dots, width * 0.39, height * 0.42, width * 0.28, height * 0.5, SAGE, 1.3, 0.7);

  rect(dots, width * 0.42, height * 0.5, width * 0.12, height * 0.04, INK, 1.5, 0.86);
  rect(dots, width * 0.43, height * 0.54, width * 0.1, height * 0.08, INK, 1.4, 0.78);
  line(dots, width * 0.44, height * 0.62, width * 0.44, height * 0.68, INK, 1.4, 0.75);
  line(dots, width * 0.52, height * 0.62, width * 0.52, height * 0.68, INK, 1.4, 0.75);
  rect(dots, width * 0.445, height * 0.46, width * 0.04, height * 0.035, SAGE, 1.2, 0.8);
  rect(dots, width * 0.495, height * 0.462, width * 0.03, height * 0.032, OXBLOOD, 1.2, 0.78);

  rect(dots, width * 0.05, height * 0.72, width * 0.22, height * 0.035, INK, 1.5, 0.86);
  line(dots, width * 0.07, height * 0.755, width * 0.07, height * 0.84, INK, 1.4, 0.75);
  line(dots, width * 0.25, height * 0.755, width * 0.25, height * 0.84, INK, 1.4, 0.75);
  person(dots, width * 0.12, height * 0.84, figure * 0.78, { seated: true });
  person(dots, width * 0.24, height * 0.86, figure * 0.74, { seated: true });

  person(dots, width * 0.4, height * 0.9, figure * 1.22, {
    role: 'health',
    phone: true,
    lit: true,
    listen: true,
  });
  rect(dots, width * 0.5, height * 0.7, width * 0.14, height * 0.032, INK, 1.5, 0.86);
  person(dots, width * 0.58, height * 0.86, figure * 0.98, { role: 'health', seated: true, reach: true });
  page(dots, width * 0.52, height * 0.64, INK, 0.85 * u);

  rect(dots, width * 0.66, height * 0.1, width * 0.28, height * 0.42, NAVY, 1.8, 0.94);
  fillRect(dots, width * 0.668, height * 0.11, width * 0.264, height * 0.4, NAVY, 5, 8, 0.12);
  ellipse(dots, width * 0.71, height * 0.18, width * 0.024, height * 0.018, NAVY, 1.6, 0.92);
  line(dots, width * 0.75, height * 0.17, width * 0.9, height * 0.17, NAVY, 1.7, 0.78);
  line(dots, width * 0.75, height * 0.21, width * 0.88, height * 0.21, NAVY, 1.7, 0.68);
  ellipse(dots, width * 0.88, height * 0.3, width * 0.024, height * 0.018, OXBLOOD, 1.6, 0.92);
  line(dots, width * 0.69, height * 0.29, width * 0.84, height * 0.29, OXBLOOD, 1.7, 0.78);
  line(dots, width * 0.69, height * 0.33, width * 0.82, height * 0.33, OXBLOOD, 1.7, 0.68);
  line(dots, width * 0.69, height * 0.4, width * 0.9, height * 0.4, NAVY, 1.6, 0.58);
  line(dots, width * 0.69, height * 0.44, width * 0.86, height * 0.44, NAVY, 1.6, 0.5);
  mast(dots, width * 0.9, height * 0.9, height * 0.26);
  line(dots, width * 0.9, height * 0.66, width * 0.94, height * 0.6, SAGE, 1.7, 0.82);
  return dots;
}

export function roadmapPlace(width: number, height: number, horizon: 'short' | 'medium' | 'long'): Dot[] {
  const stage = horizon === 'short' ? 1 : horizon === 'medium' ? 3 : 4;
  const dots = foundationPlace(width, height, stage);
  const figure = Math.max(2.6, Math.min(width, height) / 130);
  if (horizon === 'short') {
    person(dots, width * 0.9, height * 0.9, figure * 0.8, { seated: true, reach: true });
    page(dots, width * 0.84, height * 0.8, OXBLOOD, 1.15);
  }
  if (horizon === 'medium') {
    person(dots, width * 0.9, height * 0.92, figure * 0.78, { phone: true, lit: true });
  }
  if (horizon === 'long') {
    person(dots, width * 0.94, height * 0.9, figure * 0.74, { reach: true });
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
