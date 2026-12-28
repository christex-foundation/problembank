'use client';

import { useEffect, useRef } from 'react';
import { drawDots, type Dot } from './stipple';
import { usePrefersReducedMotion } from './usePrefersReducedMotion';

export function StippleCanvas({
  dots,
  label,
  className,
}: {
  dots: (width: number, height: number) => Dot[];
  label: string;
  className?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const paint = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.max(1, Math.round(rect.width));
      const height = Math.max(1, Math.round(rect.height));
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      drawDots(ctx, dots(width, height));
    };

    paint();
    const observer = new ResizeObserver(paint);
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [dots, reduced]);

  return <canvas ref={canvasRef} className={className} role="img" aria-label={label} />;
}
