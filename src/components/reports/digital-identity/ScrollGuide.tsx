'use client';

import { useEffect, useRef, type ReactNode } from 'react';

export function ScrollGuide({ count, onStep, children }: {
  count: number;
  onStep: (step: number) => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const track = ref.current!;
    const panel = track.firstElementChild as HTMLElement;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let last = 0;
    let pin = 0;
    let stride = 0;

    function advance() {
      if (!stride) return;
      const offset = pin - track.getBoundingClientRect().top;
      const step = Math.max(0, Math.min(count - 1, Math.round(offset / stride)));
      // A manual choice lasts until the reader crosses another boundary.
      if (last !== step) {
        last = step;
        onStep(step);
      }
    }

    function measure() {
      stride = motion.matches ? 0 : Math.round(Math.max(180, innerHeight * .36));
      pin = Math.min(Math.round(innerHeight * .16), innerHeight - panel.offsetHeight - 24);
      track.style.setProperty('--guide-top', pin + 'px');
      track.style.setProperty('--guide-distance', stride * (count - 1) + 'px');
      advance();
    }

    measure();
    window.addEventListener('scroll', advance, { passive: true });
    window.addEventListener('resize', measure);
    motion.addEventListener('change', measure);
    return () => {
      window.removeEventListener('scroll', advance);
      window.removeEventListener('resize', measure);
      motion.removeEventListener('change', measure);
    };
  }, [count, onStep]);

  return <div className="scroll-guide" ref={ref}><div>{children}</div></div>;
}
