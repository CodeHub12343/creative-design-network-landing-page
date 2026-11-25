'use client';

import { useState } from 'react';
import Link from 'next/link';
import styled, { css, keyframes } from 'styled-components';

import { Tick } from '@/components/brand/NetworkLoop';
import { placeholder, site } from '@/config/site';
import { focusedColumn, media } from '@/styles/media';
import { Glow } from '@/styles/primitives';

/**
 * Order confirmation — reached only after the backend has stored and
 * acknowledged the order.
 *
 * This screen is an arrival, so it animates on mount rather than on scroll:
 * the tick lands, then the reference, then the three steps in turn.
 */

const rise = keyframes`
  from { opacity: 0; transform: translate3d(0, 14px, 0); }
  to { opacity: 1; transform: none; }
`;

const land = keyframes`
  0% { opacity: 0; transform: scale(0.7); }
  60% { transform: scale(1.06); }
  100% { opacity: 1; transform: scale(1); }
`;

const enter = (delay: number) => css`
  animation: ${rise} 520ms ${({ theme }) => theme.motion.ease} ${delay}ms both;
`;

const Wrap = styled.div`
  position: relative;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  padding: 32px ${({ theme }) => theme.gutter} 24px;
  overflow: hidden;

  ${media.ms} {
    ${focusedColumn};
    padding-top: 64px;
  }
`;

const Badge = styled.div`
  animation: ${land} 560ms ${({ theme }) => theme.motion.ease} both;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 58px;
  height: 58px;
  border-radius: 50%;
  border: 1px solid ${({ theme }) => theme.color.cyan};
  background: rgba(34, 211, 238, 0.12);
`;

const Title = styled.h1`
  ${enter(140)};
  position: relative;
  margin-top: 20px;
  font-family: ${({ theme }) => theme.font.display};
  font-weight: 600;
  font-size: 31px;
  line-height: 1.08;
  letter-spacing: -0.025em;
`;

const Reference = styled.div`
  ${enter(280)};
  position: relative;
  margin-top: ${({ theme }) => theme.blockSpace};
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 16px;
  border: 1px solid ${({ theme }) => theme.color.lineStrong};
  border-radius: 16px;
  background: ${({ theme }) => theme.color.navy};
`;

const CopyButton = styled.button`
  min-height: 44px;
  padding: 0 14px;
  border: 1px solid rgba(244, 247, 251, 0.2);
  border-radius: ${({ theme }) => theme.radius.pill};
  background: transparent;
  color: ${({ theme }) => theme.color.body};
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
  transition: border-color ${({ theme }) => theme.motion.micro},
    background ${({ theme }) => theme.motion.micro};

  &:hover {
    border-color: ${({ theme }) => theme.color.cyan};
    background: rgba(34, 211, 238, 0.08);
  }
`;

const Steps = styled.ol`
  position: relative;
  margin-top: ${({ theme }) => theme.blockSpace};

  li[data-spine] {
    animation: ${rise} 620ms ${({ theme }) => theme.motion.ease} 380ms both;
    position: absolute;
    left: 11px;
    top: 24px;
    bottom: 24px;
    width: 1px;
    background: linear-gradient(to bottom, #22d3ee, #8b5cf6, #ff8a3d);
  }

  li[data-step] {
    animation: ${rise} 520ms ${({ theme }) => theme.motion.ease} both;
    animation-delay: calc(420ms + var(--row, 0) * 110ms);
    display: flex;
    gap: 14px;
    padding-bottom: 18px;
  }

  li[data-step]:last-of-type {
    padding-bottom: 0;
  }

  span[data-node] {
    flex-shrink: 0;
    width: 23px;
    height: 23px;
    border-radius: 50%;
    background: ${({ theme }) => theme.color.ink};
  }

  p[data-title] {
    font-size: 14px;
    font-weight: 600;
  }

  p[data-body] {
    margin-top: 4px;
    font-size: 12.5px;
    line-height: 1.55;
    color: ${({ theme }) => theme.color.muted};
  }
`;

const Actions = styled.div`
  ${enter(780)};
  display: flex;
  gap: 10px;
`;

const Action = styled(Link)<{ $primary?: boolean }>`
  flex-grow: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 52px;
  border-radius: ${({ theme }) => theme.radius.control};
  font-size: 14.5px;
  font-weight: 600;
  transition: transform ${({ theme }) => theme.motion.hover},
    box-shadow ${({ theme }) => theme.motion.hover},
    border-color ${({ theme }) => theme.motion.hover};

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 16px 32px -20px rgba(34, 211, 238, 0.7);
  }

  &:active {
    transform: scale(0.985);
  }

  ${({ theme, $primary }) =>
    $primary
      ? `background: ${theme.color.cyan}; color: ${theme.color.onCyan};`
      : `border: 1px solid ${theme.color.lineStrong}; color: ${theme.color.text};`}

  &:hover {
    color: ${({ theme, $primary }) => ($primary ? theme.color.onCyan : theme.color.text)};
  }
`;

export function OrderConfirmation({
  reference,
  notificationPending,
}: {
  reference: string | null;
  notificationPending?: boolean;
}) {
  const [copied, setCopied] = useState(false);
  const shown = reference ?? 'CDN-0000-0000';

  const steps = [
    {
      title: 'We read the brief',
      body: `Within ${placeholder(site.responseWindow, '[RESPONSE WINDOW]')} on working days.`,
      color: '#22D3EE',
    },
    {
      title: 'You get a written scope',
      body: 'Confirmed deliverables, dates and final price — nothing is charged before you approve it.',
      color: '#8B5CF6',
    },
    {
      title: 'Work starts',
      body: 'You track progress on a shared link until delivery.',
      color: '#FF8A3D',
    },
  ];

  return (
    <Wrap>
      <Glow $color="rgba(34,211,238,0.22)" $size={400} $top="-120px" $left="calc(50% - 200px)" aria-hidden="true" />

      <Badge>
        <Tick width={24} />
      </Badge>

      <Title>Order received.</Title>
      <p style={{ position: 'relative', marginTop: 12, fontSize: 14.5, lineHeight: 1.6, color: '#B6C2D4' }}>
        {notificationPending
          ? 'Your order is recorded against the reference below. The studio alert did not go out, so quote this reference if you do not hear back.'
          : 'It went straight to the studio. You will hear from a person, not an autoresponder.'}
      </p>

      <Reference>
        <div>
          <p style={{ fontSize: 10.5, fontWeight: 600, letterSpacing: '0.14em', color: '#7FE9FF' }}>
            YOUR REFERENCE
          </p>
          <p
            style={{
              marginTop: 6,
              fontFamily: "'Space Grotesk', Inter, sans-serif",
              fontSize: 21,
              fontWeight: 500,
              letterSpacing: '0.01em',
            }}
          >
            {shown}
          </p>
        </div>
        <CopyButton
          type="button"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(shown);
              setCopied(true);
            } catch {
              setCopied(false);
            }
          }}
        >
          {copied ? 'Copied' : 'Copy'}
        </CopyButton>
      </Reference>

      <div style={{ position: 'relative', marginTop: 'var(--block-space)' }}>
        <h2 style={{ fontSize: 10.5, fontWeight: 600, letterSpacing: '0.16em', color: '#FFC24B' }}>
          WHAT HAPPENS NEXT
        </h2>
        <Steps>
          <li data-spine aria-hidden="true" />
          {steps.map((step, index) => (
            <li key={step.title} data-step style={{ ['--row' as string]: index }}>
              <span data-node aria-hidden="true" style={{ border: `1px solid ${step.color}` }} />
              <div>
                <p data-title>{step.title}</p>
                <p data-body>{step.body}</p>
              </div>
            </li>
          ))}
        </Steps>
      </div>

      <div style={{ flexGrow: 1, minHeight: 20 }} />

      <p style={{ position: 'relative', marginBottom: 14, fontSize: 11.5, lineHeight: 1.6, color: '#6E7C92' }}>
        This screen appears only after the order has been stored and given a reference. A failed
        submission shows an error and keeps your answers in the form.
      </p>
      <Actions>
        <Action href="/work">See our work</Action>
        <Action href="/" $primary>
          Back home
        </Action>
      </Actions>
    </Wrap>
  );
}
