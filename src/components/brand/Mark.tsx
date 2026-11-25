'use client';

import { useId } from 'react';

import {
  INNER_SQUEEZE,
  INNER_STOPS,
  OUTER_STOPS,
  VIEW_HEIGHT,
  VIEW_WIDTH,
  hueAt,
  loopPath,
  ringNodes,
} from '@/components/brand/loop-geometry';

/**
 * The infinity-network mark — the same curve as the hero device, so the
 * wordmark, the watermarks and the hero graphic are provably one shape rather
 * than three drawings that resemble each other.
 *
 * Small sizes (the header and footer wordmark) get a single clean stroke: a
 * neon bloom at 30px just smears. `glow` turns the bloom on for the large
 * watermark uses, and `mono` flattens the ramp to one colour.
 */
export function Mark({
  width = 30,
  /** Omit for decoration; pass a label when the mark is the only brand cue. */
  title,
  strokeWidth,
  nodes = true,
  /** A single colour instead of the brand ramp. */
  mono,
  opacity = 1,
  /** Draw the inner ring and the neon bloom. Defaults on from 120px up. */
  glow,
}: {
  width?: number;
  title?: string;
  strokeWidth?: number;
  nodes?: boolean;
  mono?: string;
  opacity?: number;
  glow?: boolean;
}) {
  const id = useId().replace(/:/g, '');
  const height = Math.round((width / VIEW_WIDTH) * VIEW_HEIGHT);
  const bloom = glow ?? width >= 120;
  const stroke = mono ?? `url(#mark-${id})`;
  /* Thin the line as the mark grows, so a 30px wordmark and a 320px watermark
     carry the same visual weight. */
  const line = strokeWidth ?? (width >= 240 ? 5 : width >= 120 ? 8 : 24);

  const outer = loopPath(1);
  const inner = loopPath(INNER_SQUEEZE[0], INNER_SQUEEZE[1]);
  const marks = nodes ? ringNodes(1, 1, [1.5, 3.5, 5.5, 7.5], [13], OUTER_STOPS) : [];

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
      style={{ opacity, overflow: 'visible' }}
      {...(title ? { role: 'img', 'aria-label': title } : { 'aria-hidden': true })}
    >
      <defs>
        {!mono && (
          <>
            <linearGradient id={`mark-${id}`} x1="22" y1="0" x2="458" y2="0" gradientUnits="userSpaceOnUse">
              {OUTER_STOPS.map((stop) => (
                <stop key={stop.at} offset={`${stop.at * 100}%`} stopColor={stop.color} />
              ))}
            </linearGradient>
            <linearGradient id={`markIn-${id}`} x1="22" y1="0" x2="458" y2="0" gradientUnits="userSpaceOnUse">
              {INNER_STOPS.map((stop) => (
                <stop key={stop.at} offset={`${stop.at * 100}%`} stopColor={stop.color} />
              ))}
            </linearGradient>
          </>
        )}
        {bloom && (
          <filter id={`markBloom-${id}`} x="-14%" y="-32%" width="128%" height="164%">
            <feGaussianBlur stdDeviation="9" result="haze" />
            <feGaussianBlur stdDeviation="3" result="halo" />
            <feMerge>
              <feMergeNode in="haze" />
              <feMergeNode in="halo" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        )}
      </defs>

      <g {...(bloom ? { filter: `url(#markBloom-${id})` } : {})}>
        <path d={outer} fill="none" stroke={stroke} strokeWidth={line} strokeLinecap="round" />
        {bloom && (
          <path
            d={inner}
            fill="none"
            stroke={mono ?? `url(#markIn-${id})`}
            strokeWidth={line * 0.44}
            strokeLinecap="round"
            opacity={0.9}
          />
        )}
      </g>

      {marks.map((node) => (
        <circle
          key={`${node.x}-${node.y}`}
          cx={node.x}
          cy={node.y}
          r={node.r}
          fill={mono ?? hueAt(node.x)}
        />
      ))}
    </svg>
  );
}
