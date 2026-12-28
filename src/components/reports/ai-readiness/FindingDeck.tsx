'use client';

import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react';
import { usePrefersReducedMotion } from './usePrefersReducedMotion';

export type FindingCard = {
  id: string;
  kicker: string;
  statement: string;
  note: string;
};

export function FindingDeck({
  cards,
  label,
}: {
  cards: readonly FindingCard[];
  label: string;
}) {
  const reduced = usePrefersReducedMotion();
  const [index, setIndex] = useState(0);
  const [drag, setDrag] = useState({ x: 0, y: 0, active: false });
  const start = useRef({ x: 0, y: 0, t: 0, grabY: 0 });
  const frame = useRef(0);
  const spring = useRef({ x: 0, v: 0 });
  const widthRef = useRef(320);

  const go = useCallback(
    (next: number) => {
      const count = cards.length;
      setIndex(((next % count) + count) % count);
      setDrag({ x: 0, y: 0, active: false });
    },
    [cards.length],
  );

  useEffect(() => {
    if (reduced || drag.active) return;
    const tick = () => {
      const target = 0;
      const stiffness = 16;
      const damping = 0.88 * 2 * Math.sqrt(stiffness);
      spring.current.v += (-stiffness * (spring.current.x - target) - damping * spring.current.v) * (1 / 60);
      spring.current.x += spring.current.v * (1 / 60);
      if (Math.abs(spring.current.x) < 0.2 && Math.abs(spring.current.v) < 0.2) {
        spring.current = { x: 0, v: 0 };
        setDrag((current) => (current.x === 0 ? current : { x: 0, y: 0, active: false }));
        return;
      }
      setDrag({ x: spring.current.x, y: 0, active: false });
      frame.current = requestAnimationFrame(tick);
    };
    if (Math.abs(spring.current.x) > 0.2) frame.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame.current);
  }, [drag.active, reduced, index]);

  const onPointerDown = (event: PointerEvent<HTMLElement>) => {
    if (event.button !== 0) return;
    const card = event.currentTarget;
    widthRef.current = card.getBoundingClientRect().width;
    start.current = { x: event.clientX, y: event.clientY, t: performance.now(), grabY: event.nativeEvent.offsetY };
    card.setPointerCapture(event.pointerId);
    setDrag({ x: 0, y: 0, active: true });
  };

  const onPointerMove = (event: PointerEvent<HTMLElement>) => {
    if (!drag.active) return;
    const dx = event.clientX - start.current.x;
    const resisted = Math.abs(dx) > widthRef.current * 0.55 ? Math.sign(dx) * (widthRef.current * 0.55 + (Math.abs(dx) - widthRef.current * 0.55) * 0.6) : dx;
    const y = (resisted * resisted) / (2 * 2.4 * widthRef.current);
    setDrag({ x: resisted, y, active: true });
  };

  const onPointerUp = (event: PointerEvent<HTMLElement>) => {
    if (!drag.active) return;
    const dx = event.clientX - start.current.x;
    const dt = Math.max(16, performance.now() - start.current.t);
    const velocity = dx / dt;
    const threshold = Math.min(widthRef.current * 0.18, 64);
    if (Math.abs(dx) > threshold || (Math.abs(velocity) > 0.35 && Math.abs(dx) > 12)) {
      go(index + (dx < 0 ? 1 : -1));
      spring.current = { x: 0, v: 0 };
      return;
    }
    spring.current = { x: dx, v: velocity * 16 };
    setDrag({ x: dx, y: 0, active: false });
  };

  const tilt = drag.active ? Math.max(-7, Math.min(7, drag.x / 18)) * (start.current.grabY < 80 ? 1 : -1) : 0;
  const current = cards[index];

  return (
    <div className="ready-deck" role="group" aria-roledescription="carousel" aria-label={label}>
      <div className="ready-deck-stack">
        <div className="ready-deck-edge ready-deck-edge-2" aria-hidden="true" />
        <div className="ready-deck-edge ready-deck-edge-1" aria-hidden="true" />
        <article
          className="ready-deck-card"
          tabIndex={0}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onKeyDown={(event) => {
            if (event.key === 'ArrowRight') go(index + 1);
            if (event.key === 'ArrowLeft') go(index - 1);
          }}
          style={{
            transform: `translate(${drag.x}px, ${drag.y}px) rotate(${tilt}deg) scale(${drag.active ? 0.985 : 1})`,
          }}
        >
          <p className="ready-deck-kicker">{current.kicker}</p>
          <p className="ready-deck-statement">{current.statement}</p>
          <p className="ready-deck-note">{current.note}</p>
        </article>
      </div>
      <div className="ready-deck-turns">
        <button type="button" className="ready-deck-btn" onClick={() => go(index - 1)} aria-label="Previous finding">
          Previous
        </button>
        <div className="ready-deck-dots" role="tablist" aria-label="Finding cards">
          {cards.map((card, cardIndex) => (
            <button
              key={card.id}
              type="button"
              role="tab"
              aria-selected={cardIndex === index}
              aria-label={`Finding ${cardIndex + 1}`}
              className={cardIndex === index ? 'is-on' : undefined}
              onClick={() => go(cardIndex)}
            />
          ))}
        </div>
        <button type="button" className="ready-deck-btn" onClick={() => go(index + 1)} aria-label="Next finding">
          Next
        </button>
      </div>
      <p className="sr-only" aria-live="polite">
        {current.statement}
      </p>
    </div>
  );
}
