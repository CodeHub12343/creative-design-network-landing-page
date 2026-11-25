'use client';

import Link from 'next/link';
import styled from 'styled-components';

import { Mark } from '@/components/brand/Mark';
import { site } from '@/config/site';
import { container, media } from '@/styles/media';

const Foot = styled.footer`
  position: relative;
  padding: clamp(28px, 6vw, 44px) ${({ theme }) => theme.gutter} 24px;
  border-top: 1px solid ${({ theme }) => theme.color.line};

  ${media.md} {
    ${container};
    padding-block: 48px 32px;
  }
`;

const Lockup = styled.div`
  display: flex;
  align-items: center;
  gap: 11px;
`;

const Name = styled.p`
  font-family: ${({ theme }) => theme.font.display};
  font-size: 13.5px;
  font-weight: 600;
  letter-spacing: -0.01em;
`;

const Tagline = styled.p`
  margin-top: 3px;
  font-size: 10.5px;
  color: ${({ theme }) => theme.color.muted};
`;

const Columns = styled.div`
  margin-top: 16px;
  display: flex;
  gap: 16px;

  ${media.md} {
    margin-top: 32px;
    gap: 40px;

    a {
      font-size: 14px;
      min-height: 44px;
    }
  }
`;

const Column = styled.nav`
  flex: 1 1 0;
  min-width: 0;
  display: flex;
  flex-direction: column;

  a {
    min-height: 38px;
    display: flex;
    align-items: center;
    font-size: 12.5px;
    color: ${({ theme }) => theme.color.body};
  }
`;

const Reach = styled.div`
  flex: 1 1 0;
  min-width: 0;
`;

const ReachLabel = styled.p`
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.12em;
  color: ${({ theme }) => theme.color.faint};
`;

const ReachLines = styled.p`
  margin-top: 7px;
  font-size: 11.5px;
  line-height: 1.6;
  color: ${({ theme }) => theme.color.muted};
`;

const Legal = styled.p`
  margin-top: 14px;
  padding-top: 12px;
  border-top: 1px solid ${({ theme }) => theme.color.lineSoft};
  font-size: 10.5px;
  line-height: 1.55;
  color: ${({ theme }) => theme.color.faint};
`;

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <Foot>
      <Lockup>
        <Mark width={40} title={site.name} nodes={false} />
        <div>
          <Name>{site.name}</Name>
          <Tagline>
            God Gives the Vision.
            <br />
            We Build the Connections.
          </Tagline>
        </div>
      </Lockup>

      <Columns>
        <Column aria-label="Footer">
          <Link href="/#about">About</Link>
          <Link href="/services">Services</Link>
          <Link href="/work">Our work</Link>
        </Column>
        <Column aria-label="Footer, continued">
          <Link href="/#process">How it works</Link>
          <Link href="/order">Order a service</Link>
          <Link href="/">Home</Link>
        </Column>
        <Reach>
          <ReachLabel>REACH US</ReachLabel>
          <ReachLines>
            <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a>
            <br />
            {site.social.map((channel) => channel.href ?? `[${channel.label.toUpperCase()}]`).join(' · ')}
          </ReachLines>
        </Reach>
      </Columns>

      <Legal>
        © {year} {site.name}. Bracketed items are unset config values in src/config/site.ts.
      </Legal>
    </Foot>
  );
}
