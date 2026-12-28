'use client';

import { useEffect, useState } from 'react';

function readMatch(query: string) {
  return typeof window !== 'undefined' && window.matchMedia(query).matches;
}

export function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(() => readMatch('(prefers-reduced-motion: reduce)'));

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(media.matches);
    sync();
    media.addEventListener('change', sync);
    return () => media.removeEventListener('change', sync);
  }, []);

  return reduced;
}

export function useIsMobile(query = '(max-width: 760px)') {
  const [mobile, setMobile] = useState(() => readMatch(query));

  useEffect(() => {
    const media = window.matchMedia(query);
    const sync = () => setMobile(media.matches);
    sync();
    media.addEventListener('change', sync);
    return () => media.removeEventListener('change', sync);
  }, [query]);

  return mobile;
}

export function useHasMounted() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);
  return mounted;
}
