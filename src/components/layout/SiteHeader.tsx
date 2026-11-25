'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import styled, { keyframes } from 'styled-components';

import { Mark } from '@/components/brand/Mark';
import { ArrowRight } from '@/components/brand/NetworkLoop';
import { site } from '@/config/site';
import { container, media } from '@/styles/media';

const fadeIn = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;

const slideUp = keyframes`
  from { opacity: 0; transform: translate3d(0, 22px, 0); }
  to { opacity: 1; transform: none; }
`;

const Bar = styled.header`
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px ${({ theme }) => theme.gutter} 0;

  ${media.md} {
    ${container};
    padding-block: 20px;
    border-bottom: 1px solid ${({ theme }) => theme.color.line};
    max-width: none;
  }

  ${media.xl} {
    max-width: 1280px;
  }
`;

/** From tablet up the menu overlay gives way to the expanded navigation. */
const DesktopNav = styled.nav`
  display: none;

  ${media.md} {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px;
  }

  a {
    display: flex;
    align-items: center;
    min-height: 44px;
    padding: 0 9px;
    font-size: 13px;
    font-weight: 500;
    color: ${({ theme }) => theme.color.body};
  }

  ${media.lg} {
    gap: 4px;

    a {
      padding: 0 14px;
      font-size: 14px;
    }
  }

  a:hover {
    color: ${({ theme }) => theme.color.cyanText};
  }

  a[data-cta] {
    transition: transform ${({ theme }) => theme.motion.hover},
      box-shadow ${({ theme }) => theme.motion.hover};
    margin-left: 6px;
    min-height: 46px;
    padding: 0 16px;
    border-radius: 12px;
    background: ${({ theme }) => theme.color.cyan};
    color: ${({ theme }) => theme.color.onCyan};
    font-weight: 600;
  }

  a[data-cta]:hover {
    color: ${({ theme }) => theme.color.onCyan};
    transform: translateY(-2px);
    box-shadow: 0 14px 28px -18px rgba(34, 211, 238, 0.8);
  }
`;

const Wordmark = styled(Link)`
  display: flex;
  align-items: center;
  gap: 10px;
  font-family: ${({ theme }) => theme.font.display};
  font-weight: 700;
  font-size: 14px;
  letter-spacing: 0.14em;
  color: ${({ theme }) => theme.color.text};

  &:hover {
    color: ${({ theme }) => theme.color.text};
  }
`;

const MenuButton = styled.button`
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 44px;
  min-height: 44px;
  padding: 0 14px;
  border: 1px solid ${({ theme }) => theme.color.lineStrong};
  border-radius: ${({ theme }) => theme.radius.pill};
  background: transparent;
  color: ${({ theme }) => theme.color.text};
  font-size: 11.5px;
  font-weight: 600;
  letter-spacing: 0.1em;
  cursor: pointer;
  transition: border-color ${({ theme }) => theme.motion.micro},
    background ${({ theme }) => theme.motion.micro};

  &:hover {
    border-color: ${({ theme }) => theme.color.cyan};
    background: rgba(34, 211, 238, 0.08);
  }

  ${media.md} {
    display: none;
  }
`;

const Overlay = styled.div`
  position: fixed;
  inset: 0;
  z-index: 50;
  display: flex;
  justify-content: center;
  background: ${({ theme }) => theme.color.navy};
  overflow-y: auto;
  animation: ${fadeIn} 240ms ease-out both;
`;

const OverlayInner = styled.div`
  animation: ${slideUp} 420ms ${({ theme }) => theme.motion.ease} both;
  position: relative;
  width: 100%;
  max-width: 560px;
  min-height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
`;

const OverlayGlow = styled.span`
  position: absolute;
  top: 120px;
  right: -170px;
  width: 380px;
  height: 380px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(139, 92, 246, 0.22) 0%, rgba(10, 18, 38, 0) 70%);
  pointer-events: none;
`;

const CloseButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  border: 1px solid ${({ theme }) => theme.color.lineStrong};
  border-radius: ${({ theme }) => theme.radius.pill};
  background: transparent;
  cursor: pointer;
`;

const NavList = styled.ul`
  position: relative;
  padding: 26px ${({ theme }) => theme.gutter} 0;

  li {
    animation: ${slideUp} 420ms ${({ theme }) => theme.motion.ease} both;
    animation-delay: calc(90ms + var(--row, 0) * 45ms);
  }

  li {
    border-top: 1px solid ${({ theme }) => theme.color.line};
  }

  li:last-child {
    border-bottom: 1px solid ${({ theme }) => theme.color.line};
  }

  a {
    display: flex;
    align-items: baseline;
    gap: 14px;
    min-height: 56px;
    padding: 12px 0;
    color: ${({ theme }) => theme.color.text};
    transition: color ${({ theme }) => theme.motion.micro},
      padding-left ${({ theme }) => theme.motion.hover};
  }

  a:hover {
    color: ${({ theme }) => theme.color.cyanText};
    padding-left: 6px;
  }
`;

const NavIndex = styled.span`
  width: 22px;
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: 0.14em;
  color: ${({ theme }) => theme.color.cyan};
`;

const NavLabel = styled.span`
  font-family: ${({ theme }) => theme.font.display};
  font-weight: 500;
  font-size: 27px;
  letter-spacing: -0.02em;
`;

const NavNote = styled.span`
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: 0.1em;
  color: ${({ theme }) => theme.color.gold};
`;

const OverlayFoot = styled.div`
  position: relative;
  margin-top: auto;
  padding: 24px ${({ theme }) => theme.gutter};
`;

const OrderLink = styled(Link)`
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 56px;
  padding: 0 20px;
  border-radius: ${({ theme }) => theme.radius.control};
  background: ${({ theme }) => theme.color.ember};
  color: ${({ theme }) => theme.color.onEmber};
  font-size: 15.5px;
  font-weight: 600;
  transition: transform ${({ theme }) => theme.motion.hover};

  &:hover {
    color: ${({ theme }) => theme.color.onEmber};
    transform: translateY(-2px);
  }
`;

const Social = styled.ul`
  margin-top: 16px;
  display: flex;
  gap: 8px;

  a,
  span {
    display: flex;
    align-items: center;
    justify-content: center;
    min-width: 44px;
    min-height: 44px;
    padding: 0 14px;
    border: 1px solid rgba(244, 247, 251, 0.16);
    border-radius: ${({ theme }) => theme.radius.pill};
    font-size: 11.5px;
    font-weight: 600;
    letter-spacing: 0.08em;
    color: ${({ theme }) => theme.color.body};
  }
`;

export function SiteHeader() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open]);

  return (
    <>
      <Bar>
        <Wordmark href="/" aria-label={`${site.name}, home`}>
          <Mark width={34} title={`${site.name} infinity network mark`} />
          <span>{site.shortName}</span>
        </Wordmark>

        <DesktopNav aria-label="Main">
          {site.nav
            .filter((item) => item.label !== 'Home')
            .map((item) => (
              <Link key={item.href} href={item.href}>
                {item.label}
              </Link>
            ))}
          <Link href="/order" data-cta>
            Order a service
          </Link>
        </DesktopNav>

        <MenuButton type="button" onClick={() => setOpen(true)} aria-expanded={open} aria-label="Open menu">
          <svg width="14" height="10" viewBox="0 0 14 10" aria-hidden="true">
            <path d="M0 1h14M0 5h10M0 9h14" stroke="#F4F7FB" strokeWidth={1.6} strokeLinecap="round" />
          </svg>
          MENU
        </MenuButton>
      </Bar>

      {open && (
        <Overlay role="dialog" aria-modal="true" aria-label="Menu">
          <OverlayInner>
            <OverlayGlow aria-hidden="true" />

            <Bar>
              <span
                style={{
                  fontFamily: "'Space Grotesk', Inter, sans-serif",
                  fontWeight: 700,
                  fontSize: 14,
                  letterSpacing: '0.14em',
                }}
              >
                {site.shortName}
              </span>
              <CloseButton type="button" onClick={() => setOpen(false)} aria-label="Close menu">
                <svg width="13" height="13" viewBox="0 0 13 13" aria-hidden="true">
                  <path d="M1 1l11 11M12 1L1 12" stroke="#F4F7FB" strokeWidth={1.6} strokeLinecap="round" />
                </svg>
              </CloseButton>
            </Bar>

            <nav aria-label="Main">
              <NavList>
                {site.nav.map((item, index) => (
                  <li key={item.href} style={{ ['--row' as string]: index }}>
                    <Link href={item.href} onClick={() => setOpen(false)}>
                      <NavIndex aria-hidden="true">{String(index + 1).padStart(2, '0')}</NavIndex>
                      <NavLabel>{item.label}</NavLabel>
                      {'note' in item && item.note ? <NavNote>{item.note}</NavNote> : null}
                    </Link>
                  </li>
                ))}
              </NavList>
            </nav>

            <OverlayFoot>
              <OrderLink href="/order" onClick={() => setOpen(false)}>
                Order a service
                <ArrowRight color="#1A0A02" />
              </OrderLink>

              <p
                style={{
                  margin: '20px 0 0',
                  fontSize: 10.5,
                  fontWeight: 600,
                  letterSpacing: '0.16em',
                  color: '#7FE9FF',
                }}
              >
                GET IN TOUCH
              </p>
              <p style={{ margin: '8px 0 0', fontSize: 13.5, lineHeight: 1.6, color: '#B6C2D4' }}>
                <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a>
              </p>

              <Social>
                {site.social.map((channel) => (
                  <li key={channel.label}>
                    {channel.href ? (
                      <a href={channel.href} target="_blank" rel="noreferrer noopener">
                        {channel.label.toUpperCase()}
                      </a>
                    ) : (
                      <span aria-disabled="true">{channel.label.toUpperCase()}</span>
                    )}
                  </li>
                ))}
              </Social>

              <p style={{ margin: '18px 0 0', fontSize: 11, lineHeight: 1.6, color: '#6E7C92' }}>
                Links in square brackets are configuration placeholders — supply the real handles in
                <code style={{ color: '#B6C2D4' }}> src/config/site.ts</code> and they appear here.
              </p>
            </OverlayFoot>
          </OverlayInner>
        </Overlay>
      )}
    </>
  );
}
