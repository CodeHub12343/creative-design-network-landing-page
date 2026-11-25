'use client';

import Image from 'next/image';
import Link from 'next/link';
import styled, { css, keyframes } from 'styled-components';

import { ArrowRight } from '@/components/brand/NetworkLoop';
import { Glow } from '@/styles/primitives';
import { container, media } from '@/styles/media';

/**
 * 01 — Hero, as the phone artboard draws it: badge, headline, lede, the two
 * full-width actions stacked, the compact network loop, then the capability
 * line. Nothing is cropped and nothing overlaps the type.
 *
 * From 768 the same blocks become a two-column grid — copy, actions and
 * capabilities on the left, the wide loop filling the right — using grid areas,
 * so the markup keeps the phone's reading order.
 *
 * The hero is above the fold, so it animates on load rather than on scroll:
 * each block rises in turn. `enter` is only ever put on wrappers, never on a
 * hoverable control — a filled animation would pin that control's transform
 * and kill its hover lift.
 */

const rise = keyframes`
  from {
    opacity: 0;
    transform: translate3d(0, 18px, 0);
  }
  to {
    opacity: 1;
    transform: none;
  }
`;

const enter = (delay: number) => css`
  animation: ${rise} 720ms ${({ theme }) => theme.motion.ease} ${delay}ms both;
`;

/** A slow, barely-there drift so the brand loop is never completely static. */
const drift = keyframes`
  0%, 100% { transform: translate3d(0, 0, 0); }
  50% { transform: translate3d(0, -7px, 0); }
`;

/** The neon reads as lit, not printed, when its brightness is never quite still. */
const glow = keyframes`
  0%, 100% { filter: brightness(1) saturate(1); }
  50% { filter: brightness(1.12) saturate(1.08); }
`;

const pulse = keyframes`
  0%, 100% { opacity: 1; box-shadow: 0 0 0 0 rgba(34, 211, 238, 0.5); }
  70% { opacity: 0.75; box-shadow: 0 0 0 7px rgba(34, 211, 238, 0); }
`;

const Wrap = styled.div`
  position: relative;
  padding: 0 ${({ theme }) => theme.gutter} 10px;
  overflow: hidden;

  ${media.md} {
    ${container};
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 44%);
    grid-template-areas:
      'copy loop'
      'foot loop'
      'caps loop';
    align-content: center;
    column-gap: 32px;
    padding-block: clamp(48px, 7vw, 104px);
    overflow: visible;
  }

  ${media.lg} {
    column-gap: 48px;
  }
`;

const Copy = styled.div`
  position: relative;
  z-index: 1;

  ${media.md} {
    grid-area: copy;
  }
`;

const Badge = styled.div`
  ${enter(60)};
  margin-top: 26px;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 13px 6px 10px;
  border: 1px solid rgba(34, 211, 238, 0.32);
  border-radius: ${({ theme }) => theme.radius.pill};
  background: rgba(34, 211, 238, 0.07);
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: 0.16em;
  color: ${({ theme }) => theme.color.cyanText};

  span[data-dot] {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: ${({ theme }) => theme.color.cyan};
    animation: ${pulse} 2600ms ease-out infinite;
  }
`;

const Display = styled.h1`
  ${enter(140)};
  margin-top: 18px;
  font-family: ${({ theme }) => theme.font.display};
  font-weight: 600;
  /* 32px at 320, the artboard's 40px from 390 up. */
  font-size: clamp(32px, 10.3vw, 40px);
  line-height: 1.02;
  letter-spacing: -0.025em;

  span {
    display: block;
  }

  span[data-muted] {
    color: ${({ theme }) => theme.color.muted};
  }

  span[data-accent] {
    color: ${({ theme }) => theme.color.cyan};
  }

  ${media.md} {
    margin-top: 24px;
    font-size: clamp(40px, 6.2vw, 76px);
    line-height: 0.98;
    letter-spacing: -0.035em;
  }
`;

const Lede = styled.p`
  ${enter(240)};
  margin-top: 16px;
  max-width: 300px;
  font-size: 14.5px;
  line-height: 1.6;
  color: ${({ theme }) => theme.color.body};

  ${media.md} {
    margin-top: 26px;
    max-width: 560px;
    font-size: clamp(15px, 1.4vw, 18px);
  }
`;

const Actions = styled.div`
  ${enter(340)};
  position: relative;
  z-index: 1;
  margin-top: 24px;
  display: flex;
  flex-direction: column;
  gap: 10px;

  ${media.md} {
    grid-area: foot;
    margin-top: 32px;
    flex-direction: row;
    flex-wrap: wrap;
    gap: 12px;
  }
`;

const Action = styled(Link)<{ $variant: 'primary' | 'ghost' }>`
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 52px;
  padding: 0 20px;
  border-radius: ${({ theme }) => theme.radius.control};
  font-size: 15px;
  font-weight: 600;
  letter-spacing: -0.01em;
  transition: transform ${({ theme }) => theme.motion.hover},
    box-shadow ${({ theme }) => theme.motion.hover},
    border-color ${({ theme }) => theme.motion.hover};

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 16px 32px -20px rgba(34, 211, 238, 0.7);
  }

  &:active {
    transform: scale(0.98);
  }

  ${({ theme, $variant }) =>
    $variant === 'primary'
      ? `background: ${theme.color.cyan}; color: ${theme.color.onCyan};`
      : `border: 1px solid rgba(244,247,251,0.22); color: ${theme.color.text};`}

  &:hover {
    color: ${({ theme, $variant }) => ($variant === 'primary' ? theme.color.onCyan : theme.color.text)};
  }

  ${media.md} {
    flex: 0 0 auto;
    gap: 14px;
    min-height: 56px;
    padding: 0 26px;
    font-size: 16px;
  }
`;

/**
 * Centred, in the flow, sized to the column — never cropped at the edge.
 *
 * The artwork is a raster with its black backdrop baked out into alpha, so it
 * sits over the hero's violet and cyan glows instead of punching a rectangle
 * through them. It still moves: a slow drift, and a brightness that breathes
 * so the neon reads as lit rather than printed.
 */
const LoopHolder = styled.div`
  ${enter(300)};
  position: relative;
  z-index: 0;
  margin-top: 26px;
  display: flex;
  justify-content: center;
  /* Without this the flex default stretches the raster out of shape; the SVG
     used to survive it because preserveAspectRatio held the drawing square. */
  align-items: center;

  img {
    animation: ${drift} 9s ease-in-out 1.2s infinite,
      ${glow} 6s ease-in-out infinite;
    width: min(100%, 340px);
    height: auto;
  }

  ${media.md} {
    grid-area: loop;
    margin-top: 0;

    img {
      width: 100%;
      max-width: 470px;
    }
  }

  ${media.lg} {
    img {
      max-width: 520px;
    }
  }
`;

const Capabilities = styled.ul`
  ${enter(440)};
  position: relative;
  z-index: 1;
  margin-top: 22px;
  padding-top: 14px;
  border-top: 1px solid ${({ theme }) => theme.color.line};
  display: flex;
  flex-wrap: wrap;
  gap: 6px 8px;

  li {
    font-size: 11px;
    font-weight: 500;
    letter-spacing: 0.1em;
    color: ${({ theme }) => theme.color.muted};
  }

  li[data-slash] {
    color: #3a4557;
  }

  ${media.md} {
    grid-area: caps;
    margin-top: 28px;
    padding-top: 18px;
  }
`;

const capabilities = ['WEBSITES', 'BRAND', 'PRODUCT UI', 'MOTION', 'ENGINEERING'];

export function Hero() {
  return (
    <Wrap>
      <Glow $color="rgba(34,211,238,0.20)" $size={420} $top="-160px" $left="-120px" aria-hidden="true" />
      <Glow $color="rgba(139,92,246,0.18)" $size={440} $bottom="-180px" $right="-140px" aria-hidden="true" />

      <Copy>
        <Badge>
          <span data-dot aria-hidden="true" />
          CREATIVE TECHNOLOGY STUDIO
        </Badge>

        <Display>
          <span data-muted>God gives the vision.</span>
          <span>We build the</span>
          <span data-accent>connections.</span>
        </Display>

        <Lede>
          Creative Design Networks designs and engineers websites, brands and digital products — then
          ships them. One studio from first sketch to live build.
        </Lede>
      </Copy>

      <Actions>
        <Action href="/services" $variant="primary">
          Explore our services
          <ArrowRight color="#04121A" />
        </Action>
        <Action href="/order" $variant="ghost">
          Start a project
          <ArrowRight color="#F4F7FB" />
        </Action>
      </Actions>

      <LoopHolder>
        <Image
          src="/brand/infinity-loop.webp"
          alt="Two connected loops crossing in the middle — the Creative Design Networks infinity mark"
          width={1085}
          height={444}
          priority
          sizes="(min-width: 1024px) 520px, (min-width: 768px) 470px, 340px"
        />
      </LoopHolder>

      <Capabilities aria-label="What we do">
        {capabilities.map((capability, index) => (
          <li key={capability}>
            {capability}
            {index < capabilities.length - 1 && (
              <span aria-hidden="true" style={{ marginLeft: 8, color: '#3A4557' }}>
                /
              </span>
            )}
          </li>
        ))}
      </Capabilities>
    </Wrap>
  );
}
