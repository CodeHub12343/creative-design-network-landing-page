'use client';

import Link from 'next/link';
import styled from 'styled-components';

import { reveal } from '@/components/motion/reveal';
import { services } from '@/config/pricing';
import { media } from '@/styles/media';
import { hoverCard } from '@/styles/primitives';

/**
 * 03 — What we do.
 * Phone: an asymmetric bento, each tile carrying its own built glyph.
 * Desktop: the four capabilities level out into an even strip.
 */

const Grid = styled.div`
  position: relative;
  margin-top: 22px;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;

  /* Tablet keeps two per row; the four-across strip waits for desktop. */
  ${media.md} {
    margin-top: 36px;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 16px;
  }

  ${media.lg} {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
`;

const Tile = styled(Link)<{ $border: string; $wash?: string; $span?: boolean; $row?: boolean }>`
  position: relative;
  overflow: hidden;
  box-sizing: border-box;
  padding: ${({ $row }) => ($row ? '15px 16px' : '15px')};
  border: 1px solid ${({ $border }) => $border};
  border-radius: 18px;
  background: ${({ theme, $wash }) => $wash ?? theme.color.navy};
  color: ${({ theme }) => theme.color.text};
  transition: border-color ${({ theme }) => theme.motion.micro};

  ${({ $span }) => $span && 'grid-column: span 2;'}

  ${({ $row }) =>
    $row
      ? 'min-height: 98px; display: flex; align-items: center; justify-content: space-between; gap: 14px;'
      : 'min-height: 132px; display: flex; flex-direction: column; justify-content: space-between;'}

  &:hover {
    color: ${({ theme }) => theme.color.text};
    border-color: ${({ theme }) => theme.color.cyanText};
  }

  ${media.md} {
    grid-column: auto;
    min-height: 196px;
    padding: 20px;
    flex-direction: column;
    align-items: stretch;
    justify-content: space-between;
  }

  ${hoverCard};
`;

const Index = styled.span<{ $color: string }>`
  position: relative;
  font-size: 9.5px;
  font-weight: 600;
  letter-spacing: 0.16em;
  color: ${({ $color }) => $color};
`;

const TileTitle = styled.h3<{ $big?: boolean }>`
  position: relative;
  font-family: ${({ theme }) => theme.font.display};
  font-weight: ${({ $big }) => ($big ? 600 : 500)};
  font-size: ${({ $big }) => ($big ? '23px' : '18px')};
  line-height: 1.08;
  letter-spacing: ${({ $big }) => ($big ? '-0.02em' : '-0.015em')};
`;

const TileBody = styled.p<{ $measure?: number }>`
  position: relative;
  margin-top: 7px;
  font-size: ${({ $measure }) => ($measure ? '12px' : '11.5px')};
  line-height: 1.45;
  color: ${({ theme, $measure }) => ($measure ? theme.color.body : theme.color.muted)};
  ${({ $measure }) => $measure && `max-width: ${$measure}px;`}
`;

function firstServiceHref(category: string) {
  const match = services.find((service) => service.category === category);
  return match ? `/services/${match.slug}` : '/services';
}

export function Capabilities() {
  return (
    <Grid>
      <Tile
        href={firstServiceHref('web')}
        $span
        {...reveal()}
        $border="rgba(34,211,238,0.34)"
        $wash="linear-gradient(135deg, rgba(34,211,238,0.12) 0%, rgba(10,18,38,0.6) 60%)"
        aria-label="Websites and digital — our most ordered capability"
      >
        <svg
          width="124"
          height="104"
          viewBox="0 0 124 104"
          aria-hidden="true"
          style={{ position: 'absolute', right: -8, bottom: -10, opacity: 0.85 }}
        >
          <g stroke="rgba(34,211,238,0.45)" strokeWidth={1} fill="none">
            <path d="M20 84 L58 26 L104 70 M20 84 L104 70 M58 26 L96 18" />
          </g>
          <circle cx="20" cy="84" r="5" fill="#05070D" stroke="#22D3EE" strokeWidth={1.8} />
          <circle cx="58" cy="26" r="7" fill="#05070D" stroke="#22D3EE" strokeWidth={2} />
          <circle cx="104" cy="70" r="5" fill="#05070D" stroke="#22D3EE" strokeWidth={1.8} />
          <circle cx="96" cy="18" r="3.5" fill="#22D3EE" />
        </svg>
        <div style={{ position: 'relative' }}>
          <Index $color="#7FE9FF">01 · MOST ORDERED</Index>
          <TileTitle $big style={{ marginTop: 8 }}>
            Websites
            <br />
            &amp; digital
          </TileTitle>
        </div>
        <TileBody $measure={190}>Pages and stores that load fast and sell on a phone.</TileBody>
      </Tile>

      <Tile href={firstServiceHref('brand')} $border="rgba(139,92,246,0.34)" {...reveal(90)}>
        <svg
          width="58"
          height="58"
          viewBox="0 0 58 58"
          aria-hidden="true"
          style={{ position: 'absolute', right: -6, top: -6, opacity: 0.7 }}
        >
          <circle cx="29" cy="29" r="20" fill="none" stroke="rgba(139,92,246,0.5)" strokeWidth={1.4} />
          <circle cx="29" cy="29" r="12" fill="none" stroke="rgba(139,92,246,0.8)" strokeWidth={1.4} />
          <circle cx="29" cy="29" r="4" fill="#8B5CF6" />
        </svg>
        <Index $color="#C4B5FD">02</Index>
        <div style={{ position: 'relative' }}>
          <TileTitle>
            Brand
            <br />
            &amp; identity
          </TileTitle>
          <TileBody>Marks, type, colour, rules.</TileBody>
        </div>
      </Tile>

      <Tile href={firstServiceHref('product')} $border="rgba(255,194,75,0.32)" {...reveal(170)}>
        <svg
          width="52"
          height="62"
          viewBox="0 0 52 62"
          aria-hidden="true"
          style={{ position: 'absolute', right: -2, top: 10, opacity: 0.75 }}
        >
          <rect x="14" y="4" width="30" height="50" rx="5" fill="none" stroke="rgba(255,194,75,0.55)" strokeWidth={1.4} />
          <rect x="6" y="14" width="30" height="40" rx="5" fill="#101A30" stroke="rgba(255,194,75,0.85)" strokeWidth={1.4} />
          <path d="M12 24h18M12 31h12M12 38h16" stroke="rgba(255,194,75,0.7)" strokeWidth={1.4} strokeLinecap="round" />
        </svg>
        <Index $color="#FFD98A">03</Index>
        <div style={{ position: 'relative' }}>
          <TileTitle>
            Product
            <br />
            &amp; app UI
          </TileTitle>
          <TileBody>Flows, screens, systems.</TileBody>
        </div>
      </Tile>

      <Tile href={firstServiceHref('motion')} $span $row $border="rgba(255,138,61,0.34)" {...reveal(250)}>
        <div style={{ position: 'relative' }}>
          <Index $color="#FFB375">04</Index>
          <TileTitle style={{ marginTop: 7 }}>Motion &amp; launch</TileTitle>
          <TileBody style={{ marginTop: 5 }}>Campaign, crowdfunding and explainer assets.</TileBody>
        </div>
        <svg width="86" height="44" viewBox="0 0 86 44" aria-hidden="true" style={{ flexShrink: 0, opacity: 0.9 }}>
          <path
            d="M2 22 C14 2, 24 42, 36 22 C48 2, 58 42, 70 22 C76 12, 80 18, 84 22"
            fill="none"
            stroke="#FF8A3D"
            strokeWidth={1.8}
            strokeLinecap="round"
          />
        </svg>
      </Tile>
    </Grid>
  );
}
