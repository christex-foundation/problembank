'use client';

import { useEffect, useRef, useState } from 'react';
import { DotField } from '@/components/reports/ai-readiness/DotField';
import { loadScene, sceneLabel, type PreparedScene } from '@/components/reports/ai-readiness/sceneKit';
import { usePrefersReducedMotion } from '@/components/reports/ai-readiness/usePrefersReducedMotion';
import script from '@/data/reports/ai-readiness-script.json';
import '@/app/library/ai-readiness-diagnostic/readiness.css';

const SCENE_IDS = ['04-gap-use', '08-foundation-talent', '15-usecase-agriculture', '20-close'] as const;
const HOLD_MS = 3600;
const MORPH_MS = 1100;

const SCENES = SCENE_IDS.map((id) => {
  const beat = script.beats.find((item) => item.id === id);
  return { id, caption: beat?.title ?? id };
});

export function AiReadinessShelfPreview() {
  const rootRef = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();
  const [near, setNear] = useState(false);
  const [visible, setVisible] = useState(false);
  const [scenes, setScenes] = useState<PreparedScene[]>([]);
  const [index, setIndex] = useState(0);
  const [mix, setMix] = useState(0);
  const [morphing, setMorphing] = useState(false);
  const mixRef = useRef(0);
  const morphingRef = useRef(false);
  mixRef.current = mix;
  morphingRef.current = morphing;

  useEffect(() => {
    const node = rootRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setVisible(entry.isIntersecting);
        if (entry.isIntersecting) setNear(true);
      },
      { rootMargin: '240px 0px', threshold: 0.01 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!near) return;
    let live = true;
    const ids = reduced ? [SCENE_IDS[0]] : SCENE_IDS;
    Promise.all(ids.map((id) => loadScene(id))).then((loaded) => {
      if (live) setScenes(loaded);
    });
    return () => {
      live = false;
    };
  }, [near, reduced]);

  useEffect(() => {
    if (reduced || !visible || scenes.length < 2) return;
    let frame = 0;
    let timer = 0;
    let cancelled = false;

    const hold = () => {
      timer = window.setTimeout(startMorph, HOLD_MS);
    };

    const startMorph = () => {
      if (cancelled) return;
      setMorphing(true);
      const started = performance.now() - mixRef.current * MORPH_MS;
      const tick = (now: number) => {
        if (cancelled) return;
        const next = Math.min(1, (now - started) / MORPH_MS);
        mixRef.current = next;
        setMix(next);
        if (next < 1) {
          frame = requestAnimationFrame(tick);
          return;
        }
        setIndex((current) => (current + 1) % scenes.length);
        mixRef.current = 0;
        setMix(0);
        setMorphing(false);
        hold();
      };
      frame = requestAnimationFrame(tick);
    };

    if (morphingRef.current && mixRef.current < 1) startMorph();
    else hold();

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      cancelAnimationFrame(frame);
    };
  }, [reduced, visible, scenes.length]);

  const scene = scenes[index] ?? null;
  const next = morphing && scenes.length > 1 ? scenes[(index + 1) % scenes.length] : null;
  const caption = SCENES[index]?.caption ?? SCENES[0].caption;

  return (
    <div ref={rootRef} className="ready-shell ready-shelf" data-shelf-scene={scene?.id ?? ''}>
      <div className="ready-shelf-stage">
        {scene ? (
          <DotField from={scene} to={next} mix={next ? mix : 0} label={sceneLabel(scene.id)} />
        ) : null}
      </div>
      <p className="ready-caption">{caption}</p>
    </div>
  );
}
