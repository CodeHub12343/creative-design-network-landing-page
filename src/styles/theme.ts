// Design tokens transcribed from the canvas foundations artboard (Tokens.dc.html).
// Contrast ratios are measured against `ink` unless noted.

export const theme = {
  color: {
    // Ground
    ink: '#05070D',
    navy: '#0A1226',
    surface: '#101A30',
    raised: '#182340',

    // Signal
    cyan: '#22D3EE',
    cyanText: '#7FE9FF', // 11.8:1 on ink
    blue: '#3B82F6',
    blueText: '#93C5FD',
    violet: '#8B5CF6',
    violetText: '#C4B5FD',
    ember: '#FF8A3D',
    emberText: '#FFB375',
    gold: '#FFC24B',
    goldText: '#FFD98A',

    // Text
    text: '#F4F7FB', // 17.4:1
    body: '#B6C2D4', // 10.2:1
    muted: '#8595AD', // 5.6:1
    faint: '#6E7C92',
    dim: '#55637A',

    // On-accent text
    onCyan: '#04121A', // 11.9:1 on cyan
    onEmber: '#1A0A02',
    onGold: '#1A1203',

    // Hairlines and washes
    line: 'rgba(244,247,251,0.10)',
    lineStrong: 'rgba(244,247,251,0.18)',
    lineSoft: 'rgba(244,247,251,0.08)',
    fill: 'rgba(244,247,251,0.05)',
  },

  font: {
    display: "'Space Grotesk', Inter, system-ui, sans-serif",
    body: 'Inter, system-ui, -apple-system, sans-serif',
  },

  radius: {
    chip: '10px',
    control: '14px',
    card: '20px',
    pill: '999px',
  },

  // 4px base scale
  space: (n: number) => `${n * 4}px`,

  /** Screen gutter. Set per breakpoint as --gutter in GlobalStyle. */
  gutter: 'var(--gutter)',
  /** Offset for full-bleed elements inside a gutter. */
  bleed: 'calc(var(--gutter) * -1)',
  /** Vertical rhythm between landing sections. Set per breakpoint in GlobalStyle. */
  sectionSpace: 'var(--section-space)',
  /** The smaller rhythm between groups inside one screen (forms, order steps). */
  blockSpace: 'var(--block-space)',

  touch: {
    min: '44px',
    cta: '52px',
  },

  motion: {
    /** The one easing curve the site animates on. */
    ease: 'cubic-bezier(.22,1,.36,1)',
    micro: '180ms ease-out',
    hover: '280ms cubic-bezier(.22,1,.36,1)',
    reveal: '420ms cubic-bezier(.22,1,.36,1)',
    slow: '620ms cubic-bezier(.22,1,.36,1)',
  },

  // Mobile artboards are 390px wide; the column stays fluid up to 430px.
  shell: '430px',

  breakpoint: {
    sm: '430px',
    md: '768px',
    lg: '1024px',
    xl: '1280px',
    xxl: '1440px',
  },
} as const;

export type AppTheme = typeof theme;
