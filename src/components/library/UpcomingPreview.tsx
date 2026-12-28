'use client';

import { useState } from 'react';
import styles from './UpcomingPreview.module.css';

const AI_PILLARS = ['Connectivity', 'Skills', 'Data', 'Infrastructure', 'Policy'];

const BLOCKCHAIN_STAGES = [
  { id: 'readiness', label: 'Readiness', x: 10 },
  { id: 'policy-gap', label: 'Policy gap', x: 83 },
  { id: 'adoption', label: 'Adoption', x: 156 },
] as const;

const FINTECH_NODES = [
  { id: 'Mobile Money', x: 4, y: 16, dotX: 76, dotY: 30, path: 'M76 30 H88 L96 52' },
  { id: 'Banks', x: 4, y: 90, dotX: 76, dotY: 104, path: 'M76 104 H88 L96 82' },
  { id: 'Startups', x: 144, y: 16, dotX: 144, dotY: 30, path: 'M144 30 H132 L124 52' },
  { id: 'Regulators', x: 144, y: 90, dotX: 144, dotY: 104, path: 'M144 104 H132 L124 82' },
] as const;

export function UpcomingPreview({ reportId }: { reportId: string }) {
  const [hoveredPillar, setHoveredPillar] = useState<string | null>(null);
  const [identityHovered, setIdentityHovered] = useState(false);
  const [hoveredStage, setHoveredStage] = useState<string | null>(null);
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);

  if (reportId === 'ai-readiness-diagnostic') {
    const anyHovered = hoveredPillar !== null;
    return (
      <figure
        className="flex w-full max-w-[300px] flex-col text-foreground/70 cursor-default select-none"
        onPointerLeave={(e) => {
          if (e.pointerType === 'mouse') setHoveredPillar(null);
        }}
      >
        <figcaption className="text-xs font-semibold tracking-[-0.01em]">
          The foundations of AI readiness
        </figcaption>
        <svg
          className="mt-2 w-full"
          viewBox="0 0 220 134"
          role="img"
          aria-label="Concept diagram: connectivity, skills, data, infrastructure and policy converge on AI readiness. This is not a scored assessment."
        >
          <g fill="none" stroke="currentColor" strokeOpacity="0.16">
            <path d="m123 88 42-24 42 24-42 24Zm0 9 42 24 42-24M123 106l42 24 42-24" />
          </g>
          <g fontFamily="var(--font-inter), sans-serif" fontSize="9.5">
            {AI_PILLARS.map((label, index) => {
              const y = 16 + index * 22;
              const isHovered = hoveredPillar === label;
              const isDimmed = anyHovered && !isHovered;
              return (
                <g
                  key={label}
                  onPointerEnter={(e) => {
                    if (e.pointerType === 'mouse') setHoveredPillar(label);
                  }}
                  onPointerLeave={(e) => {
                    if (e.pointerType === 'mouse') {
                      setHoveredPillar((cur) => (cur === label ? null : cur));
                    }
                  }}
                  style={{
                    opacity: isDimmed ? 0.25 : 1,
                    transition: 'opacity 180ms cubic-bezier(0.23, 1, 0.32, 1)',
                  }}
                >
                  {/* Transparent hit target across each pillar row */}
                  <rect x="0" y={y - 10} width="144" height="20" fill="transparent" />
                  <text
                    x="0"
                    y={y + 3}
                    fill={isHovered ? 'var(--accent)' : 'currentColor'}
                    fontWeight={isHovered ? '600' : '400'}
                    style={{ transition: 'fill 180ms ease' }}
                  >
                    {label}
                  </text>
                  <path
                    className={styles.trace}
                    d={`M86 ${y}h${18 + index * 5}L145 60`}
                    fill="none"
                    stroke={isHovered ? 'var(--accent)' : 'currentColor'}
                    strokeOpacity={isHovered ? 0.95 : 0.45}
                    strokeWidth={isHovered ? '1.8' : '1.2'}
                    pathLength="1"
                    style={{ transition: 'stroke 180ms ease, stroke-opacity 180ms ease, stroke-width 180ms ease' }}
                  />
                  <circle
                    cx="86"
                    cy={y}
                    r={isHovered ? '3.8' : '3'}
                    fill="var(--background)"
                    stroke={isHovered ? 'var(--accent)' : 'currentColor'}
                    strokeWidth={isHovered ? '1.8' : '1.3'}
                    style={{ transition: 'stroke 180ms ease' }}
                  />
                </g>
              );
            })}
          </g>
          <g
            fill="none"
            stroke={anyHovered ? 'var(--accent)' : 'currentColor'}
            strokeWidth="1.2"
            style={{ transition: 'stroke 180ms ease' }}
          >
            <path d="M155 31v8m10-8v8m10-8v8m-20 42v8m10-8v8m10-8v8M136 50h8m-8 10h8m-8 10h8m42-20h8m-8 10h8m-8 10h8" />
            <rect x="144" y="39" width="42" height="42" rx="3" fill="var(--background)" />
            <rect
              x="149"
              y="44"
              width="32"
              height="32"
              rx="1"
              fill={anyHovered ? 'var(--accent)' : 'currentColor'}
              fillOpacity={anyHovered ? '0.12' : '0.07'}
              style={{ transition: 'fill 180ms ease, fill-opacity 180ms ease' }}
            />
          </g>
          <text
            x="165"
            y="65"
            textAnchor="middle"
            fill={anyHovered ? 'var(--accent)' : 'currentColor'}
            fontFamily="var(--font-inter), sans-serif"
            fontSize="14"
            fontWeight="700"
            style={{ transition: 'fill 180ms ease' }}
          >
            AI
          </text>
          <g fill="currentColor" fillOpacity="0.45">
            <circle cx="208" cy="33" r="2" />
            <circle cx="202" cy="44" r="1.5" />
            <circle cx="214" cy="49" r="1" />
          </g>
        </svg>
      </figure>
    );
  }

  if (reportId === 'digital-identity') {
    return (
      <figure
        className="flex w-full max-w-[300px] flex-col text-foreground/70 cursor-default select-none"
        onPointerEnter={(e) => {
          if (e.pointerType === 'mouse') setIdentityHovered(true);
        }}
        onPointerLeave={(e) => {
          if (e.pointerType === 'mouse') setIdentityHovered(false);
        }}
      >
        <figcaption className="text-xs font-semibold tracking-[-0.01em]">
          Your details stay yours.
        </figcaption>
        <svg
          className="mt-2 w-full"
          viewBox="0 0 220 130"
          role="img"
          aria-label="Illustrative selective disclosure: private identity details remain in a credential while only a confirmation is shared."
        >
          <g
            style={{
              opacity: identityHovered ? 0.45 : 1,
              transition: 'opacity 180ms cubic-bezier(0.23, 1, 0.32, 1)',
            }}
          >
            <g fill="none" stroke="currentColor" strokeWidth="1" strokeOpacity="0.25">
              <path d="M22 18h94v84M28 12h94v84" />
            </g>
            <rect x="15" y="24" width="94" height="87" rx="3" fill="var(--background)" stroke="currentColor" strokeOpacity="0.6" />
            <path d="M15 47h94" stroke="currentColor" strokeOpacity="0.18" />
            <g fill="currentColor" fontFamily="var(--font-inter), sans-serif" fontSize="8.5">
              <text x="24" y="39" fontWeight="700" letterSpacing="1">PRIVATE</text>
              <text x="24" y="63">Name</text>
              <text x="24" y="81">Birth date</text>
              <text x="24" y="99">Address</text>
            </g>
            <g stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeOpacity="0.3">
              <path d="M78 60h20m-20 18h20m-20 18h20" />
            </g>
          </g>
          <path
            className={styles.dash}
            d="M110 70h44"
            fill="none"
            stroke={identityHovered ? 'var(--accent)' : 'currentColor'}
            strokeWidth={identityHovered ? '1.8' : '1.5'}
            strokeDasharray="3 4"
            style={{ transition: 'stroke 180ms ease' }}
          />
          <path
            d="m148 66 6 4-6 4"
            fill="none"
            stroke={identityHovered ? 'var(--accent)' : 'currentColor'}
            strokeWidth="1.2"
            style={{ transition: 'stroke 180ms ease' }}
          />
          <g
            style={{
              transform: identityHovered ? 'scale(1.04)' : 'scale(1)',
              transformOrigin: '186px 73px',
              transition: 'transform 200ms cubic-bezier(0.23, 1, 0.32, 1)',
            }}
          >
            <rect
              x="158"
              y="43"
              width="56"
              height="61"
              rx="3"
              fill={identityHovered ? 'var(--accent)' : 'currentColor'}
              fillOpacity={identityHovered ? '0.09' : '0.06'}
              stroke={identityHovered ? 'var(--accent)' : 'currentColor'}
              strokeOpacity={identityHovered ? '0.85' : '0.45'}
              style={{ transition: 'fill 180ms ease, stroke 180ms ease' }}
            />
            <circle
              cx="186"
              cy="66"
              r="12"
              fill="var(--background)"
              stroke={identityHovered ? 'var(--accent)' : 'currentColor'}
              strokeOpacity={identityHovered ? '0.8' : '0.35'}
              style={{ transition: 'stroke 180ms ease' }}
            />
            <path
              className={styles.trace}
              d="m180 66 4 4 8-9"
              fill="none"
              stroke={identityHovered ? 'var(--accent)' : 'currentColor'}
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              pathLength="1"
              style={{ transition: 'stroke 180ms ease' }}
            />
            <text
              x="186"
              y="92"
              textAnchor="middle"
              fill={identityHovered ? 'var(--accent)' : 'currentColor'}
              fontFamily="var(--font-inter), sans-serif"
              fontSize="8"
              fontWeight="700"
              letterSpacing="1"
              style={{ transition: 'fill 180ms ease' }}
            >
              PROOF
            </text>
          </g>
        </svg>
      </figure>
    );
  }

  if (reportId === 'blockchain-readiness-policy-gap') {
    const anyHovered = hoveredStage !== null;
    const link1Active = hoveredStage === 'readiness' || hoveredStage === 'policy-gap';
    const link2Active = hoveredStage === 'policy-gap' || hoveredStage === 'adoption';
    return (
      <figure
        className="flex w-full max-w-[300px] flex-col text-foreground/70 cursor-default select-none"
        onPointerLeave={(e) => {
          if (e.pointerType === 'mouse') setHoveredStage(null);
        }}
      >
        <figcaption className="text-xs font-semibold tracking-[-0.01em]">
          Readiness and the policy gap
        </figcaption>
        <svg
          className="mt-2 w-full"
          viewBox="0 0 220 134"
          role="img"
          aria-label="Concept diagram: technical readiness connects across a policy gap toward trusted blockchain adoption. This is not a scored assessment."
        >
          {/* Baseline ledger rail */}
          <path
            className={styles.trace}
            d="M37 120 H183"
            fill="none"
            stroke="currentColor"
            strokeOpacity="0.2"
            strokeWidth="1"
            pathLength="1"
          />
          {BLOCKCHAIN_STAGES.map((stage) => {
            const cx = stage.x + 27;
            const isHovered = hoveredStage === stage.id;
            return (
              <circle
                key={`tick-${stage.id}`}
                cx={cx}
                cy="120"
                r={isHovered ? '3' : '2.2'}
                fill={isHovered ? 'var(--accent)' : 'var(--background)'}
                stroke={isHovered ? 'var(--accent)' : 'currentColor'}
                strokeOpacity={isHovered ? 0.95 : 0.35}
                strokeWidth="1.2"
                style={{ transition: 'fill 180ms ease, stroke 180ms ease' }}
              />
            );
          })}

          {/* Hash chain link 1 -> 2 */}
          <g
            style={{
              opacity: anyHovered && !link1Active ? 0.25 : 1,
              transition: 'opacity 180ms cubic-bezier(0.23, 1, 0.32, 1)',
            }}
          >
            <path
              className={styles.dash}
              d="M64 58 H83"
              fill="none"
              stroke={link1Active ? 'var(--accent)' : 'currentColor'}
              strokeOpacity={link1Active ? 0.95 : 0.45}
              strokeWidth={link1Active ? '1.8' : '1.3'}
              strokeDasharray="3 3"
              style={{ transition: 'stroke 180ms ease, stroke-opacity 180ms ease' }}
            />
            <circle
              cx="64"
              cy="58"
              r="2.6"
              fill="var(--background)"
              stroke={link1Active ? 'var(--accent)' : 'currentColor'}
              strokeWidth="1.3"
            />
            <circle
              cx="83"
              cy="58"
              r="2.6"
              fill="var(--background)"
              stroke={link1Active ? 'var(--accent)' : 'currentColor'}
              strokeWidth="1.3"
            />
          </g>

          {/* Hash chain link 2 -> 3 */}
          <g
            style={{
              opacity: anyHovered && !link2Active ? 0.25 : 1,
              transition: 'opacity 180ms cubic-bezier(0.23, 1, 0.32, 1)',
            }}
          >
            <path
              className={styles.dash}
              d="M137 58 H156"
              fill="none"
              stroke={link2Active ? 'var(--accent)' : 'currentColor'}
              strokeOpacity={link2Active ? 0.95 : 0.45}
              strokeWidth={link2Active ? '1.8' : '1.3'}
              strokeDasharray="3 3"
              style={{ transition: 'stroke 180ms ease, stroke-opacity 180ms ease' }}
            />
            <circle
              cx="137"
              cy="58"
              r="2.6"
              fill="var(--background)"
              stroke={link2Active ? 'var(--accent)' : 'currentColor'}
              strokeWidth="1.3"
            />
            <circle
              cx="156"
              cy="58"
              r="2.6"
              fill="var(--background)"
              stroke={link2Active ? 'var(--accent)' : 'currentColor'}
              strokeWidth="1.3"
            />
          </g>

          {/* Three linked ledger stages */}
          {BLOCKCHAIN_STAGES.map((stage) => {
            const isHovered = hoveredStage === stage.id;
            const isDimmed = anyHovered && !isHovered;
            const cx = stage.x + 27;
            const isGap = stage.id === 'policy-gap';
            return (
              <g
                key={stage.id}
                onPointerEnter={(e) => {
                  if (e.pointerType === 'mouse') setHoveredStage(stage.id);
                }}
                onPointerLeave={(e) => {
                  if (e.pointerType === 'mouse') {
                    setHoveredStage((cur) => (cur === stage.id ? null : cur));
                  }
                }}
                style={{
                  opacity: isDimmed ? 0.25 : 1,
                  transition: 'opacity 180ms cubic-bezier(0.23, 1, 0.32, 1)',
                }}
              >
                <rect x={stage.x - 4} y="20" width="62" height="94" fill="transparent" />

                {!isGap && (
                  <path
                    d={`M${stage.x + 5} 25 h54 v56`}
                    fill="none"
                    stroke={isHovered ? 'var(--accent)' : 'currentColor'}
                    strokeOpacity={isHovered ? 0.35 : 0.18}
                    strokeWidth="1"
                    style={{ transition: 'stroke 180ms ease' }}
                  />
                )}

                <rect
                  x={stage.x}
                  y="30"
                  width="54"
                  height="56"
                  rx="3"
                  fill={isGap ? (isHovered ? 'var(--accent)' : 'currentColor') : 'var(--background)'}
                  fillOpacity={isGap ? (isHovered ? '0.1' : '0.05') : '1'}
                  stroke={isHovered ? 'var(--accent)' : 'currentColor'}
                  strokeOpacity={isHovered ? 0.9 : isGap ? 0.55 : 0.6}
                  strokeWidth={isHovered ? '1.6' : '1.2'}
                  strokeDasharray={isGap ? '4 3' : undefined}
                  style={{ transition: 'fill 180ms ease, stroke 180ms ease, stroke-opacity 180ms ease' }}
                />

                {stage.id === 'readiness' && (
                  <>
                    <path
                      d={`M${stage.x} 46 h54`}
                      stroke={isHovered ? 'var(--accent)' : 'currentColor'}
                      strokeOpacity="0.2"
                    />
                    <text
                      x={cx}
                      y="41"
                      textAnchor="middle"
                      fill={isHovered ? 'var(--accent)' : 'currentColor'}
                      fontFamily="var(--font-inter), sans-serif"
                      fontSize="7.5"
                      fontWeight="700"
                      letterSpacing="0.8"
                    >
                      INFRA
                    </text>
                    <g
                      stroke={isHovered ? 'var(--accent)' : 'currentColor'}
                      strokeWidth="2.4"
                      strokeLinecap="round"
                      strokeOpacity={isHovered ? 0.7 : 0.32}
                    >
                      <path d={`M${stage.x + 11} 57 h32`} />
                      <path d={`M${stage.x + 11} 66 h24`} />
                      <path d={`M${stage.x + 11} 75 h28`} />
                    </g>
                  </>
                )}

                {stage.id === 'policy-gap' && (
                  <>
                    <text
                      x={cx}
                      y="55"
                      textAnchor="middle"
                      fill={isHovered ? 'var(--accent)' : 'currentColor'}
                      fontFamily="var(--font-inter), sans-serif"
                      fontSize="8"
                      fontWeight="700"
                      letterSpacing="0.9"
                    >
                      POLICY
                    </text>
                    <text
                      x={cx}
                      y="68"
                      textAnchor="middle"
                      fill={isHovered ? 'var(--accent)' : 'currentColor'}
                      fontFamily="var(--font-inter), sans-serif"
                      fontSize="8"
                      fontWeight="700"
                      letterSpacing="0.9"
                      opacity="0.7"
                    >
                      GAP
                    </text>
                  </>
                )}

                {stage.id === 'adoption' && (
                  <>
                    <circle
                      cx={cx}
                      cy="53"
                      r="11"
                      fill="var(--background)"
                      stroke={isHovered ? 'var(--accent)' : 'currentColor'}
                      strokeOpacity={isHovered ? 0.85 : 0.35}
                      strokeWidth="1.2"
                    />
                    <path
                      className={styles.trace}
                      d={`M${cx - 5} 53 l3.5 3.5 l7 -7.5`}
                      fill="none"
                      stroke={isHovered ? 'var(--accent)' : 'currentColor'}
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      pathLength="1"
                    />
                    <text
                      x={cx}
                      y="77"
                      textAnchor="middle"
                      fill={isHovered ? 'var(--accent)' : 'currentColor'}
                      fontFamily="var(--font-inter), sans-serif"
                      fontSize="7.5"
                      fontWeight="700"
                      letterSpacing="0.8"
                    >
                      TRUST
                    </text>
                  </>
                )}

                <text
                  x={cx}
                  y="105"
                  textAnchor="middle"
                  fill={isHovered ? 'var(--accent)' : 'currentColor'}
                  fontFamily="var(--font-inter), sans-serif"
                  fontSize="9"
                  fontWeight={isHovered ? '600' : '400'}
                  style={{ transition: 'fill 180ms ease' }}
                >
                  {stage.label}
                </text>
              </g>
            );
          })}
        </svg>
      </figure>
    );
  }

  if (reportId === 'sierra-leone-fintech-ecosystem') {
    const anyHovered = hoveredNode !== null;
    return (
      <figure
        className="flex w-full max-w-[300px] flex-col text-foreground/70 cursor-default select-none"
        onPointerLeave={(e) => {
          if (e.pointerType === 'mouse') setHoveredNode(null);
        }}
      >
        <figcaption className="text-xs font-semibold tracking-[-0.01em]">
          Inside the fintech ecosystem
        </figcaption>
        <svg
          className="mt-2 w-full"
          viewBox="0 0 220 134"
          role="img"
          aria-label="Concept diagram: mobile money, banks, startups and regulators connect through shared payment rails. This is not a scored assessment."
        >
          {/* Outer subtle halo around the payment rails hub */}
          <circle
            cx="110"
            cy="67"
            r="27"
            fill="none"
            stroke={anyHovered ? 'var(--accent)' : 'currentColor'}
            strokeOpacity={anyHovered ? 0.35 : 0.16}
            strokeWidth="1"
            strokeDasharray="2 3"
            style={{ transition: 'stroke 180ms ease, stroke-opacity 180ms ease' }}
          />

          {/* Four ecosystem actor nodes and connecting rails */}
          <g fontFamily="var(--font-inter), sans-serif" fontSize="8.5">
            {FINTECH_NODES.map((node) => {
              const isHovered = hoveredNode === node.id;
              const isDimmed = anyHovered && !isHovered;
              return (
                <g
                  key={node.id}
                  onPointerEnter={(e) => {
                    if (e.pointerType === 'mouse') setHoveredNode(node.id);
                  }}
                  onPointerLeave={(e) => {
                    if (e.pointerType === 'mouse') {
                      setHoveredNode((cur) => (cur === node.id ? null : cur));
                    }
                  }}
                  style={{
                    opacity: isDimmed ? 0.25 : 1,
                    transition: 'opacity 180ms cubic-bezier(0.23, 1, 0.32, 1)',
                  }}
                >
                  <path
                    className={styles.trace}
                    d={node.path}
                    fill="none"
                    stroke={isHovered ? 'var(--accent)' : 'currentColor'}
                    strokeOpacity={isHovered ? 0.95 : 0.45}
                    strokeWidth={isHovered ? '1.8' : '1.2'}
                    pathLength="1"
                    style={{ transition: 'stroke 180ms ease, stroke-opacity 180ms ease, stroke-width 180ms ease' }}
                  />
                  <rect
                    x={node.x}
                    y={node.y}
                    width="72"
                    height="28"
                    rx="3"
                    fill="var(--background)"
                    stroke={isHovered ? 'var(--accent)' : 'currentColor'}
                    strokeOpacity={isHovered ? 0.9 : 0.45}
                    strokeWidth={isHovered ? '1.6' : '1.2'}
                    style={{ transition: 'stroke 180ms ease, stroke-opacity 180ms ease' }}
                  />
                  <text
                    x={node.x + 36}
                    y={node.y + 17}
                    textAnchor="middle"
                    fill={isHovered ? 'var(--accent)' : 'currentColor'}
                    fontWeight={isHovered ? '600' : '400'}
                    style={{ transition: 'fill 180ms ease' }}
                  >
                    {node.id}
                  </text>
                  <circle
                    cx={node.dotX}
                    cy={node.dotY}
                    r={isHovered ? '3.4' : '2.6'}
                    fill="var(--background)"
                    stroke={isHovered ? 'var(--accent)' : 'currentColor'}
                    strokeWidth={isHovered ? '1.6' : '1.2'}
                    style={{ transition: 'stroke 180ms ease' }}
                  />
                </g>
              );
            })}
          </g>

          {/* Central payment rails hub */}
          <g
            style={{
              transform: anyHovered ? 'scale(1.04)' : 'scale(1)',
              transformOrigin: '110px 67px',
              transition: 'transform 200ms cubic-bezier(0.23, 1, 0.32, 1)',
            }}
          >
            <circle
              cx="110"
              cy="67"
              r="20"
              fill="var(--background)"
              stroke={anyHovered ? 'var(--accent)' : 'currentColor'}
              strokeOpacity={anyHovered ? 0.9 : 0.6}
              strokeWidth="1.2"
              style={{ transition: 'stroke 180ms ease, stroke-opacity 180ms ease' }}
            />
            <circle
              cx="110"
              cy="67"
              r="15"
              fill={anyHovered ? 'var(--accent)' : 'currentColor'}
              fillOpacity={anyHovered ? '0.12' : '0.07'}
              style={{ transition: 'fill 180ms ease, fill-opacity 180ms ease' }}
            />
            <text
              x="110"
              y="70"
              textAnchor="middle"
              fill={anyHovered ? 'var(--accent)' : 'currentColor'}
              fontFamily="var(--font-inter), sans-serif"
              fontSize="7.5"
              fontWeight="700"
              letterSpacing="0.9"
              style={{ transition: 'fill 180ms ease' }}
            >
              RAILS
            </text>
          </g>
        </svg>
      </figure>
    );
  }

  return null;
}
