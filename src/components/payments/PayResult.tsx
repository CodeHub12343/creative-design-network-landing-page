'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import styled, { keyframes } from 'styled-components';

import { Tick } from '@/components/brand/NetworkLoop';
import { site } from '@/config/site';
import { focusedColumn, media } from '@/styles/media';
import { Glow, GhostAction } from '@/styles/primitives';

/**
 * Where Stripe sends the customer back to.
 *
 * The careful part is what this screen does NOT say. Landing here means
 * Stripe accepted the payment, not that the studio has recorded it — that
 * happens when Stripe's signed webhook arrives, which is usually instant but
 * is a separate event. So the page reports what is actually known and never
 * shows a receipt it cannot vouch for.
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

const Wrap = styled.div`
  position: relative;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 48px ${({ theme }) => theme.gutter};
  overflow: hidden;

  ${media.ms} {
    ${focusedColumn};
  }
`;

const Badge = styled.span<{ $ok: boolean }>`
  position: relative;
  z-index: 1;
  width: 62px;
  height: 62px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  animation: ${land} 560ms ${({ theme }) => theme.motion.ease} both;

  ${({ theme, $ok }) =>
    $ok
      ? `border: 1px solid ${theme.color.cyan}; background: rgba(34,211,238,0.14);`
      : `border: 1px solid ${theme.color.lineStrong}; background: ${theme.color.fill};`}

  span[data-x] {
    font-family: ${({ theme }) => theme.font.display};
    font-size: 26px;
    font-weight: 500;
    color: ${({ theme }) => theme.color.muted};
  }
`;

const Title = styled.h1`
  position: relative;
  z-index: 1;
  margin-top: 22px;
  font-family: ${({ theme }) => theme.font.display};
  font-weight: 600;
  font-size: 30px;
  line-height: 1.08;
  letter-spacing: -0.03em;
  animation: ${rise} 520ms ${({ theme }) => theme.motion.ease} 140ms both;

  ${media.md} {
    font-size: 36px;
  }
`;

const Body = styled.p`
  position: relative;
  z-index: 1;
  margin-top: 14px;
  font-size: 14px;
  line-height: 1.65;
  color: ${({ theme }) => theme.color.body};
  animation: ${rise} 520ms ${({ theme }) => theme.motion.ease} 220ms both;
`;

const RefLine = styled.p`
  position: relative;
  z-index: 1;
  margin-top: 18px;
  padding: 12px 14px;
  border: 1px solid ${({ theme }) => theme.color.lineStrong};
  border-radius: ${({ theme }) => theme.radius.control};
  font-size: 12px;
  color: ${({ theme }) => theme.color.muted};
  animation: ${rise} 520ms ${({ theme }) => theme.motion.ease} 300ms both;

  strong {
    display: block;
    margin-top: 4px;
    font-family: ${({ theme }) => theme.font.display};
    font-size: 17px;
    font-weight: 600;
    letter-spacing: 0.01em;
    color: ${({ theme }) => theme.color.text};
  }
`;

const Actions = styled.div`
  position: relative;
  z-index: 1;
  margin-top: 24px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  animation: ${rise} 520ms ${({ theme }) => theme.motion.ease} 380ms both;
`;

export function PayResult({ outcome }: { outcome: 'complete' | 'cancelled' }) {
  const params = useSearchParams();
  const reference = params.get('ref');
  const ok = outcome === 'complete';

  return (
    <Wrap>
      <Glow $color="rgba(34,211,238,0.16)" $size={420} $top="-120px" $right="-140px" />

      <Badge $ok={ok} aria-hidden="true">
        {ok ? <Tick width={26} /> : <span data-x>&times;</span>}
      </Badge>

      <Title>{ok ? 'Stripe has your payment' : 'Payment cancelled'}</Title>

      <Body>
        {ok
          ? 'Thank you. Stripe will email you its receipt. We mark the instalment as received the moment Stripe confirms it to us, which is usually straight away — if anything looks wrong on your side, reply to our email with the reference below.'
          : 'Nothing was charged and nothing changed. The payment link still works, so you can open it again whenever you are ready — or reply to our email if something about the amount or the timing needs sorting first.'}
      </Body>

      {reference && (
        <RefLine>
          YOUR ORDER
          <strong>{reference}</strong>
        </RefLine>
      )}

      <Actions>
        <GhostAction as={Link} href="/">
          Back to {site.shortName}
          <span aria-hidden="true">&rarr;</span>
        </GhostAction>
      </Actions>
    </Wrap>
  );
}
