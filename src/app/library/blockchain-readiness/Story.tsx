'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import s from './story.module.css';

export function Story({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root || !('IntersectionObserver' in window)) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        const visible = entry.intersectionRect.height;
        const threshold = Math.min(entry.boundingClientRect.height, window.innerHeight) * 0.55;
        if (visible >= threshold && !motion.matches) {
          entry.target.removeAttribute('data-waiting');
          entry.target.setAttribute('data-visible', '');
        } else if (!entry.isIntersecting) {
          entry.target.removeAttribute('data-visible');
          entry.target.setAttribute('data-waiting', '');
        }
      }
    }, { threshold: [0, 0.2, 0.35, 0.55] });
    for (const figure of root.querySelectorAll('figure')) observer.observe(figure);
    return () => observer.disconnect();
  }, []);

  return <div ref={ref} className={s.story}>{children}</div>;
}
