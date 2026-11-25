/**
 * Mobile-first breakpoints. Everything is authored at 390px and stays fluid
 * from there up — the layout never pins itself to a column width, so there is
 * no dead zone where a 500px or 700px window shows a narrow strip.
 *
 * Tested at 320 · 375 · 390 · 424 · 480 · 600 · 700 · 767 · 768 · 1024 · 1280 · 1440.
 */
export const media = {
  /** Large phone: the single column gets room to breathe. */
  sm: '@media (min-width: 480px)',
  /** Phone landscape / small tablet: stacked blocks pair up. */
  ms: '@media (min-width: 600px)',
  /** Tablet: two columns, expanded navigation. */
  md: '@media (min-width: 768px)',
  /** Desktop: editorial multi-column compositions, the services table. */
  lg: '@media (min-width: 1024px)',
  xl: '@media (min-width: 1280px)',
} as const;

/**
 * Page container: centred, with the shared gutter. The gutter grows per
 * breakpoint via --gutter, so bleeds stay aligned at every width.
 */
export const container = `
  width: 100%;
  max-width: 1280px;
  margin-inline: auto;
  padding-inline: var(--gutter);
`;

/**
 * A reading column for the focused order screens, which have no desktop
 * artboard. Applied from 600px so they never stretch to a full tablet width.
 */
export const focusedColumn = `
  width: 100%;
  max-width: 560px;
  margin-inline: auto;
`;
