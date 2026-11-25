'use client';

/**
 * The small glyphs every screen shares.
 *
 * The large infinity device used to be drawn here as an animated SVG; the hero
 * now uses the painted artwork at `public/brand/infinity-loop.webp` instead.
 * The vector of the same curve still exists — `Mark` draws it from
 * `loop-geometry.ts` for the wordmark and the watermarks.
 */

/** The small arrow used on every action. */
export function ArrowRight({ color = 'currentColor', width = 16 }: { color?: string; width?: number }) {
  return (
    <svg width={width} height={(width / 16) * 12} viewBox="0 0 16 12" aria-hidden="true">
      <path
        d="M1 6h13M9.5 1.5L14 6l-4.5 4.5"
        stroke={color}
        strokeWidth={1.8}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ArrowLeft({ color = 'currentColor', width = 16 }: { color?: string; width?: number }) {
  return (
    <svg width={width} height={(width / 16) * 12} viewBox="0 0 16 12" aria-hidden="true">
      <path
        d="M15 6H2M6.5 1.5L2 6l4.5 4.5"
        stroke={color}
        strokeWidth={1.8}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Tick({ color = '#22D3EE', width = 16 }: { color?: string; width?: number }) {
  return (
    <svg width={width} height={width} viewBox="0 0 16 16" aria-hidden="true">
      <path
        d="M2.5 8.5l3.5 3.5L14 4"
        stroke={color}
        strokeWidth={2.2}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
