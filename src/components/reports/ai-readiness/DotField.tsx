'use client';

import { useEffect, useRef, useState } from 'react';
import { fitScene, paintScene, type PaintDot, type PreparedScene } from './sceneKit';

export type SceneLabel = {
  text: string;
  x: number;
  y: number;
  tone?: 'ink' | 'oxblood' | 'brass' | 'sage';
  align?: 'center' | 'start';
};

const POOL = 20000;

type FieldProps = {
  from: PreparedScene | null;
  to: PreparedScene | null;
  mix: number;
  label: string;
  labels?: SceneLabel[];
};

function sameUnits(from: PreparedScene, to: PreparedScene) {
  if (from.count !== to.count || from.unit.length !== to.unit.length) return false;
  for (let i = 0; i < from.count; i += 1) {
    if (from.unit[i] !== to.unit[i]) return false;
    if (Math.abs(from.x[i] - to.x[i]) > 0.0001 || Math.abs(from.y[i] - to.y[i]) > 0.0001) return false;
  }
  return true;
}

function pairDots(from: PaintDot[], to: PaintDot[], identity: boolean) {
  const order = (dots: PaintDot[]) =>
    dots
      .map((dot, index) => ({ index, key: Math.atan2(dot.y - 0.5, dot.x - 0.5) * 1000 + dot.x }))
      .sort((a, b) => a.key - b.key)
      .map((item) => item.index);
  if (identity && from.length === to.length) {
    const orderIds = from.map((_, index) => index);
    return { fromOrder: orderIds, toOrder: orderIds };
  }
  return { fromOrder: order(from), toOrder: order(to) };
}

function pairedDot(from: PaintDot[], to: PaintDot[], fromOrder: number[], toOrder: number[], index: number) {
  const fromIndex = fromOrder[index];
  const toIndex = toOrder[index];
  const a = fromIndex == null ? null : from[fromIndex] ?? null;
  const b = toIndex == null ? null : to[toIndex] ?? null;
  if (a && b) return { a, b };
  if (a) return { a, b: { ...a, a: 0 } };
  if (b) return { a: { ...b, a: 0 }, b };
  return null;
}

function drawFallback(
  ctx: CanvasRenderingContext2D,
  from: PaintDot[],
  to: PaintDot[],
  mix: number,
  width: number,
  height: number,
  identity: boolean,
) {
  ctx.clearRect(0, 0, width, height);
  const count = Math.max(from.length, to.length);
  const { fromOrder, toOrder } = pairDots(from, to, identity);
  for (let i = 0; i < count; i += 1) {
    const pair = pairedDot(from, to, fromOrder, toOrder, i);
    if (!pair) continue;
    const { a, b } = pair;
    const delay = ((i * 17) % 100) / 180;
    const local = Math.min(1, Math.max(0, (mix - delay) / 0.72));
    const t = local * local * (3 - 2 * local);
    const cx = (a.x + b.x) / 2 + (b.y - a.y) * 0.18;
    const cy = (a.y + b.y) / 2 - (b.x - a.x) * 0.18;
    const x = (1 - t) * (1 - t) * a.x + 2 * (1 - t) * t * cx + t * t * b.x;
    const y = (1 - t) * (1 - t) * a.y + 2 * (1 - t) * t * cy + t * t * b.y;
    const alpha = a.a + (b.a - a.a) * t;
    if (alpha <= 0.02) continue;
    const rgb = t < 0.5 ? a.rgb : b.rgb;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;
    ctx.beginPath();
    ctx.arc(x, y, a.r + (b.r - a.r) * t, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

const FALLBACK_WIDTH = 680;
const FALLBACK_HEIGHT = 544;

function SceneFallback({
  scene,
  labels,
}: {
  scene: PreparedScene;
  labels: SceneLabel[];
}) {
  const dots = paintScene(scene, FALLBACK_WIDTH, FALLBACK_HEIGHT);
  const fit = fitScene(scene, FALLBACK_WIDTH, FALLBACK_HEIGHT);
  return (
    <div className="ready-scene-fallback">
      <div className="ready-scene-fallback-frame">
        <svg viewBox={`0 0 ${FALLBACK_WIDTH} ${FALLBACK_HEIGHT}`} aria-hidden="true">
          {dots.map((dot, index) => (
            <circle
              key={index}
              cx={dot.x}
              cy={dot.y}
              r={dot.r}
              fill={`rgb(${dot.rgb[0]}, ${dot.rgb[1]}, ${dot.rgb[2]})`}
              opacity={dot.a}
            />
          ))}
        </svg>
        {labels.map((item) => (
          <span
            key={item.text}
            className={`ready-scene-label is-${item.tone ?? 'ink'}${item.align === 'center' ? ' is-center' : ''}${item.align === 'start' ? ' is-start' : ''}`}
            style={{
              left: `${((fit.ox + item.x * scene.w * fit.scale) / FALLBACK_WIDTH) * 100}%`,
              top: `${((fit.oy + item.y * scene.h * fit.scale) / FALLBACK_HEIGHT) * 100}%`,
            }}
          >
            {item.text}
          </span>
        ))}
      </div>
    </div>
  );
}

export function DotField({ from, to, mix, label, labels = [] }: FieldProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const state = useRef({ from, to, mix });
  state.current = { from, to, mix };
  const cache = useRef<{
    key: string;
    fromDots: PaintDot[];
    toDots: PaintDot[];
    fromOrder: number[];
    toOrder: number[];
  } | null>(null);
  const [box, setBox] = useState({ width: 0, height: 0 });
  const [painted, setPainted] = useState(false);
  const paintedRef = useRef(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const observer = new ResizeObserver(() => {
      const rect = canvas.getBoundingClientRect();
      setBox({ width: rect.width, height: rect.height });
    });
    observer.observe(canvas);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true });
    const fallback = gl ? null : canvas.getContext('2d');
    let frame = 0;
    let running = true;
    let program: WebGLProgram | null = null;
    let buffer: WebGLBuffer | null = null;
    const packed = new Float32Array(POOL * 16);

    if (gl) {
      const vertex = `#version 300 es
        in vec2 aFrom;
        in vec2 aTo;
        in vec2 aCtrl;
        in vec4 aColorFrom;
        in vec4 aColorTo;
        in float aDelay;
        in float aSize;
        uniform float uMix;
        uniform vec2 uView;
        out vec4 vColor;
        void main() {
          float local = clamp((uMix - aDelay) / 0.72, 0.0, 1.0);
          float t = local * local * (3.0 - 2.0 * local);
          vec2 p = (1.0 - t) * (1.0 - t) * aFrom + 2.0 * (1.0 - t) * t * aCtrl + t * t * aTo;
          vec2 clip = vec2(p.x / uView.x * 2.0 - 1.0, 1.0 - p.y / uView.y * 2.0);
          gl_Position = vec4(clip, 0.0, 1.0);
          gl_PointSize = aSize * 2.0;
          vColor = mix(aColorFrom, aColorTo, t);
        }`;
      const fragment = `#version 300 es
        precision mediump float;
        in vec4 vColor;
        out vec4 outColor;
        void main() {
          vec2 p = gl_PointCoord * 2.0 - 1.0;
          float d = dot(p, p);
          if (d > 1.0) discard;
          float edge = smoothstep(1.0, 0.84, d);
          float alpha = vColor.a * edge;
          outColor = vec4(vColor.rgb * alpha, alpha);
        }`;
      const compile = (type: number, source: string) => {
        const shader = gl.createShader(type);
        if (!shader) return null;
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        return shader;
      };
      const vs = compile(gl.VERTEX_SHADER, vertex);
      const fs = compile(gl.FRAGMENT_SHADER, fragment);
      program = gl.createProgram();
      if (vs && fs && program) {
        gl.attachShader(program, vs);
        gl.attachShader(program, fs);
        gl.linkProgram(program);
      }
      buffer = gl.createBuffer();
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    }

    const paint = () => {
      if (!running) return;
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.max(1, Math.round(rect.width));
      const height = Math.max(1, Math.round(rect.height));
      if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
      }
      const current = state.current;
      if (!current.from) {
        frame = requestAnimationFrame(paint);
        return;
      }
      const key = `${current.from.id}:${current.to?.id ?? ''}:${width}x${height}`;
      if (!cache.current || cache.current.key !== key) {
        const fromDots = paintScene(current.from, width, height);
        const toDots = current.to ? paintScene(current.to, width, height) : fromDots;
        const identity = Boolean(current.to && sameUnits(current.from, current.to));
        const paired = pairDots(fromDots, toDots, identity);
        cache.current = { key, fromDots, toDots, ...paired };
      }
      const { fromDots, toDots, fromOrder, toOrder } = cache.current;
      if (gl && program && buffer) {
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        const count = Math.min(POOL, Math.max(fromDots.length, toDots.length));
        for (let i = 0; i < count; i += 1) {
          const pair = pairedDot(fromDots, toDots, fromOrder, toOrder, i);
          if (!pair) continue;
          const { a, b } = pair;
          const o = i * 16;
          packed[o] = a.x;
          packed[o + 1] = a.y;
          packed[o + 2] = b.x;
          packed[o + 3] = b.y;
          packed[o + 4] = (a.x + b.x) / 2 + (b.y - a.y) * 0.18;
          packed[o + 5] = (a.y + b.y) / 2 - (b.x - a.x) * 0.18;
          packed[o + 6] = a.rgb[0] / 255;
          packed[o + 7] = a.rgb[1] / 255;
          packed[o + 8] = a.rgb[2] / 255;
          packed[o + 9] = a.a;
          packed[o + 10] = b.rgb[0] / 255;
          packed[o + 11] = b.rgb[1] / 255;
          packed[o + 12] = b.rgb[2] / 255;
          packed[o + 13] = b.a;
          packed[o + 14] = ((i * 17) % 100) / 180;
          packed[o + 15] = (a.r + (b.r - a.r) * current.mix) * dpr;
        }
        gl.useProgram(program);
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(gl.ARRAY_BUFFER, packed.subarray(0, count * 16), gl.DYNAMIC_DRAW);
        const stride = 16 * 4;
        const bind = (name: string, size: number, offset: number) => {
          const loc = gl.getAttribLocation(program!, name);
          gl.enableVertexAttribArray(loc);
          gl.vertexAttribPointer(loc, size, gl.FLOAT, false, stride, offset * 4);
        };
        bind('aFrom', 2, 0);
        bind('aTo', 2, 2);
        bind('aCtrl', 2, 4);
        bind('aColorFrom', 4, 6);
        bind('aColorTo', 4, 10);
        bind('aDelay', 1, 14);
        bind('aSize', 1, 15);
        gl.uniform1f(gl.getUniformLocation(program, 'uMix'), current.mix);
        gl.uniform2f(gl.getUniformLocation(program, 'uView'), width, height);
        gl.drawArrays(gl.POINTS, 0, count);
      } else if (fallback) {
        fallback.setTransform(dpr, 0, 0, dpr, 0, 0);
        drawFallback(
          fallback,
          fromDots,
          toDots,
          current.mix,
          width,
          height,
          Boolean(current.to && sameUnits(current.from, current.to)),
        );
      }
      if (!paintedRef.current) {
        paintedRef.current = true;
        setPainted(true);
      }
      frame = requestAnimationFrame(paint);
    };

    frame = requestAnimationFrame(paint);
    return () => {
      running = false;
      cancelAnimationFrame(frame);
    };
  }, []);

  const showLabels = mix < 0.12 && from && box.width > 0;
  const fit = showLabels && from ? fitScene(from, box.width, box.height) : null;
  const showFallback = Boolean(from) && !painted;

  return (
    <div className="ready-scene-stage">
      {showFallback && from ? <SceneFallback scene={from} labels={mix < 0.12 ? labels : []} /> : null}
      <canvas ref={canvasRef} className={`ready-scene-canvas${showFallback ? ' is-waiting' : ''}`} role="img" aria-label={label} />
      {showLabels && fit && from && painted
        ? labels.map((item) => (
            <span
              key={item.text}
              className={`ready-scene-label is-${item.tone ?? 'ink'}${item.align === 'center' ? ' is-center' : ''}${item.align === 'start' ? ' is-start' : ''}`}
              style={{
                left: fit.ox + item.x * from.w * fit.scale,
                top: fit.oy + item.y * from.h * fit.scale,
              }}
            >
              {item.text}
            </span>
          ))
        : null}
    </div>
  );
}

export function StaticScene({
  scene,
  label,
  labels = [],
}: {
  scene: PreparedScene;
  label: string;
  labels?: SceneLabel[];
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [painted, setPainted] = useState(false);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const draw = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.max(1, Math.round(rect.width));
      const height = Math.max(1, Math.round(rect.height));
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      for (const dot of paintScene(scene, width, height)) {
        ctx.globalAlpha = dot.a;
        ctx.fillStyle = `rgb(${dot.rgb[0]}, ${dot.rgb[1]}, ${dot.rgb[2]})`;
        ctx.beginPath();
        ctx.arc(dot.x, dot.y, dot.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      setPainted((current) => current || true);
    };
    draw();
    const observer = new ResizeObserver(draw);
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [scene]);
  const [box, setBox] = useState({ width: 0, height: 0 });
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const observer = new ResizeObserver(() => {
      const rect = canvas.getBoundingClientRect();
      setBox({ width: rect.width, height: rect.height });
    });
    observer.observe(canvas);
    return () => observer.disconnect();
  }, []);
  const fit = box.width > 0 ? fitScene(scene, box.width, box.height) : null;
  return (
    <div className="ready-scene-stage">
      {!painted ? <SceneFallback scene={scene} labels={labels} /> : null}
      <canvas ref={ref} className={`ready-scene-canvas${painted ? '' : ' is-waiting'}`} role="img" aria-label={label} />
      {fit && painted
        ? labels.map((item) => (
            <span
              key={item.text}
              className={`ready-scene-label is-${item.tone ?? 'ink'}${item.align === 'center' ? ' is-center' : ''}${item.align === 'start' ? ' is-start' : ''}`}
              style={{
                left: fit.ox + item.x * scene.w * fit.scale,
                top: fit.oy + item.y * scene.h * fit.scale,
              }}
            >
              {item.text}
            </span>
          ))
        : null}
    </div>
  );
}
