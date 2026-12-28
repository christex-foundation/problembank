'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { aiReadinessReport } from '@/data/reports/ai-readiness-diagnostic';
import {
  clamp,
  drawDots,
  ease,
  fitDots,
  lerp,
  mapDots,
  peopleField,
  usagePosts,
  type Dot,
} from './stipple';
import { StippleCanvas } from './StippleCanvas';
import { useHasMounted, useIsMobile, usePrefersReducedMotion } from './usePrefersReducedMotion';

const LEAD =
  '4G coverage reaches approximately 82 percent of Sierra Leone’s population. Only 25 percent use the internet.';

function mix(from: Dot[], to: Dot[], t: number): Dot[] {
  const count = Math.max(from.length, to.length);
  const eased = ease(t);
  const out: Dot[] = [];
  for (let i = 0; i < count; i += 1) {
    const a = from[i % from.length];
    const b = to[i % to.length];
    const stagger = clamp((eased - (i % 17) * 0.012) / 0.8);
    out.push({
      x: lerp(a.x, b.x, stagger),
      y: lerp(a.y, b.y, stagger),
      r: lerp(a.r, b.r, stagger),
      color: stagger > 0.55 ? b.color : a.color,
      a: lerp(a.a, b.a, stagger),
    });
  }
  return out;
}

export function HeroMorph() {
  const mounted = useHasMounted();
  const reduced = usePrefersReducedMotion();
  const mobile = useIsMobile();
  const wrapRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [progress, setProgress] = useState(0);
  const staticMode = !mounted || reduced || mobile;

  const phase = useMemo(() => {
    if (progress < 0.18) return 'lead';
    if (progress < 0.38) return 'field';
    if (progress < 0.78) return 'map';
    return 'scatter';
  }, [progress]);

  useEffect(() => {
    if (staticMode) return;
    const wrap = wrapRef.current;
    if (!wrap) return;
    let frame = 0;
    const read = () => {
      const rect = wrap.getBoundingClientRect();
      const total = wrap.offsetHeight - window.innerHeight;
      const next = total <= 0 ? 0 : clamp(-rect.top / total);
      setProgress(next);
      frame = 0;
    };
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(read);
    };
    read();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [staticMode]);

  useEffect(() => {
    if (staticMode) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let frame = 0;
    let running = true;
    let cacheKey = '';
    let field: Dot[] = [];
    let map: Dot[] = [];
    let chart: Dot[] = [];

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
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const nextKey = `${width}x${height}`;
      if (nextKey !== cacheKey) {
        field = peopleField(width, height, 1800);
        map = fitDots(field, mapDots(width, height, 4200));
        chart = fitDots(map, usagePosts(width, height));
        cacheKey = nextKey;
      }
      let dots = field;
      if (progress < 0.18) {
        dots = field.map((dot) => ({ ...dot, a: dot.a * 0.08 }));
      } else if (progress < 0.38) {
        const t = (progress - 0.18) / 0.2;
        dots = field.map((dot) => ({ ...dot, a: lerp(0.08, dot.a, ease(t)) }));
      } else if (progress < 0.62) {
        dots = mix(field, map, (progress - 0.38) / 0.24);
      } else if (progress < 0.82) {
        dots = map;
      } else {
        dots = mix(map, chart, (progress - 0.82) / 0.18);
      }
      drawDots(ctx, dots);
      frame = requestAnimationFrame(paint);
    };

    frame = requestAnimationFrame(paint);
    return () => {
      running = false;
      cancelAnimationFrame(frame);
    };
  }, [progress, staticMode]);

  if (staticMode) {
    return (
      <section className="ready-hero ready-hero-static" aria-labelledby="ready-lead">
        <p className="ready-kicker-line">World Bank · MoCTI · 2026 · Extended executive summary</p>
        <h1 id="ready-lead" className="ready-lead">
          {LEAD}
        </h1>
        <p className="ready-lead-note">
          An estimated 3.29 million adults live within coverage but do not use the internet. The diagnostic maps how that gap, and the other readiness findings, cut across the stakeholders named in the Report.
        </p>
        <div className="ready-hero-static-map">
          <StippleCanvas
            dots={(width, height) => mapDots(width, height, 2800)}
            label="Stippled map of Sierra Leone. District rates are not shown because the diagnostic does not report them."
          />
        </div>
        <ul className="ready-stakeholders">
          {aiReadinessReport.stakeholders.map((group) => (
            <li key={group.id}>
              <strong>{group.label}</strong>
              <span>{group.cut}</span>
            </li>
          ))}
        </ul>
      </section>
    );
  }

  return (
    <section ref={wrapRef} className="ready-hero" aria-labelledby="ready-lead">
      <div className="ready-hero-pin">
        <canvas ref={canvasRef} className="ready-hero-canvas" aria-hidden="true" />
        <div className={`ready-hero-copy is-${phase}`}>
          <p className="ready-kicker-line">World Bank · MoCTI · 2026 · Extended executive summary</p>
          <h1 id="ready-lead" className="ready-lead">
            {LEAD}
          </h1>
          <p className="ready-lead-note">
            An estimated 3.29 million adults live within coverage but do not use the internet.
          </p>
        </div>
        <div className={`ready-hero-mapnote ${phase === 'map' ? 'is-on' : ''}`}>
          <p className="ready-map-caption">
            Stippled Sierra Leone. Stakeholder groups are named in the diagnostic; the map does not assign rates to districts.
          </p>
          <ul className="ready-stakeholders ready-stakeholders-row">
            {aiReadinessReport.stakeholders.map((group) => (
              <li key={group.id}>
                <strong>{group.label}</strong>
                <span>{group.cut}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
