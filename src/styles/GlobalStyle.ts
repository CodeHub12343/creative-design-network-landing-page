'use client';

import { createGlobalStyle } from 'styled-components';

export const GlobalStyle = createGlobalStyle`
  *, *::before, *::after { box-sizing: border-box; }

  /*
   * One gutter for the whole site. Every full-bleed element offsets by
   * calc(var(--gutter) * -1), so bleeds stay aligned at every width instead of
   * being pinned to the phone's 20px.
   *
   * --section-space is the single vertical rhythm between landing sections.
   * Sections set padding-block from it rather than inventing their own numbers.
   *
   * --block-space is the smaller rhythm *inside* a screen — the gap between the
   * groups of a form or an order step, where a full section gap would be absurd.
   */
  :root {
    --gutter: 20px;
    --section-space: 64px;
    --block-space: 24px;
    --reveal-distance: 20px;
  }

  @media (min-width: 480px) {
    :root { --gutter: 24px; }
  }

  @media (min-width: 600px) {
    :root { --gutter: 28px; --section-space: 80px; --block-space: 28px; }
  }

  @media (min-width: 768px) {
    :root {
      --gutter: clamp(32px, 5vw, 56px);
      --section-space: clamp(96px, 9vw, 128px);
      --block-space: 34px;
      --reveal-distance: 28px;
    }
  }

  @media (min-width: 1280px) {
    :root { --gutter: 80px; --section-space: 144px; }
  }

  html {
    -webkit-text-size-adjust: 100%;
    scroll-behavior: smooth;
  }

  body {
    margin: 0;
    background: ${({ theme }) => theme.color.ink};
    color: ${({ theme }) => theme.color.text};
    font-family: ${({ theme }) => theme.font.body};
    -webkit-font-smoothing: antialiased;
    overflow-x: hidden;
  }

  h1, h2, h3, h4, p, ul, ol, dl, dd, figure, blockquote { margin: 0; }
  ul, ol { padding: 0; list-style: none; }

  a {
    color: ${({ theme }) => theme.color.cyanText};
    text-decoration: none;
    transition: color ${({ theme }) => theme.motion.micro};
  }
  a:hover { color: ${({ theme }) => theme.color.violetText}; }

  button { font-family: inherit; }

  /* Focus is a 2px cyan ring at 2px offset on every control, never removed. */
  :focus-visible {
    outline: 2px solid ${({ theme }) => theme.color.cyanText};
    outline-offset: 2px;
  }

  input, select, textarea {
    font-family: inherit;
    transition: border-color ${({ theme }) => theme.motion.micro},
      background ${({ theme }) => theme.motion.micro};
  }
  input:focus, select:focus, textarea:focus {
    border-color: ${({ theme }) => theme.color.cyan};
  }
  input::placeholder, textarea::placeholder { color: ${({ theme }) => theme.color.faint}; }

  svg { display: block; }

  /*
   * Scroll reveal. The markup ships visible, so without JavaScript nothing is
   * hidden; the inline bootstrap in the document head adds .js-motion before
   * first paint, which is what arms the hidden state (no flash of content).
   */
  html.js-motion [data-reveal] {
    opacity: 0;
    transform: translate3d(0, var(--reveal-y, var(--reveal-distance)), 0)
      scale(var(--reveal-scale, 1));
    /*
     * This rule outranks anything a styled component declares, so the hover
     * properties of a revealed card have to be transitioned from here too —
     * otherwise a card's hover state would snap instead of easing.
     */
    transition: opacity 620ms ${({ theme }) => theme.motion.ease},
      transform 620ms ${({ theme }) => theme.motion.ease},
      border-color ${({ theme }) => theme.motion.hover},
      box-shadow ${({ theme }) => theme.motion.hover},
      background-color ${({ theme }) => theme.motion.hover};
    transition-delay: var(--reveal-delay, 0ms), var(--reveal-delay, 0ms), 0ms, 0ms, 0ms;
  }

  html.js-motion [data-reveal][data-shown='true'] {
    opacity: 1;
    transform: none;
  }

  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
      scroll-behavior: auto !important;
    }

    html { scroll-behavior: auto; }

    html.js-motion [data-reveal] {
      opacity: 1 !important;
      transform: none !important;
    }
  }
`;
