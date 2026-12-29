'use client';

import { useEffect, useState } from 'react';

export function FindingIndex({
  items,
}: {
  items: ReadonlyArray<readonly [string, string, string]>;
}) {
  const [active, setActive] = useState(items[0]?.[0] ?? '');

  useEffect(() => {
    const nodes = items
      .map(([id]) => document.getElementById(id))
      .filter((node): node is HTMLElement => node !== null);
    if (nodes.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible?.target.id) setActive(visible.target.id);
      },
      { rootMargin: '-30% 0px -45% 0px', threshold: [0.15, 0.4, 0.7] },
    );
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [items]);

  return (
    <nav className="ready-index" aria-label="Key findings">
      {items.map(([id, num, label]) => (
        <a
          key={id}
          href={`#${id}`}
          aria-label={`${num} ${label}`}
          aria-current={active === id ? 'true' : undefined}
          className={active === id ? 'is-on' : undefined}
        />
      ))}
    </nav>
  );
}
