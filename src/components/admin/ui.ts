'use client';

import styled, { css } from 'styled-components';

import type { OrderStatus } from '@/lib/order-types';
import { media } from '@/styles/media';
import { Section } from '@/styles/primitives';

/**
 * The portal's shared parts. Same tokens, type scale and 44px touch targets as
 * the public site — this is the same product seen from the other side, not a
 * second design language.
 */

export const Wrap = styled(Section)`
  padding-block: 24px 72px;

  ${media.md} {
    padding-block: 32px 96px;
  }
`;

export const PageTitle = styled.h1`
  font-family: ${({ theme }) => theme.font.display};
  font-weight: 600;
  font-size: 28px;
  line-height: 1.08;
  letter-spacing: -0.03em;

  ${media.md} {
    font-size: 34px;
  }
`;

export const Panel = styled.article`
  margin-top: 12px;
  padding: 16px 18px;
  border: 1px solid ${({ theme }) => theme.color.lineStrong};
  border-radius: ${({ theme }) => theme.radius.card};
  background: ${({ theme }) => theme.color.navy};
`;

export const PanelHead = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 10px 14px;
  align-items: baseline;
  justify-content: space-between;
`;

export const Reference = styled.p`
  font-family: ${({ theme }) => theme.font.display};
  font-size: 18px;
  font-weight: 600;
  letter-spacing: 0.01em;
`;

export const Amount = styled.p`
  font-family: ${({ theme }) => theme.font.display};
  font-size: 20px;
  font-weight: 600;
  color: ${({ theme }) => theme.color.cyanText};
`;

export const SubLine = styled.p`
  margin-top: 4px;
  font-size: 11.5px;
  line-height: 1.5;
  color: ${({ theme }) => theme.color.muted};
`;

export const Meta = styled.dl`
  margin-top: 14px;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;

  ${media.md} {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }

  dt {
    font-size: 9.5px;
    font-weight: 600;
    letter-spacing: 0.12em;
    color: ${({ theme }) => theme.color.faint};
  }

  dd {
    margin-top: 4px;
    font-size: 12.5px;
    line-height: 1.45;
    color: ${({ theme }) => theme.color.body};
    word-break: break-word;
  }
`;

export const Divider = styled.hr`
  margin-top: 14px;
  border: 0;
  border-top: 1px solid ${({ theme }) => theme.color.lineSoft};
`;

export const GroupLabel = styled.p`
  margin-top: 14px;
  font-size: 9.5px;
  font-weight: 600;
  letter-spacing: 0.14em;
  color: ${({ theme }) => theme.color.faint};
`;

export const Brief = styled.p`
  margin-top: 10px;
  font-size: 13px;
  line-height: 1.6;
  color: ${({ theme }) => theme.color.body};
  white-space: pre-line;
`;

export const Row = styled.div`
  margin-top: 10px;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: flex-end;
`;

/** A small secondary action — never the only way to do something important. */
export const MiniButton = styled.button<{ $tone?: 'default' | 'warn' }>`
  min-height: 44px;
  padding: 0 14px;
  border-radius: ${({ theme }) => theme.radius.pill};
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  background: transparent;
  transition: border-color ${({ theme }) => theme.motion.micro},
    color ${({ theme }) => theme.motion.micro};

  ${({ theme, $tone = 'default' }) =>
    $tone === 'warn'
      ? css`
          border: 1px solid rgba(255, 138, 61, 0.45);
          color: ${theme.color.emberText};
        `
      : css`
          border: 1px solid ${theme.color.lineStrong};
          color: ${theme.color.text};
        `}

  &:hover:not(:disabled) {
    border-color: ${({ theme }) => theme.color.cyanText};
  }

  &:disabled {
    opacity: 0.5;
    cursor: default;
  }
`;

export const Notice = styled.div<{ $tone: 'error' | 'info' | 'warn' }>`
  margin-top: 16px;
  padding: 12px 14px;
  border-radius: ${({ theme }) => theme.radius.control};
  font-size: 12.5px;
  line-height: 1.55;

  ${({ theme, $tone }) => {
    if ($tone === 'error') {
      return css`
        border: 1px solid rgba(255, 138, 61, 0.5);
        background: rgba(255, 138, 61, 0.09);
        color: ${theme.color.emberText};
      `;
    }
    if ($tone === 'warn') {
      return css`
        border: 1px solid rgba(255, 194, 75, 0.4);
        background: rgba(255, 194, 75, 0.07);
        color: ${theme.color.goldText};
      `;
    }
    return css`
      border: 1px solid ${theme.color.lineStrong};
      color: ${theme.color.muted};
    `;
  }}
`;

export const StatGrid = styled.div`
  margin-top: 16px;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;

  ${media.ms} {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  ${media.lg} {
    grid-template-columns: repeat(5, minmax(0, 1fr));
  }
`;

export const StatTile = styled.div`
  padding: 14px 15px;
  border: 1px solid ${({ theme }) => theme.color.lineStrong};
  border-radius: ${({ theme }) => theme.radius.control};
  background: ${({ theme }) => theme.color.navy};

  p[data-k] {
    font-size: 9.5px;
    font-weight: 600;
    letter-spacing: 0.12em;
    color: ${({ theme }) => theme.color.faint};
  }

  p[data-v] {
    margin-top: 8px;
    font-family: ${({ theme }) => theme.font.display};
    font-size: 26px;
    font-weight: 600;
    letter-spacing: -0.02em;
    color: ${({ theme }) => theme.color.text};
  }

  p[data-n] {
    margin-top: 4px;
    font-size: 11px;
    line-height: 1.45;
    color: ${({ theme }) => theme.color.muted};
  }
`;

/** Each status has one colour, used identically everywhere in the portal. */
export const STATUS_TONE: Record<OrderStatus, { accent: string; text: string }> = {
  received: { accent: '#22D3EE', text: '#7FE9FF' },
  quoting: { accent: '#FFC24B', text: '#FFD98A' },
  confirmed: { accent: '#3B82F6', text: '#93C5FD' },
  in_progress: { accent: '#8B5CF6', text: '#C4B5FD' },
  delivered: { accent: '#FF8A3D', text: '#FFB375' },
  cancelled: { accent: 'rgba(244,247,251,0.24)', text: '#8595AD' },
};

export const STATUS_LABEL: Record<OrderStatus, string> = {
  received: 'Received',
  quoting: 'Quoting',
  confirmed: 'Confirmed',
  in_progress: 'In progress',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

export const StatusTag = styled.span<{ $status: OrderStatus }>`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 11px;
  border-radius: ${({ theme }) => theme.radius.pill};
  font-size: 9.5px;
  font-weight: 600;
  letter-spacing: 0.12em;
  border: 1px solid ${({ $status }) => STATUS_TONE[$status].accent};
  color: ${({ $status }) => STATUS_TONE[$status].text};
  background: ${({ $status }) => `${STATUS_TONE[$status].accent}1F`};
`;

export const StatusRow = styled.div`
  margin-top: 12px;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
`;

export const StatusButton = styled.button<{ $on: boolean; $status: OrderStatus }>`
  min-height: 44px;
  padding: 0 14px;
  border-radius: ${({ theme }) => theme.radius.pill};
  font-size: 12px;
  cursor: pointer;
  transition: border-color ${({ theme }) => theme.motion.micro},
    background ${({ theme }) => theme.motion.micro};

  ${({ theme, $on, $status }) =>
    $on
      ? css`
          border: 1px solid ${STATUS_TONE[$status].accent};
          background: ${STATUS_TONE[$status].accent}29;
          color: ${STATUS_TONE[$status].text};
          font-weight: 600;
        `
      : css`
          border: 1px solid ${theme.color.lineStrong};
          background: transparent;
          color: ${theme.color.body};
          font-weight: 500;
        `}

  &:disabled {
    opacity: 0.55;
    cursor: default;
  }
`;

/** Progress through the delivery stages, or through the payment schedule. */
export const Track = styled.div`
  margin-top: 10px;
  height: 6px;
  border-radius: 999px;
  background: ${({ theme }) => theme.color.fill};
  overflow: hidden;
`;

export const TrackFill = styled.span<{ $percent: number; $color?: string }>`
  display: block;
  height: 100%;
  width: ${({ $percent }) => `${Math.max(0, Math.min(100, $percent))}%`};
  border-radius: 999px;
  background: ${({ theme, $color }) => $color ?? theme.color.cyan};
  transition: width ${({ theme }) => theme.motion.hover};
`;

export const CheckList = styled.div`
  margin-top: 10px;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
`;

export const Check = styled.button<{ $done: boolean }>`
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 44px;
  padding: 0 13px;
  border-radius: ${({ theme }) => theme.radius.pill};
  font-size: 12px;
  cursor: pointer;
  text-align: left;

  ${({ theme, $done }) =>
    $done
      ? css`
          border: 1px solid ${theme.color.cyan};
          background: rgba(34, 211, 238, 0.14);
          color: ${theme.color.cyanText};
          font-weight: 600;
        `
      : css`
          border: 1px solid ${theme.color.lineStrong};
          background: transparent;
          color: ${theme.color.body};
          font-weight: 500;
        `}

  span[data-box] {
    width: 14px;
    height: 14px;
    flex: 0 0 auto;
    border-radius: 4px;
    border: 1px solid currentColor;
    position: relative;
  }

  span[data-box]::after {
    content: '';
    position: absolute;
    inset: 3px;
    border-radius: 2px;
    background: ${({ $done }) => ($done ? 'currentColor' : 'transparent')};
  }

  &:disabled {
    opacity: 0.55;
    cursor: default;
  }
`;

export const Schedule = styled.ul`
  margin-top: 10px;
  display: flex;
  flex-direction: column;
  gap: 8px;

  li {
    display: flex;
    flex-wrap: wrap;
    gap: 8px 12px;
    align-items: center;
    justify-content: space-between;
    padding: 10px 12px;
    border: 1px solid ${({ theme }) => theme.color.lineSoft};
    border-radius: ${({ theme }) => theme.radius.chip};
  }

  span[data-label] {
    font-size: 12.5px;
    font-weight: 600;
    color: ${({ theme }) => theme.color.text};
  }

  span[data-due] {
    display: block;
    margin-top: 2px;
    font-size: 11px;
    font-weight: 400;
    color: ${({ theme }) => theme.color.faint};
  }

  span[data-amount] {
    font-family: ${({ theme }) => theme.font.display};
    font-size: 15px;
    font-weight: 600;
    color: ${({ theme }) => theme.color.text};
  }
`;

export const Notes = styled.ul`
  margin-top: 10px;
  display: flex;
  flex-direction: column;
  gap: 8px;

  li {
    padding-left: 12px;
    border-left: 2px solid ${({ theme }) => theme.color.lineStrong};
  }

  time {
    display: block;
    font-size: 10px;
    font-weight: 600;
    letter-spacing: 0.1em;
    color: ${({ theme }) => theme.color.faint};
  }

  p {
    margin-top: 4px;
    font-size: 12.5px;
    line-height: 1.55;
    color: ${({ theme }) => theme.color.body};
    white-space: pre-line;
  }
`;

export const Empty = styled.div`
  margin-top: 16px;
  padding: 28px 20px;
  border: 1px dashed ${({ theme }) => theme.color.lineStrong};
  border-radius: ${({ theme }) => theme.radius.card};
  text-align: center;

  p[data-t] {
    font-family: ${({ theme }) => theme.font.display};
    font-size: 17px;
    font-weight: 600;
    color: ${({ theme }) => theme.color.text};
  }

  p[data-b] {
    margin-top: 8px;
    font-size: 12.5px;
    line-height: 1.6;
    color: ${({ theme }) => theme.color.muted};
  }
`;

/** A created Stripe Checkout link, shown until it is used or expires. */
export const PayLink = styled.div`
  flex: 1 1 100%;
  margin-top: 8px;
  padding: 10px 12px;
  border: 1px dashed ${({ theme }) => theme.color.lineStrong};
  border-radius: ${({ theme }) => theme.radius.chip};

  a {
    display: block;
    font-size: 12px;
    line-height: 1.5;
    color: ${({ theme }) => theme.color.cyanText};
    word-break: break-all;
  }

  span[data-meta] {
    display: block;
    margin-top: 6px;
    font-size: 11px;
    line-height: 1.5;
    color: ${({ theme }) => theme.color.faint};
  }
`;
