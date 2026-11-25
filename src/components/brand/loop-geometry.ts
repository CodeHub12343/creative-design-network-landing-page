/**
 * The one piece of geometry behind every appearance of the brand device: the
 * hero graphic, the wordmark, and the watermarks behind the work band and the
 * final CTA. Defining it once as cubic segments — rather than as a `d` string
 * per component — means the nodes can be *computed* on the curve instead of
 * eyeballed, and the inner ring is the same curve squeezed toward the crossing.
 *
 * Drawn in a 480 × 200 box (the reference art's 2.4 : 1). The lobes are wide
 * teardrops, not circles: they leave the crossing at a shallow angle, run a
 * long diagonal out, then sweep round a broad vertical end. That shallow exit
 * is what makes the centre read as a long X rather than a pinched knot.
 */

/** x0, y0, c1x, c1y, c2x, c2y, x1, y1 */
export type Segment = readonly [number, number, number, number, number, number, number, number];

export const VIEW_WIDTH = 480;
export const VIEW_HEIGHT = 200;
export const CENTRE: readonly [number, number] = [240, 100];

/**
 * Eight cubics, starting at the crossing: out over the top of the left lobe,
 * round its vertex, back underneath to the crossing, then the right lobe.
 * Drawn in this order the stroke is continuous and the two strands cross.
 */
export const LOOP: readonly Segment[] = [
  // Left lobe: crossing → top → vertex → bottom → crossing
  [240, 100, 212, 90, 180, 17, 128, 17],
  [128, 17, 74, 17, 22, 50, 22, 100],
  [22, 100, 22, 150, 74, 183, 128, 183],
  [128, 183, 180, 183, 212, 110, 240, 100],
  // Right lobe, mirrored about x = 240
  [240, 100, 268, 90, 300, 17, 352, 17],
  [352, 17, 406, 17, 458, 50, 458, 100],
  [458, 100, 458, 150, 406, 183, 352, 183],
  [352, 183, 300, 183, 268, 110, 240, 100],
];

/**
 * Squeezes a segment toward the crossing. The inner ring is tighter vertically
 * than horizontally — matching the reference, where the inner line hugs the
 * outer one along the lobe ends but sits well inside it top and bottom.
 */
function squeeze(segment: Segment, sx: number, sy: number): Segment {
  const [cx, cy] = CENTRE;
  const out = segment.map((value, index) =>
    index % 2 === 0 ? cx + (value - cx) * sx : cy + (value - cy) * sy,
  );
  return out as unknown as Segment;
}

/** The `d` attribute for the loop, optionally squeezed toward the crossing. */
export function loopPath(sx = 1, sy = sx): string {
  const segments = sx === 1 && sy === 1 ? LOOP : LOOP.map((segment) => squeeze(segment, sx, sy));
  const [x0, y0] = segments[0];
  const body = segments
    .map(
      ([, , c1x, c1y, c2x, c2y, x1, y1]) =>
        `C${round(c1x)} ${round(c1y)}, ${round(c2x)} ${round(c2y)}, ${round(x1)} ${round(y1)}`,
    )
    .join(' ');
  return `M${round(x0)} ${round(y0)} ${body} Z`;
}

/** The inner ring's squeeze, kept here so every component draws the same one. */
export const INNER_SQUEEZE: readonly [number, number] = [0.84, 0.72];

function round(value: number) {
  return Math.round(value * 10) / 10;
}

/** A point on one cubic segment, at 0 ≤ t ≤ 1. */
export function pointOn(segment: Segment, t: number, sx = 1, sy = sx): { x: number; y: number } {
  const [x0, y0, c1x, c1y, c2x, c2y, x1, y1] =
    sx === 1 && sy === 1 ? segment : squeeze(segment, sx, sy);
  const u = 1 - t;
  const a = u * u * u;
  const b = 3 * u * u * t;
  const c = 3 * u * t * t;
  const d = t * t * t;
  return {
    x: a * x0 + b * c1x + c * c2x + d * x1,
    y: a * y0 + b * c1y + c * c2y + d * y1,
  };
}

/**
 * The outer ramp: deep blue through the violet–magenta crossing into red. The
 * reference keeps the bold outer ring saturated and dark-edged, which is what
 * makes the thinner inner ring read as the highlight.
 */
export const OUTER_STOPS: readonly { at: number; color: string }[] = [
  { at: 0, color: '#1D6BFF' },
  { at: 0.3, color: '#2B7BFF' },
  { at: 0.44, color: '#7C4DFF' },
  { at: 0.5, color: '#C026D3' },
  { at: 0.56, color: '#FF2D6F' },
  { at: 0.7, color: '#FF4A1C' },
  { at: 1, color: '#FF3B0A' },
];

/** The inner ramp is the lighter, warmer twin: cyan → magenta → amber. */
export const INNER_STOPS: readonly { at: number; color: string }[] = [
  { at: 0, color: '#22D3EE' },
  { at: 0.34, color: '#2ACBF2' },
  { at: 0.46, color: '#9A7BF5' },
  { at: 0.52, color: '#E879F9' },
  { at: 0.62, color: '#FF6AC1' },
  { at: 0.78, color: '#FFA51F' },
  { at: 1, color: '#FFC24B' },
];

/** The ramp colour at an x inside the view box — used to tint each node. */
export function hueAt(x: number, stops: readonly { at: number; color: string }[] = OUTER_STOPS) {
  const ratio = clamp((x - 22) / (458 - 22));
  let lower = stops[0];
  let upper = stops[stops.length - 1];

  for (let index = 0; index < stops.length - 1; index += 1) {
    if (ratio >= stops[index].at && ratio <= stops[index + 1].at) {
      lower = stops[index];
      upper = stops[index + 1];
      break;
    }
  }

  const span = upper.at - lower.at;
  return mix(lower.color, upper.color, span === 0 ? 0 : (ratio - lower.at) / span);
}

function clamp(value: number) {
  return Math.min(1, Math.max(0, value));
}

function mix(from: string, to: string, amount: number): string {
  const a = parse(from);
  const b = parse(to);
  const channel = (index: number) => Math.round(a[index] + (b[index] - a[index]) * amount);
  return `#${[channel(0), channel(1), channel(2)]
    .map((value) => value.toString(16).padStart(2, '0'))
    .join('')}`;
}

function parse(hex: string): [number, number, number] {
  const value = parseInt(hex.slice(1), 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

export type LoopNode = { x: number; y: number; r: number; color: string; delay: number };

/**
 * Nodes sampled along a ring. Offsets are `segment index + t`, so 2.3 is 30%
 * along the third cubic. The two rings are sampled at different offsets so
 * their nodes never line up — which is what stops the device reading as a
 * plain double outline.
 */
export function ringNodes(
  squeezeX: number,
  squeezeY: number,
  offsets: readonly number[],
  radii: readonly number[],
  stops: readonly { at: number; color: string }[] = OUTER_STOPS,
): LoopNode[] {
  return offsets.map((offset, index) => {
    const segment = LOOP[Math.floor(offset) % LOOP.length];
    const point = pointOn(segment, offset % 1, squeezeX, squeezeY);
    return {
      x: round(point.x),
      y: round(point.y),
      r: radii[index % radii.length],
      color: hueAt(point.x, stops),
      delay: (index * 430) % 2800,
    };
  });
}
