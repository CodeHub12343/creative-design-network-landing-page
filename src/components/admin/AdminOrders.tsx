'use client';

import { useCallback, useEffect, useState } from 'react';
import styled from 'styled-components';

import { ORDER_STATUSES, type Order, type OrderStatus } from '@/lib/order-types';
import { media } from '@/styles/media';
import { Field, FieldLabel, Hint, Input, PrimaryButton, Section } from '@/styles/primitives';

/**
 * Order review for the owner. The admin token is kept in sessionStorage only —
 * it is never written to a cookie or the URL, and it clears when the tab closes.
 */

const Wrap = styled(Section)`
  padding-block: 32px 64px;

  ${media.md} {
    padding-block: 48px 80px;
  }
`;

const Title = styled.h1`
  font-family: ${({ theme }) => theme.font.display};
  font-weight: 600;
  font-size: 30px;
  letter-spacing: -0.03em;
`;

const Toolbar = styled.div`
  margin-top: 20px;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: flex-end;
`;

const Card = styled.article`
  margin-top: 12px;
  padding: 16px 18px;
  border: 1px solid ${({ theme }) => theme.color.lineStrong};
  border-radius: 18px;
  background: ${({ theme }) => theme.color.navy};
`;

const Head = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: baseline;
  justify-content: space-between;
`;

const Reference = styled.p`
  font-family: ${({ theme }) => theme.font.display};
  font-size: 18px;
  font-weight: 600;
  letter-spacing: 0.01em;
`;

const Amount = styled.p`
  font-family: ${({ theme }) => theme.font.display};
  font-size: 20px;
  font-weight: 600;
  color: ${({ theme }) => theme.color.cyanText};
`;

const Meta = styled.dl`
  margin-top: 12px;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;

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

const Brief = styled.p`
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid ${({ theme }) => theme.color.lineSoft};
  font-size: 13px;
  line-height: 1.6;
  color: ${({ theme }) => theme.color.body};
  white-space: pre-line;
`;

const StatusRow = styled.div`
  margin-top: 14px;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
`;

const StatusButton = styled.button<{ $on: boolean }>`
  min-height: 44px;
  padding: 0 14px;
  border-radius: ${({ theme }) => theme.radius.pill};
  font-size: 12px;
  cursor: pointer;

  ${({ theme, $on }) =>
    $on
      ? `border: 1px solid ${theme.color.cyan}; background: rgba(34,211,238,0.16); color: ${theme.color.cyanText}; font-weight: 600;`
      : `border: 1px solid ${theme.color.lineStrong}; background: transparent; color: ${theme.color.body}; font-weight: 500;`}
`;

const Notice = styled.div<{ $tone: 'error' | 'info' }>`
  margin-top: 16px;
  padding: 12px 14px;
  border-radius: ${({ theme }) => theme.radius.control};
  font-size: 12.5px;
  line-height: 1.55;

  ${({ theme, $tone }) =>
    $tone === 'error'
      ? `border: 1px solid rgba(255,138,61,0.45); background: rgba(255,138,61,0.08); color: ${theme.color.goldText};`
      : `border: 1px solid ${theme.color.lineStrong}; color: ${theme.color.muted};`}
`;

const STATUS_LABEL: Record<OrderStatus, string> = {
  received: 'Received',
  quoting: 'Quoting',
  confirmed: 'Confirmed',
  in_progress: 'In progress',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

export function AdminOrders() {
  const [token, setToken] = useState('');
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const saved = sessionStorage.getItem('cdn-admin-token');
    if (saved) setToken(saved);
  }, []);

  const load = useCallback(
    async (value: string) => {
      if (!value) return;
      setBusy(true);
      setError(null);
      try {
        const response = await fetch('/api/orders', { headers: { 'x-admin-token': value } });
        const result = await response.json();
        if (!response.ok || !result.ok) {
          setOrders(null);
          setError(result.message ?? 'Could not load orders.');
          return;
        }
        sessionStorage.setItem('cdn-admin-token', value);
        setOrders(result.orders as Order[]);
      } catch {
        setError('Network error while loading orders.');
      } finally {
        setBusy(false);
      }
    },
    [],
  );

  async function setStatus(reference: string, status: OrderStatus) {
    setBusy(true);
    try {
      const response = await fetch(`/api/orders/${reference}`, {
        method: 'PATCH',
        headers: { 'content-type': 'application/json', 'x-admin-token': token },
        body: JSON.stringify({ status }),
      });
      const result = await response.json();
      if (response.ok && result.ok) {
        setOrders((current) =>
          current ? current.map((order) => (order.reference === reference ? result.order : order)) : current,
        );
      } else {
        setError(result.message ?? 'Could not update that order.');
      }
    } catch {
      setError('Network error while updating the order.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <Wrap>
      <Title>Orders</Title>
      <Hint style={{ marginTop: 8 }}>
        Review submitted orders and move them through their statuses. The token is the ADMIN_TOKEN from
        the server environment and is kept in this tab only.
      </Hint>

      <Toolbar>
        <Field style={{ maxWidth: 320 }}>
          <FieldLabel htmlFor="admin-token">ADMIN TOKEN</FieldLabel>
          <Input
            id="admin-token"
            type="password"
            value={token}
            autoComplete="off"
            onChange={(event) => setToken(event.target.value)}
            placeholder="Paste ADMIN_TOKEN"
          />
        </Field>
        <PrimaryButton
          type="button"
          style={{ flex: '0 0 auto', minWidth: 140 }}
          onClick={() => load(token)}
          disabled={busy || !token}
        >
          {busy ? 'Working…' : orders ? 'Refresh' : 'Load orders'}
        </PrimaryButton>
      </Toolbar>

      {error && <Notice $tone="error">{error}</Notice>}

      {orders && orders.length === 0 && (
        <Notice $tone="info">No orders yet. Submissions will appear here as they come in.</Notice>
      )}

      {orders?.map((order) => (
        <Card key={order.reference}>
          <Head>
            <div>
              <Reference>{order.reference}</Reference>
              <p style={{ marginTop: 4, fontSize: 12, color: '#8595AD' }}>
                {new Date(order.submittedAt).toLocaleString()} · {STATUS_LABEL[order.status]}
              </p>
            </div>
            <Amount>
              {order.amount === null ? 'Quote' : `${order.currency}${order.amount.toLocaleString('en-US')}`}
            </Amount>
          </Head>

          <Meta>
            <div>
              <dt>SERVICE</dt>
              <dd>{order.serviceName}</dd>
            </div>
            <div>
              <dt>PACKAGE</dt>
              <dd>{order.packageName ?? 'Quoted'}</dd>
            </div>
            <div>
              <dt>EXTRAS</dt>
              <dd>{order.extraNames.length ? order.extraNames.join(', ') : 'None'}</dd>
            </div>
            <div>
              <dt>CUSTOMER</dt>
              <dd>
                {order.name}
                <br />
                <a href={`mailto:${order.email}`}>{order.email}</a>
              </dd>
            </div>
          </Meta>

          <Brief>{order.brief}</Brief>

          <StatusRow role="group" aria-label={`Status for ${order.reference}`}>
            {ORDER_STATUSES.map((status) => (
              <StatusButton
                key={status}
                type="button"
                $on={order.status === status}
                aria-pressed={order.status === status}
                disabled={busy}
                onClick={() => setStatus(order.reference, status)}
              >
                {STATUS_LABEL[status]}
              </StatusButton>
            ))}
          </StatusRow>
        </Card>
      ))}
    </Wrap>
  );
}
