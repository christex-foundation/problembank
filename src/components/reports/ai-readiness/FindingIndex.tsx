'use client';

import { useEffect, useState } from 'react';

export function FindingIndex({
  items,
}: {
  items: ReadonlyArray<readonly [string, string, string]>;
}) {
  const [active, setActive] = useState('');

  useEffect(() => {
    const read = () => {
      const mark = window.innerHeight * 0.42;
      let current = '';
      for (const [id] of items) {
        const node = document.getElementById(id);
        if (node && node.getBoundingClientRect().top <= mark) current = id;
      }
      const close = document.getElementById('method') ?? document.getElementById('sources');
      if (close && close.getBoundingClientRect().top <= mark) current = '';
      setActive(current);
    };
    read();
    window.addEventListener('scroll', read, { passive: true });
    window.addEventListener('resize', read);
    return () => {
      window.removeEventListener('scroll', read);
      window.removeEventListener('resize', read);
    };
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
