'use client';

import { useState } from 'react';
import Link from 'next/link';
import styled from 'styled-components';

import { ArrowLeft, ArrowRight, Tick } from '@/components/brand/NetworkLoop';
import { reveal } from '@/components/motion/reveal';
import { getCategory, type Service } from '@/config/pricing';
import { money } from '@/lib/money';
import { focusedColumn, media } from '@/styles/media';

/**
 * 04b — Service detail: graphic band, overlapping title card, tabbed packages.
 * The canvas has no desktop artboard for this screen, so on wide viewports it
 * stays a focused reading column rather than being invented.
 */

const Wrap = styled.div`
  position: relative;
  display: flex;
  flex-direction: column;
  min-height: 100vh;

  ${media.ms} {
    ${focusedColumn};
    min-height: 0;
    padding-bottom: 48px;
  }
`;

const Band = styled.div`
  position: relative;
  height: 168px;
  flex-shrink: 0;
  overflow: hidden;
  background: ${({ theme }) => theme.color.surface};
  border-bottom: 1px solid rgba(34, 211, 238, 0.3);
`;

const Back = styled(Link)`
  position: absolute;
  left: ${({ theme }) => theme.gutter};
  top: 18px;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 44px;
  padding: 0 14px;
  border-radius: ${({ theme }) => theme.radius.pill};
  background: rgba(5, 7, 13, 0.72);
  border: 1px solid rgba(244, 247, 251, 0.16);
  font-size: 11.5px;
  font-weight: 600;
  letter-spacing: 0.08em;
  color: ${({ theme }) => theme.color.text};
`;

const BandCategory = styled.p`
  position: absolute;
  left: ${({ theme }) => theme.gutter};
  bottom: 46px;
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.16em;
  color: ${({ theme }) => theme.color.cyanText};
`;

const TitleCard = styled.div`
  position: relative;
  margin: -28px ${({ theme }) => theme.gutter} 0;
  padding: 16px 18px 18px;
  border: 1px solid ${({ theme }) => theme.color.lineStrong};
  border-radius: ${({ theme }) => theme.radius.card};
  background: ${({ theme }) => theme.color.navy};
  flex-shrink: 0;
`;

const Title = styled.h1`
  font-family: ${({ theme }) => theme.font.display};
  font-weight: 600;
  font-size: 30px;
  line-height: 1;
  letter-spacing: -0.03em;
`;

const Facts = styled.dl`
  margin-top: 14px;
  display: flex;
  gap: 8px;

  div {
    flex: 1 1 0;
    min-width: 0;
    padding: 10px 11px;
    border-radius: 12px;
    background: rgba(244, 247, 251, 0.04);
  }

  dt {
    font-size: 9px;
    font-weight: 600;
    letter-spacing: 0.1em;
    color: ${({ theme }) => theme.color.faint};
  }

  dd {
    margin-top: 5px;
    font-family: ${({ theme }) => theme.font.display};
    font-size: 14px;
    font-weight: 500;
  }
`;

const Block = styled.div`
  position: relative;
  padding: ${({ theme }) => theme.blockSpace} ${({ theme }) => theme.gutter} 0;
`;

const BlockLabel = styled.h2<{ $color?: string }>`
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: 0.16em;
  color: ${({ theme, $color }) => $color ?? theme.color.cyanText};
`;

const IncludeGrid = styled.div`
  margin-top: 12px;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;

  div {
    padding: 13px 14px;
    border-radius: ${({ theme }) => theme.radius.control};
    border: 1px solid ${({ theme }) => theme.color.lineStrong};
  }

  p {
    margin-top: 10px;
    font-size: 12.5px;
    line-height: 1.45;
    color: ${({ theme }) => theme.color.body};
  }
`;

const Tabs = styled.div`
  margin-top: 12px;
  display: flex;
  gap: 6px;
  padding: 5px;
  border-radius: ${({ theme }) => theme.radius.control};
  background: ${({ theme }) => theme.color.fill};
`;

const Tab = styled.button<{ $on: boolean }>`
  flex: 1 1 0;
  min-width: 0;
  min-height: 44px;
  border: 0;
  border-radius: 10px;
  transition: background ${({ theme }) => theme.motion.hover},
    color ${({ theme }) => theme.motion.hover};
  font-size: 12.5px;
  cursor: pointer;

  ${({ theme, $on }) =>
    $on
      ? `background: ${theme.color.cyan}; color: ${theme.color.onCyan}; font-weight: 600;`
      : `background: transparent; color: ${theme.color.body}; font-weight: 500;`}
`;

const Panel = styled.div`
  margin-top: 12px;
  padding: 16px 18px 18px;
  border: 1px solid rgba(34, 211, 238, 0.3);
  border-radius: 18px;
  background: rgba(34, 211, 238, 0.06);
`;

const PanelHead = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
`;

const PanelPrice = styled.p`
  text-align: right;
  flex-shrink: 0;

  span[data-label] {
    display: block;
    font-size: 9.5px;
    font-weight: 600;
    letter-spacing: 0.1em;
    color: ${({ theme }) => theme.color.faint};
  }

  span[data-amount] {
    display: block;
    margin-top: 2px;
    font-family: ${({ theme }) => theme.font.display};
    font-size: 26px;
    font-weight: 600;
    letter-spacing: -0.025em;
  }
`;

const PanelItems = styled.ul`
  margin-top: 14px;
  display: flex;
  flex-direction: column;
  gap: 8px;

  li {
    display: flex;
    gap: 9px;
    font-size: 12.5px;
    line-height: 1.45;
    color: ${({ theme }) => theme.color.body};
  }

  svg {
    flex-shrink: 0;
    margin-top: 2px;
  }
`;

const ExtraChips = styled.div`
  margin-top: 12px;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
`;

const ExtraChip = styled.button<{ $on: boolean }>`
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 44px;
  padding: 0 14px;
  border-radius: ${({ theme }) => theme.radius.pill};
  font-size: 12.5px;
  font-weight: 500;
  cursor: pointer;

  ${({ theme, $on }) =>
    $on
      ? `border: 1px solid ${theme.color.ember}; background: rgba(255,138,61,0.12); color: ${theme.color.text};`
      : `border: 1px solid rgba(244,247,251,0.16); background: transparent; color: ${theme.color.body};`}

  span[data-sign] {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 17px;
    height: 17px;
    border-radius: 50%;
    box-sizing: border-box;
    font-size: 11px;
    font-weight: 700;

    ${({ theme, $on }) =>
      $on
        ? `background: ${theme.color.ember}; color: ${theme.color.onEmber};`
        : `border: 1px solid rgba(244,247,251,0.3); color: ${theme.color.muted};`}
  }

  span[data-price] {
    font-weight: 600;
    color: ${({ theme }) => theme.color.goldText};
  }
  transition: transform ${({ theme }) => theme.motion.micro},
    border-color ${({ theme }) => theme.motion.micro},
    background ${({ theme }) => theme.motion.micro};

  &:hover {
    transform: translateY(-1px);
  }

  &:active {
    transform: scale(0.97);
  }
`;

const TotalBar = styled.div`
  position: sticky;
  bottom: 0;
  margin-top: 22px;
  padding: 13px ${({ theme }) => theme.gutter} 18px;
  border-top: 1px solid ${({ theme }) => theme.color.lineStrong};
  background: rgba(10, 18, 38, 0.94);
  backdrop-filter: blur(8px);
`;

const TotalRow = styled.div`
  display: flex;
  align-items: baseline;
  justify-content: space-between;

  p[data-breakdown] {
    font-size: 10.5px;
    font-weight: 600;
    letter-spacing: 0.14em;
    color: ${({ theme }) => theme.color.muted};
  }

  p[data-total] {
    font-family: ${({ theme }) => theme.font.display};
    font-size: 25px;
    font-weight: 600;
    letter-spacing: -0.025em;
  }
`;

const Continue = styled(Link)`
  margin-top: 11px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 54px;
  padding: 0 20px;
  border-radius: ${({ theme }) => theme.radius.control};
  background: ${({ theme }) => theme.color.ember};
  color: ${({ theme }) => theme.color.onEmber};
  font-size: 15px;
  font-weight: 600;

  &:hover {
    color: ${({ theme }) => theme.color.onEmber};
  }
  transition: transform ${({ theme }) => theme.motion.hover},
    box-shadow ${({ theme }) => theme.motion.hover};

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 16px 32px -20px rgba(255, 138, 61, 0.8);
  }

  &:active {
    transform: scale(0.985);
  }
`;

export function ServiceDetailView({ service }: { service: Service }) {
  const quoteOnly = service.packages.length === 0;
  const [packageId, setPackageId] = useState(
    service.packages[1]?.id ?? service.packages[0]?.id ?? '',
  );
  const [extras, setExtras] = useState<string[]>(['copy']);

  const active = service.packages.find((pkg) => pkg.id === packageId) ?? service.packages[0];
  const extrasTotal = service.extras
    .filter((extra) => extras.includes(extra.id))
    .reduce((sum, extra) => sum + extra.price, 0);
  const total = active ? active.price + extrasTotal : null;

  function toggleExtra(id: string) {
    setExtras((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );
  }

  const orderHref = `/order?service=${service.slug}${
    active ? `&package=${active.id}` : ''
  }${extras.length ? `&extras=${extras.join(',')}` : ''}`;

  return (
    <Wrap>
      <Band>
        <svg
          width="300"
          height="170"
          viewBox="0 0 300 170"
          aria-hidden="true"
          style={{ position: 'absolute', right: -30, top: 0, opacity: 0.6 }}
        >
          <g stroke="rgba(34,211,238,0.3)" strokeWidth={1} fill="none">
            <path d="M30 140 L120 40 L230 110 M30 140 L230 110 M120 40 L250 26" />
          </g>
          <circle cx="30" cy="140" r="6" fill="#101A30" stroke="#22D3EE" strokeWidth={1.8} />
          <circle cx="120" cy="40" r="9" fill="#101A30" stroke="#22D3EE" strokeWidth={2} />
          <circle cx="230" cy="110" r="6" fill="#101A30" stroke="#8B5CF6" strokeWidth={1.8} />
          <circle cx="250" cy="26" r="4" fill="#22D3EE" />
        </svg>

        <Back href="/services">
          <ArrowLeft color="#F4F7FB" width={15} />
          ALL SERVICES
        </Back>
        <BandCategory>{getCategory(service.category).label.toUpperCase()}</BandCategory>
      </Band>

      <TitleCard>
        <Title>{service.name}</Title>
        <p style={{ marginTop: 12, fontSize: 13, lineHeight: 1.55, color: '#B6C2D4' }}>{service.summary}</p>
        <Facts>
          <div>
            <dt>TURNAROUND</dt>
            <dd>{service.turnaround.toLowerCase()}</dd>
          </div>
          <div>
            <dt>REVISIONS</dt>
            <dd>{service.revisions}</dd>
          </div>
          <div>
            <dt>AFTERCARE</dt>
            <dd>{service.aftercare}</dd>
          </div>
        </Facts>
      </TitleCard>

      <Block {...reveal()}>
        <BlockLabel $color="#FFC24B">WHAT YOU GET</BlockLabel>
        <IncludeGrid>
          {service.includes.map((item) => (
            <div key={item}>
              <Tick />
              <p>{item}</p>
            </div>
          ))}
        </IncludeGrid>
      </Block>

      {quoteOnly ? (
        <Block {...reveal()}>
          <BlockLabel>SCOPED PER CAMPAIGN</BlockLabel>
          <p style={{ marginTop: 12, fontSize: 13, lineHeight: 1.55, color: '#B6C2D4' }}>
            This service is quoted rather than packaged. Send the scope and we come back with a written
            price.
          </p>
        </Block>
      ) : (
        <>
          <Block {...reveal()}>
            <BlockLabel id="pkg-label">CHOOSE A PACKAGE</BlockLabel>
            <Tabs role="tablist" aria-labelledby="pkg-label">
              {service.packages.map((pkg) => (
                <Tab
                  key={pkg.id}
                  type="button"
                  role="tab"
                  aria-selected={pkg.id === active?.id}
                  $on={pkg.id === active?.id}
                  onClick={() => setPackageId(pkg.id)}
                >
                  {pkg.name}
                </Tab>
              ))}
            </Tabs>

            {active && (
              <Panel role="tabpanel">
                <PanelHead>
                  <div>
                    <p
                      style={{
                        fontSize: 9.5,
                        fontWeight: 600,
                        letterSpacing: '0.14em',
                        color: '#7FE9FF',
                      }}
                    >
                      {active.tag}
                    </p>
                    <h3
                      style={{
                        marginTop: 7,
                        fontFamily: "'Space Grotesk', Inter, sans-serif",
                        fontWeight: 500,
                        fontSize: 21,
                        letterSpacing: '-0.02em',
                      }}
                    >
                      {active.name}
                    </h3>
                  </div>
                  <PanelPrice>
                    <span data-label>PACKAGE</span>
                    <span data-amount>{money(active.price)}</span>
                  </PanelPrice>
                </PanelHead>
                <PanelItems>
                  {active.items.map((item) => (
                    <li key={item}>
                      <Tick color="#7FE9FF" width={14} />
                      {item}
                    </li>
                  ))}
                </PanelItems>
              </Panel>
            )}
          </Block>

          <Block {...reveal()}>
            <BlockLabel $color="#FFB375" id="ex-label">
              ADD EXTRAS
            </BlockLabel>
            <ExtraChips role="group" aria-labelledby="ex-label">
              {service.extras.map((extra) => {
                const on = extras.includes(extra.id);
                return (
                  <ExtraChip
                    key={extra.id}
                    type="button"
                    aria-pressed={on}
                    $on={on}
                    onClick={() => toggleExtra(extra.id)}
                  >
                    <span data-sign aria-hidden="true">
                      {on ? '✓' : '+'}
                    </span>
                    <span>{extra.name}</span>
                    <span data-price>+{money(extra.price)}</span>
                  </ExtraChip>
                );
              })}
            </ExtraChips>
            <p style={{ marginTop: 14, fontSize: 11.5, lineHeight: 1.55, color: '#6E7C92' }}>
              Figures are placeholders from the pricing config. Outside these packages?{' '}
              <Link href="/#contact">Request a quote</Link>.
            </p>
          </Block>
        </>
      )}

      <TotalBar>
        <TotalRow>
          <p data-breakdown>
            {quoteOnly
              ? 'QUOTED SERVICE'
              : `${active?.name.toUpperCase() ?? ''}${
                  extras.length ? ` + ${extras.length} ${extras.length === 1 ? 'EXTRA' : 'EXTRAS'}` : ''
                }`}
          </p>
          <p data-total>{total === null ? 'Quote' : money(total)}</p>
        </TotalRow>
        <Continue href={orderHref}>
          {quoteOnly ? 'Send an enquiry' : 'Continue to order'}
          <ArrowRight color="#1A0A02" />
        </Continue>
      </TotalBar>
    </Wrap>
  );
}
