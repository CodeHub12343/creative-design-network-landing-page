'use client';

import styled, { css } from 'styled-components';

import { container, media } from './media';

/**
 * The page column. Fluid at every width: the artboards are drawn at 390px but
 * the layout grows with the viewport rather than sitting in a fixed column,
 * so there is no strip-in-the-middle between phone and tablet sizes.
 * Sections cap their own measure through `container`.
 */
export const Shell = styled.div`
  width: 100%;
  margin: 0 auto;
  position: relative;
  overflow-x: clip;
`;

/** A screen section with the artboard's 20px gutters, widening from tablet up. */
export const Section = styled.section`
  position: relative;
  padding: 0 ${({ theme }) => theme.gutter};

  ${media.md} {
    ${container};
  }
`;

/** Centres full-bleed band content on wide screens without breaking the bleed. */
export const Contain = styled.div`
  position: relative;

  ${media.md} {
    ${container};
    padding-inline: 0;
  }
`;

/** Full-bleed section: children manage their own padding. */
export const BleedSection = styled.section`
  position: relative;
  overflow: hidden;
`;

/** The soft radial fields used behind every screen. Decorative only. */
export const Glow = styled.span<{
  $color: string;
  $size?: number;
  $top?: string;
  $bottom?: string;
  $left?: string;
  $right?: string;
}>`
  position: absolute;
  width: ${({ $size = 420 }) => `${$size}px`};
  height: ${({ $size = 420 }) => `${$size}px`};
  border-radius: 50%;
  background: radial-gradient(circle, ${({ $color }) => $color} 0%, rgba(5, 7, 13, 0) 70%);
  pointer-events: none;
  z-index: 0;
  ${({ $top }) => $top && `top: ${$top};`}
  ${({ $bottom }) => $bottom && `bottom: ${$bottom};`}
  ${({ $left }) => $left && `left: ${$left};`}
  ${({ $right }) => $right && `right: ${$right};`}
`;

/** 10.5px / 0.16em caps label. */
export const Label = styled.p<{ $color?: string }>`
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: 0.16em;
  color: ${({ theme, $color }) => $color ?? theme.color.cyanText};
`;

/** Numbered section eyebrow: "02 — ABOUT CDN" with the hairline between. */
export const Eyebrow = styled(Label)`
  display: flex;
  align-items: center;
  gap: 10px;

  span[data-rule] {
    height: 1px;
    width: 26px;
    background: currentColor;
    opacity: 0.5;
  }
`;

export const SectionTitle = styled.h2<{ $size?: number }>`
  font-family: ${({ theme }) => theme.font.display};
  font-weight: 600;
  font-size: ${({ $size = 30 }) => `${$size}px`};
  line-height: 1.06;
  letter-spacing: -0.03em;
  color: ${({ theme }) => theme.color.text};

  ${media.md} {
    font-size: clamp(${({ $size = 30 }) => `${$size}px`}, 3.6vw, 44px);
  }
`;

export const Body = styled.p<{ $measure?: number; $size?: number }>`
  font-size: ${({ $size = 14 }) => `${$size}px`};
  line-height: 1.6;
  color: ${({ theme }) => theme.color.body};
  ${({ $measure }) => $measure && `max-width: ${$measure}px;`}
`;

/**
 * Hover state for the revealed cards. Deliberately no transform: the scroll
 * reveal owns `transform` on these elements, so a hover translate would be
 * overridden by the reveal's end state. Border, wash and a lifted shadow read
 * as motion without fighting it.
 */
export const hoverCard = css`
  transition: border-color ${({ theme }) => theme.motion.hover},
    box-shadow ${({ theme }) => theme.motion.hover},
    background-color ${({ theme }) => theme.motion.hover};

  &:hover {
    border-color: rgba(244, 247, 251, 0.34);
    box-shadow: 0 22px 48px -28px rgba(34, 211, 238, 0.5);
  }
`;

const actionBase = css`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  min-height: ${({ theme }) => theme.touch.cta};
  padding: 0 20px;
  border-radius: ${({ theme }) => theme.radius.control};
  font-size: 15px;
  font-weight: 600;
  letter-spacing: -0.01em;
  transition: transform ${({ theme }) => theme.motion.hover},
    box-shadow ${({ theme }) => theme.motion.hover},
    filter ${({ theme }) => theme.motion.micro},
    border-color ${({ theme }) => theme.motion.hover};

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 16px 32px -20px rgba(34, 211, 238, 0.65);
  }

  &:active {
    transform: scale(0.98);
    filter: brightness(0.94);
  }
`;

/** Cyan primary action. */
export const PrimaryAction = styled.a`
  ${actionBase};
  background: ${({ theme }) => theme.color.cyan};
  color: ${({ theme }) => theme.color.onCyan};

  &:hover {
    color: ${({ theme }) => theme.color.onCyan};
  }
`;

/** Ember action — reserved for ordering. */
export const OrderAction = styled.a`
  ${actionBase};
  background: ${({ theme }) => theme.color.ember};
  color: ${({ theme }) => theme.color.onEmber};

  &:hover {
    color: ${({ theme }) => theme.color.onEmber};
  }
`;

export const GhostAction = styled.a`
  ${actionBase};
  border: 1px solid ${({ theme }) => theme.color.lineStrong};
  color: ${({ theme }) => theme.color.text};

  &:hover {
    color: ${({ theme }) => theme.color.text};
    border-color: ${({ theme }) => theme.color.cyanText};
  }
`;

export const PrimaryButton = styled.button`
  ${actionBase};
  justify-content: center;
  border: 0;
  background: ${({ theme }) => theme.color.cyan};
  color: ${({ theme }) => theme.color.onCyan};
  cursor: pointer;
`;

/** A tappable pill — the shared base for filters, extras and option groups. */
export const Pill = styled.button<{ $on?: boolean; $accent?: string; $onColor?: string }>`
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: ${({ theme }) => theme.touch.min};
  padding: 0 15px;
  border-radius: ${({ theme }) => theme.radius.pill};
  font-size: 12.5px;
  cursor: pointer;
  transition: border-color ${({ theme }) => theme.motion.micro},
    background ${({ theme }) => theme.motion.micro}, color ${({ theme }) => theme.motion.micro},
    transform ${({ theme }) => theme.motion.micro};

  &:hover {
    transform: translateY(-1px);
  }

  &:active {
    transform: scale(0.97);
  }

  ${({ theme, $on, $accent = theme.color.cyan, $onColor = theme.color.cyanText }) =>
    $on
      ? css`
          border: 1px solid ${$accent};
          background: ${$accent}24;
          color: ${$onColor};
          font-weight: 600;
        `
      : css`
          border: 1px solid ${theme.color.lineStrong};
          background: transparent;
          color: ${theme.color.body};
          font-weight: 500;
        `}
`;

/** Horizontal snap rail that bleeds past both gutters. */
export const Rail = styled.ul`
  margin-inline: ${({ theme }) => theme.bleed};
  padding: 0 ${({ theme }) => theme.gutter} 6px;
  display: flex;
  gap: 12px;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }

  > li {
    flex: 0 0 auto;
    scroll-snap-align: start;
  }
`;

export const Card = styled.div`
  border: 1px solid ${({ theme }) => theme.color.lineStrong};
  border-radius: ${({ theme }) => theme.radius.card};
  background: ${({ theme }) => theme.color.navy};
  ${hoverCard};
`;

export const Field = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
  flex: 1 1 0;
`;

export const FieldLabel = styled.label`
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.14em;
  color: ${({ theme }) => theme.color.muted};
`;

const inputBase = css`
  width: 100%;
  min-height: 50px;
  padding: 0 13px;
  border: 1px solid ${({ theme }) => theme.color.lineStrong};
  border-radius: ${({ theme }) => theme.radius.control};
  background: ${({ theme }) => theme.color.navy};
  color: ${({ theme }) => theme.color.text};
  font-size: 14px;
`;

export const Input = styled.input`
  ${inputBase};
`;

export const Select = styled.select`
  ${inputBase};
  padding: 0 12px;
  font-size: 13.5px;
`;

export const Textarea = styled.textarea`
  ${inputBase};
  min-height: auto;
  padding: 12px 13px;
  line-height: 1.5;
  resize: vertical;
`;

export const Hint = styled.p`
  font-size: 11.5px;
  line-height: 1.55;
  color: ${({ theme }) => theme.color.faint};
`;

export const VisuallyHidden = styled.span`
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
`;
