'use client';

import { useEffect, useRef } from 'react';
import { alignDots, clamp, drawDots, ease, type Dot } from './stipple';
import { usePrefersReducedMotion } from './usePrefersReducedMotion';

function mix(from: Dot[], to: Dot[], t: number): Dot[] {
  const eased = ease(t);
  const out: Dot[] = [];
  for (const [index, dot] of from.entries()) {
    const stagger = clamp((eased - (index % 17) * 0.008) / 0.86);
    out.push({
      ...dot,
      y: dot.y - stagger * 8,
      a: dot.a * (1 - stagger),
    });
  }
  for (const [index, dot] of to.entries()) {
    const stagger = clamp((eased - (index % 17) * 0.008) / 0.86);
    out.push({
      ...dot,
      y: dot.y + (1 - stagger) * 10,
      a: dot.a * stagger,
    });
  }
  return out;
}

export function MorphCanvas({
  dots,
  nextDots,
  mixTo = 0,
  sceneKey,
  label,
}: {
  dots: (width: number, height: number) => Dot[];
  nextDots?: (width: number, height: number) => Dot[];
  mixTo?: number;
  sceneKey: string | number;
  label: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduced = usePrefersReducedMotion();
  const fromRef = useRef<Dot[]>([]);
  const toRef = useRef<Dot[]>([]);
  const sizeRef = useRef({ width: 0, height: 0 });
  const keyRef = useRef(sceneKey);
  const mixRef = useRef(mixTo);
  mixRef.current = mixTo;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let paintFrame = 0;
    let watchFrame = 0;
    let running = true;

    let lastMix = -1;
    const paint = () => {
      if (!running) return;
      paintFrame = 0;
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
      if (sizeChanged || keyRef.current !== sceneKey || fromRef.current.length === 0) {
        const nextFrom = dots(width, height);
        const nextTo = nextDots ? nextDots(width, height) : nextFrom;
        fromRef.current = alignDots(nextFrom, nextTo.length ? nextTo : nextFrom);
        toRef.current = nextTo.length ? nextTo : nextFrom;
        keyRef.current = sceneKey;
        sizeRef.current = { width, height };
      }

      const t = reduced ? 0 : clamp(mixRef.current);
      lastMix = t;
      drawDots(ctx, t <= 0.001 ? fromRef.current : mix(fromRef.current, toRef.current, t));
    };

    const schedule = () => {
      if (!running || paintFrame) return;
      paintFrame = requestAnimationFrame(paint);
    };

    const watchMix = () => {
      if (!running) return;
      if (Math.abs(mixRef.current - lastMix) > 0.002) schedule();
      watchFrame = requestAnimationFrame(watchMix);
    };

    schedule();
    watchFrame = requestAnimationFrame(watchMix);
    const observer = new ResizeObserver(() => {
      keyRef.current = '';
      schedule();
    });
    observer.observe(canvas);
    return () => {
      running = false;
      cancelAnimationFrame(paintFrame);
      cancelAnimationFrame(watchFrame);
      observer.disconnect();
    };
  }, [dots, nextDots, reduced, sceneKey]);

  return <canvas ref={canvasRef} role="img" aria-label={label} />;
}
