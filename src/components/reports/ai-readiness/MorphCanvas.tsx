'use client';

import { useEffect, useRef } from 'react';
import { clamp, drawDots, ease, fitDots, lerp, type Dot } from './stipple';
import { usePrefersReducedMotion } from './usePrefersReducedMotion';

function mix(from: Dot[], to: Dot[], t: number): Dot[] {
  const count = Math.max(from.length, to.length, 1);
  const eased = ease(t);
  const out: Dot[] = [];
  for (let i = 0; i < count; i += 1) {
    const a = from[i % Math.max(from.length, 1)] ?? to[0];
    const b = to[i % Math.max(to.length, 1)] ?? from[0];
    if (!a || !b) continue;
    out.push({
      x: lerp(a.x, b.x, eased),
      y: lerp(a.y, b.y, eased),
      r: lerp(a.r, b.r, eased),
      color: eased > 0.55 ? b.color : a.color,
      a: lerp(a.a, b.a, eased),
    });
  }
  return out;
}

export function MorphCanvas({
  dots,
  sceneKey,
  label,
}: {
  dots: (width: number, height: number) => Dot[];
  sceneKey: string | number;
  label: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduced = usePrefersReducedMotion();
  const fromRef = useRef<Dot[]>([]);
  const toRef = useRef<Dot[]>([]);
  const startRef = useRef(0);
  const keyRef = useRef(sceneKey);
  const sizeRef = useRef({ width: 0, height: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let frame = 0;
    let running = true;

    const paint = (now: number) => {
      if (!running) return;
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.max(1, Math.round(rect.width));
      const height = Math.max(1, Math.round(rect.height));
      if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const sizeChanged = sizeRef.current.width !== width || sizeRef.current.height !== height;
      if (sizeChanged || keyRef.current !== sceneKey || toRef.current.length === 0) {
        const next = dots(width, height);
        if (reduced || toRef.current.length === 0 || sizeChanged) {
          fromRef.current = next;
          toRef.current = next;
          startRef.current = now;
        } else {
          fromRef.current = fitDots(fromRef.current.length ? fromRef.current : next, toRef.current);
          toRef.current = fitDots(fromRef.current, next);
          startRef.current = now;
        }
        keyRef.current = sceneKey;
        sizeRef.current = { width, height };
      }

      const t = reduced ? 1 : clamp((now - startRef.current) / 420);
      drawDots(ctx, t >= 1 ? toRef.current : mix(fromRef.current, toRef.current, t));
      if (t < 1) frame = requestAnimationFrame(paint);
    };

    const kick = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(paint);
    };

    kick();
    const observer = new ResizeObserver(kick);
    observer.observe(canvas);
    return () => {
      running = false;
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [dots, reduced, sceneKey]);

  return <canvas ref={canvasRef} role="img" aria-label={label} />;
}
