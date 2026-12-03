'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import styled from 'styled-components';

import { Mark } from '@/components/brand/Mark';
import type { AdminPatchBody } from '@/lib/order-admin';
import type { Order } from '@/lib/order-types';
import { media } from '@/styles/media';
import { Field, FieldLabel, Hint, Input, PrimaryButton } from '@/styles/primitives';

import { MiniButton, Notice, PageTitle, Wrap } from './ui';

/**
 * The portal shell: one token gate, one fetch of the orders, and the tab bar.
 *
 * The admin token lives in sessionStorage and nowhere else — never a cookie,
 * never the URL, and gone when the tab closes. Every view reads the same loaded
 * orders through `useAdmin()`, so moving between tabs does not re-ask for the
 * token and does not re-fetch on every click.
 */

const TOKEN_KEY = 'cdn-admin-token';

/** What the server says about Stripe. Null until the portal has asked. */
export interface StripeStatus {
  live: boolean;
  mode: 'test' | 'live' | null;
  missing: string[];
}

interface AdminApi {
  orders: Order[];
  busy: boolean;
  error: string | null;
  /** Set after a successful write, so a view can confirm it happened. */
  saved: string | null;
  stripe: StripeStatus | null;
  refresh: () => Promise<void>;
  patch: (reference: string, body: AdminPatchBody) => Promise<boolean>;
  /** Creates a Stripe Checkout link for one instalment. Charges nothing. */
  payLink: (reference: string, instalmentId: string) => Promise<string | null>;
}

const AdminContext = createContext<AdminApi | null>(null);

export function useAdmin(): AdminApi {
  const api = useContext(AdminContext);
  if (!api) throw new Error('useAdmin must be used inside AdminShell');
  return api;
}

const Bar = styled.header`
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 16px;
  border-bottom: 1px solid ${({ theme }) => theme.color.lineSoft};
`;

const Brand = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;

  p[data-n] {
    font-family: ${({ theme }) => theme.font.display};
    font-size: 14px;
    font-weight: 600;
    letter-spacing: -0.01em;
  }

  p[data-s] {
    font-size: 9.5px;
    font-weight: 600;
    letter-spacing: 0.14em;
    color: ${({ theme }) => theme.color.faint};
  }
`;

const Tabs = styled.nav`
  margin-top: 18px;
  display: flex;
  gap: 8px;
  overflow-x: auto;
  scrollbar-width: none;
  margin-inline: ${({ theme }) => theme.bleed};
  padding-inline: ${({ theme }) => theme.gutter};

  &::-webkit-scrollbar {
    display: none;
  }

  ${media.md} {
    margin-inline: 0;
    padding-inline: 0;
    flex-wrap: wrap;
    overflow: visible;
  }
`;

const Tab = styled(Link)<{ $on: boolean }>`
  flex: 0 0 auto;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 44px;
  padding: 0 15px;
  border-radius: ${({ theme }) => theme.radius.pill};
  font-size: 12.5px;
  transition: border-color ${({ theme }) => theme.motion.micro},
    background ${({ theme }) => theme.motion.micro};

  ${({ theme, $on }) =>
    $on
      ? `border: 1px solid ${theme.color.cyan}; background: rgba(34,211,238,0.14); color: ${theme.color.cyanText}; font-weight: 600;`
      : `border: 1px solid ${theme.color.lineStrong}; color: ${theme.color.body}; font-weight: 500;`}

  span[data-count] {
    font-family: ${({ theme }) => theme.font.display};
    font-size: 11px;
    font-weight: 600;
    opacity: 0.8;
  }
`;

const Gate = styled.div`
  margin-top: 28px;
  max-width: 420px;
  padding: 20px 20px 24px;
  border: 1px solid ${({ theme }) => theme.color.lineStrong};
  border-radius: ${({ theme }) => theme.radius.card};
  background: ${({ theme }) => theme.color.navy};
`;

const Toolbar = styled.div`
  margin-top: 16px;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
  justify-content: space-between;
`;

const tabs = [
  { href: '/admin', label: 'Overview' },
  { href: '/admin/orders', label: 'Incoming' },
  { href: '/admin/jobs', label: 'Jobs' },
  { href: '/admin/archive', label: 'Completed' },
];

export function AdminShell({ title, intro, children }: { title: string; intro: string; children: ReactNode }) {
  const pathname = usePathname();

  const [token, setToken] = useState('');
  const [entry, setEntry] = useState('');
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState<string | null>(null);
  const [stripe, setStripe] = useState<StripeStatus | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async (value: string) => {
    if (!value) return;
    setBusy(true);
    setError(null);
    try {
      const response = await fetch('/api/orders', { headers: { 'x-admin-token': value } });
      const result = await response.json();
      if (!response.ok || !result.ok) {
        setOrders(null);
        setToken('');
        sessionStorage.removeItem(TOKEN_KEY);
        setError(result.message ?? 'Could not load orders.');
        return;
      }
      sessionStorage.setItem(TOKEN_KEY, value);
      setToken(value);
      setOrders(result.orders as Order[]);

      /* Whether cards work is the server's answer, not a flag in the bundle. */
      try {
        const status = await fetch('/api/payments/status', { headers: { 'x-admin-token': value } });
        const payment = await status.json();
        setStripe({
          live: Boolean(payment?.live),
          mode: payment?.mode ?? null,
          missing: Array.isArray(payment?.missing) ? payment.missing : [],
        });
      } catch {
        setStripe(null);
      }
    } catch {
      setError('Network error while loading orders. Nothing was changed.');
    } finally {
      setBusy(false);
    }
  }, []);

  /* A token already in this tab signs straight in on every portal page. */
  useEffect(() => {
    const stored = sessionStorage.getItem(TOKEN_KEY);
    if (stored) void load(stored);
  }, [load]);

  const patch = useCallback(
    async (reference: string, body: AdminPatchBody) => {
      setBusy(true);
      setError(null);
      setSaved(null);
      try {
        const response = await fetch(`/api/orders/${encodeURIComponent(reference)}`, {
          method: 'PATCH',
          headers: { 'content-type': 'application/json', 'x-admin-token': token },
          body: JSON.stringify(body),
        });
        const result = await response.json();
        if (!response.ok || !result.ok) {
          setError(result.message ?? 'That change was not saved.');
          return false;
        }
        setOrders((current) =>
          current
            ? current.map((order) => (order.reference === reference ? (result.order as Order) : order))
            : current,
        );
        setSaved(reference);
        return true;
      } catch {
        setError('Network error while saving. The order is unchanged.');
        return false;
      } finally {
        setBusy(false);
      }
    },
    [token],
  );

  /*
   * Creates the hosted Stripe link for one instalment and returns its URL.
   * It records nothing about payment: only Stripe's signed webhook can do
   * that, so sending the link and being paid stay separate events.
   */
  const payLink = useCallback(
    async (reference: string, instalmentId: string) => {
      setBusy(true);
      setError(null);
      try {
        const response = await fetch(`/api/orders/${encodeURIComponent(reference)}/pay`, {
          method: 'POST',
          headers: { 'content-type': 'application/json', 'x-admin-token': token },
          body: JSON.stringify({ instalmentId }),
        });
        const result = await response.json();
        if (!response.ok || !result.ok) {
          setError(result.message ?? 'Stripe did not return a payment link.');
          return null;
        }
        setOrders((current) =>
          current
            ? current.map((order) => (order.reference === reference ? (result.order as Order) : order))
            : current,
        );
        return (result.url as string) ?? null;
      } catch {
        setError('Network error while creating the payment link. Nothing was changed.');
        return null;
      } finally {
        setBusy(false);
      }
    },
    [token],
  );

  const api = useMemo<AdminApi>(
    () => ({
      orders: orders ?? [],
      busy,
      error,
      saved,
      stripe,
      refresh: () => load(token),
      patch,
      payLink,
    }),
    [orders, busy, error, saved, stripe, load, token, patch, payLink],
  );

  const counts = useMemo(() => {
    const list = orders ?? [];
    return {
      '/admin/orders': list.filter((o) => o.status === 'received' || o.status === 'quoting').length,
      '/admin/jobs': list.filter((o) => o.status === 'confirmed' || o.status === 'in_progress').length,
      '/admin/archive': list.filter((o) => o.status === 'delivered' || o.status === 'cancelled').length,
    } as Record<string, number>;
  }, [orders]);

  function lock() {
    sessionStorage.removeItem(TOKEN_KEY);
    setToken('');
    setEntry('');
    setOrders(null);
    setStripe(null);
    setError(null);
  }

  return (
    <Wrap>
      <Bar>
        <Brand>
          <Mark width={30} />
          <div>
            <p data-n>Creative Design Networks</p>
            <p data-s>STUDIO PORTAL</p>
          </div>
        </Brand>
        {orders && (
          <MiniButton type="button" onClick={lock}>
            Lock portal
          </MiniButton>
        )}
      </Bar>

      {!orders ? (
        <Gate>
          <PageTitle style={{ fontSize: 22 }}>Sign in</PageTitle>
          <Hint style={{ marginTop: 8 }}>
            The portal opens with the ADMIN_TOKEN set on the server. It is kept in this browser tab only
            and clears when the tab closes.
          </Hint>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              void load(entry);
            }}
          >
            <Field style={{ marginTop: 16 }}>
              <FieldLabel htmlFor="admin-token">ADMIN TOKEN</FieldLabel>
              <Input
                id="admin-token"
                type="password"
                value={entry}
                autoComplete="off"
                onChange={(event) => setEntry(event.target.value)}
                placeholder="Paste the token"
              />
            </Field>
            <PrimaryButton type="submit" style={{ marginTop: 14 }} disabled={busy || !entry}>
              {busy ? 'Checking…' : 'Open portal'}
            </PrimaryButton>
          </form>
          {error && <Notice $tone="error">{error}</Notice>}
        </Gate>
      ) : (
        <AdminContext.Provider value={api}>
          <Tabs aria-label="Portal sections">
            {tabs.map((tab) => (
              <Tab key={tab.href} href={tab.href} $on={pathname === tab.href}>
                {tab.label}
                {counts[tab.href] !== undefined && <span data-count>{counts[tab.href]}</span>}
              </Tab>
            ))}
          </Tabs>

          <Toolbar>
            <div>
              <PageTitle>{title}</PageTitle>
              <Hint style={{ marginTop: 6, maxWidth: 560 }}>{intro}</Hint>
            </div>
            <MiniButton type="button" onClick={() => void api.refresh()} disabled={busy}>
              {busy ? 'Working…' : 'Refresh'}
            </MiniButton>
          </Toolbar>

          {error && <Notice $tone="error">{error}</Notice>}

          {children}
        </AdminContext.Provider>
      )}
    </Wrap>
  );
}
