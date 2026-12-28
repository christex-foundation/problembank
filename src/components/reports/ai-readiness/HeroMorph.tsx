'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  clamp,
  drawDots,
  ease,
  fitDots,
  lerp,
  mapDots,
  peopleField,
  stakeholderLabels,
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

function MapLabels({ width, height }: { width: number; height: number }) {
  if (width < 2 || height < 2) return null;
  if (width < 520) {
    return (
      <ul className="ready-map-legend">
        {stakeholderLabels(width, height).map((label) => (
          <li key={label.id} style={{ color: label.color }}>
            {label.short}
          </li>
        ))}
      </ul>
    );
  }
  return (
    <ul className="ready-map-labels">
      {stakeholderLabels(width, height).map((label) => (
        <li
          key={label.id}
          style={{ left: label.x, top: label.y, color: label.color }}
        >
          <strong>{label.label}</strong>
          <span>82% covered · 25% use</span>
        </li>
      ))}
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
  const [progress, setProgress] = useState(0);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const staticMode = !mounted || reduced || mobile;

  const phase = useMemo(() => {
    if (progress < 0.16) return 'lead';
    if (progress < 0.36) return 'field';
    if (progress < 0.78) return 'map';
    return 'scatter';
  }, [progress]);
  const leadOpacity = progress < 0.2 ? 1 : progress > 0.34 ? 0 : 1 - (progress - 0.2) / 0.14;
  const mapOpacity = progress < 0.5 ? 0 : progress < 0.58 ? (progress - 0.5) / 0.08 : progress < 0.74 ? 1 : Math.max(0, 1 - (progress - 0.74) / 0.08);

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
        field = peopleField(width, height, 2200);
        map = fitDots(field, mapDots(width, height, 4200));
        chart = fitDots(map, usagePosts(width, height));
        cacheKey = nextKey;
      }
      let dots = field;
      if (progress < 0.16) {
        dots = field.map((dot) => ({ ...dot, a: dot.a * 0.5 }));
      } else if (progress < 0.36) {
        const t = (progress - 0.16) / 0.2;
        dots = field.map((dot) => ({ ...dot, a: lerp(0.5, dot.a, ease(t)) }));
      } else if (progress < 0.58) {
        dots = mix(field, map, (progress - 0.36) / 0.22);
      } else if (progress < 0.74) {
        dots = map;
      } else if (progress < 0.92) {
        dots = mix(map, chart, (progress - 0.74) / 0.18);
      } else {
        dots = chart;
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
          An estimated 3.29 million adults live within coverage but do not use the internet. The diagnostic maps how that national gap cuts across the stakeholders named in the Report.
        </p>
        <div className="ready-hero-static-map" data-hero-state="field">
          <StippleCanvas
            dots={(width, height) => peopleField(width, height, 1400)}
            label="Stippled field of figures standing for the national coverage and use gap."
          />
        </div>
        <div className="ready-hero-static-map" data-hero-state="map">
          <StippleCanvas
            dots={(width, height) => mapDots(width, height, 2800)}
            label="Stippled map of Sierra Leone with stakeholder groups named in the diagnostic. District rates are not shown."
          />
          <StaticMapLabels />
        </div>
        <p className="ready-map-caption">
          Colours mark the stakeholder groups named in the diagnostic. They are a visual grouping, not district rates. The 82 percent coverage and 25 percent use gap is the same national finding across every group.
        </p>
        <div className="ready-hero-static-map ready-hero-static-chart" data-hero-state="chart">
          <StippleCanvas
            dots={(width, height) => usagePosts(width, height, 3)}
            label="Stippled chart of 82 percent 4G coverage, 36 percent electricity access, 25 percent internet use, and Figure 5.1 peer internet-use rates."
          />
          <ChartLegend />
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
            Colours mark the stakeholder groups named in the diagnostic. They are a visual grouping, not district rates. The 82 percent coverage and 25 percent use gap is the same national finding across every group.
          </p>
        </div>
        <div
          className={`ready-hero-chartnote${progress > 0.86 ? ' is-on' : ''}`}
          style={{ opacity: progress < 0.86 ? 0 : Math.min(1, (progress - 0.86) / 0.08) }}
        >
          <ChartLegend />
        </div>
      </div>
    </section>
  );
}

function ChartLegend() {
  return (
    <div className="ready-hero-chart-legend">
      <div className="ready-chart-legend ready-chart-legend-top">
        <span>82% coverage</span>
        <span>36% electricity</span>
        <span className="is-on">25% use</span>
      </div>
      <div className="ready-chart-legend ready-chart-legend-peers is-on">
        <span>Sierra Leone 25.1</span>
        <span>Benin 34.0</span>
        <span>Ghana 72.2</span>
        <span>AFWC 41.4</span>
        <span>HIC 91.7</span>
      </div>
    </div>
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
