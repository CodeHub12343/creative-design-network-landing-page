'use client';

import { Fragment } from 'react';
import Link from 'next/link';
import styled from 'styled-components';

import { ArrowRight } from '@/components/brand/NetworkLoop';
import { reveal, revealWith } from '@/components/motion/reveal';
import { placeholder, site } from '@/config/site';
import { media } from '@/styles/media';
import { Eyebrow, Glow, hoverCard, Section, SectionTitle } from '@/styles/primitives';

/**
 * 06 — Our process. A zigzag path on the phone; from tablet up the five steps
 * straighten into a row under coloured rules, as the desktop artboard has it.
 * 07 — Why CDN, as four accented tiles.
 */

const Wrap = styled(Section)`
  padding-top: ${({ theme }) => theme.sectionSpace};
  overflow: hidden;
`;

const Steps = styled.ol`
  position: relative;
  margin-top: 22px;

  /* From 600px the steps pair, with the fifth spanning; desktop runs all five across. */
  ${media.ms} {
    margin-top: 40px;
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 20px;
  }

  ${media.lg} {
    grid-template-columns: repeat(5, minmax(0, 1fr));
    gap: 28px;
  }
`;

const Step = styled.li<{ $right: boolean; $border: string; $wash: string; $accent: string }>`
  display: flex;
  align-items: center;
  gap: 12px;
  box-sizing: border-box;
  border: 1px solid ${({ $border }) => $border};
  background: ${({ $wash }) => $wash};

  ${({ theme, $right }) =>
    $right
      ? `
        margin: 0 ${theme.bleed} 0 46px;
        padding: 13px ${theme.gutter} 14px 16px;
        border-radius: 18px 0 0 18px;
        border-right: 0;
        flex-direction: row-reverse;
        text-align: right;
      `
      : `
        margin: 0 46px 0 ${theme.bleed};
        padding: 13px 16px 14px ${theme.gutter};
        border-radius: 0 18px 18px 0;
        border-left: 0;
      `}

  ${media.ms} {
    margin: 0;
    padding: 0;
    border: 0;
    border-top: 3px solid ${({ $accent }) => $accent};
    border-radius: 2px;
    background: transparent;
    flex-direction: column;
    align-items: flex-start;
    text-align: left;
    gap: 0;

    &:last-of-type {
      grid-column: span 2;
    }
  }

  ${media.lg} {
    &:last-of-type {
      grid-column: auto;
    }
  }
`;

const StepNumber = styled.span<{ $color: string }>`
  flex-shrink: 0;
  font-family: ${({ theme }) => theme.font.display};
  font-size: 34px;
  font-weight: 700;
  line-height: 1;
  letter-spacing: -0.03em;
  color: ${({ $color }) => $color};
  opacity: 0.85;

  ${media.ms} {
    margin-top: 16px;
    font-family: ${({ theme }) => theme.font.body};
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 0.14em;
    color: ${({ theme }) => theme.color.faint};
    opacity: 1;
  }
`;

const StepTitle = styled.h3`
  font-family: ${({ theme }) => theme.font.display};
  font-weight: 500;
  font-size: 18px;
  line-height: 1.18;
  letter-spacing: -0.015em;
`;

const StepBody = styled.p`
  margin-top: 5px;
  font-size: 12.5px;
  line-height: 1.5;
  color: ${({ theme }) => theme.color.body};
`;

const StepMeta = styled.p`
  margin-top: 6px;
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.12em;
  color: ${({ theme }) => theme.color.faint};
`;

const Connector = styled.li`
  display: block;

  svg {
    display: block;
    width: 100%;
    height: 20px;
  }

  ${media.ms} {
    display: none;
  }
`;

const WhyGrid = styled.div`
  margin-top: 14px;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;

  ${media.ms} {
    margin-top: 24px;
    gap: 16px;
  }

  ${media.lg} {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
`;

const WhyTile = styled.div<{ $border: string; $wash: string }>`
  padding: 13px 14px;
  border-radius: ${({ theme }) => theme.radius.control};
  border: 1px solid ${({ $border }) => $border};
  background: ${({ $wash }) => $wash};

  ${hoverCard};
`;

const WhyRule = styled.span<{ $color: string }>`
  display: block;
  width: 22px;
  height: 3px;
  border-radius: 2px;
  background: ${({ $color }) => $color};
`;

const WhyTitle = styled.p`
  margin-top: 10px;
  font-family: ${({ theme }) => theme.font.display};
  font-size: 15.5px;
  font-weight: 500;
  line-height: 1.2;
  color: ${({ theme }) => theme.color.text};
`;

const WhyBody = styled.p`
  margin-top: 6px;
  font-size: 11.5px;
  line-height: 1.45;
  color: ${({ theme }) => theme.color.muted};
`;

const CtaLink = styled(Link)`
  margin-top: 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 52px;
  padding: 0 20px;
  border-radius: ${({ theme }) => theme.radius.control};
  background: ${({ theme }) => theme.color.cyan};
  color: ${({ theme }) => theme.color.onCyan};
  font-size: 15px;
  font-weight: 600;

  &:hover {
    color: ${({ theme }) => theme.color.onCyan};
  }

  ${media.md} {
    margin-top: 28px;
    max-width: 320px;
    min-height: 58px;
  }
`;

const steps = [
  {
    title: 'Share your vision',
    body: 'Tell us what you are building and who it is for. A paragraph is enough.',
    meta: 'YOU · 5 MINUTES',
    color: '#22D3EE',
    border: 'rgba(34,211,238,0.32)',
    wash: 'rgba(34,211,238,0.06)',
  },
  {
    title: 'Choose a service, or ask for a quote',
    body: 'A package with a known price, or a scope that needs assessing.',
    meta: 'YOU · SAME VISIT',
    color: '#3B82F6',
    border: 'rgba(59,130,246,0.34)',
    wash: 'rgba(59,130,246,0.07)',
  },
  {
    title: 'We review your requirements',
    body: 'A written scope comes back: deliverables, dates, final price.',
    meta: null,
    color: '#8B5CF6',
    border: 'rgba(139,92,246,0.34)',
    wash: 'rgba(139,92,246,0.07)',
  },
  {
    title: 'Development and creative execution',
    body: 'Design and build run together, progress on a shared link.',
    meta: 'CDN · PER THE SCHEDULE',
    color: '#FF8A3D',
    border: 'rgba(255,138,61,0.34)',
    wash: 'rgba(255,138,61,0.07)',
  },
  {
    title: 'Review, refinement, delivery',
    body: 'Agreed revisions, device testing, then handover.',
    meta: 'TOGETHER · UNTIL IT IS RIGHT',
    color: '#FFC24B',
    border: 'rgba(255,194,75,0.34)',
    wash: 'rgba(255,194,75,0.07)',
  },
];

const why = [
  {
    title: 'Design and code, one team',
    body: 'No handover gap between picture and product.',
    color: '#22D3EE',
    border: 'rgba(34,211,238,0.24)',
    wash: 'rgba(34,211,238,0.08)',
  },
  {
    title: 'Mobile decided first',
    body: 'Where your visitors actually arrive.',
    color: '#8B5CF6',
    border: 'rgba(139,92,246,0.24)',
    wash: 'rgba(139,92,246,0.08)',
  },
  {
    title: 'Prices you can read',
    body: 'Packages and turnarounds up front.',
    color: '#FFC24B',
    border: 'rgba(255,194,75,0.24)',
    wash: 'rgba(255,194,75,0.08)',
  },
  {
    title: 'Built to hand over',
    body: 'Documented work you can keep developing.',
    color: '#FF8A3D',
    border: 'rgba(255,138,61,0.24)',
    wash: 'rgba(255,138,61,0.08)',
  },
];

export function Process() {
  const reviewMeta = `CDN · WITHIN ${placeholder(site.responseWindow, '[RESPONSE WINDOW]')}`.toUpperCase();

  return (
    <Wrap id="process">
      <Glow $color="rgba(139,92,246,0.16)" $size={420} $top="300px" $left="-200px" aria-hidden="true" />
      <Glow $color="rgba(34,211,238,0.12)" $size={400} $bottom="-180px" $right="-170px" aria-hidden="true" />

      <div {...revealWith({ position: 'relative' })}>
        <Eyebrow $color="#C4B5FD">
          <span>06</span>
          <span data-rule aria-hidden="true" />
          <span>HOW IT WORKS</span>
        </Eyebrow>
        <SectionTitle $size={32} style={{ marginTop: 14, lineHeight: 1.04 }}>
          Idea to delivery,
          <br />
          in five moves.
        </SectionTitle>
      </div>

      <Steps>
        {steps.map((step, index) => {
          const right = index % 2 === 1;
          return (
            <Fragment key={step.title}>
              <Step
                $right={right}
                $border={step.border}
                $wash={step.wash}
                $accent={step.color}
                {...reveal(index * 60)}
              >
                <StepNumber $color={step.color} aria-hidden="true">
                  {String(index + 1).padStart(2, '0')}
                </StepNumber>
                <div style={{ minWidth: 0 }}>
                  <StepTitle>{step.title}</StepTitle>
                  <StepBody>{step.body}</StepBody>
                  <StepMeta>{step.meta ?? reviewMeta}</StepMeta>
                </div>
              </Step>
              {index < steps.length - 1 && (
                <Connector aria-hidden="true">
                  <svg viewBox="0 0 350 20" preserveAspectRatio="none">
                    <path
                      d={right ? 'M300 0 C300 12, 60 8, 60 20' : 'M60 0 C60 12, 300 8, 300 20'}
                      fill="none"
                      stroke="rgba(244,247,251,0.18)"
                      strokeWidth={1.4}
                      strokeDasharray="3 4"
                      strokeLinecap="round"
                      vectorEffect="non-scaling-stroke"
                    />
                  </svg>
                </Connector>
              )}
            </Fragment>
          );
        })}
      </Steps>

      <section style={{ position: 'relative', marginTop: 20, paddingTop: 18, borderTop: '1px solid rgba(244,247,251,0.10)' }}>
        <Eyebrow>
          <span>07</span>
          <span data-rule aria-hidden="true" />
          <span>WHY CDN</span>
        </Eyebrow>

        <WhyGrid>
          {why.map((item, index) => (
            <WhyTile key={item.title} $border={item.border} $wash={item.wash} {...reveal(index * 80)}>
              <WhyRule $color={item.color} aria-hidden="true" />
              <WhyTitle>{item.title}</WhyTitle>
              <WhyBody>{item.body}</WhyBody>
            </WhyTile>
          ))}
        </WhyGrid>

        <CtaLink href="/order" {...reveal()}>
          Start a project
          <ArrowRight color="#04121A" />
        </CtaLink>
      </section>
    </Wrap>
  );
}
