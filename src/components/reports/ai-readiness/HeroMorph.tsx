'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { aiReadinessReport } from '@/data/reports/ai-readiness-diagnostic';
import { mapScene, peopleFieldArt, usageCrowd } from './lineart';
import {
  alignDots,
  clamp,
  drawDots,
  ease,
  lerp,
  stakeholderLabels,
  type Dot,
} from './stipple';
import { StippleCanvas } from './StippleCanvas';
import { useHasMounted, useIsMobile, usePrefersReducedMotion } from './usePrefersReducedMotion';

const LEAD =
  '4G coverage reaches approximately 82 percent of Sierra Leone’s population. Only 25 percent use the internet.';

function mix(from: Dot[], to: Dot[], t: number): Dot[] {
  const eased = ease(t);
  const out: Dot[] = [];
  for (const dot of from) {
    out.push({
      ...dot,
      y: dot.y - eased * 10,
      a: dot.a * (1 - eased),
    });
  }
  for (const dot of to) {
    out.push({
      ...dot,
      y: dot.y + (1 - eased) * 12,
      a: dot.a * eased,
    });
  }
  return out;
}

function MapLabels({ width, height }: { width: number; height: number }) {
  if (width < 2 || height < 2) return null;
  if (width < 520) {
    return (
      <ul className="ready-map-legend">
        {aiReadinessReport.stakeholders.map((group) => (
          <li key={group.id}>{group.label}</li>
        ))}
      </ul>
    );
  }
  return (
    <ul className="ready-map-labels">
      {stakeholderLabels(width, height).map((label) => {
        const group = aiReadinessReport.stakeholders.find((item) => item.id === label.id);
        return (
          <li
            key={label.id}
            style={{ left: label.x, top: label.y, color: label.color }}
          >
            <strong>{label.label}</strong>
            {group ? <span>{group.named}</span> : null}
          </li>
        );
      })}
    </ul>
  );
}

export function HeroMorph() {
  const mounted = useHasMounted();
  const reduced = usePrefersReducedMotion();
  const mobile = useIsMobile();
  const wrapRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(0);
  const [progress, setProgress] = useState(0);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const staticMode = !mounted || reduced || mobile;

  const phase = useMemo(() => {
    if (progress < 0.1) return 'lead';
    if (progress < 0.28) return 'field';
    if (progress < 0.7) return 'map';
    return 'crowd';
  }, [progress]);
  const leadOpacity = progress < 0.08 ? 1 : progress > 0.22 ? 0 : 1 - (progress - 0.08) / 0.14;
  const mapOpacity = progress < 0.4 ? 0 : progress < 0.5 ? (progress - 0.4) / 0.1 : progress < 0.68 ? 1 : Math.max(0, 1 - (progress - 0.68) / 0.1);

  useEffect(() => {
    if (staticMode) return;
    const wrap = wrapRef.current;
    if (!wrap) return;
    let frame = 0;
    const read = () => {
      const rect = wrap.getBoundingClientRect();
      const total = wrap.offsetHeight - window.innerHeight;
      const next = total <= 0 ? 0 : clamp(-rect.top / total);
      progressRef.current = next;
      setProgress(next);
      const pin = pinRef.current;
      if (pin) setSize({ width: pin.clientWidth, height: pin.clientHeight });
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
    let crowd: Dot[] = [];
    let fieldToMap: Dot[] = [];
    let mapToCrowd: Dot[] = [];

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
        field = peopleFieldArt(width, height, 64);
        map = mapScene(width, height);
        crowd = usageCrowd(width, height, 2);
        fieldToMap = alignDots(field, map);
        mapToCrowd = alignDots(map, crowd);
        cacheKey = nextKey;
      }
      const p = progressRef.current;
      let dots = field;
      if (p < 0.04) {
        dots = field.map((dot) => ({ ...dot, a: dot.a * lerp(0.42, 0.7, p / 0.04) }));
      } else if (p < 0.16) {
        const t = (p - 0.04) / 0.12;
        dots = field.map((dot) => ({ ...dot, a: lerp(0.7, dot.a, ease(t)) }));
      } else if (p < 0.42) {
        dots = mix(fieldToMap, map, (p - 0.16) / 0.26);
      } else if (p < 0.62) {
        dots = map;
      } else if (p < 0.86) {
        dots = mix(mapToCrowd, crowd, (p - 0.62) / 0.24);
      } else {
        dots = crowd;
      }
      drawDots(ctx, dots);
    };

    let lastProgress = -1;
    const tick = () => {
      if (!running) return;
      if (Math.abs(progressRef.current - lastProgress) > 0.001 || cacheKey === '') {
        lastProgress = progressRef.current;
        paint();
      }
      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => {
      running = false;
      cancelAnimationFrame(frame);
    };
  }, [staticMode]);

  if (staticMode) {
    return (
      <section className="ready-hero ready-hero-static" aria-labelledby="ready-lead">
        <p className="ready-kicker-line">World Bank · MoCTI · 2026 · Extended executive summary</p>
        <h1 id="ready-lead" className="ready-lead">
          {LEAD}
        </h1>
        <p className="ready-lead-note">
          An estimated 3.29 million adults live within coverage but do not use the internet. The diagnostic maps how that national gap cuts across the stakeholders named in the Report.
        </p>
        <div className="ready-hero-static-map" data-hero-state="field">
          <StippleCanvas
            dots={(width, height) => peopleFieldArt(width, height, 64)}
            label="A stippled crowd standing for the national coverage and use gap."
          />
        </div>
        <div className="ready-hero-static-map" data-hero-state="map">
          <StippleCanvas
            dots={(width, height) => mapScene(width, height)}
            label="Stippled map of Sierra Leone with stakeholder groups gathered around it. District rates are not shown."
          />
          <StaticMapLabels />
        </div>
        <p className="ready-map-caption">
          4G coverage reaches approximately 82 percent of Sierra Leone’s population. Only 25 percent use the internet.
        </p>
        <div className="ready-hero-static-map ready-hero-static-chart" data-hero-state="chart">
          <StippleCanvas
            dots={(width, height) => usageCrowd(width, height, 2)}
            label="A hundred dotted people under a mast. Signal reaches 82, electricity reaches 36 homes, and 25 hold a lit phone."
          />
        </div>
      </section>
    );
  }

  return (
    <section ref={wrapRef} className="ready-hero" aria-labelledby="ready-lead">
      <div ref={pinRef} className="ready-hero-pin">
        <canvas ref={canvasRef} className="ready-hero-canvas" aria-hidden="true" />
        <div className={`ready-hero-copy is-${phase}`} style={{ opacity: leadOpacity }}>
          <p className="ready-kicker-line">World Bank · MoCTI · 2026 · Extended executive summary</p>
          <h1 id="ready-lead" className="ready-lead">
            {LEAD}
          </h1>
          <p className="ready-lead-note">
            An estimated 3.29 million adults live within coverage but do not use the internet.
          </p>
        </div>
        <div className={`ready-hero-mapnote ${phase === 'map' ? 'is-on' : ''}`} style={{ opacity: mapOpacity }}>
          <MapLabels width={size.width} height={size.height} />
          <p className="ready-map-caption">
            4G coverage reaches approximately 82 percent of Sierra Leone’s population. Only 25 percent use the internet.
          </p>
        </div>
      </div>
    </section>
  );
}

function StaticMapLabels() {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  useEffect(() => {
    const node = ref.current?.parentElement;
    if (!node) return;
    const read = () => setSize({ width: node.clientWidth, height: node.clientHeight });
    read();
    const observer = new ResizeObserver(read);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return (
    <div ref={ref}>
      <MapLabels width={size.width} height={size.height} />
    </div>
  );
}
