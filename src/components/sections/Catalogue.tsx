'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import styled from 'styled-components';

import { ArrowRight, Tick } from '@/components/brand/NetworkLoop';
import { reveal } from '@/components/motion/reveal';
import {
  alwaysIncluded,
  categories,
  homeServiceSlugs,
  services,
  type CategoryId,
} from '@/config/pricing';
import { fromPrice } from '@/lib/money';
import { media } from '@/styles/media';
import { hoverCard, Pill, VisuallyHidden } from '@/styles/primitives';

/** 04 — Services and pricing. Filters drive a swipeable rail of price cards. */

type Filter = 'all' | CategoryId;

const Head = styled.div`
  position: relative;
  margin-top: clamp(40px, 7vw, 72px);
  display: flex;
  align-items: baseline;
  justify-content: space-between;
`;

const HeadLabel = styled.h3`
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: 0.16em;
  color: ${({ theme }) => theme.color.cyanText};
`;

const Count = styled.p`
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: 0.1em;
  color: ${({ theme }) => theme.color.faint};
`;

const Filters = styled.div`
  margin-top: 12px;
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
`;

/**
 * The phone and tablet view is a vertical list, not a swipe rail: a rail hides
 * most of a priced catalogue off-screen, gives no sense of how many services
 * there are, and makes comparing two of them a scrubbing exercise. Each row
 * carries the same four columns the desktop table does — service, includes,
 * turnaround, from — so both views say the same thing in the same order.
 */
const Row = styled.li`
  display: flex;
  flex-direction: column;
  padding: 12px 12px 13px;
  border: 1px solid ${({ theme }) => theme.color.lineStrong};
  border-radius: 16px;
  background: ${({ theme }) => theme.color.navy};

  ${media.ms} {
    padding: 14px 15px 15px;
    border-radius: ${({ theme }) => theme.radius.card};
  }

  ${hoverCard};
`;

const CardCategory = styled.span`
  font-size: 9.5px;
  font-weight: 600;
  letter-spacing: 0.16em;
  color: ${({ theme }) => theme.color.cyanText};
`;

const CardName = styled.h4`
  margin-top: 5px;
  font-family: ${({ theme }) => theme.font.display};
  font-weight: 500;
  font-size: 15.5px;
  line-height: 1.22;
  letter-spacing: -0.015em;

  ${media.ms} {
    font-size: 18px;
    line-height: 1.2;
  }
`;

/* On its own line rather than beside the category: at two cards across on a
   360px phone there is not room for both, and the price is what people scan. */
const Price = styled.p`
  margin-top: 7px;
  display: flex;
  align-items: baseline;
  gap: 5px;

  span[data-prefix] {
    font-size: 9px;
    font-weight: 600;
    letter-spacing: 0.1em;
    color: ${({ theme }) => theme.color.faint};
  }

  span[data-amount] {
    font-family: ${({ theme }) => theme.font.display};
    font-size: 19px;
    font-weight: 600;
    letter-spacing: -0.025em;
  }

  ${media.ms} {
    span[data-prefix] {
      font-size: 9.5px;
    }

    span[data-amount] {
      font-size: 21px;
    }
  }
`;

const CardBody = styled.p`
  margin-top: 7px;
  font-size: 11px;
  line-height: 1.45;
  color: ${({ theme }) => theme.color.muted};

  /* Keeps the two columns level when one blurb runs longer than the other. */
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
  overflow: hidden;

  ${media.ms} {
    font-size: 11.5px;
    line-height: 1.5;
    -webkit-line-clamp: 2;
  }
`;

const RowFoot = styled.div`
  /* Pushes the actions to the bottom so every card's buttons line up. */
  margin-top: auto;
  padding-top: 11px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 9px;

  ${media.ms} {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
  }
`;

const Turnaround = styled.span`
  flex-shrink: 0;
  padding: 5px 10px;
  border-radius: ${({ theme }) => theme.radius.pill};
  background: ${({ theme }) => theme.color.fill};
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.1em;
  color: ${({ theme }) => theme.color.body};
`;

const RowActions = styled.div`
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;

  ${media.ms} {
    width: auto;
    justify-content: flex-end;
    gap: 8px;
  }
`;

const Details = styled(Link)`
  display: flex;
  align-items: center;
  min-height: 44px;
  padding: 0 2px;
  font-size: 11.5px;
  font-weight: 600;
  white-space: nowrap;
  color: ${({ theme }) => theme.color.body};
`;

const OrderNow = styled(Link)`
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 44px;
  padding: 0 14px;
  border-radius: 12px;
  background: ${({ theme }) => theme.color.cyan};
  color: ${({ theme }) => theme.color.onCyan};
  font-size: 13px;
  font-weight: 600;
  white-space: nowrap;
  transition: transform ${({ theme }) => theme.motion.hover};

  &:hover {
    color: ${({ theme }) => theme.color.onCyan};
    transform: translateY(-1px);
  }
`;

const ACCENTS: Record<string, { line: string; text: string; wash: string }> = {
  cyan: { line: 'rgba(34,211,238,0.34)', text: '#7FE9FF', wash: 'rgba(34,211,238,0.07)' },
  violet: { line: 'rgba(139,92,246,0.34)', text: '#C4B5FD', wash: 'rgba(139,92,246,0.07)' },
  gold: { line: 'rgba(255,194,75,0.32)', text: '#FFD98A', wash: 'rgba(255,194,75,0.06)' },
  ember: { line: 'rgba(255,138,61,0.34)', text: '#FFB375', wash: 'rgba(255,138,61,0.06)' },
};

/**
 * The home page shows five services, not eight, and arranges them rather than
 * listing them: the feature spans the row, the other four sit two-up beneath,
 * and each card carries its own category accent. The flat comparable grid is
 * what /services is for — this is a shop window, so it is composed.
 */
const PreviewGrid = styled.div`
  margin-top: 16px;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  grid-template-areas:
    'f f'
    'a b'
    'c d';
  gap: 8px;

  ${media.ms} {
    gap: 12px;
  }

  /* From tablet the feature takes two of three columns and the rest fill in. */
  ${media.md} {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    grid-template-areas:
      'f f a'
      'b c d';
    gap: 14px;
  }
`;

const FeatureCard = styled.div<{ $accent: string; $wash: string }>`
  grid-area: f;
  display: flex;
  flex-direction: column;
  padding: 14px 14px 15px;
  border: 1px solid ${({ $accent }) => $accent};
  border-radius: 18px;
  background: linear-gradient(140deg, ${({ $wash }) => $wash} 0%, rgba(10, 18, 38, 0.9) 70%);

  ${media.ms} {
    padding: 20px 22px 22px;
    border-radius: ${({ theme }) => theme.radius.card};
  }

  ${hoverCard};
`;

const FeatureTag = styled.span`
  align-self: flex-start;
  padding: 4px 9px;
  border-radius: ${({ theme }) => theme.radius.pill};
  background: rgba(34, 211, 238, 0.14);
  font-size: 9px;
  font-weight: 600;
  letter-spacing: 0.14em;
  color: ${({ theme }) => theme.color.cyanText};
`;

const FeatureName = styled.h4`
  margin-top: 10px;
  font-family: ${({ theme }) => theme.font.display};
  font-weight: 500;
  font-size: 22px;
  line-height: 1.14;
  letter-spacing: -0.02em;

  ${media.ms} {
    font-size: 28px;
  }
`;

const FeaturePrice = styled.p`
  margin-top: 10px;
  display: flex;
  align-items: baseline;
  gap: 6px;

  span[data-prefix] {
    font-size: 9.5px;
    font-weight: 600;
    letter-spacing: 0.1em;
    color: ${({ theme }) => theme.color.faint};
  }

  span[data-amount] {
    font-family: ${({ theme }) => theme.font.display};
    font-size: 27px;
    font-weight: 600;
    letter-spacing: -0.03em;
  }

  ${media.ms} {
    span[data-amount] {
      font-size: 34px;
    }
  }
`;

const FeatureFoot = styled.div`
  margin-top: 14px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
`;

const MiniCard = styled.div<{ $area: string; $accent: string }>`
  position: relative;
  grid-area: ${({ $area }) => $area};
  display: flex;
  flex-direction: column;
  padding: 11px 12px 12px;
  border: 1px solid ${({ $accent }) => $accent};
  border-radius: 14px;
  background: ${({ theme }) => theme.color.navy};

  ${media.ms} {
    padding: 15px 16px 16px;
    border-radius: 18px;
  }

  ${hoverCard};
`;

const MiniName = styled.h4`
  margin-top: 5px;
  font-family: ${({ theme }) => theme.font.display};
  font-weight: 500;
  font-size: 14.5px;
  line-height: 1.2;
  letter-spacing: -0.012em;

  ${media.ms} {
    font-size: 17px;
  }
`;

const MiniPrice = styled.p`
  margin-top: 7px;
  font-family: ${({ theme }) => theme.font.display};
  font-size: 17px;
  font-weight: 600;
  letter-spacing: -0.02em;

  ${media.ms} {
    font-size: 20px;
  }
`;

const MiniMeta = styled.p`
  margin-top: auto;
  padding-top: 10px;
  font-size: 9.5px;
  font-weight: 600;
  letter-spacing: 0.1em;
  color: ${({ theme }) => theme.color.faint};
`;

const MiniLink = styled(Link)`
  position: absolute;
  inset: 0;
`;

const SeeAll = styled(Link)`
  margin-top: 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 54px;
  padding: 0 18px;
  border: 1px solid ${({ theme }) => theme.color.lineStrong};
  border-radius: ${({ theme }) => theme.radius.control};
  font-size: 14px;
  font-weight: 600;
  color: ${({ theme }) => theme.color.text};
  transition: border-color ${({ theme }) => theme.motion.hover},
    transform ${({ theme }) => theme.motion.hover};

  &:hover {
    color: ${({ theme }) => theme.color.text};
    border-color: ${({ theme }) => theme.color.cyanText};
    transform: translateY(-2px);
  }

  span[data-count] {
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.12em;
    color: ${({ theme }) => theme.color.faint};
  }
`;

/** Phone and tablet see the list; desktop gets the table instead. */
const ListView = styled.ul`
  margin-top: 16px;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
  /* Equal heights, so the Order buttons sit on one line across each pair. */
  align-items: stretch;

  ${media.ms} {
    gap: 12px;
  }

  ${media.lg} {
    display: none;
  }
`;

const TableView = styled.div`
  display: none;

  ${media.lg} {
    display: block;
    margin-top: 36px;
    overflow-x: auto;
  }
`;

const Table = styled.table`
  width: 100%;
  min-width: 760px;
  border-collapse: collapse;
  text-align: left;

  caption {
    text-align: left;
    padding-bottom: 14px;
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.14em;
    color: ${({ theme }) => theme.color.muted};
  }

  thead tr {
    border-bottom: 1px solid rgba(244, 247, 251, 0.16);
  }

  th[scope='col'] {
    padding: 10px 16px;
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.12em;
    color: ${({ theme }) => theme.color.muted};
  }

  tbody tr {
    border-bottom: 1px solid ${({ theme }) => theme.color.lineSoft};
  }

  th[scope='row'] {
    padding: 18px 16px 18px 0;
    font-family: ${({ theme }) => theme.font.display};
    font-size: 19px;
    font-weight: 500;
    color: ${({ theme }) => theme.color.text};
  }

  td {
    padding: 18px 16px;
    font-size: 13.5px;
    line-height: 1.55;
    color: ${({ theme }) => theme.color.muted};
  }

  td[data-turn] {
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 0.08em;
    color: ${({ theme }) => theme.color.body};
    white-space: nowrap;
  }

  td[data-price] {
    font-size: 16px;
    font-weight: 600;
    color: ${({ theme }) => theme.color.cyanText};
    white-space: nowrap;
  }

  td[data-action] {
    padding-right: 0;
    text-align: right;
  }

  td[data-action] a {
    display: inline-flex;
    align-items: center;
    min-height: 44px;
    padding: 0 18px;
    border-radius: ${({ theme }) => theme.radius.pill};
    border: 1px solid rgba(244, 247, 251, 0.2);
    font-size: 13px;
    font-weight: 600;
    color: ${({ theme }) => theme.color.text};
    white-space: nowrap;
  }

  td[data-action] a:hover {
    border-color: ${({ theme }) => theme.color.cyanText};
    color: ${({ theme }) => theme.color.cyanText};
  }
`;

const Included = styled.div`
  position: relative;
  margin-top: 18px;
  padding: 15px 16px;
  border: 1px solid ${({ theme }) => theme.color.lineStrong};
  border-radius: 18px;
`;

const IncludedGrid = styled.div`
  margin-top: 12px;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px 12px;

  p {
    display: flex;
    gap: 8px;
    font-size: 12px;
    line-height: 1.4;
    color: ${({ theme }) => theme.color.body};
  }

  svg {
    flex-shrink: 0;
    margin-top: 2px;
  }
`;

const CustomQuote = styled(Link)`
  position: relative;
  margin-top: 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  min-height: 64px;
  padding: 0 18px;
  border: 1px dashed rgba(139, 92, 246, 0.55);
  border-radius: 18px;
  background: rgba(139, 92, 246, 0.07);

  span[data-title] {
    display: block;
    font-family: ${({ theme }) => theme.font.display};
    font-size: 17px;
    font-weight: 500;
    color: ${({ theme }) => theme.color.text};
  }

  span[data-note] {
    display: block;
    margin-top: 3px;
    font-size: 11.5px;
    color: ${({ theme }) => theme.color.violetText};
  }
`;

const PlaceholderBadge = styled.div`
  position: relative;
  margin-top: 20px;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 9px 12px;
  border: 1px solid rgba(255, 194, 75, 0.32);
  border-radius: 12px;
  background: rgba(255, 194, 75, 0.06);

  p {
    font-size: 11px;
    line-height: 1.45;
    color: ${({ theme }) => theme.color.goldText};
  }

  svg {
    flex-shrink: 0;
  }
`;

const filters: { id: Filter; label: string }[] = [
  { id: 'all', label: 'All' },
  ...categories.map((category) => ({ id: category.id as Filter, label: category.short })),
];

export function PricingDisclaimer() {
  return (
    <PlaceholderBadge>
      <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
        <circle cx="8" cy="8" r="7" fill="none" stroke="#FFC24B" strokeWidth={1.5} />
        <path d="M8 4.6v4.2M8 11.3v.1" stroke="#FFC24B" strokeWidth={1.6} strokeLinecap="round" />
      </svg>
      <p>
        <strong style={{ fontWeight: 600 }}>Placeholder pricing</strong> — every figure comes from one
        config file (src/config/pricing.ts).
      </p>
    </PlaceholderBadge>
  );
}

/** `preview` is the home page: five composed cards and a way through to the rest. */
export function Catalogue({ preview }: { preview?: boolean } = {}) {
  const [filter, setFilter] = useState<Filter>('all');

  const shown = useMemo(
    () => services.filter((service) => filter === 'all' || service.category === filter),
    [filter],
  );

  const picked = useMemo(
    () =>
      homeServiceSlugs
        .map((slug) => services.find((service) => service.slug === slug))
        .filter((service): service is (typeof services)[number] => Boolean(service)),
    [],
  );

  if (preview) {
    const [feature, ...rest] = picked;
    const areas = ['a', 'b', 'c', 'd'];
    const accentOf = (categoryId: CategoryId) =>
      ACCENTS[categories.find((c) => c.id === categoryId)?.accent ?? 'cyan'];

    return (
      <>
        <PricingDisclaimer />

        <Head {...reveal()}>
          <HeadLabel>THE CATALOGUE</HeadLabel>
          <Count>
            {picked.length} OF {services.length}
          </Count>
        </Head>

        <PreviewGrid {...reveal(80)}>
          <FeatureCard
            $accent={accentOf(feature.category).line}
            $wash={accentOf(feature.category).wash}
          >
            <FeatureTag>MOST ORDERED</FeatureTag>
            <FeatureName>{feature.name}</FeatureName>
            <FeaturePrice>
              {feature.from !== null && <span data-prefix>FROM</span>}
              <span data-amount>
                {feature.from === null ? 'Quote' : fromPrice(feature.from).replace('from ', '')}
              </span>
            </FeaturePrice>
            <CardBody>{feature.deliverables}</CardBody>
            <FeatureFoot>
              <Turnaround>{feature.turnaround}</Turnaround>
              <RowActions>
                <Details href={`/services/${feature.slug}`}>Details</Details>
                <OrderNow href={`/order?service=${feature.slug}`}>Order</OrderNow>
              </RowActions>
            </FeatureFoot>
          </FeatureCard>

          {rest.map((service, index) => {
            const accent = accentOf(service.category);
            return (
              <MiniCard key={service.slug} $area={areas[index]} $accent={accent.line}>
                <CardCategory style={{ color: accent.text }}>
                  {categories.find((c) => c.id === service.category)?.short.toUpperCase()}
                </CardCategory>
                <MiniName>{service.name}</MiniName>
                <MiniPrice>
                  {service.from === null ? 'Quote' : fromPrice(service.from).replace('from ', '')}
                </MiniPrice>
                <MiniMeta>{service.turnaround}</MiniMeta>
                {/* The whole card is the tap target at this size. */}
                <MiniLink href={`/services/${service.slug}`}>
                  <VisuallyHidden>
                    {service.name}, from{' '}
                    {service.from === null ? 'quote' : fromPrice(service.from)}
                  </VisuallyHidden>
                </MiniLink>
              </MiniCard>
            );
          })}
        </PreviewGrid>

        <SeeAll href="/services" {...reveal(140)}>
          See all {services.length} services and prices
          <span data-count aria-hidden="true">
            {services.length - picked.length} MORE
          </span>
        </SeeAll>
      </>
    );
  }

  return (
    <>
      <PricingDisclaimer />

      <Head {...reveal()}>
        <HeadLabel>THE CATALOGUE</HeadLabel>
        <Count>
          {shown.length} {shown.length === 1 ? 'SERVICE' : 'SERVICES'}
        </Count>
      </Head>

      <Filters role="group" aria-label="Filter services by category">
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
      </Filters>

      <ListView {...reveal(80)}>
        {shown.map((service) => (
          <Row key={service.slug}>
            <CardCategory>
              {categories.find((c) => c.id === service.category)?.short.toUpperCase()}
            </CardCategory>
            <CardName>{service.name}</CardName>
            <Price>
              {service.from !== null && <span data-prefix>FROM</span>}
              <span data-amount>
                {service.from === null ? 'Quote' : fromPrice(service.from).replace('from ', '')}
              </span>
            </Price>
            <CardBody>{service.deliverables}</CardBody>

            <RowFoot>
              <Turnaround>{service.turnaround}</Turnaround>
              <RowActions>
                <Details href={`/services/${service.slug}`}>Details</Details>
                <OrderNow href={`/order?service=${service.slug}`}>Order</OrderNow>
              </RowActions>
            </RowFoot>
          </Row>
        ))}
      </ListView>

      <TableView>
        <Table>
          <caption>PACKAGED SERVICES · PLACEHOLDER PRICING</caption>
          <thead>
            <tr>
              <th scope="col" style={{ paddingLeft: 0 }}>
                SERVICE
              </th>
              <th scope="col">INCLUDES</th>
              <th scope="col">TURNAROUND</th>
              <th scope="col">FROM</th>
              <th scope="col" style={{ paddingRight: 0, textAlign: 'right' }}>
                <span style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clipPath: 'inset(50%)' }}>
                  Order
                </span>
              </th>
            </tr>
          </thead>
          <tbody>
            {shown.map((service) => (
              <tr key={service.slug}>
                <th scope="row">
                  <Link href={`/services/${service.slug}`} style={{ color: 'inherit' }}>
                    {service.name}
                  </Link>
                </th>
                <td style={{ maxWidth: 320 }}>{service.deliverables}</td>
                <td data-turn>{service.turnaround}</td>
                <td data-price>{service.from === null ? 'Quote' : fromPrice(service.from).replace('from ', '')}</td>
                <td data-action>
                  <Link href={`/order?service=${service.slug}`}>Order now</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </TableView>

      <Included>
        <h3 style={{ fontSize: 10.5, fontWeight: 600, letterSpacing: '0.16em', color: '#8595AD' }}>
          EVERY PROJECT INCLUDES
        </h3>
        <IncludedGrid>
          {alwaysIncluded.map((item) => (
            <p key={item}>
              <Tick width={13} />
              {item}
            </p>
          ))}
        </IncludedGrid>
      </Included>

      <CustomQuote href="/#contact">
        <span>
          <span data-title>Something else?</span>
          <span data-note>Custom scopes get a written quote.</span>
        </span>
        <ArrowRight color="#C4B5FD" />
      </CustomQuote>
    </>
  );
}
