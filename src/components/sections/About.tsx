'use client';

import Link from 'next/link';
import styled from 'styled-components';

import { INNER_SQUEEZE, loopPath } from '@/components/brand/loop-geometry';
import { ArrowRight } from '@/components/brand/NetworkLoop';
import { reveal, revealWith } from '@/components/motion/reveal';
import { media } from '@/styles/media';
import { Body, Eyebrow, Glow, hoverCard, Label, Section, SectionTitle } from '@/styles/primitives';

/**
 * 02 — About.
 * Phone: offset panels that run off alternate screen edges.
 * Tablet and up: the statement sits beside the heading and the three moves
 * level into an even row — the offsets are a phone device, not a wide one.
 */

const Wrap = styled(Section)`
  padding-top: ${({ theme }) => theme.sectionSpace};
  overflow: hidden;

  ${media.md} {
    padding-block: ${({ theme }) => theme.sectionSpace};
    overflow: visible;
  }
`;

const TopRow = styled.div`
  ${media.md} {
    display: flex;
    flex-wrap: wrap;
    gap: 28px;
    align-items: center;
  }

  ${media.lg} {
    gap: 40px;
  }
`;

const Intro = styled.div`
  position: relative;

  ${media.md} {
    flex: 999 1 320px;
    min-width: 0;
  }

  ${media.lg} {
    flex-basis: 420px;
  }
`;

const Statement = styled.div`
  position: relative;
  margin: 22px ${({ theme }) => theme.bleed} 0;
  padding: 26px ${({ theme }) => theme.gutter};
  overflow: hidden;
  border-top: 1px solid rgba(139, 92, 246, 0.3);
  border-bottom: 1px solid rgba(139, 92, 246, 0.3);
  background: linear-gradient(160deg, rgba(139, 92, 246, 0.14) 0%, rgba(5, 7, 13, 0) 70%);

  ${media.md} {
    flex: 1 1 290px;
    min-width: 0;
    margin: 0;
    padding: 26px 28px;
    border: 1px solid rgba(139, 92, 246, 0.3);
    border-radius: 22px;
  }

  ${media.lg} {
    flex-basis: 360px;
    padding: 30px 32px;
  }
`;

const Moves = styled.div`
  position: relative;
  margin-top: 24px;

  ${media.md} {
    margin-top: 48px;
  }
`;

const MoveGrid = styled.div`
  /* Large phones pair them with the third spanning; desktop runs all three across. */
  ${media.ms} {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 16px;

    > div:last-child {
      grid-column: span 2;
    }
  }

  ${media.lg} {
    grid-template-columns: repeat(3, minmax(0, 1fr));

    > div:last-child {
      grid-column: auto;
    }
  }
`;

const Watermark = styled.svg`
  position: absolute;
  right: -70px;
  top: -24px;
  opacity: 0.16;
`;

const StatementLines = styled.p`
  position: relative;
  margin-top: 14px;
  font-family: ${({ theme }) => theme.font.display};
  font-weight: 500;
  font-size: 27px;
  line-height: 1.14;
  letter-spacing: -0.028em;

  span {
    display: block;
  }

  span[data-muted] {
    color: ${({ theme }) => theme.color.muted};
  }

  span[data-accent] {
    color: ${({ theme }) => theme.color.cyan};
  }
`;

const Panel = styled.div<{ $side: 'left' | 'inset' | 'right'; $accent: string; $ghost: string }>`
  position: relative;
  overflow: hidden;
  padding: 15px 16px 16px;
  border: 1px solid ${({ $accent }) => $accent};
  background: ${({ $ghost }) => $ghost};

  ${({ theme, $side }) => {
    if ($side === 'left') {
      return `
        margin: 0 56px 0 ${theme.bleed};
        padding-left: ${theme.gutter};
        border-radius: 0 18px 18px 0;
        border-left: 0;
      `;
    }
    if ($side === 'right') {
      return `
        margin: 12px ${theme.bleed} 0 16px;
        padding-right: ${theme.gutter};
        border-radius: 18px 0 0 18px;
        border-right: 0;
      `;
    }
    return `
      margin: 12px 20px 0 36px;
      border-radius: 18px;
    `;
  }}

  /* The edge-bleed is a phone device; from 600px up they become equal cards. */
  ${media.ms} {
    margin: 0;
    padding: 22px;
    border: 1px solid ${({ $accent }) => $accent};
    border-radius: 18px;
  }

  ${hoverCard};
`;

const GhostNumber = styled.span`
  position: absolute;
  right: 8px;
  bottom: -14px;
  font-family: ${({ theme }) => theme.font.display};
  font-size: 62px;
  font-weight: 700;
  line-height: 1;
`;

const Rule = styled.span<{ $color: string }>`
  display: block;
  width: 26px;
  height: 3px;
  border-radius: 2px;
  background: ${({ $color }) => $color};
`;

const PanelTitle = styled.h3`
  position: relative;
  margin-top: 12px;
  font-family: ${({ theme }) => theme.font.display};
  font-weight: 500;
  font-size: 20px;
  letter-spacing: -0.015em;
`;

const PanelBody = styled.p`
  position: relative;
  margin-top: 6px;
  max-width: 220px;
  font-size: 12.5px;
  line-height: 1.5;
  color: ${({ theme }) => theme.color.body};

  ${media.ms} {
    max-width: none;
    font-size: 13.5px;
    line-height: 1.6;
  }
`;

const Close = styled.div`
  position: relative;
  margin-top: 22px;
  padding-top: 18px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  border-top: 1px solid ${({ theme }) => theme.color.line};
`;

const CloseLink = styled(Link)`
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 44px;
  flex-shrink: 0;
  font-size: 13px;
  font-weight: 600;
`;

const moves = [
  {
    id: '01',
    side: 'left' as const,
    title: 'Vision',
    body: 'Your idea, market and constraints, interrogated until the thing to build is obvious.',
    accent: '#22D3EE',
    border: 'rgba(34,211,238,0.3)',
    wash: 'rgba(34,211,238,0.06)',
    ghost: 'rgba(34,211,238,0.14)',
  },
  {
    id: '02',
    side: 'inset' as const,
    title: 'Creative direction',
    body: 'Identity, type, colour and motion settled as one system — not decorated afterwards.',
    accent: '#8B5CF6',
    border: 'rgba(139,92,246,0.32)',
    wash: 'rgba(139,92,246,0.07)',
    ghost: 'rgba(139,92,246,0.18)',
  },
  {
    id: '03',
    side: 'right' as const,
    title: 'Engineering',
    body: 'Built, tested on real devices, shipped. Fast, accessible and yours to maintain.',
    accent: '#FF8A3D',
    border: 'rgba(255,138,61,0.32)',
    wash: 'rgba(255,138,61,0.07)',
    ghost: 'rgba(255,138,61,0.16)',
  },
];

export function About() {
  return (
    <Wrap id="about">
      <Glow $color="rgba(34,211,238,0.14)" $size={420} $top="260px" $left="-210px" aria-hidden="true" />

      <TopRow>
        <Intro {...reveal()}>
        <Eyebrow>
          <span>02</span>
          <span data-rule aria-hidden="true" />
          <span>ABOUT CDN</span>
        </Eyebrow>

        <SectionTitle $size={33} style={{ marginTop: 14, lineHeight: 1.04 }}>
          A network,
          <br />
          by design.
        </SectionTitle>

        <Body $measure={290} style={{ marginTop: 12 }}>
          Ideas rarely fail for lack of vision. They fail in the gap between the vision and the thing
          people can open, use and pay for.
        </Body>
        </Intro>

      <Statement {...reveal(140)}>
        <Watermark width="300" height="125" viewBox="0 0 480 200" aria-hidden="true">
          <path d={loopPath()} fill="none" stroke="#8B5CF6" strokeWidth={9} strokeLinecap="round" />
          <path
            d={loopPath(INNER_SQUEEZE[0], INNER_SQUEEZE[1])}
            fill="none"
            stroke="#8B5CF6"
            strokeWidth={4}
            strokeLinecap="round"
            opacity={0.8}
          />
        </Watermark>
        <Label as="p" $color="#C4B5FD" style={{ position: 'relative', fontSize: 10, letterSpacing: '0.18em' }}>
          THE STUDIO PRINCIPLE
        </Label>
        <StatementLines>
          <span data-muted>God gives</span>
          <span data-muted>the vision.</span>
          <span>We build the</span>
          <span data-accent>connections.</span>
        </StatementLines>
      </Statement>
      </TopRow>

      <Moves>
        <Label as="p" $color="#FFC24B" {...revealWith({ marginBottom: 14 })}>
          ONE STUDIO, THREE MOVES
        </Label>

        <MoveGrid>
          {moves.map((move, index) => (
            <Panel
              key={move.id}
              $side={move.side}
              $accent={move.border}
              $ghost={move.wash}
              {...reveal(index * 90)}
            >
              <GhostNumber aria-hidden="true" style={{ color: move.ghost }}>
                {move.id}
              </GhostNumber>
              <Rule $color={move.accent} aria-hidden="true" />
              <PanelTitle>{move.title}</PanelTitle>
              <PanelBody>{move.body}</PanelBody>
            </Panel>
          ))}
        </MoveGrid>
      </Moves>

      <Close {...reveal()}>
        <p style={{ maxWidth: 210, fontSize: 12, lineHeight: 1.5, color: '#8595AD' }}>
          A working studio, not a marketplace of strangers. You talk to the people building it.
        </p>
        <CloseLink href="/#process">
          How it runs
          <ArrowRight color="#7FE9FF" />
        </CloseLink>
      </Close>
    </Wrap>
  );
}
