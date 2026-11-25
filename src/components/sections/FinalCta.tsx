'use client';

import Link from 'next/link';
import styled from 'styled-components';

import { INNER_SQUEEZE, loopPath } from '@/components/brand/loop-geometry';
import { ArrowRight } from '@/components/brand/NetworkLoop';
import { reveal } from '@/components/motion/reveal';
import { container, media } from '@/styles/media';
import { BleedSection } from '@/styles/primitives';

/** 10 — Final conversion band, with the mark bleeding off the bottom-left. */

const Band = styled(BleedSection)`
  margin-top: ${({ theme }) => theme.sectionSpace};
  padding: clamp(36px, 8vw, 56px) ${({ theme }) => theme.gutter};
  border-top: 1px solid ${({ theme }) => theme.color.line};
  background: linear-gradient(190deg, rgba(34, 211, 238, 0.12) 0%, rgba(5, 7, 13, 0) 70%);

  ${media.md} {
    ${container};
    padding-block: clamp(56px, 7vw, 112px);
    text-align: center;
  }
`;

const Watermark = styled.svg`
  position: absolute;
  left: -60px;
  bottom: -50px;
  opacity: 0.14;
  pointer-events: none;
`;

const Kicker = styled.p`
  position: relative;
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.18em;
  color: ${({ theme }) => theme.color.muted};
`;

const Title = styled.h2`
  position: relative;
  margin-top: 12px;
  font-family: ${({ theme }) => theme.font.display};
  font-weight: 600;
  font-size: 33px;
  line-height: 1.02;
  letter-spacing: -0.032em;

  span {
    color: ${({ theme }) => theme.color.cyan};
  }

  ${media.md} {
    font-size: clamp(34px, 5vw, 64px);
    line-height: 1.02;
  }
`;

const Action = styled(Link)`
  position: relative;
  margin-top: 18px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 56px;
  padding: 0 20px;
  border-radius: ${({ theme }) => theme.radius.control};
  background: ${({ theme }) => theme.color.ember};
  color: ${({ theme }) => theme.color.onEmber};
  font-size: 15.5px;
  font-weight: 600;

  &:hover {
    color: ${({ theme }) => theme.color.onEmber};
  }

  ${media.md} {
    margin: 32px auto 0;
    max-width: 320px;
    min-height: 58px;
  }
`;

export function FinalCta() {
  return (
    <Band>
      <Watermark width="330" height="138" viewBox="0 0 480 200" aria-hidden="true">
        <path d={loopPath()} fill="none" stroke="#22D3EE" strokeWidth={9} strokeLinecap="round" />
        <path
          d={loopPath(INNER_SQUEEZE[0], INNER_SQUEEZE[1])}
          fill="none"
          stroke="#22D3EE"
          strokeWidth={4}
          strokeLinecap="round"
          opacity={0.8}
        />
      </Watermark>

      <Kicker {...reveal()}>10 · START</Kicker>
      <Title {...reveal(90)}>
        Bring the vision.
        <br />
        <span>We will build it.</span>
      </Title>
      <Action href="/order" {...reveal(180)}>
        Start your project
        <ArrowRight color="#1A0A02" />
      </Action>
    </Band>
  );
}
