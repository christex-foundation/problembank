'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

function stackedLayout() {
  return window.matchMedia('(max-width: 1100px)').matches;
}

function readingLine(section: Element | null) {
  const pic = section?.querySelector('.ready-pic');
  if (stackedLayout() && pic instanceof HTMLElement) {
    const picBottom = pic.getBoundingClientRect().bottom;
    return Math.min(window.innerHeight - 40, picBottom + 12);
  }
  return window.innerHeight * 0.46;
}

function jumpOffset(section: Element | null) {
  const nav = document.querySelector('.ready-index');
  const navBottom = nav instanceof HTMLElement ? nav.getBoundingClientRect().bottom : 96;
  const pic = section?.querySelector('.ready-pic');
  if (stackedLayout() && pic instanceof HTMLElement) {
    return Math.max(navBottom + 8, pic.getBoundingClientRect().bottom + 12);
  }
  return navBottom + 28;
}

/**
 * Cycles an active beat from scroll position, matching the pinned-runway
 * pattern on the gig-economy and digital-identity reports. On stacked
 * layouts the reading line sits just below the pinned scene so the visible
 * beat and the morphing visual stay in step. Clicking a pill jumps to that
 * beat; later scrolling continues from the beat nearest the reading line.
 */
export function useScrollBeats(count: number, reduced: boolean) {
  const beatRefs = useRef<Array<HTMLElement | null>>([]);
  const [active, setActive] = useState(0);
  const [progress, setProgress] = useState(0);
  const lockUntil = useRef(0);

  const setBeatRef = useCallback((index: number, node: HTMLElement | null) => {
    beatRefs.current[index] = node;
  }, []);

  useEffect(() => {
    if (reduced || count <= 0) return;

    const sync = () => {
      if (performance.now() < lockUntil.current) return;
      const section = beatRefs.current[0]?.closest('section') ?? null;
      const line = readingLine(section);
      let best = 0;
      for (let i = 0; i < count; i += 1) {
        const node = beatRefs.current[i];
        if (!node) continue;
        if (node.getBoundingClientRect().top <= line) best = i;
      }
      setActive((prev) => (prev === best ? prev : best));
      const current = beatRefs.current[best];
      const next = beatRefs.current[Math.min(count - 1, best + 1)];
      if (current && next && next !== current) {
        const start = current.getBoundingClientRect().top;
        const end = next.getBoundingClientRect().top;
        const span = Math.max(1, end - start);
        setProgress(Math.min(1, Math.max(0, (line - start) / span)));
      } else {
        setProgress(0);
      }
    };

    sync();
    window.addEventListener('scroll', sync, { passive: true });
    window.addEventListener('resize', sync);
    return () => {
      window.removeEventListener('scroll', sync);
      window.removeEventListener('resize', sync);
    };
  }, [count, reduced]);

  const jumpTo = useCallback(
    (index: number) => {
      const next = Math.min(count - 1, Math.max(0, index));
      setActive(next);
      const node = beatRefs.current[next];
      if (!node) return;
      const section = node.closest('section');
      const top = window.scrollY + node.getBoundingClientRect().top - jumpOffset(section);
      lockUntil.current = performance.now() + 800;
      window.scrollTo({ top: Math.max(0, top), behavior: reduced ? 'auto' : 'smooth' });
    },
    [count, reduced],
  );

  return { active, progress, setBeatRef, jumpTo };
}
