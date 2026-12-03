'use client';

import { useMemo, useState } from 'react';

import { ORDER_STATUSES, type OrderStatus } from '@/lib/order-types';
import { Field, FieldLabel, Input, Pill } from '@/styles/primitives';

import { useAdmin } from './AdminShell';
import {
  OrderFacts,
  OrderHeader,
  PaymentBlock,
  PortalFootnote,
  PriceSetter,
  StatusPicker,
} from './OrderParts';
import { Brief, Divider, Empty, GroupLabel, Panel, Row, STATUS_LABEL } from './ui';

/**
 * Incoming orders: everything that has arrived, newest first, filtered to the
 * ones still waiting on the studio by default.
 *
 * This is the view that answers "has anything come in?" — so it shows the
 * brief in full, the customer's email as a mailto, and the two things that move
 * an order forward: its price and its status.
 */

type Filter = 'open' | 'all' | OrderStatus;

const filters: { id: Filter; label: string }[] = [
  { id: 'open', label: 'Needs a reply' },
  { id: 'all', label: 'All' },
  ...ORDER_STATUSES.map((status) => ({ id: status as Filter, label: STATUS_LABEL[status] })),
];

export function AdminOrders() {
  const { orders } = useAdmin();
  const [filter, setFilter] = useState<Filter>('open');
  const [query, setQuery] = useState('');

  const shown = useMemo(() => {
    const term = query.trim().toLowerCase();
    return orders.filter((order) => {
      const matchesFilter =
        filter === 'all'
          ? true
          : filter === 'open'
            ? order.status === 'received' || order.status === 'quoting'
            : order.status === filter;

      if (!matchesFilter) return false;
      if (!term) return true;

      return [order.reference, order.name, order.email, order.serviceName, order.brief]
        .join(' ')
        .toLowerCase()
        .includes(term);
    });
  }, [orders, filter, query]);

  return (
    <>
      <GroupLabel>FILTER</GroupLabel>
      <Row>
        {filters.map((item) => (
          <Pill
            key={item.id}
            type="button"
            $on={filter === item.id}
            aria-pressed={filter === item.id}
            onClick={() => setFilter(item.id)}
          >
            {item.label}
          </Pill>
        ))}
      </Row>
      <Row>
        <Field style={{ maxWidth: 320 }}>
          <FieldLabel htmlFor="order-search">SEARCH</FieldLabel>
          <Input
            id="order-search"
            value={query}
            placeholder="Reference, name, email, brief"
            onChange={(event) => setQuery(event.target.value)}
          />
        </Field>
      </Row>

      {shown.length === 0 ? (
        <Empty>
          <p data-t>{orders.length === 0 ? 'No orders yet' : 'Nothing matches'}</p>
          <p data-b>
            {orders.length === 0
              ? 'Every submission that is stored appears here with its reference, its price and its brief.'
              : 'Try a different filter or clear the search.'}
          </p>
        </Empty>
      ) : (
        shown.map((order) => (
          <Panel key={order.reference}>
            <OrderHeader order={order} />
            <OrderFacts order={order} />

            <Divider />
            <GroupLabel>BRIEF</GroupLabel>
            <Brief>{order.brief}</Brief>

            <Divider />
            {order.quoteOnly || order.amount === null ? <PriceSetter order={order} /> : null}
            <PaymentBlock order={order} />

            <Divider />
            <StatusPicker order={order} />
          </Panel>
        ))
      )}

      <PortalFootnote />
    </>
  );
}
