import type { CSSProperties } from 'react';

/**
 * Props for an element that should reveal on scroll. Spread onto any element:
 * `<Card {...reveal(120)} />`. `data-reveal` is picked up by MotionRoot's
 * observer; the delay staggers siblings.
 */
export function reveal(delayMs = 0, options?: { y?: number; scale?: number }) {
  const style: CSSProperties & Record<string, string | number> = {};
  if (delayMs) style['--reveal-delay'] = `${delayMs}ms`;
  if (options?.y !== undefined) style['--reveal-y'] = `${options.y}px`;
  if (options?.scale !== undefined) style['--reveal-scale'] = String(options.scale);

  return { 'data-reveal': true, style } as const;
}

/** Merges a reveal with styles the element already carries. */
export function revealWith(
  existing: CSSProperties,
  delayMs = 0,
  options?: { y?: number; scale?: number },
) {
  const base = reveal(delayMs, options);
  return { 'data-reveal': true as const, style: { ...existing, ...base.style } };
}
